// Matchs d'exemple, et lecture des vrais matchs (en bas). Les matchs d'exemple sont calculés à partir de la date : tous les appareils voient les mêmes matchs,
// les mêmes scores et les mêmes horaires sans serveur. Ce ne sont pas de vrais résultats.
(function(root){
var F={},H=3600e3,D=24*H,M=60e3;
// nom, sigle, couleur (v vert, o or, b bleu, r rouge, n gris)
var T={EF:['Étoile FC','EF','v'],RQ:['Racing Quartier','RQ','r'],RS:['Real Sud','RS','b'],UN:['Union Nord','UN','o'],LI:['Lions','LI','o'],AI:['Aigles','AI','n'],
PS:['Paris SG','PS','v'],BY:['Bayern','BY','r'],BA:['Barcelone','BA','b'],RM:['Real Madrid','RM','n'],AR:['Arsenal','AR','r'],MC:['Man. City','MC','b'],CH:['Chelsea','CH','b'],LL:['Lille','LL','r'],RO:['Roma','RO','r'],LZ:['Lazio','LZ','b'],
TP:['TP Mazembe','TP','n'],VC:['AS Vita Club','VC','v'],DC:['DC Motema Pembe','DC','v'],SL:['Saint-Éloi Lupopo','SL','o'],
LA:['Lakers','LA','o'],BO:['Celtics','BO','v'],GS:['Warriors','GS','b'],MI:['Heat','MI','r'],NK:['BC New Generation','NG','b'],ON:['BC Onatra','ON','v']};
F.TEAMS=T;
F.COMPS={mar:{n:'Tournoi Maracana',s:'football',z:'local',p:'RDC',place:'Terrain Maracana, Limete'},coupe:{n:'Coupe du quartier',s:'football',z:'local',p:'RDC',place:'Terrain municipal, Lemba'},lin:{n:'Linafoot',s:'football',z:'national',p:'RDC',place:'Stade des Martyrs'},ldc:{n:'Ligue des champions',s:'football',z:'monde',p:'Europe'},liga:{n:'Liga',s:'football',z:'monde',p:'Espagne'},pl:{n:'Premier League',s:'football',z:'monde',p:'Angleterre'},l1:{n:'Ligue 1',s:'football',z:'monde',p:'France'},sa:{n:'Serie A',s:'football',z:'monde',p:'Italie'},nba:{n:'NBA',s:'basketball',z:'monde',p:'États-Unis'},bk:{n:'Ligue de basket Kinshasa',s:'basketball',z:'national',p:'RDC',place:'Gymnase du stade des Martyrs'}};
// horaires en temps universel (Kinshasa = +1 h)
var DAY=[['mar',['EF','RQ','RS','UN','LI','AI'],16.5],['coupe',['LI','AI','UN','EF','RQ','RS'],14],['lin',['TP','VC','DC','SL'],15],['ldc',['PS','BY','BA','AR','RM','MC'],20],['liga',['RM','BA'],19],['pl',['AR','CH','MC'],18],['l1',['PS','LL'],20.25],['sa',['RO','LZ'],12],['nba',['LA','BO','GS','MI'],1.5],['bk',['NK','ON'],17]];
var REELS={},JOURS={};
function rnd(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return function(){h+=0x6D2B79F5;var t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
F.rnd=rnd;
var SC={EF:['Joël Kasongo','Eric Lunda'],RQ:['Aline Mpia'],RS:['Marc Tshala'],LA:['L. James','A. Davis'],BO:['J. Tatum','J. Brown']};
F.SCORERS=SC;
function pair(list,d){var n=list.length,i=((d%n)+n)%n,j=(i+1+(((Math.floor(d/n))%(n-1))+(n-1))%(n-1))%n;return [list[i],list[j]]}
function team(k){var t=T[k];return {k:k,n:t[0],s:t[1],c:t[2]}}
function make(id,comp,p,at,dur,fast){var c=F.COMPS[comp];return {id:id,comp:comp,compName:c.n+' · exemple',sport:c.s,zone:c.z,place:c.place||'',home:team(p[0]),away:team(p[1]),startsAt:at,dur:dur,fast:!!fast}}
var cache={};
F.day=function(d){if(cache[d])return cache[d];return cache[d]=DAY.map(function(x,i){var bk=F.COMPS[x[0]].s==='basketball';return make('m'+d+'-'+i,x[0],pair(x[1],d+i),d*D+x[2]*H,(bk?130:110)*M)})};
// Matchs express : un départ toutes les 15 minutes, 6 minutes de jeu. Utiles pour essayer un défi en entier.
F.fast=function(s){return make('x'+s,'mar',pair(['EF','RQ','RS','UN','LI','AI'],s),s*15*M,6*M,true)};
F.byId=function(id){var a;if(REELS[id])return REELS[id];if((a=/^m(\d+)-(\d+)$/.exec(id)))return F.day(+a[1])[+a[2]]||null;if((a=/^x(\d+)$/.exec(id)))return F.fast(+a[1]);return null};
F.range=function(from,to){var o=[],d;for(d=Math.floor(from/D);d<=Math.floor(to/D);d++)o=o.concat(F.day(d));return o.filter(function(m){return m.startsAt>=from&&m.startsAt<=to})};
F.express=function(now,n){var s=Math.floor((now-6*M)/(15*M))+1,o=[];for(var i=0;i<n;i++)o.push(F.fast(s+i));return o};
// Scénario complet d'un match, toujours identique pour un même identifiant
var scripts={};F.script=function(m){var k=m.id+m.home.k;return scripts[k]||(scripts[k]=script(m))};
function script(m){var r=rnd(m.id+m.home.k);if(m.sport==='basketball'){var h=[],a=[],i;for(i=0;i<4;i++){h.push(19+Math.floor(r()*14));a.push(19+Math.floor(r()*14))}var sh=h.reduce(add),sa=a.reduce(add);if(sh===sa)h[3]+=2;return {q:[h,a]}}
 var ev=[],nh=Math.floor(r()*r()*5+r()*.9),na=Math.floor(r()*r()*4.6+r()*.8);function g(k,side){for(var i=0;i<k;i++)ev.push({min:2+Math.floor(r()*88),side:side,who:(SC[m[side].k]||['N° '+(7+Math.floor(r()*5))])[i%((SC[m[side].k]||[1]).length)]})}g(nh,'home');g(na,'away');ev.sort(function(x,y){return x.min-y.min});return {ev:ev,pos:38+Math.floor(r()*25),shots:[nh+1+Math.floor(r()*5),na+1+Math.floor(r()*5)]}}
function add(x,y){return x+y}
// État du match à l'instant « now » ; « over » = correction saisie par BetPot
F.state=function(m,now,over){var s={st:'scheduled',h:0,a:0,ev:[],label:''};if(over&&over.void)return {st:'cancelled',h:0,a:0,ev:[],label:'Annulé',void:true,final:false};
 if(m.real&&!over&&now>m.startsAt+F.DELAI)return {st:'cancelled',h:0,a:0,ev:[],label:'Sans résultat',void:true,final:false};
 if(over&&over.final){s.st='finished';s.h=over.h;s.a=over.a;s.final=true;s.closeAt=over.closeAt;s.label='Terminé';s.over=true;return s}
 if(m.real)return reel(m,now,s);
 var e=now-m.startsAt;if(e<0)return s;var x=F.script(m),end=e>=m.dur,f=Math.min(1,e/m.dur);
 if(m.sport==='basketball'){var q=x.q,k=f*4,i;for(i=0;i<4;i++){var p=Math.max(0,Math.min(1,k-i));s.h+=Math.round(q[0][i]*p);s.a+=Math.round(q[1][i]*p)}s.periods=q.map(function(z){return z.slice(0,end?4:Math.floor(k))});var left=Math.max(0,(1-(k%1))*600);s.label='Q'+Math.min(4,Math.floor(k)+1)+' · '+('0'+Math.floor(left/60)).slice(-2)+':'+('0'+Math.floor(left%60)).slice(-2)}
 else{var min=m.fast?Math.floor(f*90):Math.min(90,Math.floor(e/M)<=45?Math.floor(e/M):Math.max(45,Math.floor(e/M)-18));s.min=min;s.ev=x.ev.filter(function(v){return end||v.min<=min});s.ev.forEach(function(v){v.side==='home'?s.h++:s.a++});s.label=min+"'";s.pos=x.pos;s.shots=x.shots.map(function(n){return end?n:Math.round(n*f)})}
 s.st=end?'finished':'live';if(end){s.final=true;s.label='Terminé';s.closeAt=m.startsAt+m.dur+(m.fast?2*M:24*H)}return s};
// --- Vrais matchs. BetPot Admin les dépose dans Firebase, un document par jour (temps universel) :
// {i: identifiant, c: compétition, t: coup d'envoi, h et a: [clé, nom, sigle], e: état, s: [score, score]}.
// États : 's' prévu, 'l' en cours, 'p' pause, 'f' fini, 'x' reporté ou annulé, 'q' interrompu.
// L'identifiant porte la date : un match déplacé à un autre jour devient un autre match, l'ancien est remboursé.
F.DELAI=7*D; // sans résultat au bout de 7 jours, tout le monde est remboursé
F.VRAIS={CL:['Ligue des champions','Europe'],PL:['Premier League','Angleterre'],ELC:['Championship','Angleterre'],PD:['Liga','Espagne'],BL1:['Bundesliga','Allemagne'],SA:['Serie A','Italie'],FL1:['Ligue 1','France'],DED:['Eredivisie','Pays-Bas'],PPL:['Primeira Liga','Portugal'],BSA:['Brasileirão','Brésil'],WC:['Coupe du monde','Monde'],EC:['Euro','Europe'],CLI:['Copa Libertadores','Amérique du Sud'],NBA:['NBA','États-Unis','basketball']};
F.ID=/^r[fb]\d+-\d{8}$/;
F.jour=function(t){return new Date(t).toISOString().slice(0,10).replace(/-/g,'')};
F.charger=function(jour,texte){var l;try{l=JSON.parse(texte||'[]')}catch(e){return}if(!Array.isArray(l))return;
 (JOURS[jour]||[]).forEach(function(i){delete REELS[i]});JOURS[jour]=[];
 l.forEach(function(x){if(!x||!F.ID.test(x.i)||!Array.isArray(x.h)||!Array.isArray(x.a)||!(x.t>0))return;var v=F.VRAIS[x.c]||[x.c,'Monde'],k='R'+x.c,bk=x.i[1]==='b';
  F.COMPS[k]={n:v[0],s:bk?'basketball':'football',z:'monde',p:v[1],real:true};
  function eq(q){var c='vobrn'[Math.floor(rnd(q[0])()*5)];T[q[0]]=[q[1],q[2],c];return {k:q[0],n:q[1],s:q[2],c:c}}
  REELS[x.i]={id:x.i,comp:k,compName:v[0],sport:bk?'basketball':'football',zone:'monde',place:'',home:eq(x.h),away:eq(x.a),startsAt:x.t,dur:(bk?150:115)*M,fast:false,real:true,e:x.e,s:x.s};JOURS[jour].push(x.i)})};
F.vider=function(){JOURS={};REELS={};[F.COMPS,T].forEach(function(o){Object.keys(o).forEach(function(k){if(/^R[A-Z]|^e[fb]\d/.test(k)&&(o!==T||/^e/.test(k)))delete o[k]})})};
F.reels=function(from,to){return Object.keys(REELS).map(function(k){return REELS[k]}).filter(function(m){return m.startsAt>=from&&m.startsAt<=to})};
F.aDesReels=function(){for(var k in REELS)return true;return false};
// Un vrai match n'est « final » pour un défi que lorsque le résultat officiel est écrit : ici on ne fait qu'afficher.
function reel(m,now,s){var x=m.e,k=m.s||[null,null];s.h=k[0];s.a=k[1];if(s.h==null||s.a==null)s.h=s.a=null;
 if(x==='x'){s.st='cancelled';s.label='Reporté';return s}
 if(x==='f'){s.st='finished';s.label='Terminé';return s}
 if(x==='l'||x==='p'||x==='q'){s.st='live';s.label=x==='p'?'Pause':x==='q'?'Interrompu':'En direct';return s}
 if(now<m.startsAt)return s;s.st='live';s.h=s.a=null;s.label='Commencé';return s}
root.BP=root.BP||{};root.BP.F=F;if(typeof module!=='undefined')module.exports=F;
})(typeof window!=='undefined'?window:globalThis);
