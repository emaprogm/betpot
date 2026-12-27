// Mesure d'utilisation, pour la page « Audience » de BetPot Admin : visites, écrans ouverts, boutons touchés, durée, erreurs.
// Jamais de nom, d'e-mail, de pseudo, de code de défi ni de texte écrit par la personne. Un numéro au hasard par appareil sert à compter les visiteurs.
// Une seule fiche par appareil et par jour, remplacée au fil de la journée. Se coupe dans Confidentialité.
(function(){
var C=window.BETPOT_SYNC,F=C&&C.firebase,page=!!document.documentElement.dataset.page,L='betpot:mesure:',K=L+(page?'p':'a');
function lire(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function garder(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function permis(){if(!page&&window.BP&&BP.G){var non=BP.G.set().mesure===false;if(non)garder(L+'non',1);else if(lire(L+'non'))localStorage.removeItem(L+'non')}return !lire(L+'non')}
if(!F||(navigator.webdriver&&!C.mesureEssai))return;
var ua=navigator.userAgent,pomme=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),os=/Android/.test(ua)?'android':pomme?'iphone':/Windows/.test(ua)?'windows':/Macintosh/.test(ua)?'mac':'autre';
var via=page?'page':window.__TAURI_INTERNALS__?'appli':'navigateur',base=C.emulateur?'http://'+C.emulateur+':8080':'https://firestore.googleapis.com',racine='projects/'+F.projectId+'/databases/(default)/documents';
var id=lire(L+'id'),neuf=!/^[a-z0-9]{16}$/.test(id||'');if(neuf){var b=new Uint8Array(16);crypto.getRandomValues(b);id=Array.prototype.map.call(b,function(x){return 'abcdefghijklmnopqrstuvwxyz012345'[x%32]}).join('');garder(L+'id',id)}
function jour(){return new Date().toISOString().slice(0,10).replace(/-/g,'')}
function fiche(){var d=lire(K),j=jour();if(!d||d.j!==j)d={j:j,neuf:neuf,n:0,s:0,e:0,er:'',ms:0,ec:{},cl:{},h:{}};return d}
function plus(o,k){if(o[k])o[k]++;else if(Object.keys(o).length<60)o[k]=1}
var d,change=false,envoi=0,refus=0,cache=0,depart;
function noter(f){if(!permis())return;d=fiche();f(d);garder(K,d);change=true}
function ecran(){return page?'page':((location.hash||'#/home').slice(2).split(/[/?]/)[0]||'home').replace(/[^a-z0-9-]/g,'').slice(0,20)}
function ouvrir(){noter(function(d){d.n++;plus(d.h,String(new Date().getHours()))})}
function vu(){noter(function(d){plus(d.ec,ecran())})}
// Un bouton est noté par son action (« share-whatsapp »), jamais par son texte
function nom(b){var x=b.dataset,s=x.act?x.act+(x.act==='share'&&x.to?'-'+x.to:''):x.go?'vers-'+(x.go.slice(2).split('/')[0]||'home'):b.id||(b.tagName==='SUMMARY'?'aide':'');return s.replace(/[^\w-]/g,'').slice(0,30)}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-act],[data-go],a[id],summary');if(!b)return;var k=nom(b);if(k&&k!=='noop')noter(function(d){plus(d.cl,ecran()+'>'+k)});if(page&&b.tagName==='A'){clearTimeout(depart);depart=setTimeout(function(){envoyer(true)},Math.max(0,envoi+16e3-Date.now()))}},true);
function erreur(t){noter(function(d){d.e++;d.er=String(t||'').replace(/https?:\/\/\S+/g,'').slice(0,160)})}
window.addEventListener('error',function(e){if(e.message)erreur(e.message+(e.lineno?' ('+String(e.filename).split('/').pop()+':'+e.lineno+')':''))});
window.addEventListener('unhandledrejection',function(e){var r=e.reason;erreur(r&&r.message||r)});
function carte(o,max){var k=Object.keys(o).sort(function(a,b){return o[b]-o[a]}),s;do{var x={};k.forEach(function(n){x[n]=o[n]});s=JSON.stringify(x);k.pop()}while(s.length>max);return s}
function txt(v){return {stringValue:String(v)}}function ent(v){return {integerValue:String(Math.max(0,Math.round(v)))}}
function poster(d,p,suite){var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 var cle=d.j+'_'+id+(p?'_p':'_a'),f={jour:txt(d.j),via:txt(p?'page':via),os:txt(os),v:txt(p?'page':BP.R.VERSION),tz:txt(tz.slice(0,40)),neuf:{booleanValue:!!d.neuf},compte:{booleanValue:!p&&!!(BP.sync&&BP.sync.user)},n:ent(d.n),s:ent(d.s),e:ent(d.e),er:txt(d.er),ms:ent(d.ms),ec:txt(carte(d.ec,1500)),cl:txt(carte(d.cl,3500)),h:txt(carte(d.h,400))};
 fetch(base+'/v1/'+racine+':commit?key='+encodeURIComponent(F.apiKey),{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({writes:[{update:{name:racine+'/usage/'+cle,fields:f},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}]})}).then(function(r){suite(r.ok,r)},function(){suite(false)})}
// « presse » : sur la page, un bouton touché part vite. Les règles refusent deux envois de la même fiche en moins de 15 s.
function envoyer(presse){if(!change||!navigator.onLine||refus>2||(presse!==true&&Date.now()-envoi<25e3)||!permis())return;d=fiche();if(!d.n)return;envoi=Date.now();change=false;
 poster(d,page,function(ok,r){if(ok)refus=0;else{change=true;if(r)refus++}})}
// Bouton « Continuer dans le navigateur » : la page se ferme avant la fin de son envoi. L'application, sur le même site, renvoie la fiche de la page.
function relais(){var p=!page&&via==='navigateur'&&lire(L+'p'),r=p&&p.j+JSON.stringify(p.cl);if(p&&p.j===jour()&&p.n&&r!==lire(L+'r')&&permis()&&navigator.onLine)poster(p,true,function(ok){if(ok)garder(L+'r',r)})}
window.addEventListener('hashchange',function(){if(!page)vu()});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){cache=Date.now();envoyer()}else if(cache&&Date.now()-cache>18e5){ouvrir();vu()}});
var t0=Date.now();setInterval(function(){var t=Date.now(),s=Math.min(20,(t-t0)/1000);t0=t;if(document.visibilityState==='visible'&&fiche().n)noter(function(d){d.s=Math.round(d.s+s)})},15e3);
setInterval(envoyer,3e5);setTimeout(envoyer,2e4);setTimeout(relais,17e3);
window.addEventListener('load',function(){setTimeout(function(){var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];ouvrir();vu();noter(function(d){d.ms=Math.min(6e4,n&&n.domContentLoadedEventEnd||performance.now())})},page?0:1300)});
window.BETPOT_MESURE={envoyer:function(){envoi=0;change=true;envoyer()}};
})();
