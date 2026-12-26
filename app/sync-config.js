// Configuration Firebase. Tant que « firebase » vaut null, BetPot marche en local, sans compte.
// Pour activer la synchronisation, remplace null par le bloc copié dans la console Firebase (voir firebase/GUIDE-FIREBASE.md) :
//   firebase: { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." }
// Ce bloc n'est pas un secret : ce sont les règles de sécurité (dossier firebase/) qui protègent les données.
window.BETPOT_SYNC = {
  firebase: {
    apiKey: "AIzaSyAlL5INwOnKSd7MCnh7J_LHBh_FXWIMla4",
    authDomain: "betpot-essai01.firebaseapp.com",
    projectId: "betpot-essai01",
    storageBucket: "betpot-essai01.firebasestorage.app",
    messagingSenderId: "95540085575",
    appId: "1:95540085575:web:9e2b0797328212d4e10262"
  }
};
