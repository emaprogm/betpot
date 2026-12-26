// Écussons des équipes : nos propres dessins, aux couleurs de chaque club. Ce ne sont PAS les logos officiels,
// qui appartiennent aux clubs : ne jamais les remplacer par des logos sans l'accord écrit de chaque club.
(function(){
// une lettre par couleur
var C={r:'#d3232f',w:'#f6f6f0',k:'#1c1f1e',b:'#1f5cc4',n:'#16295c',s:'#6db9ea',c:'#7d1f3c',j:'#f7ca25',v:'#15814a',o:'#f07d1e',p:'#5d3796',d:'#c9a02c',e:'#0f8b8d',h:'#6f9fd8',g:'#aeb6bb',l:'#84bd3f',q:'#efe3c2'};
// numéro du club puis ses deux couleurs. Football : numéros de football-data.org. NBA : numéros de balldontlie.io.
var K={};
function lire(p,t){t.split(' ').forEach(function(x){K[p+x.slice(0,-2)]=x.slice(-2)})}
lire('ef','1rw 2bw 3rw 4jk 5rb 6bw 7wr 10wr 12vw 15rw 16rv 17rw 18kw 19rk 28rw 29kb 57rw 58cs 59bw 60wn 61bw 62bw 63wk 64rw 65sw 66rw 67kw 68jv 69bw 70rw 71rw 72wk 73nw 74wn 76kd 77rw 78rw 79rn 80bw 81bc 82bw 84bw 86wd 87wr 88bc 90vw 92bw 94jb 95wo 98rk 99pw 100cj 102kb 103rb 104rn 107rn 108bk 109wk 110ws 112wk 113sw 115wk 263bw 285wv 322ok 325bw 328cs 332bw 340rw 341wb 342wk 343rw 346jk 348rw 349bw 351rw 354rb 356rw 384bw 387rw 397bw 402rw 404rw 454ok 470jb 471vk 496vw 498vw 503bw 511pw 512wr 516ws 519wb 521wr 522rk 523wr 524br 525ok 529rk 531bw 532kw 533sn 535rj 546jr 548rw 558sw 559wr 560bw 563cs 576bw 582jb 583vw 586cw 610rj 613jb 666rw 670rk 672rw 673bw 674rw 675rw 676rw 677vw 678rw 680vj 682rw 684bw 712jb 715bw 718rj 719kw 721wr 851bk 930rw 1044rk 1045ns 1076sw 1081wn 1126rw 1765cv 1769vw 1770kw 1771bw 1777bw 1779kw 1783rk 1887ok 1899jk 1903rw 1909jb 1912wb 1915rv 1920jv 2016kw 2051rw 2052nw 2058rw 2061nj 2066cw 2070nj 4261sw 4265wr 4267kj 4268wc 4364vj 4437dc 4439rw 4441rw 4520jk 4528wn 5166cw 5170pw 5171jk 5184kj 5335wk 5347sw 5527kw 5529kw 5530rw 5531bw 5533rb 5543wk 5575vr 5613rw 5683sw 5720nw 5721jk 5890jr 5911rw 6618kw 6806rw 6989kb 6993wb 7055wb 7118nk 7119rb 7397sw 7509sw 7580cw 7822rb 7865rw 7868kj 7912jk 9136rv 10233bw');
lire('eb','1ro 2vw 3kw 4eh 5rk 6cj 7bn 8nj 9br 10bj 11rk 12nj 13br 14pj 15nh 16rk 17vq 18nl 19nd 20bo 21so 22bk 23br 24po 25rk 26pk 27kg 28rk 29pw 30nr');
lire('','PSbr BYrb BAbc RMwd ARrw MCsw CHbw LLrw ROcj LZsw TPkw VCvk DCvw SLjb LApj BOvw GSbj MIrk NKbo ONvj EFvj RQrw RSbw UNov LIok AIkj');
// six motifs, dessinés dans un carré de 48 ; chaque club garde toujours le même
var MO=['<path d="M24 0h24v48H24z"/>','<path d="M10 0h7v48h-7zM20.5 0h7v48h-7zM31 0h7v48h-7z"/>','<path d="M0 6 6 0l42 40-6 8z"/>','<path d="M0 0h48v15H0z"/>','<path d="M0 20 24 34 48 20v14L24 48 0 34z"/>','<path d="M24 0h24v24H24zM0 24h24v24H0z"/>'];
var F='M24 2.500c5.5 3.2 11.5 4.3 18 4.300V23c0 11.5-7 18.7-18 22.500C13 41.7 6 34.5 6 23V6.800c6.5 0 12.5-1.1 18-4.300z';
function motif(k){var h=7;for(var i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))%9973;return h%MO.length}
// Club inconnu de la liste : couleurs de BetPot, pour ne pas en inventer.
BP.ecusson=function(t,c){var x=K[t.k]||'vd',s=String(t.s||'?').slice(0,4),n=s.length;
 return '<svg class="ecu '+(c||'')+'" viewBox="0 0 48 48" aria-hidden="true"><g clip-path="url(#ecu)"><path fill="'+C[x[0]]+'" d="M0 0h48v48H0z"/><g fill="'+C[x[1]]+'">'+MO[motif(String(t.k))]+'</g><path fill="#fff" opacity=".13" d="M0 0h48L0 34z"/></g><path class="b" d="'+F+'"/><text x="24" y="'+(n>3?27.5:28.5)+'" font-size="'+(n<3?16:n===3?13.5:10.5)+'">'+BP.U.e(s)+'</text></svg>'};
BP.ecusson.couleurs=K;
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="ecu"><path d="'+F+'"/></clipPath></svg>');
})();
