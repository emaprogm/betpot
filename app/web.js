// Version navigateur seulement (iPhone, iPad, Mac…). Chargé avant le reste de l'application.
(function(){
// Un seul onglet à la fois : deux onglets écriraient dans la même mémoire.
var moi=Math.random().toString(36).slice(2);
if(window.BroadcastChannel){var c=new BroadcastChannel('betpot');c.onmessage=function(m){if(m.data!==moi)location.replace('ailleurs.html')};c.postMessage(moi)}
window.addEventListener('pageshow',function(e){if(e.persisted)location.reload()});
// « ?defi=CODE » ou « ?invite=CODE », envoyé par la page de téléchargement : mis en attente, puis ouvert par app.js
var q=new URLSearchParams(location.search),d=(q.get('defi')||'').toUpperCase(),i=(q.get('invite')||'').toUpperCase(),l=/^[A-Z0-9]{8}$/.test(d)?{c:d}:/^[A-Z0-9]{4,12}$/.test(i)?{i:i}:null;
if(l){l.at=Date.now();try{localStorage.setItem('betpot:lien',JSON.stringify(l))}catch(e){}}
if(q.has('defi')||q.has('invite'))history.replaceState(null,'',location.pathname+'#/home');
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
