/* Connexion par Firebase Authentication.
   Le vrai verrou est côté Google : le contenu est dans Firestore, et les règles (firestore.rules)
   refusent toute lecture si on n'est pas connecté avec admin, konoha ou suna. Ce fichier ne fait
   que gérer l'écran de connexion et la barre du haut. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence,
         browserLocalPersistence, browserSessionPersistence } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
import { firebaseConfig, DOMAINE, VILLAGES } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
export const db = getFirestore(app);

function sessionDe(user) {
  if (!user || !user.email) return null;
  const id = user.email.split('@')[0];
  if (!VILLAGES[id] || !user.email.endsWith('@' + DOMAINE)) return null;
  return { id, nom: VILLAGES[id], village: id, admin: id === 'admin' };
}

// Attend que Firebase sache si quelqu'un est connecté.
export function session() {
  return new Promise(ok => { const stop = onAuthStateChanged(auth, u => { stop(); ok(sessionDe(u)); }); });
}

export async function connecter(id, mdp, garder) {
  id = String(id).trim().toLowerCase();
  if (!VILLAGES[id]) return null;
  await setPersistence(auth, garder ? browserLocalPersistence : browserSessionPersistence);
  try {
    const r = await signInWithEmailAndPassword(auth, id + '@' + DOMAINE, mdp);
    return sessionDe(r.user);
  } catch (e) {
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(e.code)) return null;
    throw e;
  }
}

export async function deconnecter() { await signOut(auth); location.href = 'index.html'; }

// En haut de chaque page réservée : renvoie à l'accueil si personne n'est connecté.
export async function exiger() {
  const s = await session();
  if (!s) { location.replace('index.html'); throw new Error('non connecté'); }
  document.documentElement.dataset.village = s.village;
  const bar = document.querySelector('.topbar');
  if (bar) bar.innerHTML =
    '<a class="logo" href="menu.html"><img class="mark-img" src="images/logo-64.png" alt="" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="mark" hidden>虚</span>VoidRP</a><span class="sp"></span>' +
    '<span class="badge">' + (s.admin ? 'Administration' : 'Village de ' + s.nom) + '</span>' +
    '<a class="btn" href="menu.html">Menu</a><button class="btn" type="button" id="deco">Se déconnecter</button>';
  document.getElementById('deco')?.addEventListener('click', deconnecter);
  document.documentElement.classList.remove('verrou');
  return s;
}

// Contenu des pages : collection « pages » dans Firestore (lisible seulement une fois connecté).
export async function lirePage(id) {
  const d = await getDoc(doc(db, 'pages', id));
  return d.exists() ? d.data() : null;
}
// Blocs réservés à l'admin : admin/<id> (les règles refusent tout autre compte).
export async function lireAdmin(id) {
  const d = await getDoc(doc(db, 'admin', id));
  return d.exists() ? d.data() : null;
}
// Partie d'une page propre à un village : villages/<village>/pages/<id> (lisible par ce village et l'admin).
export async function lireVillage(village, id) {
  const d = await getDoc(doc(db, 'villages', village, 'pages', id));
  return d.exists() ? d.data() : null;
}
export async function ecrireVillage(village, id, donnees) {
  await setDoc(doc(db, 'villages', village, 'pages', id), donnees, { mergeFields: Object.keys(donnees) });
}
export async function ecrirePage(id, donnees) {
  // mergeFields : remplace entièrement les champs donnés, garde les autres.
  await setDoc(doc(db, 'pages', id), donnees, { mergeFields: Object.keys(donnees) });
}
