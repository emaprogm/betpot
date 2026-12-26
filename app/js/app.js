// Navigation, gestes, formulaires, thème, passage du temps.
(function(){
var U=BP.U,G=BP.G,S=BP.S,R=BP.R,X=BP.X,st=X.st,A={},app=BP.app={},root=document.getElementById('app'),main,cur='',last='',stack=[],T=window.__TAURI__,busy=false;
var android=/Android/i.test(navigator.userAgent);app.device=android?'Mon téléphone':/Mobi/i.test(navigator.userAgent)?'Mon téléphone':'Mon ordinateur';
var HIDE={st:1,get:1,draft:1,pick:1,code:1,friends_:1,requests_:1,splash:1},OPEN={welcome:1,tuto:1,signup:1,login:1,forgot:1,expired:1,legal:1,sync:1,backup:1};
// --- messages
BP.toast=function(t){var o=document.querySelector('.toast');if(o)o.remove();var d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},3600)};
BP.ask=function(t,p,ok,pw){return new Promise(function(res){var m=document.createElement('div');m.className='modal';m.innerHTML='<div role="dialog" aria-modal="true">'+U.h2(t)+U.txt(p)+(pw?U.field('Mot de passe','pw','',{type:'password',ac:'current-password'}):'')+U.btn(ok||'Continuer',{ok:1})+U.btn('Annuler',{no:1},'contour')+'</div>';var f=document.activeElement;function end(v){document.removeEventListener('keydown',k,true);m.remove();f&&f.focus&&f.focus();res(v)}function k(e){if(e.key==='Escape'){e.stopPropagation();end(null)}}m.addEventListener('click',function(e){if(e.target===m||e.target.closest('[data-no]'))end(null);else if(e.target.closest('[data-ok]'))end(pw?m.querySelector('input').value:true)});document.addEventListener('keydown',k,true);document.body.appendChild(m);(m.querySelector('input')||m.querySelector('button')).focus()})};
// --- navigation
function route(){var h=(location.hash||'#/').slice(2).split('/').map(decodeURIComponent);return {n:h[0]||'home',a:h[1],b:h[2]}}
function go(h,rep){if(h===location.hash){app.render(true);return}if(rep)location.replace(h);else location.hash=h}app.go=go;
app.back=function(){if(document.querySelector('.modal')){document.querySelector('.modal [data-no]').click();return}if(stack.length>1)history.back();else go('#/home',true)};
window.addEventListener('hashchange',function(){var h=location.hash,n=stack.length;retour=n>1&&stack[n-2]===h;if(retour)stack.pop();else if(app.rep){stack[n-1]=h}else stack.push(h);app.rep=false;
 var r=route();if(cur&&route0.n==='notifs'&&r.n!=='notifs')readAll();if(r.n!=='pin')st.pin1=null;if(r.n!=='new-group'){st.gm=null;st.gn=undefined}route0=r;app.render(true)});
var route0=route();
function readAll(){var c=0;S.all('notif').forEach(function(n){if(!n.read){S.put({id:n.id,read:true},true);c++}});if(c)S.commit()}
function rail(){var l=G.live().concat(G.next(3)).slice(0,2),m=G.playing().slice(0,4);return '<aside class="rail" aria-label="En bref"><div class="dark"><small>Solde disponible</small><span class="solde" style="font-size:32px;line-height:40px">'+(st.hide?'••••••':U.f(G.balance()))+'</span><div class="chips"><button class="pil" data-go="#/deposit">Déposer</button><button class="pil b" data-go="#/withdraw">Retirer</button></div></div>'+U.h2('Mes défis en cours')+(m.length?U.card(m.map(function(c){return U.row(U.ico('sword',1),X.vs(c),BP.F$(c.stake),U.ic('chev'),{go:'#/challenge/'+c.id})})):U.card(U.txt('Aucun pour l’instant.')))+U.h2('Matchs')+l.map(function(x){return U.match(x,G.state(x),'#/match/'+x.id)}).join('')+'</aside>'}
// --- mise à jour douce : seuls les morceaux qui changent sont touchés, le reste de l'écran ne bouge pas
function fondre(a,b,neuf){var i,x,A1=a.attributes,B1=b.attributes;
 for(i=A1.length-1;i>=0;i--)if(!b.hasAttribute(A1[i].name))a.removeAttribute(A1[i].name);
 for(i=0;i<B1.length;i++){x=B1[i];if(a.getAttribute(x.name)!==x.value){a.setAttribute(x.name,x.value);if(x.name==='value'&&a.nodeName==='INPUT'&&a.type!=='checkbox')ecrire(a,x.value)}}
 if(a.nodeName==='TEXTAREA')return;if(a.nodeName==='SELECT'){x=a.value;if(a.innerHTML!==b.innerHTML){a.innerHTML=b.innerHTML;a.value=x;if(a.selectedIndex<0)a.selectedIndex=0}return}
 if(a.nodeName==='INPUT'&&a.dataset.live&&a.value!==(b.getAttribute('value')||''))ecrire(a,b.getAttribute('value')||'');
 if(neuf&&a.nodeName==='MAIN'){a.replaceChildren.apply(a,Array.prototype.slice.call(b.childNodes));return}
 var p=a.firstChild,q=b.firstChild,s,t;while(q){t=q.nextSibling;if(!p)a.appendChild(q);else{s=p.nextSibling;if(p.nodeType!==q.nodeType||p.nodeName!==q.nodeName||(p.nodeType===1&&(p.dataset.k!==q.dataset.k||p.name!==q.name)))a.replaceChild(q,p);else if(p.nodeType===1)fondre(p,q,neuf);else if(p.nodeValue!==q.nodeValue)p.nodeValue=q.nodeValue;p=s}q=t}
 while(p){s=p.nextSibling;p.remove();p=s}}
// change un champ sans déplacer le curseur
function ecrire(i,v){var d=null;if(i===document.activeElement)try{d=i.value.length-i.selectionEnd}catch(e){}i.value=v;if(d!==null)try{var p=Math.max(0,v.length-d);i.setSelectionRange(p,p)}catch(e){}}
// le menu de gauche et la colonne de droite ne sont préparés que sur un grand écran
var large=matchMedia('(min-width:900px)'),tresLarge=matchMedia('(min-width:1180px)');[large,tresLarge].forEach(function(q){q.addEventListener('change',function(){app.bientot()})});
var calme=matchMedia('(prefers-reduced-motion:reduce)'),moule=document.createElement('template'),doigt=0,retour=false;
function entrer(){var b=root.querySelector('main>.body');if(!b||!b.animate||calme.matches)return;b.animate([{opacity:.2,transform:'translateX('+(retour?-16:16)+'px)'},{opacity:1,transform:'none'}],{duration:190,easing:'cubic-bezier(.2,.7,.3,1)'})}
// tant que le doigt est posé, l'écran ne change pas : sinon un appui pouvait se perdre ou tomber à côté
document.addEventListener('pointerdown',function(){doigt=Date.now()},true);['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){if(doigt){doigt=0;app.bientot()}},true)});
app.bientot=function(){if(!app.w)app.w=setTimeout(function(){app.w=0;app.render()},30)};
app.render=function(fresh){if(!app.ready)return;if(!fresh&&doigt&&Date.now()-doigt<1500)return;var r=route(),n=r.n==='code'?'entercode':r.n,p;
 if(!S.get('profile')&&!OPEN[n]){if(BP.sync.user&&!BP.sync.fresh&&BP.sync.status!=='offline')p={html:'<div class="body">'+['60px','150px','92px','92px','200px'].map(function(h){return '<div class="sq" style="height:'+h+'"></div>'}).join('')+U.txt('Récupération de tes données…','c')+'</div>'};else if(BP.sync.user){n='signup2'}else{go('#/welcome',true);return}}
 if(!p)try{p=n==='signup2'?finish():X[n]&&!HIDE[n]?X[n](r.a,r.b):X.nf()}catch(e){console.error(e);p=U.page(U.head('BetPot'),U.big('alert','Un souci est survenu','Tes données sont intactes. Reviens à l’accueil.',1)+U.txt(String(e.message||e),'c')+U.btn('Retour à l’accueil',{go:'#/home'}))}
 var nav=p.nav,side=!p.full&&S.get('profile')&&!OPEN[n],id=side?(n==='wallet'?'wallet':/friend|group|ranking|requests/.test(n)&&n!=='friends-ch'?'friends':/tourn|champs|team/.test(n)?'tour':nav||''):'';
 var h='<div class="shell '+(nav?'nav-on ':'')+(side?'avec-rail ':'seul ')+(p.cls==='splash'?'':p.cls||'')+'">'+(side&&large.matches?U.side(id):'')+'<main class="'+(p.full?'plein':'')+(p.cls==='splash'?' splash':'')+'">'+p.html+'</main>'+(side&&tresLarge.matches?rail():'')+(nav?U.nav(nav):'')+'</div>';
 if(h===last&&!fresh)return;var act=document.activeElement,fk=!fresh&&act&&act.nodeName==='BUTTON'&&root.contains(act)&&act.outerHTML.slice(0,160);
 var et=!fresh&&root.querySelector('.err-t[role=alert]');et=et&&et.textContent;last=h;moule.innerHTML=h;var neuve=moule.content.firstChild;if(root.firstElementChild)fondre(root.firstElementChild,neuve,fresh);else root.appendChild(neuve);
 if(et){var ne=root.querySelector('.err-t[role=alert]');if(ne&&!ne.textContent)ne.textContent=et}
 if(fresh){window.scrollTo(0,0);var t=root.querySelector('main h1,main h2');document.title=(t?t.textContent+' · ':'')+'BetPot';entrer();retour=false}
 else if(fk&&document.activeElement.outerHTML.slice(0,160)!==fk){var f=[].filter.call(root.querySelectorAll('button'),function(b){return b.outerHTML.slice(0,160)===fk})[0];if(f)f.focus({preventScroll:true})}
 var on=root.querySelector('.scroll .on');if(fresh&&on&&on.offsetLeft>260)on.parentNode.scrollLeft=on.offsetLeft-60;cur=r.n};
function finish(){return U.page(U.head('Dernière étape'),'<form data-form="finish" class="body" style="padding:0">'+U.h2('Comment t’appelles-tu ?')+U.field('Nom complet','name','',{ph:'Laurent Dupont',max:40,cap:'words'})+'<p class="err-t" role="alert"></p><div class="sp"></div>'+U.btn('Terminer',{act:'finish'})+'</form>')}
// --- gestes
root.addEventListener('click',function(ev){var b=ev.target.closest('[data-go],[data-act]');if(!b||!root.contains(b)||b.disabled)return;if(b.dataset.go){ev.preventDefault();app.rep=b.dataset.rep?true:false;if(b.dataset.go===location.hash)app.rep=false;go(b.dataset.go,!!b.dataset.rep);return}var f=A[b.dataset.act];ev.preventDefault();if(f)run(f,b.dataset,b.closest('form'),b)});
root.addEventListener('submit',function(ev){ev.preventDefault();var b=ev.target.querySelector('.btn[data-act]');if(b)b.click()});
root.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.matches('input')){var f=ev.target.closest('form'),b=f&&f.querySelector('.btn[data-act]');if(b){ev.preventDefault();b.click()}}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!document.querySelector('.modal')&&stack.length>1)app.back()});
function err(t,form){var p=root.querySelector('.err-t');if(p){p.textContent=t;p.scrollIntoView({block:'center'})}else BP.toast(t)}
function run(f,d,form,b){if(busy)return;var v={},r;if(form)form.querySelectorAll('[name]').forEach(function(i){v[i.name]=i.type==='checkbox'?i.checked:i.value.trim()});var p=root.querySelector('.err-t');if(p)p.textContent='';
 function ko(e){if(e.k==='net'&&!p){go('#/offline');return}if(e.k==='solde'){err('Solde insuffisant : il te reste '+BP.F$(G.balance())+'. Dépose un montant fictif depuis le portefeuille.');return}err(e.message||String(e))}
 try{r=f(d,v,form)}catch(e){ko(e);return}
 if(r&&r.then){busy=true;b.disabled=true;var o=b.textContent;if(b.classList.contains('btn'))b.textContent='Un instant…';function libre(){busy=false;if(b.isConnected){b.disabled=false;if(b.textContent==='Un instant…')b.textContent=o}}r.then(function(){libre();app.render()},function(e){libre();ko(e)})}else app.render()}
function rep(h){app.rep=true;go(h,true)}
function no(t){throw Error(t)}
A.back=function(){app.back()};A.noop=function(){};
['homeF','mt','ms','cq','cf','of','hf','nf','ch','lg','cd','mm','ss','sp','sst','rk','gm6','wm','why','dw','ex','faq0','faq1','faq2','faq3','faq4'].forEach(function(k){A[k]=function(d){st[k]=d.v;st.hn=60}});
A.dep=function(d){st.dep=+d.v};A.wd=function(d){st.wd=+d.v};A.more=function(){st.hn=(st.hn||60)+100};
A.hide=function(){st.hide=!st.hide;S.write('betpot:hide',st.hide)};
function dr(){return st.draft}
A.pick=function(d){dr().pick=d.v;if(d.v==='draw')dr().nul=false};A.nul=function(){dr().nul=!dr().nul};A.stake=function(d){dr().stake=+d.v};A.type=function(d){dr().type=d.v};A.vis=function(d){dr().vis=d.v};A.max=function(d){dr().max=+d.v};A.pub=function(){dr().vis=dr().vis==='public'?'link':'public'};
root.addEventListener('input',function(ev){var i=ev.target;if(!i.dataset.live)return;var n=i.name,v=i.value;if(n==='stake')dr().stake=int(v);else if(n==='amount'){if(route().n==='deposit')st.dep=int(v);else st.wd=int(v)}else if(n==='name')st.gn=v;else st[n]=v;app.render()});
root.addEventListener('change',function(ev){if(ev.target.name==='match')st.tm=ev.target.value});
function int(v){var n=parseInt(String(v).replace(/\D/g,''),10);return n||0}
// --- compte
function name(v){var n=v.replace(/\s+/g,' ');if(n.length<2)no('Écris ton nom (2 lettres au minimum).');return n}
function handle(n){return '@'+(n.normalize('NFD').replace(/[^a-zA-Z0-9 ]/g,'').trim().toLowerCase().split(' ')[0]||'joueur').slice(0,12)+'_'+S.rand(3).toLowerCase()}
function mailok(m){if(!/^\S+@\S+\.\S+$/.test(m))no('Écris une adresse e-mail valide.');return m}
function pwok(p){if(p.length<8||!/[A-ZÀ-Þ]/.test(p)||!/\d/.test(p))no('Mot de passe : 8 caractères minimum, avec une majuscule et un chiffre.');return p}
A.signup=function(d,v){var n=name(v.name),c='email' in v;if(c){mailok(v.email);pwok(v.pass)}if(!v.ok)no('Confirme que tu as 18 ans ou plus pour continuer.');if(!c){G.start({name:n,handle:handle(n),phone:v.phone||''});home();return}return BP.sync.signUp(n,v.email,v.pass).then(function(){return until(function(){return BP.sync.fresh},9e3)}).then(function(){if(!S.get('profile'))G.start({name:n,handle:handle(n),phone:''});home()})};
function home(){stack=['#/home'];app.rep=true;go('#/home',true)}
function until(f,ms){var t=Date.now();return new Promise(function(ok){(function l(){if(f()||Date.now()-t>ms)ok();else setTimeout(l,100)})()})}
A.finish=function(d,v){var n=name(v.name);G.start({name:n,handle:handle(n),phone:''});home()};
A.login=function(d,v){mailok(v.email);if(!v.pass)no('Écris ton mot de passe.');return BP.sync.signIn(v.email,v.pass).then(function(){return until(function(){return BP.sync.fresh},9e3)}).then(home)};
A.forgot=function(d,v){mailok(v.email);return BP.sync.forgot(v.email).then(function(){BP.toast('Si un compte existe, l’e-mail est parti. Regarde aussi les indésirables.');app.back()})};
A.password=function(d,v){pwok(v.pass);if(v.pass!==v.pass2)no('Les deux nouveaux mots de passe sont différents.');return BP.sync.password(v.old,v.pass).then(function(){BP.toast('Mot de passe changé.');app.back()})};
A.logout=function(){return BP.sync.signOut(false).then(function(){stack=[];rep('#/welcome')})};
A.logoutwipe=function(){return BP.ask('Effacer cet appareil ?','La copie de tes données sera effacée ici. Elle reste sur ton compte en ligne.','Effacer et se déconnecter').then(function(y){if(y)return BP.sync.signOut(true).then(function(){rep('#/welcome')})})};
A.delete=function(){return BP.ask('Supprimer définitivement ?','Il n’y a pas de retour en arrière.','Supprimer mon compte',G.cloud()).then(function(y){if(y===null)return;if(G.cloud())return BP.sync.remove(y).then(function(){rep('#/welcome')});S.wipe();localStorage.removeItem('betpot:secours:local');rep('#/welcome')})};
A.edit=function(d,v){var n=name(v.name),h=v.handle.toLowerCase();if(h[0]!=='@')h='@'+h;if(!/^@[a-z0-9_.]{3,19}$/.test(h))no('Pseudo : 3 à 19 lettres sans accent, chiffres, point ou tiret bas.');function ok(){S.put({id:'profile',name:n,handle:h,phone:v.phone});BP.toast('Profil enregistré.');app.back()}if(G.cloud()&&h!==G.profile().handle&&navigator.onLine)return BP.sync.taken(h).then(function(t){if(t)no('Ce pseudo est déjà pris.');ok()});ok()};
A.set=function(d){var o={};o[d.k]=!G.set()[d.k];G.setting(o)};
A.theme=function(d){G.setting({theme:d.v});theme()};
A.limits=function(d,v){var a=int(v.perBet),b=int(v.perWeek);if(a<100||b<a)no('La limite par défi doit être d’au moins 100 F, et la limite par semaine au moins égale.');G.setting({perBet:a,perWeek:b});BP.toast('Limites enregistrées.')};
A.exclude=function(){var n=+(st.ex===undefined?30:st.ex);return BP.ask('Confirmer la pause ?',(n?'Pendant '+(n===180?'6 mois':n+' jours'):'Définitivement')+', tu ne pourras ni miser ni déposer. Impossible d’annuler avant la fin.','Confirmer ma pause').then(function(y){if(y)S.put({id:'excl_'+S.uid(),kind:'exclusion',until:n?S.now()+n*864e5:4.1e12})})};
// --- argent
A.deposit=function(d,v){var p=G.deposit(int(v.amount),d.m,st.failNext);st.failNext=false;rep('#/pay/'+p.id)};
A.failnext=function(){st.failNext=!st.failNext};
A.withdraw=function(d,v){var a=int(v.amount);if(a<500)no('Le retrait minimum est de 500 F.');if(a>G.balance())no('Ton solde disponible ne suffit pas.');if(G.withdrawn()+a>R.KYC_LIMIT&&!G.verified()){BP.toast('Au-delà de 50 000 F retirés, vérifie d’abord ton identité.');go('#/kyc');return}st.pend={a:a,m:st.wm||'mpesa'};st.pinMode='check';go('#/pin')};
A.newpin=function(){st.pend=null;st.pinMode=S.get('pin')?'old':'set';go('#/pin')};
function hash(p,salt){return crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:150000,hash:'SHA-256'},k,256)}).then(function(b){return btoa(String.fromCharCode.apply(0,new Uint8Array(b)))})}
A.pin=function(d,v,f){var p=v.pin,k=S.get('pin'),i=f.querySelector('input');i.value='';if(!/^\d{4}$/.test(p))no('Il faut 4 chiffres.');
 if(!k||st.pinMode==='set'){if(!st.pin1){st.pin1=p;return}if(st.pin1!==p){st.pin1=null;app.render();no('Les deux codes sont différents. Recommence.')}st.pin1=null;var salt=S.rand(16);return hash(p,salt).then(function(h){S.put({id:'pin',kind:'pin',salt:salt,h:h});st.pinMode='check';if(st.pend)pay();else{BP.toast('Code PIN enregistré.');app.back()}})}
 var w=S.read('betpot:pin:'+S.space,{n:0,t:0});if(w.t>Date.now())no('Trop d’essais. Réessaie dans '+U.dans(w.t-Date.now())+'.');
 return hash(p,k.salt).then(function(h){if(h!==k.h){w.n++;if(w.n>=5){w={n:0,t:Date.now()+3e5}}S.write('betpot:pin:'+S.space,w);no(w.t>Date.now()?'Trop d’essais. Réessaie dans 5 minutes.':'Code incorrect. Il reste '+(5-w.n)+' essai'+(w.n<4?'s':'')+'.')}S.write('betpot:pin:'+S.space,{n:0,t:0});if(st.pinMode==='old'){st.pinMode='set';return}pay()})};
function pay(){if(!st.pend){app.back();return}var q=st.pend;st.pend=null;var p=G.withdraw(q.a,q.m);st.wd=undefined;rep('#/pay/'+p.id)}
A.kyc=function(){var k=S.get('kyc')||{};S.put(k.doc?{id:'kyc',selfie:true}:{id:'kyc',kind:'kyc',doc:true})};
// --- défis
A.create=function(){var d=dr(),m=G.match(d.matchId);return G.create({matchId:d.matchId,pick:X.pick(d),stake:d.stake,type:d.type,vis:d.vis,max:d.max,wanted:d.wanted,group:d.group}).then(function(c){st.draft=null;st.wanted='';st.group='';st.cf='wait';rep('#/shared/'+c.id)})};
A.accept=function(d){return G.accept(G.ch(d.id)).then(function(){st.cf='run';BP.toast('Défi relevé ! Ta mise est bloquée.');rep('#/challenge/'+d.id)})};
A.refuse=function(d){return G.refuse(G.ch(d.id)).then(function(){BP.toast('Défi refusé.');app.back()})};
A.withdrawCh=function(d){return BP.ask('Retirer ton défi ?','Ta mise te revient en entier.','Retirer mon défi').then(function(y){if(y)return G.withdrawCh(G.ch(d.id))})};
A.askCancel=function(d){return G.askCancel(G.ch(d.id),st.why||'Je me suis trompé de match').then(function(){BP.toast('Demande envoyée.');rep('#/challenge/'+d.id)})};
A.ansCancel=function(d){return G.answerCancel(G.ch(d.id),d.v==='1').then(function(){rep('#/challenge/'+d.id)})};
A.vu=function(d){S.put({id:'vu_'+d.id,kind:'vu'});if(route().n==='challenges'&&!G.victoires().length)st.cf='done';app.render(true)};
A.vutout=function(){G.victoires().forEach(function(c){S.put({id:'vu_'+c.id,kind:'vu'},true)});S.commit();st.cf='done';app.render(true)};
A.dispute=function(d){return G.dispute(G.ch(d.id),st.dw||'Le score est incorrect').then(function(){rep('#/track/'+d.id)})};
A.decide=function(d){return G.decide(G.ch(d.id),d.v)};
A.again=function(d){var c=G.ch(d.id),m=G.next(40).filter(function(x){return x.sport===c.match.sport&&x.startsAt>S.now()+12e4})[0],me=G.side(c)==='creator';if(!m)no('Aucun match à venir.');X.draft(m.id);Object.assign(st.draft,{stake:c.stake,type:me?c.type:'one',max:me?c.max:10,pick:me&&!/draw/.test(c.pick)?c.pick:'home'});go('#/create/'+m.id)};
A.rematch=function(d){var o=G.others(G.ch(d.id))[0];st.wanted=o&&(o.bot||S.get('f_'+o.id))?o.id:'';st.draft=null;go('#/choose')};
A.challengeFriend=function(d){st.wanted=d.id;st.draft=null;go('#/choose')};
A.challengeGroup=function(d){st.group=d.id;st.wanted='';st.draft=null;go('#/choose')};
A.code=function(d,v){var li=lire(v.code);if(li&&li.c)v.code=li.c;var c=v.code.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==8)no('Le code contient 8 lettres ou chiffres.');if(G.ch(c)){go('#/challenge/'+c);return}if(!G.cloud())no('Aucun défi avec ce code sur cet appareil.');return BP.sync.find(c).then(function(x){if(!x)no('Aucun défi avec ce code. Vérifie chaque caractère.');go('#/challenge/'+c)})};
A.score=function(d,v){var h=+v.h,a=+v.a,m=G.match(v.match)||(G.mine().filter(function(c){return c.match.id===v.match})[0]||{}).match;if(!/^\d+$/.test(v.h)||!/^\d+$/.test(v.a))no('Écris deux scores.');if(m&&m.sport==='basketball'&&h===a)no('Un match de basket ne finit pas à égalité.');return res(v.match,{h:h,a:a,final:true,void:false,closeAt:S.now()}).then(function(){BP.toast('Score enregistré : '+h+' – '+a)})};
A.voidmatch=function(d,v){return res(v.match,{h:0,a:0,final:true,void:true,closeAt:S.now()}).then(function(){BP.toast('Match annulé, mises remboursées.')})};
function res(id,o){if(G.cloud())return BP.sync.score(id,o);S.put(Object.assign({id:'res_'+id,kind:'result'},o));G.tick();return Promise.resolve()}
// --- amis et groupes
A.addfriend=function(d,v){var h=v.handle.toLowerCase();if(h[0]!=='@')h='@'+h;if(h.length<4)no('Écris un pseudo.');if(G.cloud())return BP.sync.addFriend(h).then(function(o){BP.toast('Demande envoyée à '+o.name+'.');app.back()});var k=Object.keys(G.BOTS).filter(function(k){return G.BOTS[k][3]===h})[0];if(!k)no('Aucun joueur fictif avec ce pseudo. Choisis dans la liste ci-dessous.');A.addbot({id:k})};
A.addbot=function(d){var p=G.person(d.id);S.put({id:'f_'+d.id,kind:'friend',fid:d.id,name:p.n,handle:p.h});G.tick();BP.toast(p.n+' est dans tes amis.')};
A.accfriend=function(d){if(G.cloud())return BP.sync.answerFriend(d.id,true);A.addbot(d)};A.reffriend=function(d){if(G.cloud())return BP.sync.answerFriend(d.id,false);S.put({id:'nof_'+d.id,kind:'hide'})};
A.unfriend=function(d){return BP.ask('Retirer cet ami ?','Vos défis en cours continuent.','Retirer').then(function(y){if(!y)return;function ok(){S.del('f_'+d.id);app.back()}if(G.cloud()&&!G.BOTS[d.id])return BP.sync.answerFriend(d.id,false).then(ok);ok()})};
A.gmember=function(d){var i=st.gm.indexOf(d.id);if(i<0)st.gm.push(d.id);else st.gm.splice(i,1)};
A.group=function(d,v){if(v.name.length<2)no('Donne un nom au groupe.');if(!st.gm.length)no('Choisis au moins un ami.');var n={};st.gm.forEach(function(k){n[k]=G.person(k).n});var id=d.id||'g_'+S.uid();S.put({id:id,kind:'group',name:v.name,members:st.gm.slice(),names:n});rep('#/group/'+id)};
A.delgroup=function(d){return BP.ask('Supprimer ce groupe ?','Les défis déjà lancés ne changent pas.','Supprimer').then(function(y){if(y){S.del(d.id);rep('#/groups')}})};
A.refcode=function(d,v){if(!v.code)no('Écris le code.');return BP.sync.refCode(v.code).then(function(o){S.put({id:'refby',kind:'mark0',by:o.uid});BP.toast('Demande envoyée à '+o.name+'.')})};
A.follow=function(d){var id='fol_'+d.v;if(S.get(id))S.del(id);else S.put({id:id,kind:'follow',k:d.v})};
A.support=function(d,v,f){if(v.text.length<3)no('Écris ta remarque.');S.put({id:'msg_'+S.uid(),kind:'msg',text:v.text});f.reset();f.querySelector('textarea').value='';BP.toast('Remarque enregistrée sur cet appareil.')};
A.delmsg=function(d){S.del(d.id)};
// --- partage, sauvegarde
function copy(t,msg){function old(){var x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}x.remove();if(ok)BP.toast(msg);else BP.toast('Copie impossible. Texte : '+t)}if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(function(){BP.toast(msg)},old);else old()}
function openUrl(u){if(T&&T.opener)T.opener.openUrl(u).catch(function(){BP.toast('Impossible d’ouvrir le lien.')});else window.open(u,'_blank','noopener')}
A.share=function(d){var t,code,c;if(d.kind==='inv'){code=G.profile().code||'';t='Rejoins-moi sur BetPot ! '+(G.cloud()&&code?R.SITE+'#i-'+code+'\n':'')+'Mon code : '+code}else{c=G.ch(d.id);if(!c)return;code=X.code(c);t=d.kind==='win'?'J’ai gagné '+BP.F$(G.net(c))+' (fictifs) sur '+X.vs(c)+' avec BetPot. Qui ose me défier ?'+(c.kind==='challenge'?'':' '+R.SITE):'Je te défie sur '+X.vs(c)+' ('+U.quand(c.match.startsAt)+'), mise '+BP.F$(c.stake)+(c.kind==='challenge'?'. ':' (argent fictif). Relève le défi ici :\n'+app.adresse(c)+'\n')+'Code BetPot : '+code}t=t.replace(/\u00a0/g,' ');
 if(d.to==='code')copy(code,'Code copié : '+code);else if(d.to==='copy')copy(t,'Message copié.');else if(d.to==='whatsapp')openUrl('https://wa.me/?text='+encodeURIComponent(t));else if(d.to==='native'&&navigator.share)navigator.share({text:t}).catch(function(){});else{copy(t,d.to==='native'?'Message copié. Colle-le où tu veux.':'Message copié. Colle-le dans '+(d.to==='facebook'?'Facebook':'Instagram')+'.');if(d.to==='facebook')openUrl('https://www.facebook.com/');if(d.to==='instagram')openUrl('https://www.instagram.com/')}};
A.export=function(){var d=new Date(),n='betpot-sauvegarde-'+d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)+'.json',t=S.export();if(T&&T.dialog&&T.fs)return T.dialog.save({defaultPath:n,filters:[{name:'Sauvegarde BetPot',extensions:['json']}]}).then(function(p){if(p)return T.fs.writeTextFile(p,t).then(function(){BP.toast('Sauvegarde enregistrée.')})}).catch(function(e){throw Error('Sauvegarde impossible : '+(e.message||e))});var u=URL.createObjectURL(new Blob([t],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=n;a.click();setTimeout(function(){URL.revokeObjectURL(u)},5e3);BP.toast('Sauvegarde téléchargée : '+n)};
A.import=function(){var i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.style.display='none';i.id='fichier';document.body.appendChild(i);i.onchange=function(){var f=i.files[0];i.remove();if(!f)return;f.text().then(function(t){var n=S.import(t);theme();G.tick();BP.toast(n?n+' fiches ajoutées ou mises à jour.':'Tout était déjà à jour.');if(S.get('profile')&&OPEN[route().n]&&route().n!=='backup')home();else app.render()}).catch(function(e){BP.toast(e.message)})};i.click()};
A.restore=function(){var b=S.lastBackup();return BP.ask('Reprendre cette sauvegarde ?','Les fiches de la sauvegarde du '+U.quand(b.at)+' sont réunies avec celles d’aujourd’hui. Rien n’est effacé.','Reprendre').then(function(y){if(y){var n=S.import(b.data);BP.toast(n?n+' fiches reprises.':'Tout était déjà là.')}})};
A.syncnow=function(){BP.sync.now()};
// --- liens : « betpot://defi/CODE » ouvert par la page du site, ou l'adresse du site collée à la main
function b64(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
// Le lien porte de quoi afficher l'invitation ; le défi lui-même est toujours relu sur le serveur.
app.adresse=function(c){var m=c.match;return R.SITE+'#'+c.id+'-'+b64(JSON.stringify([G.profile().name.split(' ')[0].slice(0,20),m.home.n,m.away.n,m.startsAt,c.stake]))};
function lire(u){var m=/(?:defi\/|#)([A-Z0-9]{8})(?![A-Z0-9])/i.exec(u);if(m)return {c:m[1].toUpperCase()};m=/(?:invite\/|#i-)([A-Z0-9]{4,12})(?![A-Z0-9])/i.exec(u);return m?{i:m[1].toUpperCase()}:null}app.lire=lire;
var suit=false;
app.lien=function(u){var l=lire(String(u||''));if(!l)return;l.at=Date.now();S.write('betpot:lien',l);app.dit=false;suivre()};
// Le lien attend si la personne doit d'abord créer son compte ou retrouver le réseau
function suivre(){if(suit||!app.ready)return;var l=S.read('betpot:lien',null);if(!l)return;function fini(){localStorage.removeItem('betpot:lien')}
 if(Date.now()-l.at>3*864e5){fini();return}
 function dire(t){if(!app.dit){app.dit=true;BP.toast(t)}}
 if(!G.cloud()){if(l.c&&G.ch(l.c)){fini();go('#/challenge/'+l.c);return}dire(l.c?'Un défi t’attend : crée ton compte ou connecte-toi.':'Crée ton compte pour utiliser le code de ton ami.');if(S.get('profile')&&!l.vu){l.vu=1;S.write('betpot:lien',l);go('#/login')}return}
 if(!BP.sync.fresh||!S.get('profile'))return;
 if(l.i){fini();st.inv=l.i;go('#/referrals');return}
 if(G.ch(l.c)){fini();go('#/challenge/'+l.c);return}
 if(!navigator.onLine){dire('Pas de connexion : le défi s’ouvrira au retour du réseau.');return}
 suit=true;BP.sync.find(l.c).then(function(x){suit=false;fini();if(x)go('#/challenge/'+l.c);else BP.toast('Ce défi n’existe plus.')},function(e){suit=false;if(e.k!=='net')fini();dire(e.message)})}
app.recu=function(){var I=window.__TAURI_INTERNALS__;if(I&&I.invoke)I.invoke('lien_recu').then(function(u){if(u)app.lien(u)}).catch(function(){})};
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')app.recu()});
// --- thème, horloge, démarrage
var mq=matchMedia('(prefers-color-scheme:dark)');function theme(){var t=G.set().theme;t=t==='auto'?(mq.matches?'dark':'light'):t;if(document.documentElement.dataset.theme!==t)document.documentElement.dataset.theme=t}app.theme=theme;mq.addEventListener('change',theme);
var played=0,sec=0;function second(){if(!app.ready)return;if(document.visibilityState==='hidden'&&++sec%15)return; // en arrière-plan : une fois toutes les 15 secondes
 G.tick();suivre();theme();app.render();if(document.visibilityState==='visible')played++;if(played>=3600&&G.set().remind){played=0;BP.ask('Une heure de jeu','Tu joues depuis 60 minutes. C’est peut-être le moment de faire une pause.','Continuer')}}
S.listeners.push(app.bientot);
S.open('local');theme();root.innerHTML='<div class="shell"><main class="splash plein">'+X.splash().html+'</main></div>';
app.marges=function(){var m=window.BetpotMarges;if(!m)return;var r=document.documentElement.style;r.setProperty('--sat',m.haut()+'px');r.setProperty('--sab',m.bas()+'px')};app.marges();
BP.sync.init().then(theme);setTimeout(function(){app.ready=true;stack=[location.hash||'#/home'];if(!location.hash)history.replaceState(null,'','#/home');route0=route();G.tick();app.render(true);app.recu();suivre();setInterval(second,1000)},/[?&]vite/.test(location.search)?0:1100);
})();
