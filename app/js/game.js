// Actions du jeu. Toute opération d'argent est une fiche « move » ; le solde est toujours recalculé.
(function(){
var S=BP.S,R=BP.R,F=BP.F,G={},M=60e3,D=24*3600e3;
var BOTS={joel:['Joël K.','JK','o','@joel_k'],awa:['Awa D.','AD','b','@awa_d'],eric:['Eric L.','EL','v','@eric_l'],patrick:['Patrick M.','PM','r','@pat_m'],nadia:['Nadia K.','NK','b','@nadia_k'],rodrigue:['Rodrigue T.','RT','r','@rod_t']};
G.BOTS=BOTS;
G.me=function(){return BP.sync&&BP.sync.user?BP.sync.user.uid:'moi'};
G.cloud=function(){return !!(BP.sync&&BP.sync.user)};
G.profile=function(){return S.get('profile')||{name:'Joueur',handle:'@joueur'}};
G.set=function(){return Object.assign({id:'settings',theme:'auto',perBet:10000,perWeek:50000,remind:true,pause3:true,vis:true,rank:true,findable:true,showGains:false,mesure:true,alertStart:true,alertGoals:true,methodIn:'orange'},S.get('settings')||{})};
G.setting=function(o){S.put(Object.assign({id:'settings',kind:'settings'},o))};
G.initials=function(n){var p=(n||'?').trim().split(/\s+/);return ((p[0]||'?')[0]+(p[1]?p[1][0]:(p[0][1]||''))).toUpperCase()};
G.person=function(id,name){if(id===G.me())return {id:id,n:G.profile().name,s:G.initials(G.profile().name),c:'v',me:true};var b=BOTS[id];if(b)return {id:id,n:b[0],s:b[1],c:b[2],h:b[3],bot:true};var f=S.get('f_'+id);name=(f&&f.name)||name||'Joueur';return {id:id,n:name,s:G.initials(name),c:'vobr'[id.charCodeAt(0)%4],h:f&&f.handle}};
// --- matchs
G.match=function(id){var r=S.get('match_'+id),m=r?r.data:F.byId(id);if(!m&&F.ID.test(id)){var c=G.all().filter(function(c){return c.match.id===id})[0];m=c?c.match:null}return m};
// Vrais matchs dès que BetPot Admin en a déposé ; sinon, matchs d'exemple. Les matchs express restent fictifs.
G.real=function(){return G.cloud()&&F.aDesReels()};
G.comps=function(){var r=G.real();return Object.keys(F.COMPS).filter(function(k){return !!F.COMPS[k].real===r})};
G.express=function(n){return G.real()?[]:F.express(S.now(),n)};
G.over=function(id){return (BP.sync&&BP.sync.results&&BP.sync.results[id])||S.get('res_'+id)};
G.state=function(m,now){return F.state(m,now||S.now(),G.over(m.id))};
G.matches=function(from,to){return (G.real()?F.reels(from,to):F.range(from,to)).concat(S.all('match').map(function(r){return r.data}).filter(function(m){return m.startsAt>=from&&m.startsAt<=to})).sort(function(a,b){return a.startsAt-b.startsAt})};
G.live=function(){var n=S.now();return G.express(1).concat(G.matches(n-4*3600e3,n)).filter(function(m){return G.state(m,n).st==='live'})};
G.next=function(k){var n=S.now(),r=G.real();return G.express(3).concat(G.matches(n,n+(r?8:3)*D)).filter(function(m){return m.startsAt>n&&G.state(m,n).st==='scheduled'}).sort(function(a,b){return a.startsAt-b.startsAt}).slice(0,k||20)};
// --- défis
G.all=function(){var o=S.all('challenge');for(var k in S.shared)o.push(S.shared[k]);if(G.cloud())for(k in BP.sync.seen)if(!S.shared[k])o.push(BP.sync.seen[k]);return o};
G.ch=function(id){return S.shared[id]||S.get(id)||(BP.sync&&BP.sync.seen&&BP.sync.seen[id])||null};
G.mine=function(){return S.memo('mine'+G.me(),mine).slice()};function mine(){var me=G.me();return G.all().filter(function(c){return c.creatorId===me||c.creatorId==='moi'||(c.opponents&&(c.opponents[me]||c.opponents.moi))}).sort(function(a,b){return b.createdAt-a.createdAt})}
G.myId=function(c){return S.shared[c.id]?G.me():'moi'};
G.side=function(c){var i=G.myId(c);return c.creatorId===i?'creator':(c.opponents||{})[i]?'opponent':null};
G.res=function(c){return F.state(G.match(c.match.id)||c.match,S.now(),G.over(c.match.id))};
G.phase=function(c){return R.phase(c,G.res(c),S.now())};
// Match fini mais résultat officiel pas encore reçu : le défi n'est plus « en cours » pour le joueur
G.ended=function(c){if(G.phase(c)!=='live')return false;var m=G.match(c.match.id)||c.match,s=G.res(c),n=S.now();return s.st==='finished'||n>m.startsAt+m.dur+(s.label==='Commencé'?15*M:60*M)};
G.playing=function(){return G.engagedList().filter(function(c){return !G.ended(c)})};
G.canReport=function(c){return R.canReport(c,G.res(c),S.now())};
// Défis gagnés ou perdus depuis moins de 7 jours et pas encore découverts, du plus ancien au plus récent
G.nouveaux=function(){return S.memo('nouveaux',function(){var n=S.now();return G.settled().filter(function(c){var p=S.get(G.outcome(c)==='won'?'payout_'+c.id:'n_los'+c.id);return p&&p.at>n-7*D&&!S.get('vu_'+c.id)}).reverse()},1).slice()};
G.outcome=function(c){return R.outcome(c,G.res(c),G.myId(c))};
G.others=function(c){var i=G.myId(c),o=[];if(c.creatorId!==i)o.push(G.person(c.creatorId,c.creatorName));for(var k in c.opponents||{})if(k!==i)o.push(G.person(k,c.opponents[k].name));return o};
G.open=function(){var me=G.me(),n=S.now();return G.all().filter(function(c){return c.status==='open'&&!S.get('hide_'+c.id)&&(c.visibility==='public'||(c.audience||[]).indexOf(me)>=0)&&c.creatorId!==me&&c.creatorId!=='moi'&&!(c.opponents||{})[G.myId(c)]&&c.match.startsAt>n&&(c.type==='multi'?R.count(c)<c.max:!R.count(c))}).sort(function(a,b){return a.match.startsAt-b.match.startsAt})};
G.pickLabel=function(m,p){return {home:m.home.n,away:m.away.n,draw:'Match nul',home_or_draw:m.home.n+' ou Nul',away_or_draw:m.away.n+' ou Nul',not_draw:m.home.n+' ou '+m.away.n}[m.sport==='basketball'?(p==='away_or_draw'?'away':p==='home_or_draw'?'home':p):p]};
// --- argent
G.moves=function(){return S.all('move').sort(function(a,b){return b.at-a.at||b.createdAt-a.createdAt})};
G.balance=function(){return S.memo('solde',function(){return R.balance(S.all('move'))})};
G.engagedList=function(){return G.mine().filter(function(c){return R.engaged(G.phase(c))})};
G.engaged=function(){return G.engagedList().reduce(function(s,c){return s+c.stake},0)};
function move(id,type,amount,label,extra){return S.once(Object.assign({id:id,kind:'move',type:type,amount:amount,label:label,at:S.now(),ref:'BP-'+hash(id)},extra||{}))}
function hash(s){var h=5381,a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',o='';for(var i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;for(i=0;i<6;i++){o+=a[h%32];h=Math.floor(h/32)+i*7919}return o.slice(0,3)+'-'+o.slice(3)}
G.notif=function(id,ic,t,s,cat,go){return S.once({id:'n_'+id,kind:'notif',ic:ic,t:t,s:s,cat:cat,go:go||'',at:S.now(),read:false})};
G.settled=function(){return S.memo('settled',settled,1).slice()};function settled(){return G.mine().filter(function(c){return G.phase(c)==='settled'}).sort(function(a,b){return G.res(b).closeAt-G.res(a).closeAt})}
G.points=function(){return S.all('move').reduce(function(s,m){return s+(m.type==='payout'?150:m.type==='reprise'?-150:0)},0)+S.all('mark').length*50};
G.level=function(){return R.level(G.points())};
G.stats=function(){return S.memo('stats',stats,1)};function stats(){var l=G.settled(),w=l.filter(function(c){return G.outcome(c)==='won'}),net=0,by={},streak=0,best=0,cur=0;l.forEach(function(c){var v=G.net(c);net+=v});l.slice().reverse().forEach(function(c){if(G.outcome(c)==='won'){cur++;best=Math.max(best,cur)}else cur=0});streak=cur;return {n:l.length,w:w.length,rate:l.length?Math.round(w.length*100/l.length):0,net:net,streak:streak,best:best,list:l}}
G.net=function(c){var p=S.recs['payout_'+c.id];return G.outcome(c)==='won'?(p?p.amount-c.stake:R.payout(c,G.myId(c),G.level().bps).gets-c.stake):-c.stake};
// --- contrôles avant de miser
G.excluded=function(){var x=S.all('exclusion').reduce(function(m,e){return Math.max(m,e.until)},0);return x>S.now()?x:0};
G.weekSpent=function(){var n=S.now();return S.all('move').filter(function(m){return m.type==='stake'&&m.at>n-7*D}).reduce(function(s,m){return s-m.amount},0)-S.all('move').filter(function(m){return m.type==='refund'&&m.at>n-7*D}).reduce(function(s,m){return s+m.amount},0)};
G.lossPause=function(){if(!G.set().pause3)return 0;var l=G.settled().slice(0,3);if(l.length<3||!l.every(function(c){return G.outcome(c)==='lost'}))return 0;var u=G.res(l[0]).closeAt+D;return u>S.now()?u:0};
G.check=function(stake){var s=G.set();if(G.cloud()&&BP.sync.blocked)return {k:'susp',t:'Ton compte est suspendu par l’administrateur. Tu ne peux plus lancer ni relever de défi.'};if(G.excluded())return {k:'excl',t:'Tu es en pause de jeu. Aucun défi ni dépôt n’est possible pour le moment.'};if(G.lossPause())return {k:'pause',t:'3 défaites d’affilée : BetPot te propose une pause de 24 h. Reviens un peu plus tard.'};
 if(!Number.isSafeInteger(stake)||stake<R.MIN_STAKE)return {k:'min',t:'La mise minimale est de '+BP.F$(R.MIN_STAKE)+'.'};if(stake>s.perBet)return {k:'lim',t:'Ta limite par défi est de '+BP.F$(s.perBet)+'. Tu peux la changer dans Jeu responsable.'};if(G.weekSpent()+stake>s.perWeek)return {k:'lim',t:'Tu dépasserais ta limite de '+BP.F$(s.perWeek)+' par semaine.'};if(G.balance()<stake)return {k:'solde',t:'Solde insuffisant'};return null};
function snap(m){return {id:m.id,compName:m.compName,sport:m.sport,home:m.home,away:m.away,startsAt:m.startsAt,dur:m.dur,fast:!!m.fast,place:m.place||'',real:!!m.real}}
function stakeMove(c){move('stake_'+c.id,'stake',-c.stake,'Mise · '+c.match.home.n+' vs '+c.match.away.n,{ch:c.id})}
G.create=function(o){var m=G.match(o.matchId),now=S.now();if(!m||m.startsAt<=now)return Promise.reject(Error('Ce match a déjà commencé.'));if(G.state(m,now).st!=='scheduled')return Promise.reject(Error('Ce match est reporté ou annulé.'));var e=G.check(o.stake);if(e)return Promise.reject(Object.assign(Error(e.t),{k:e.k}));
 var c={id:S.rand(8),creatorId:G.cloud()?G.me():'moi',creatorName:G.profile().name,matchId:m.id,match:snap(m),type:o.type||'one',visibility:o.vis||'link',pick:o.pick,stake:o.stake,max:o.type==='multi'?(o.max||10):1,opponents:{},status:'open',createdAt:now,updatedAt:Date.now(),group:o.group||''};
 var fr=S.all('friend').map(function(f){return f.fid}),gr=o.group&&S.get(o.group);c.audience=(o.wanted?[o.wanted]:gr?gr.members:c.visibility==='friends'?fr:[]).slice(0,50);if(o.wanted)c.wanted=o.wanted;
 if(G.cloud())return BP.sync.createChallenge(c).then(function(){S.shared[c.id]=c;stakeMove(c);S.once({id:'mark_c_'+c.id,kind:'mark'});S.commit();return c});
 c.kind='challenge';c.botAt=now+(15+Math.random()*25)*1e3;S.put(c,true);stakeMove(c);S.once({id:'mark_c_'+c.id,kind:'mark'});S.commit();return Promise.resolve(c)};
G.accept=function(c){var now=S.now();var vm=F.byId(c.match.id);if(c.status!=='open'||c.match.startsAt<=now||(vm&&vm.real&&G.state(vm,now).st!=='scheduled'))return Promise.reject(Error('Trop tard : le match a commencé ou le défi est fermé.'));if(G.side(c)||c.creatorId===G.me())return Promise.reject(Error('Tu participes déjà à ce défi.'));if(R.count(c)>=c.max)return Promise.reject(Error('Ce défi a déjà été relevé.'));var e=G.check(c.stake);if(e)return Promise.reject(Object.assign(Error(e.t),{k:e.k}));
 var shared=c.kind!=='challenge';
 if(shared)return BP.sync.join(c.id).then(function(x){S.shared[c.id]=x;stakeMove(x);S.once({id:'mark_a_'+c.id,kind:'mark'});S.commit();return x});
 var o=Object.assign({},c.opponents);o.moi={name:G.profile().name,at:now};c=S.put({id:c.id,opponents:o},true);stakeMove(c);S.once({id:'mark_a_'+c.id,kind:'mark'});S.commit();return Promise.resolve(c)};
function upd(c,o){if(c.kind==='challenge'){S.put(Object.assign({id:c.id},o));G.tick();return Promise.resolve()}return BP.sync.updateChallenge(c.id,o).then(function(){Object.assign(S.shared[c.id],o);G.tick()})}
G.withdrawCh=function(c){if(!R.canCancel(c,S.now())||R.count(c))return Promise.reject(Error('Ce défi ne peut plus être retiré.'));return upd(c,{status:'cancelled',cancelledAt:S.now()})};
G.askCancel=function(c,why){if(!R.canCancel(c,S.now()))return Promise.reject(Error('Le match a commencé : plus d’annulation possible.'));var q={by:G.myId(c),reason:why,at:S.now(),status:'pending'};return upd(c,{cancelReq:q})};
G.answerCancel=function(c,yes){if(!R.canCancel(c,S.now()))return Promise.reject(Error('Le match a commencé : la demande a expiré.'));return upd(c,yes?{status:'cancelled',cancelledAt:S.now(),cancelReq:Object.assign({},c.cancelReq,{status:'accepted'})}:{cancelReq:Object.assign({},c.cancelReq,{status:'refused'})})};
G.dispute=function(c,why,note){if(!G.canReport(c))return Promise.reject(Error('La période de signalement est terminée.'));return upd(c,{dispute:{by:G.myId(c),reason:why,note:note||'',at:S.now(),status:'open'}})};
G.decide=function(c,st){return upd(c,{dispute:Object.assign({},c.dispute,{status:st,doneAt:S.now()})})};
G.refuse=function(c){S.put({id:'hide_'+c.id,kind:'hide'});return Promise.resolve()};
// --- dépôts et retraits simulés
G.METHODS={orange:['Orange Money','phone','Dépôt instantané'],mpesa:['M-Pesa','phone','Dépôt instantané'],airtel:['Airtel Money','phone','Dépôt instantané'],carte:['Carte bancaire','card','Visa, Mastercard']};
G.deposit=function(amount,method,fail){if(G.excluded())throw Error('Dépôt impossible pendant ta pause.');if(!Number.isSafeInteger(amount)||amount<100||amount>1000000)throw Error('Choisis un montant entre 100 F et 1 000 000 F.');return S.put({id:'pay_'+S.uid(),kind:'payment',dir:'in',amount:amount,method:method,status:'pending',at:S.now(),fail:!!fail})};
G.withdraw=function(amount,method){if(!Number.isSafeInteger(amount)||amount<500)throw Error('Le retrait minimum est de 500 F.');if(amount>G.balance())throw Error('Ton solde disponible ne suffit pas.');if(G.withdrawn()+amount>R.KYC_LIMIT&&!G.verified())throw Object.assign(Error('Vérifie ton identité pour retirer plus de 50 000 F au total.'),{k:'kyc'});var f=R.withdraw(amount),id='pay_'+S.uid();var p=S.put({id:id,kind:'payment',dir:'out',amount:amount,fee:f.fee,gets:f.gets,method:method,status:'pending',at:S.now()},true);move('out_'+id,'withdraw',-amount,'Retrait '+G.METHODS[method][0],{fee:f.fee,pay:id});S.commit();return p};
G.withdrawn=function(){return S.all('payment').filter(function(p){return p.dir==='out'}).reduce(function(s,p){return s+p.amount},0)};
G.verified=function(){var k=S.get('kyc');return !!(k&&k.doc&&k.selfie)};
G.bonus=function(id,amount,label){if(move('bonus_'+id,'bonus',amount,label))return true};
G.day=function(t){var d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
G.week=function(t){var d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return G.day(d.getTime())};
G.missions=function(){var n=S.now(),d=G.day(n),w=G.week(n);var l=S.all('mark').filter(function(m){return /^mark_c_/.test(m.id)&&G.day(m.createdAt)===d}).length,f=S.all('friend').filter(function(x){return G.day(x.createdAt)===d}).length,v=S.get('watch_'+d)?1:0,g=G.settled().filter(function(c){return G.outcome(c)==='won'&&G.week(G.res(c).closeAt)===w}).length;return [{id:'l'+d,ic:'sword',t:'Lancer 1 défi',v:l,m:1,b:100},{id:'f'+d,ic:'users',t:'Ajouter 1 ami',v:f,m:1,b:200},{id:'v'+d,ic:'eye',t:'Suivre un match en direct',v:v,m:1,b:100},{id:'g'+w,ic:'trophy',t:'Gagner 3 défis',v:g,m:3,b:500,week:true}]};
G.badges=function(){var s=G.stats(),c=G.mine().length,fr=S.all('friend').length;return [['star','Premier défi',c>=1],['trophy','Première victoire',s.w>=1],['flame','Série de 3',s.best>=3],['users','5 amis ajoutés',fr>=5],['crown','Roi du mois',s.n>=5&&s.rate>=80],['medal','10 victoires',s.w>=10],['bolt','Série de 5',s.best>=5],['world','Match du monde',G.mine().some(function(x){var m=G.match(x.match.id);return m&&m.zone==='monde'})],['ball','Supporter du quartier',G.mine().some(function(x){return /Maracana|quartier/i.test(x.match.compName)})],['target','25 défis',c>=25],['shield','Identité vérifiée',G.verified()],['heart','Limites réglées',!!S.get('settings')],['gift','Mission accomplie',S.all('move').some(function(m){return /^bonus_[lfvg]/.test(m.id)})],['sword','Défi à plusieurs',G.mine().some(function(x){return x.type==='multi'})]]};
// --- passage du temps : appelé chaque seconde ; peut être rejoué sans effet double
G.tick=function(){S.rev++;var now=S.now(),before=Object.keys(S.recs).length,ch=false;
 S.all('payment').forEach(function(p){if(p.status!=='pending')return;if(p.dir==='in'&&now>p.at+4000){if(p.fail){S.put({id:p.id,status:'failed'},true)}else{S.put({id:p.id,status:'done',doneAt:now},true);move('in_'+p.id,'deposit',p.amount,'Dépôt '+G.METHODS[p.method][0],{pay:p.id})}ch=true}if(p.dir==='out'&&now>p.at+60e3){S.put({id:p.id,status:'done',doneAt:now},true);G.notif('w'+p.id,'check','Retrait validé',BP.F$(p.gets)+' envoyés sur '+G.METHODS[p.method][0]+' (simulation)','Défis','#/history');ch=true}});
 if(!G.cloud())bots(now);
 G.mine().forEach(function(c){var me=G.myId(c),p=G.phase(c),t=c.match.home.n+' vs '+c.match.away.n,go='#/challenge/'+c.id;
  if(c.kind!=='challenge'||S.recs['stake_'+c.id]||p!=='open')stakeMove(c);
  if(p==='void'&&c.match.real&&!G.over(c.match.id)&&!(BP.sync&&BP.sync.fresh&&navigator.onLine))return; // délai dépassé : on vérifie d'abord en ligne
  if(p==='cancelled'||p==='expired'||p==='void'){if(move('refund_'+c.id,'refund',c.stake,'Remboursement · '+t,{ch:c.id})){if(p==='expired')G.notif('exp'+c.id,'clock','Défi expiré','Ta mise de '+BP.F$(c.stake)+' est remboursée','Défis',go);if(p==='void')G.notif('void'+c.id,'shield','Mise remboursée',t,'Défis',go);if(p==='cancelled'&&c.cancelReq)G.notif('can'+c.id,'undo','Défi annulé',BP.F$(c.stake)+' remboursés','Défis',go)}}
  // remboursé après paiement (signalement accepté, match annulé) : le gain déjà versé est repris
  if(p==='void'){var pa=S.get('payout_'+c.id);if(pa&&move('reprise_'+c.id,'reprise',-pa.amount,'Gain repris · '+t,{ch:c.id}))G.notif('rep'+c.id,'undo','Résultat annulé','Le gain est repris et ta mise est rendue · '+t,'Défis',go)}
  if(p==='settled'&&c.kind!=='challenge'&&!(BP.sync&&BP.sync.fresh))return; // on attend de savoir si un litige est ouvert
  if(p==='settled'){if(G.outcome(c)==='won'){var bps=G.level().bps,x=R.payout(c,me,bps);if(move('payout_'+c.id,'payout',x.gets,'Gain · '+t,{ch:c.id,fee:x.fee,bps:bps,pot:x.pot}))G.notif('win'+c.id,'trophy','Tu as gagné '+BP.F$(x.gets),t,'Défis','#/result/'+c.id)}else G.notif('los'+c.id,'sword','Défi perdu',t,'Défis','#/result/'+c.id)}
  if(c.creatorId===me)Object.keys(c.opponents||{}).forEach(function(k){G.notif('acc'+c.id+k,'sword',G.person(k,c.opponents[k].name).n+' a relevé ton défi',t,'Défis',go)});
  if(c.cancelReq&&c.cancelReq.status==='pending'&&c.cancelReq.by!==me&&now<c.match.startsAt)G.notif('req'+c.id+c.cancelReq.at,'undo','Demande d’annulation',t,'Défis','#/cancel/'+c.id);
  if(G.set().alertStart&&now>c.match.startsAt-3600e3&&now<c.match.startsAt&&R.count(c))G.notif('h1'+c.id,'clock','Coup d’envoi proche',t+' · '+BP.hm(c.match.startsAt),'Matchs','#/match/'+c.match.id)});
 var s=G.set(),fo=S.all('follow').map(function(f){return f.k});if(fo.length&&(s.alertStart||s.alertGoals))G.matches(now-3*3600e3,now+3600e3).forEach(function(m){if(fo.indexOf(m.home.k)<0&&fo.indexOf(m.away.k)<0&&fo.indexOf(m.comp)<0)return;var x=G.state(m),t=m.home.n+' vs '+m.away.n;if(s.alertStart&&x.st==='scheduled')G.notif('fs'+m.id,'clock','Match dans moins d’une heure',t+' · '+BP.hm(m.startsAt),'Matchs','#/match/'+m.id);if(s.alertGoals&&x.st==='finished'&&x.h!=null)G.notif('ff'+m.id,'trophy','Résultat final : '+x.h+' – '+x.a,t,'Matchs','#/match/'+m.id)});
 if(G.cloud())G.open().forEach(function(c){if((c.audience||[]).indexOf(G.me())>=0)G.notif('inv'+c.id,'sword',c.creatorName+' te défie',c.match.home.n+' vs '+c.match.away.n+' · '+BP.F$(c.stake),'Défis','#/challenge/'+c.id)});
 G.missions().forEach(function(m){if(m.v>=m.m)if(G.bonus(m.id,m.b,'Mission · '+m.t))G.notif('mi'+m.id,'gift','Mission accomplie : + '+BP.F$(m.b),m.t,'Défis','#/missions')});
 if(Object.keys(S.recs).length!==before||ch)S.commit()};
// --- amis fictifs du mode démo : ils proposent, relèvent et répondent
function bots(now){if(!S.get('profile'))return;var pub=G.open().filter(function(c){return c.bot});
 if(pub.length<4){var ids=Object.keys(BOTS),c=G.next(8),used=pub.map(function(x){return x.match.id});var m=c.filter(function(x){return used.indexOf(x.id)<0&&x.startsAt>now+90e3})[0];if(m){var r=F.rnd(m.id+now),b=ids[Math.floor(r()*ids.length)],pk=m.sport==='basketball'?['home','away'][Math.floor(r()*2)]:['home','away','home','draw'][Math.floor(r()*4)];S.put({id:'B'+S.rand(7),kind:'challenge',bot:true,creatorId:b,creatorName:BOTS[b][0],matchId:m.id,match:snap(m),type:'one',visibility:'public',pick:pk,stake:[500,1000,2000,5000][Math.floor(r()*4)],max:1,opponents:{},status:'open',createdAt:now},true);S.save()}}
 S.all('challenge').forEach(function(c){
  if(c.bot&&c.match.startsAt<now&&!(c.opponents||{}).moi){S.put({id:c.id,deleted:true},true);return}
  if(c.creatorId==='moi'&&c.status==='open'&&c.botAt&&now<c.match.startsAt&&now>c.botAt&&R.count(c)<Math.min(c.max,5)){var o=Object.assign({},c.opponents),free=Object.keys(BOTS).filter(function(k){return !o[k]&&k!==c.skip});if((c.audience||[]).length)free=c.audience.filter(function(k){return BOTS[k]&&!o[k]});if(!free.length){S.put({id:c.id,botAt:now+9e8},true);return}o[free[Math.floor(Math.random()*free.length)]]={at:now};S.put({id:c.id,opponents:o,botAt:now+20e3},true);S.commit()}
  if(c.cancelReq&&c.cancelReq.status==='pending'&&c.cancelReq.by==='moi'&&now>c.cancelReq.at+8e3&&now<c.match.startsAt)G.answerCancel(c,true)})}
G.start=function(p){p.code=p.code||(G.initials(p.name)+S.rand(5)).toUpperCase().replace(/[^A-Z0-9]/g,'X');S.put(Object.assign({id:'profile',kind:'profile',since:S.now()},p),true);move('welcome','bonus',10000,'Solde de départ (argent fictif)');S.commit();G.tick()};
BP.G=G;
})();
