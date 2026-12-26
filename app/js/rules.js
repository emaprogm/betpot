// Règles d'argent et de défi. Aucune dépendance : testées seules dans tests/.
// Tous les montants sont des entiers (francs congolais).
(function(root){
var R={};
R.VERSION='1.5.0';R.FORMAT=1;
R.SITE='https://emaprogm.github.io/betpot/'; // page de téléchargement et liens de défi
R.MIN_STAKE=100;R.MAX_STAKE=1000000;R.WITHDRAW_FEE_BPS=100;R.KYC_LIMIT=50000;R.WINDOW_MS=24*3600e3; // délai pour signaler un résultat, après le paiement
R.LEVELS=[{n:'Bronze',p:0,bps:500},{n:'Argent',p:1000,bps:450},{n:'Or',p:2000,bps:400},{n:'Platine',p:5000,bps:300}];
R.level=function(points){var l=R.LEVELS[0];R.LEVELS.forEach(function(x){if(points>=x.p)l=x});return l};
R.part=function(amount,bps){return Math.round(amount*bps/10000)};
var SETS={home:['home'],draw:['draw'],away:['away'],home_or_draw:['home','draw'],away_or_draw:['draw','away']};
R.PICKS=Object.keys(SETS);
R.outcomes=function(pick){return SETS[pick]||[]};
R.opposite=function(pick){return {home:'away_or_draw',away:'home_or_draw',draw:'not_draw',home_or_draw:'away',away_or_draw:'home'}[pick]};
// issue du match pour le pronostic du créateur
R.creatorWins=function(pick,h,a){var o=h>a?'home':h<a?'away':'draw';return R.outcomes(pick).indexOf(o)>=0};
// Répartition : le gagnant reprend sa mise + le gain net moins la commission.
R.preview=function(stake,n,bps){var net=stake*n,c=R.part(net,bps);return {pot:stake*(n+1),fee:c,gets:stake*(n+1)-c}};
// Si le créateur perd contre n amis, sa mise est partagée entre eux (reste de la division : commission).
R.previewOpponent=function(stake,n,bps){var g=Math.floor(stake/n),c=R.part(g,bps);return {pot:stake*(n+1),fee:c,gets:stake+g-c}};
R.withdraw=function(amount){var f=R.part(amount,R.WITHDRAW_FEE_BPS);return {fee:f,gets:amount-f}};
R.count=function(ch){return Object.keys(ch.opponents||{}).length};
// Étape du défi, déduite de l'heure et du résultat : jamais écrite, donc jamais en désaccord entre deux appareils.
R.phase=function(ch,res,now){
  if(ch.status==='cancelled')return 'cancelled';
  var n=R.count(ch),start=ch.match.startsAt;
  if(now<start)return n?'matched':'open';
  if(!n)return 'expired';
  if(ch.dispute&&ch.dispute.status==='refunded')return 'void';
  if(res&&res.void)return 'void';
  if(!res||!res.final)return 'live';
  return 'settled'}; // payé dès que le résultat est connu ; un signalement se règle ensuite, par remboursement
R.engaged=function(p){return ['open','matched','live'].indexOf(p)>=0};
// Signaler reste possible une journée après le match (deux minutes pour un match express)
R.canReport=function(ch,res,now){return !ch.dispute&&R.phase(ch,res,now)==='settled'&&now<ch.match.startsAt+ch.match.dur+(ch.match.fast?12e4:R.WINDOW_MS)};
R.canCancel=function(ch,now){return ch.status==='open'&&now<ch.match.startsAt};
// Résultat pour un joueur : 'won' | 'lost'
R.outcome=function(ch,res,uid){var w=R.creatorWins(ch.pick,res.h,res.a);return (uid===ch.creatorId)===w?'won':'lost'};
R.payout=function(ch,uid,bps){var n=R.count(ch);return uid===ch.creatorId?R.preview(ch.stake,n,bps):R.previewOpponent(ch.stake,n,bps)};
R.balance=function(moves){return moves.reduce(function(s,m){return m.deleted?s:s+m.amount},0)};
// Fusion : la version la plus récente gagne ; à égalité, une suppression gagne.
R.newer=function(a,b){if(!a)return b;if(!b)return a;if(a.updatedAt!==b.updatedAt)return a.updatedAt>b.updatedAt?a:b;return b.deleted&&!a.deleted?b:a};
R.merge=function(A,B){var o={};Object.keys(A).forEach(function(k){o[k]=A[k]});Object.keys(B).forEach(function(k){o[k]=R.newer(o[k],B[k])});return o};
root.BP=root.BP||{};root.BP.R=R;if(typeof module!=='undefined')module.exports=R;
})(typeof window!=='undefined'?window:globalThis);
