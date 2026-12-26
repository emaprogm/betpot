// Données de l'appareil : une fiche = {id, kind, createdAt, updatedAt, deleted, v, ...}.
// Un espace par compte : « local », puis un par identifiant Firebase. Rien n'est mélangé.
(function(){
var S={space:'local',recs:{},shared:{},dirty:{},listeners:[]};
var K=function(n){return 'betpot:'+n+':'+S.space};
function read(k,d){try{var x=localStorage.getItem(k);return x?JSON.parse(x):d}catch(e){return d}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));S.full=false}catch(e){S.full=true;BP.toast&&BP.toast('Mémoire de l’appareil pleine : exporte une sauvegarde.')}}
S.read=read;S.write=write;
S.offset=0;S.now=function(){return Date.now()+S.offset};
S.open=function(space){S.space=space;S.recs=read(K('fiches'),{});S.shared=read(K('defis'),{});S.dirty=read(K('attente'),{});S.migrate()};
S.migrate=function(){Object.keys(S.recs).forEach(function(id){var r=S.recs[id];if(!r.v)r.v=1});write('betpot:format',BP.R.FORMAT)};
S.rev=0;var memo={};
// Garde un résultat tant qu'aucune fiche ne change (et au plus une seconde si « t » est donné)
S.memo=function(k,f,t){var s=t?Math.floor(S.now()/1000):0,m=memo[k];if(m&&m.r===S.rev&&m.s===s&&m.p===S.space)return m.v;memo[k]=m={r:S.rev,s:s,p:S.space,v:f()};return m.v};
S.save=function(){S.rev++;write(K('fiches'),S.recs);write(K('defis'),S.shared);write(K('attente'),S.dirty)};
S.all=function(kind){return (S.memo('kinds',function(){var o={};for(var k in S.recs){var r=S.recs[k];if(!r.deleted)(o[r.kind]=o[r.kind]||[]).push(r)}return o})[kind]||[]).slice()};
S.get=function(id){var r=S.recs[id];return r&&!r.deleted?r:null};
S.put=function(rec,quiet){var t=Date.now(),old=S.recs[rec.id];var r=Object.assign({},old||{createdAt:S.now()},rec,{v:BP.R.FORMAT});r.deleted=!!rec.deleted;r.updatedAt=Math.max(t,old?old.updatedAt+1:0);S.recs[r.id]=r;S.rev++;S.dirty['r/'+r.id]=1;if(!quiet)S.commit();return r};
// N'écrit que si la fiche n'existe pas encore : c'est ce qui rend les gains et remboursements uniques.
S.once=function(rec){if(S.recs[rec.id])return false;S.put(rec,true);return true};
S.del=function(id){if(S.recs[id])S.put({id:id,deleted:true})};
S.commit=function(){S.save();BP.sync&&BP.sync.push();S.listeners.forEach(function(f){f()})};
S.uid=function(){return Date.now().toString(36)+rand(8)};
function rand(n){var a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=new Uint8Array(n),s='';crypto.getRandomValues(b);for(var i=0;i<n;i++)s+=a[b[i]%32];return s}S.rand=rand;
S.export=function(){return JSON.stringify({app:'betpot',format:BP.R.FORMAT,version:BP.R.VERSION,date:new Date().toISOString(),fiches:S.recs,defis:S.shared},null,1)};
S.import=function(txt){var d;try{d=JSON.parse(txt)}catch(e){throw Error('Ce fichier n’est pas une sauvegarde lisible.')}
 if(d.app!=='betpot'||!d.fiches||typeof d.fiches!=='object')throw Error('Ce fichier n’est pas une sauvegarde BetPot.');if(d.format>BP.R.FORMAT)throw Error('Cette sauvegarde vient d’une version plus récente. Mets BetPot à jour.');
 S.backup('avant-import');var n=0,ok={};for(var id in d.fiches){var r=d.fiches[id];if(!r||r.id!==id||typeof r.kind!=='string'||typeof r.updatedAt!=='number')continue;if(r.kind==='move'&&!Number.isSafeInteger(r.amount))continue;ok[id]=r}
 var m=BP.R.merge(S.recs,ok);for(id in m)if(m[id]!==S.recs[id]){n++;S.dirty['r/'+id]=1}S.recs=m;
 // les défis partagés vivent sur le serveur : on ne les reprend que pour consultation, dans le même espace
 for(id in d.defis||{})if(!S.shared[id]&&d.defis[id]&&d.defis[id].match)S.shared[id]=d.defis[id];
 S.commit();return n};
S.backup=function(why){try{localStorage.setItem('betpot:secours:'+S.space,JSON.stringify({why:why,at:Date.now(),data:S.export()}))}catch(e){}};
S.lastBackup=function(){return read('betpot:secours:'+S.space,null)};
S.wipe=function(){localStorage.removeItem(K('fiches'));localStorage.removeItem(K('defis'));localStorage.removeItem(K('attente'));S.open(S.space)};
S.hasLocal=function(){var r=read('betpot:fiches:local',{});return Object.keys(r).length};
BP.S=S;
})();
