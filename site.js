// Adresse : …/betpot/#CODE-détails pour un défi, …/betpot/#i-CODE pour une invitation.
// Les détails viennent du lien : ils sont seulement affichés, jamais interprétés. L'application relit le vrai défi sur le serveur.
(function(){
var $=function(i){return document.getElementById(i)},ua=navigator.userAgent,android=/Android/i.test(ua),apple=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
function lire(s){try{var a=JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));return Array.isArray(a)?a:[]}catch(e){return []}}
function mot(x,n){return typeof x==='string'?x.slice(0,n):''}
function lien(chemin){if(!android)return 'betpot://'+chemin;
 return 'intent://'+chemin+'#Intent;scheme=betpot;package=com.betpot.essai;S.browser_fallback_url='+encodeURIComponent(location.href.split('#')[0].split('?')[0]+'?absente=1'+location.hash)+';end'}
function web(q){$('web1').href=$('web2').href='app/'+(q?'?'+q:'')}
function montre(){web('');var h=location.hash.slice(1),d=/^([A-Z0-9]{8})(?:-([\w-]*))?$/i.exec(h),i=/^i-([A-Z0-9]{4,12})$/i.exec(h);
 $('defi').hidden=!d&&!i;$('intro').hidden=!!(d||i);document.querySelector('.billet .affiche').hidden=!d;$('date').hidden=!d;$('lmise').hidden=!d;document.querySelector('.perf').hidden=!d;
 if(d){var c=d[1].toUpperCase(),x=d[2]?lire(d[2]):[],qui=mot(x[0],20),dom=mot(x[1],40),ext=mot(x[2],40),t=+x[3],s=+x[4];
  $('titre').textContent=qui?qui+' te défie !':'Un ami te défie !';$('dom').textContent=dom;$('ext').textContent=ext;document.querySelector('.billet .affiche').hidden=!(dom&&ext);
  var ok=t>1e12&&t<4e12;$('date').hidden=!ok;if(ok)$('date').textContent=new Date(t).toLocaleString('fr-FR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+(t<Date.now()?' · match déjà commencé':'');
  $('lmise').hidden=!(s>0&&s<=1e6);$('mise').textContent=s.toLocaleString('fr-FR')+' F';$('lcode').textContent='Code du défi';$('code').textContent=c.slice(0,4)+'-'+c.slice(4);$('ouvrir').href=lien('defi/'+c);web('defi='+c)}
 if(i){var k=i[1].toUpperCase();$('titre').textContent='Un ami t’invite sur BetPot';$('lcode').textContent='Code d’invitation';$('code').textContent=k;$('ouvrir').href=lien('invite/'+k);web('invite='+k)}
 $('ouvrir').hidden=apple;if(apple){$('web1').textContent='Ouvrir BetPot';$('web1').className='btn';$('aide').textContent='BetPot s’ouvre dans ton navigateur : rien à installer. Crée ton compte, '+(d?'et tu arrives directement sur le défi.':'et le code de ton ami sera déjà rempli.')}
 else if(/[?&]absente=1/.test(location.search))$('aide').textContent='BetPot n’est pas installé sur ce téléphone. Installe-le ci-dessous, crée ton compte, puis reviens sur ce lien et touche « Ouvrir BetPot ».'}
if(apple)$('web2').classList.add('mien');else if(android)$('android').classList.add('mien');else if(/Windows/.test(ua))$('pc').classList.add('mien');
window.addEventListener('hashchange',montre);montre()})();
