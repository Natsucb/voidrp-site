/* Page d'un art ninja à onglets (genjutsu, et plus tard d'autres sections).
   Le contenu vient de Firestore : pages/<id> { onglets: JSON [{id, titre, html}], calcs: JSON }.
   Lisible seulement par les comptes connectés (règles Firestore). */
import { exiger, lirePage, lireAdmin } from './auth.js';
import { monterCalculateurs } from './calc.js';
import { habiller, setOnglet, sommaire, filtresTableaux } from './ui.js';

const S = await exiger();
habiller(S, { section: document.body.dataset.page || new URLSearchParams(location.search).get('p') });
const ID = document.body.dataset.page || new URLSearchParams(location.search).get('p');
const PAGE = document.getElementById('page');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let doc;
try { doc = await lirePage(ID); }
catch (e) { PAGE.innerHTML = `<main class="band"><div class="wrap"><h1>Accès refusé</h1><p class="muted">${esc(e.code || e.message)}</p></div></main>`; throw e; }

if (!doc || !doc.onglets) {
  PAGE.innerHTML = `<main class="band"><div class="wrap"><h1>Page pas encore en ligne</h1><p class="muted">${S.admin
    ? 'Envoie le contenu depuis ton PC : serveur-local.ps1 puis http://localhost:8080/prive/envoyer-lexique.html.'
    : 'Le contenu de cette page arrive bientôt.'}</p></div></main>`;
} else {
  const onglets = JSON.parse(doc.onglets);
  const calcs = doc.calcs ? JSON.parse(doc.calcs) : {};
  if (doc.titre) document.title = 'VoidRP — ' + doc.titre;
  PAGE.innerHTML = `<div class="vtabs">${onglets.map(o => `<a href="#${esc(o.id)}" data-v="${esc(o.id)}">${esc(o.titre)}</a>`).join('')}</div>` +
    onglets.map(o => `<div class="vue" data-vue="${esc(o.id)}" hidden>${o.html}</div>`).join('') +
    `<footer class="band"><div class="wrap">${esc(doc.titre || '')} — VoidRP</div></footer>`;
  // Blocs admin : remplis pour l'admin (document séparé), supprimés pour les villages.
  let blocs = {};
  if (S.admin) { try { blocs = JSON.parse((await lireAdmin(ID))?.blocs || '{}'); } catch (e) {} }
  PAGE.querySelectorAll('.admin-bloc').forEach(b => { if (blocs[b.dataset.bloc]) b.outerHTML = blocs[b.dataset.bloc]; else b.remove(); });
  monterCalculateurs(PAGE, calcs);
  filtresTableaux(PAGE);
  // Onglet affiché : celui du #lien, ou celui qui contient l'ancre visée, sinon le premier.
  const route = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    let vue = onglets.find(o => o.id === h)?.id;
    if (!vue && h) vue = PAGE.querySelector(`[id="${CSS.escape(h)}"]`)?.closest('.vue')?.dataset.vue;
    vue = vue || onglets[0].id;
    PAGE.querySelectorAll('.vue').forEach(v => v.hidden = v.dataset.vue !== vue);
    PAGE.querySelectorAll('.vtabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === vue));
    if (h === vue || !h) window.scrollTo(0, 0); else document.getElementById(h)?.scrollIntoView();
    setOnglet(onglets.find(o => o.id === vue)?.titre);
    sommaire(PAGE.querySelector('.vue:not([hidden])'));
  };
  window.addEventListener('hashchange', route); route();
}
