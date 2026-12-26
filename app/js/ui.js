// Composants : chacun est écrit une seule fois, d'après la page « DS · Billet premium ».
(function(){
var U={},I=BP.ICONS;
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}U.e=e;
U.ic=function(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(I[n]||I.help)+'"/></svg>'};
var NB='\u00a0';
function num(n){return String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,NB)}
BP.F$=function(n){return (n<0?'–'+NB:'')+num(n)+NB+'F'};
U.f=function(n,sign){return '<span class="nw">'+(n<0?'–'+NB:sign?'+'+NB:'')+num(n)+NB+'<span class="cur">F</span></span>'};
// dates, toujours à l'heure de l'appareil
var J=['Dim.','Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.'],JL=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],MC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
function z(n){return ('0'+n).slice(-2)}
BP.hm=function(t){var d=new Date(t);return z(d.getHours())+':'+z(d.getMinutes())};
function dd(t){var a=new Date(BP.S.now()),b=new Date(t);a.setHours(0,0,0,0);b.setHours(0,0,0,0);return Math.round((b-a)/864e5)}U.dd=dd;
U.dm=function(t){var d=new Date(t);return z(d.getDate())+'/'+z(d.getMonth()+1)};U.dmy=function(t){return U.dm(t)+'/'+new Date(t).getFullYear()};
U.jour=function(t){var n=dd(t);return n===0?'Aujourd’hui':n===1?'Demain':n===-1?'Hier':J[new Date(t).getDay()]+' '+U.dm(t)};
U.jourL=function(t){var d=new Date(t);return JL[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]};U.mois=function(t){var d=new Date(t),m=MO[d.getMonth()];return m[0].toUpperCase()+m.slice(1)+' '+d.getFullYear()};U.MO=MO;U.MC=MC;U.n=function(n){return num(n)};
U.quand=function(t){return U.jour(t)+' · '+BP.hm(t)};
U.ago=function(t){var m=Math.floor((BP.S.now()-t)/6e4);return m<1?'À l’instant':m<60?'Il y a '+m+' min':m<1440&&dd(t)===0?'Il y a '+Math.floor(m/60)+' h':U.jour(t)};
U.dans=function(ms){var m=Math.max(0,Math.ceil(ms/6e4));return m<60?m+' min':m<2880?Math.floor(m/60)+' h '+(m%60?z(m%60):''):Math.floor(m/1440)+' jours'};
// guilloché : 24 ellipses tournées de 7,5° et 9 cercles, comme dans Figma
var gu='';(function(){for(var i=0;i<24;i++)gu+='<ellipse cx="50" cy="50" rx="47.5" ry="15.5" transform="rotate('+(-i*7.5)+' 50 50)"/>';for(i=0;i<9;i++)gu+='<circle cx="50" cy="50" r="'+(7.5+i*5)+'"/>'})();
U.gui=function(c){return '<svg class="gui '+(c||'')+'" viewBox="0 0 100 100" aria-hidden="true"><g vector-effect="non-scaling-stroke" stroke-width="'+(c==='g'?.16:c==='p'?.42:.24)+'">'+gu+'</g></svg>'};
function at(a){var s='';for(var k in a||{})if(a[k]!==undefined&&a[k]!==false)s+=' data-'+k+'="'+e(a[k])+'"';return s}U.at=at;
var SY={local:['device','Données sur cet appareil'],offline:['cloudoff','Hors ligne'],pending:['cloudup','En attente d’envoi'],ok:['cloudok','À jour'],error:['cloudx','Erreur de synchronisation'],connecting:['cloudup','Connexion en cours']};U.SY=SY;
U.syncBtn=function(){var s=SY[BP.sync?BP.sync.status:'local'];return '<button class="rond" data-go="#/sync" aria-label="Synchronisation : '+s[1]+'" title="'+s[1]+'">'+U.ic(s[0])+'</button>'};
U.head=function(t,o){o=o||{};return '<header class="head '+(o.cls||'')+'">'+U.gui('a')+'<div class="hbar"><button class="rond" data-act="back" aria-label="Retour">'+U.ic('back')+'</button><h1>'+e(t)+'</h1>'+(o.right||U.syncBtn())+'</div>'+(o.more||'')+'</header>'};
U.page=function(head,body,o){o=o||{};return {html:(head||'')+(o.full?U.gui('g'):'')+'<div class="body">'+body+'</div>',full:o.full,nav:o.nav,cls:o.cls||''}};
U.h2=function(t,l,go){return l?'<div class="h2l"><h2>'+e(t)+'</h2><button data-go="'+go+'">'+e(l)+'</button></div>':'<h2>'+e(t)+'</h2>'};
U.card=function(x,c){return '<div class="card '+(c||'')+'">'+(Array.isArray(x)?x.join(''):x)+'</div>'};
var COL={v:'#17703d',o:'#a87a0d',b:'#2d6cdf',r:'#d64545',n:'#5b6b61'};
U.av=function(p,x){if(p.k&&BP.F.TEAMS[p.k])return BP.ecusson(p,x?'x':'');return '<span class="av '+(x?'x':'')+'" style="background:'+COL[p.c||'v']+'">'+e(p.s)+'</span>'};
U.ico=function(n,s){return '<span class="ico '+(s?'s':'')+'">'+U.ic(n)+'</span>'};
U.tag=function(t,c,a){return a?'<button class="tag '+c+'"'+at(a)+'>'+e(t)+'</button>':'<span class="tag '+c+'">'+e(t)+'</span>'};
// ligne : gauche, titre, sous-titre, fin, action
U.row=function(l,t,s,r,a){var b=(l||'')+'<span class="m"><b>'+e(t)+'</b>'+(s?'<small>'+(s.html||e(s))+'</small>':'')+'</span>'+(r||'');if(a&&/<button/.test(r||''))return '<div class="row"><button class="row in"'+at(a)+'>'+b.slice(0,b.length-r.length)+'</button>'+r+'</div>';return a?'<button class="row"'+at(a)+'>'+b+'</button>':'<div class="row">'+b+'</div>'};
U.link=function(i,t,s,go,act){return U.row(U.ico(i,1),t,s,U.ic('chev'),act||{go:go})};
U.amt=function(n){return '<span class="end '+(n<0?'neg':'pos')+'">'+U.f(n,1)+'</span>'};
U.kv=function(k,v,o){o=o||{};return '<div class="kv '+(o.f?'f':'')+'"><span>'+e(k)+'</span><b class="'+(o.c||'')+'">'+(v&&v.html!==undefined?v.html:e(v))+'</b></div>'};
U.money=function(n,s){return {html:U.f(n,s)}};
U.chips=function(l,on,act,c){return '<div class="chips '+(c||'')+'" role="group">'+l.map(function(x){var v=Array.isArray(x)?x:[x,x];return '<button class="chip '+(String(v[0])===String(on)?'on':'')+'" aria-pressed="'+(String(v[0])===String(on))+'" data-act="'+act+'" data-v="'+e(v[0])+'">'+(v[1].html||e(v[1]))+'</button>'}).join('')+'</div>'};
U.btn=function(t,a,c){a=Object.assign({},a);var d=a.disabled;delete a.disabled;return '<button class="btn '+(c||'')+'"'+at(a)+(d?' disabled':'')+'>'+e(t)+'</button>'};
U.info=function(t){return '<p class="info">'+(t.html||e(t))+'</p>'};U.note=function(t){return '<p class="note">'+(t.html||e(t))+'</p>'};U.txt=function(t,c){return '<p class="txt '+(c||'')+'">'+e(t)+'</p>'};
U.big=function(i,t,s,r){return '<div class="big"><span class="o '+(r?'r':'')+'">'+U.ic(i)+'</span><h2>'+e(t)+'</h2>'+(s?'<p>'+e(s)+'</p>':'')+'</div>'};
// œil des mots de passe : montre ou cache ce qui est écrit
var OEIL='<button type="button" class="oeil" aria-label="Afficher le mot de passe" aria-pressed="false">'+U.ic('eye')+'</button>';
document.addEventListener('mousedown',function(ev){if(ev.target.closest('.oeil'))ev.preventDefault()});
document.addEventListener('click',function(ev){var b=ev.target.closest('.oeil');if(!b)return;ev.preventDefault();var i=b.parentNode.querySelector('input'),v=i.type==='password';i.type=v?'text':'password';b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',v?'Cacher le mot de passe':'Afficher le mot de passe')});
U.field=function(l,n,v,o){o=o||{};return '<label class="field'+(o.type==='password'?' mdp':'')+'"><span>'+e(l)+'</span><input name="'+n+'" type="'+(o.type||'text')+'" value="'+e(v||'')+'" placeholder="'+e(o.ph||'')+'"'+(o.mode?' inputmode="'+o.mode+'"':'')+(o.ac?' autocomplete="'+o.ac+'"':' autocomplete="off"')+' maxlength="'+(o.max||80)+'"'+(o.live?' data-live="1"':'')+(o.cap?' autocapitalize="'+o.cap+'"':o.type==='password'?' autocapitalize="none" autocorrect="off" spellcheck="false"':'')+'>'+(o.type==='password'?OEIL:'')+'</label>'};
U.sel=function(l,n,v,opts){return '<label class="field"><span>'+e(l)+'</span><select name="'+n+'">'+opts.map(function(o){return '<option value="'+e(o[0])+'"'+(o[0]===v?' selected':'')+'>'+e(o[1])+'</option>'}).join('')+'</select></label>'};
U.sw=function(t,s,on,a){return '<button class="row" role="switch" aria-checked="'+!!on+'"'+at(a)+'><span class="m"><b>'+e(t)+'</b>'+(s?'<small>'+e(s)+'</small>':'')+'</span><span class="sw"></span></button>'};
U.ra=function(t,s,on,a){return '<button class="row" role="radio" aria-checked="'+!!on+'"'+at(a)+'><span class="m"><b>'+e(t)+'</b>'+(s?'<small>'+e(s)+'</small>':'')+'</span><span class="ra"></span></button>'};
U.tiles=function(l){return '<div class="tiles">'+l.map(function(x){return '<div class="tile"><b>'+(x[0].html||e(x[0]))+'</b>'+e(x[1])+'</div>'}).join('')+'</div>'};
// équipe : son écusson ; sinon une pastille avec les initiales
U.ec=function(t,c){if(t.k)return BP.ecusson(t,c);return '<span class="ec '+t.c+' '+(c||'')+'">'+e(t.s)+'</span>'};
var TAG={live:'r',soon:'o',end:'g'};
U.duo=function(m){return '<span class="duo">'+U.ec(m.home,'p40')+U.ec(m.away,'p40')+'</span>'};
U.mtag=function(m,s){return s.st==='live'?U.tag(s.label,'r'):s.st==='finished'?U.tag('Terminé','g'):s.st==='cancelled'?U.tag('Annulé','p'):U.tag('À venir','o')};
U.score=function(m,s){return s.st==='scheduled'||s.st==='cancelled'?BP.hm(m.startsAt):s.h==null?'– : –':s.h+' – '+s.a};
U.match=function(m,s,go,lab){var b='<div class="mt"><small>'+e(lab||m.compName+(s.st==='scheduled'?' · '+U.quand(m.startsAt):''))+'</small>'+U.mtag(m,s)+'</div><div class="mt"><span class="eq">'+U.av(m.home,1)+'<span>'+e(m.home.n)+'</span></span><span class="sc">'+U.score(m,s)+'</span><span class="eq">'+U.av(m.away,1)+'<span>'+e(m.away.n)+'</span></span></div>';return go?'<button class="dark" data-go="'+go+'">'+b+'</button>':'<div class="dark">'+b+'</div>'};
U.ticket=function(c){var p=BP.G.person(c.creatorId,c.creatorName),m=c.match;return '<div class="ticket"><span class="ec v">'+e(p.s[0])+'</span><div class="m"><b>'+e(p.n.split(' ')[0]+' · '+BP.G.pickLabel(m,c.pick)+(/ou|nul/i.test(BP.G.pickLabel(m,c.pick))?'':' gagne'))+'</b><small>'+(c.type==='multi'?BP.R.count(c)+' / '+(c.max>99?'∞':c.max)+' amis':'Cherche 1 adversaire')+' · '+e(U.jour(m.startsAt)==='Aujourd’hui'?BP.hm(m.startsAt):U.quand(m.startsAt))+'</small></div><div class="p"><b>'+U.f(c.stake)+'</b><button class="pil s" data-go="#/challenge/'+c.id+'">Relever</button></div></div>'};
U.soc=function(kind,id){return '<div class="soc">'+[['whatsapp','WhatsApp','whatsapp'],['share','Facebook','facebook'],['share','Instagram','instagram'],['link','Lien','copy']].map(function(x){return '<button data-act="share" data-to="'+x[2]+'" data-kind="'+kind+'" data-id="'+e(id||'')+'"><i>'+U.ic(x[0])+'</i>'+x[1]+'</button>'}).join('')+'</div>'};
U.qr=function(t){try{var q=qrcode(0,'M');q.addData(t);q.make();var n=q.getModuleCount(),d='';for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(q.isDark(y,x))d+='M'+x+' '+y+'h1v1h-1z';return '<div class="qrc" role="img" aria-label="QR code du défi"><svg viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges"><path fill="#062b17" d="'+d+'"/></svg></div>'}catch(x){return ''}};
U.jauge=function(p){return '<div class="jauge"><i style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>'};
U.empty=function(i,t,s,b,a){return U.big(i,t,s)+(b?'<div class="sp"></div>'+U.btn(b,a):'')};
var NAV=[['home','home','Accueil','#/home'],['matches','ball','Matchs','#/matches'],['challenges','ticket','Défis','#/challenges'],['profile','user','Profil','#/profile']];
function pastille(k){return k==='challenges'&&BP.G.nouveaux().length?'<i class="pt" title="Résultat à découvrir"></i>':''}
U.nav=function(on){return '<nav class="nav" aria-label="Menu principal">'+NAV.map(function(n,i){return (i===2?'<i></i>':'')+'<button data-go="'+n[3]+'" class="'+(on===n[0]?'on':'')+'"'+(on===n[0]?' aria-current="page"':'')+'>'+U.ic(n[1])+n[2]+pastille(n[0])+'</button>'}).join('')+'<button class="plus" data-go="#/choose" aria-label="Lancer un défi">'+U.ic('plus')+'</button></nav>'};
U.side=function(on){var s=SY[BP.sync?BP.sync.status:'local'];return '<aside class="side"><div class="logo">Bet<i>Pot</i></div>'+NAV.map(function(n){return '<button data-go="'+n[3]+'" class="'+(on===n[0]?'on':'')+'">'+U.ic(n[1])+n[2]+pastille(n[0])+'</button>'}).join('')+'<button data-go="#/wallet" class="'+(on==='wallet'?'on':'')+'">'+U.ic('wallet')+'Portefeuille</button><button data-go="#/friends" class="'+(on==='friends'?'on':'')+'">'+U.ic('users')+'Amis</button><button data-go="#/tournaments" class="'+(on==='tour'?'on':'')+'">'+U.ic('trophy')+'Tournois</button>'+U.btn('Lancer un défi',{go:'#/choose'})+'<div class="sp"></div><button data-go="#/settings">'+U.ic('tool')+'Réglages</button><button data-go="#/help">'+U.ic('help')+'Aide</button><small>'+U.ic(s[0])+s[1]+'</small><small>18+ · Argent fictif</small></aside>'};
BP.U=U;
})();
