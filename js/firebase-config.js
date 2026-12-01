// Identifiants PUBLICS du projet Firebase (ce n'est pas un secret : la sécurité vient
// des règles Firestore, qui refusent toute lecture sans connexion à un des comptes).
// À remplir avec les valeurs de la console Firebase > Paramètres du projet > Vos applications.
export const firebaseConfig = {
  apiKey: "AIzaSyBqOnBVaG0mRIty_lGPpztFXfhv2pf3SWs",
  authDomain: "voidrp-registre.firebaseapp.com",
  projectId: "voidrp-registre",
  appId: "1:832530555590:web:77762eea4abb12198e2dc7",
};

// Les comptes : l'identifiant tapé sur le site devient <identifiant>@voidrp.local dans Firebase.
export const DOMAINE = 'voidrp.local';
export const VILLAGES = { admin: 'Administration', konoha: 'Konoha', suna: 'Suna' };
