/* Interface commune des pages réservées : barre du haut, tiroir des sections, fil d'Ariane,
   recherche globale (Ctrl+K), sommaire qui suit la lecture, filtres de tableaux, retour en haut,
   pages récemment consultées. Aucun contenu ici : la recherche lit Firestore avec les droits du compte. */
import { lirePage, lireVillage, db, deconnecter } from './auth.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// VOIDRP_GROUPES vient de js/sections.js (déclaration globale « const », visible des modules mais pas de window).
const GROUPES = () => (typeof VOIDRP_GROUPES !== 'undefined' ? VOIDRP_GROUPES : []);
export const lienSection = s => s.page || ('section.html?s=' + s.id);
export function trouverSection(id) {
  for (const g of GROUPES()) for (const s of g.sections) if (s.id === id) return { g, s };
  return null;
}
const VILLAGE = { konoha: { nom: 'Konoha', kanji: '木' }, suna: { nom: 'Suna', kanji: '砂' }, admin: { nom: 'Administration', kanji: '印' } };

let SESSION = null;

// ─────────── Mise en place sur une page ───────────
export function habiller(S, { section } = {}) {
  SESSION = S;
  const info = section ? trouverSection(section) : null;
  barre(S, info);
  tiroir(info);
  if (info) {
    document.body.style.setProperty('--sc', info.s.couleur);
    filAriane(info);
    const f = document.createElement('div'); f.className = 'filigrane'; f.setAttribute('aria-hidden', 'true'); f.textContent = info.s.kanji;
    document.body.appendChild(f);
    memoriser({ titre: info.s.nom, kanji: info.s.kanji, couleur: info.s.couleur, url: location.pathname.split('/').pop() + location.search });
  }
  boutonHaut();
  raccourcis();
}

function barre(S, info) {
  const bar = document.querySelector('.topbar'); if (!bar) return;
  bar.innerHTML = `
    <button class="ic" id="b-tiroir" aria-label="Ouvrir la liste des sections" aria-expanded="false"><span class="burger"><i></i><i></i><i></i></span><span class="lbl">Sections</span></button>
    <a class="logo" href="menu.html" title="Retour au menu"><img class="mark-img" src="images/logo-64.png" alt=""><span>VoidRP</span></a>
    <span class="sp"></span>
    <button class="cherche" id="b-cherche" aria-label="Rechercher dans le registre"><span class="loupe" aria-hidden="true"></span><span class="lbl">Rechercher</span><kbd>Ctrl K</kbd></button>
    <span class="badge">${S.admin ? 'Administration' : 'Village de ' + esc(S.nom)}</span>
    <button class="btn deco" type="button" id="deco" title="Se déconnecter"><span class="lbl">Se déconnecter</span><svg class="ic-deco" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M6.4 6.6a8 8 0 1 0 11.2 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></button>`;
  document.getElementById('deco').onclick = deconnecter;
  document.getElementById('b-cherche').onclick = ouvrirRecherche;
  document.getElementById('b-tiroir').onclick = () => basculerTiroir(true);
}

// ─────────── Tiroir des sections ───────────
function tiroir(info) {
  const t = document.createElement('div');
  t.className = 'tiroir'; t.id = 'tiroir'; t.hidden = true;
  t.innerHTML = `<div class="voile" data-ferme></div><aside class="panneau" role="dialog" aria-label="Sections du registre">
    <div class="tete"><a class="logo" href="menu.html"><img class="mark-img" src="images/logo-64.png" alt=""><span>VoidRP</span></a><button class="ic fermer" data-ferme aria-label="Fermer">✕</button></div>
    <a class="vers-menu" href="menu.html">← Menu principal</a>
    ${GROUPES().map(g => `<p class="tg">${esc(g.titre)}</p>${g.sections.map(s => `<a class="ts${info && info.s.id === s.id ? ' actif' : ''}" style="--c:${s.couleur}" href="${lienSection(s)}"><span class="k">${s.kanji}</span><span>${esc(s.nom)}</span></a>`).join('')}`).join('')}
  </aside>`;
  document.body.appendChild(t);
  t.addEventListener('click', e => { if (e.target.closest('[data-ferme]')) basculerTiroir(false); });
}
function basculerTiroir(ouvrir) {
  const t = document.getElementById('tiroir'); if (!t) return;
  t.hidden = !ouvrir; document.body.classList.toggle('bloque', ouvrir);
  document.getElementById('b-tiroir')?.setAttribute('aria-expanded', String(ouvrir));
  if (ouvrir) t.querySelector('.ts.actif, .ts')?.focus();
}

// ─────────── Fil d'Ariane ───────────
function filAriane({ g, s }) {
  const bar = document.querySelector('.topbar');
  const n = document.createElement('nav'); n.className = 'fil'; n.setAttribute('aria-label', "Fil d'Ariane");
  n.innerHTML = `<a href="menu.html">Menu</a><i>›</i><span>${esc(g.titre)}</span><i>›</i><a href="${lienSection(s)}">${esc(s.nom)}</a><i class="fo" hidden>›</i><span id="fil-onglet"></span>`;
  bar.after(n);
}
export function setOnglet(titre) {
  const o = document.getElementById('fil-onglet'); if (!o) return;
  o.textContent = titre || ''; o.previousElementSibling.hidden = !titre;
}

// ─────────── Pages récentes ───────────
const CLE_REC = 'voidrp_recents';
function memoriser(p) {
  try {
    const l = JSON.parse(localStorage.getItem(CLE_REC) || '[]').filter(x => x.url !== p.url);
    l.unshift(p); localStorage.setItem(CLE_REC, JSON.stringify(l.slice(0, 6)));
  } catch (e) {}
}
export const recents = () => { try { return JSON.parse(localStorage.getItem(CLE_REC) || '[]'); } catch (e) { return []; } };

// ─────────── Retour en haut, raccourcis ───────────
function boutonHaut() {
  const b = document.createElement('button'); b.className = 'haut'; b.setAttribute('aria-label', 'Remonter en haut de la page'); b.textContent = '↑';
  b.onclick = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  document.body.appendChild(b);
  const maj = () => { b.classList.toggle('vu', scrollY > 700); document.querySelector('.toc')?.classList.toggle('vu', scrollY > 380); document.querySelector('.toc-bouton')?.classList.toggle('vu', scrollY > 380); };
  addEventListener('scroll', maj, { passive: true }); maj();
}
function raccourcis() {
  addEventListener('keydown', e => {
    const champ = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ouvrirRecherche(); }
    else if (e.key === '/' && !champ) { e.preventDefault(); ouvrirRecherche(); }
    else if (e.key === 'Escape') { fermerRecherche(); basculerTiroir(false); }
  });
}

// ─────────── Sommaire qui suit la lecture ───────────
let observateur = null;
export function sommaire(racine) {
  document.querySelector('.toc')?.remove(); document.querySelector('.toc-bouton')?.remove(); observateur?.disconnect();
  const titres = [...racine.querySelectorAll('h2')].filter(h => h.offsetParent !== null && h.closest('[id]') && !h.closest('.partvil .kicker'));
  const entrees = []; const vus = new Set();
  for (const h of titres) {
    const cible = h.id ? h : h.closest('section[id]');
    if (!cible || vus.has(cible.id) || cible.id === 'page' || cible.id === 'contenu') continue;
    vus.add(cible.id); entrees.push({ id: cible.id, t: h.textContent.replace(/\s+/g, ' ').trim(), el: cible });
  }
  if (entrees.length < 3) return;
  const nav = document.createElement('nav'); nav.className = 'toc'; nav.setAttribute('aria-label', 'Sommaire de la page');
  nav.innerHTML = `<p>Dans cette page</p>${entrees.map(e => `<a href="#${esc(e.id)}" data-id="${esc(e.id)}">${esc(e.t)}</a>`).join('')}`;
  nav.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    document.getElementById(a.dataset.id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', '#' + a.dataset.id);
  });
  document.body.appendChild(nav);
  nav.classList.toggle('vu', scrollY > 380);
  // Écrans moyens : le sommaire s'ouvre à la demande depuis un petit bouton.
  const bt = document.createElement('button'); bt.className = 'toc-bouton'; bt.type = 'button'; bt.setAttribute('aria-expanded', 'false');
  bt.innerHTML = '<span class="lignes" aria-hidden="true"><i></i><i></i><i></i></span>Sommaire';
  bt.onclick = () => { const o = nav.classList.toggle('ouvert'); bt.setAttribute('aria-expanded', String(o)); };
  nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('ouvert'); bt.setAttribute('aria-expanded', 'false'); } });
  document.body.appendChild(bt);
  observateur = new IntersectionObserver(obs => {
    obs.forEach(o => { if (o.isIntersecting) nav.querySelectorAll('a').forEach(a => a.classList.toggle('actif', a.dataset.id === o.target.id)); });
  }, { rootMargin: '-30% 0px -60% 0px' });
  entrees.forEach(e => observateur.observe(e.el));
}

// ─────────── Filtres sur les grands tableaux ───────────
export function filtresTableaux(racine) {
  racine.querySelectorAll('table.seuils').forEach(t => {
    const lignes = [...t.querySelectorAll('tr')].slice(1);
    if (lignes.length < 9 || t.dataset.filtre) return;
    t.dataset.filtre = '1';
    const box = document.createElement('div'); box.className = 'filtre';
    box.innerHTML = `<input type="search" placeholder="Filtrer ce tableau (${lignes.length} lignes)…" aria-label="Filtrer le tableau"><span class="muted"></span>`;
    const ancre = t.closest('.table-defile') || t; ancre.before(box);
    const inp = box.querySelector('input'), compte = box.querySelector('span');
    inp.addEventListener('input', () => {
      const q = norm(inp.value.trim()); let n = 0;
      lignes.forEach(l => { const ok = !q || norm(l.textContent).includes(q); l.hidden = !ok; if (ok) n++; });
      compte.textContent = q ? `${n} résultat${n > 1 ? 's' : ''}` : '';
    });
  });
}

// ─────────── Recherche globale ───────────
let INDEX = null, chargement = null;
function ouvrirRecherche() {
  let m = document.getElementById('recherche');
  if (!m) {
    m = document.createElement('div'); m.id = 'recherche'; m.className = 'recherche';
    m.innerHTML = `<div class="voile" data-ferme></div><div class="boite" role="dialog" aria-label="Rechercher dans le registre">
      <div class="champ"><span class="loupe" aria-hidden="true"></span><input type="search" placeholder="Une technique, une plante, une rune, une blessure…" aria-label="Rechercher"><kbd data-ferme>Échap</kbd></div>
      <div class="res" role="listbox"><p class="vide-r muted">Tape au moins 2 lettres. Exemples : « aconit », « rupture », « kunai », « Hyūga », « fracture ».</p></div></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target.closest('[data-ferme]')) fermerRecherche(); });
    const inp = m.querySelector('input');
    let minuteur;
    inp.addEventListener('input', () => { clearTimeout(minuteur); minuteur = setTimeout(() => chercher(inp.value), 120); });
    inp.addEventListener('keydown', e => {
      const liens = [...m.querySelectorAll('.res a')]; const i = liens.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && liens.length) { e.preventDefault(); liens[0].focus(); }
      if (e.key === 'Enter' && liens[0]) { e.preventDefault(); liens[0].click(); }
      void i;
    });
    m.querySelector('.res').addEventListener('keydown', e => {
      const liens = [...m.querySelectorAll('.res a')]; const i = liens.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); liens[Math.min(i + 1, liens.length - 1)]?.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? inp : liens[i - 1]).focus(); }
    });
    m.querySelector('.res').addEventListener('click', e => { if (e.target.closest('a')) fermerRecherche(); });
  }
  m.hidden = false; document.body.classList.add('bloque');
  const inp = m.querySelector('input'); inp.focus(); inp.select();
  if (!INDEX && !chargement) chargement = construireIndex().then(i => { INDEX = i; chargement = null; if (inp.value) chercher(inp.value); });
}
function fermerRecherche() {
  const m = document.getElementById('recherche'); if (!m || m.hidden) return;
  m.hidden = true; if (document.getElementById('tiroir')?.hidden !== false) document.body.classList.remove('bloque');
}

function chercher(brut) {
  const res = document.querySelector('#recherche .res');
  const q = norm(brut.trim());
  if (q.length < 2) { res.innerHTML = '<p class="vide-r muted">Tape au moins 2 lettres.</p>'; return; }
  if (!INDEX) { res.innerHTML = '<p class="vide-r muted">Chargement du registre…</p>'; return; }
  const mots = q.split(/\s+/);
  const trouves = [];
  for (const e of INDEX) {
    if (!mots.every(m => e.n.includes(m))) continue;
    const score = (norm(e.titre) === q ? 100 : 0) + (mots.every(m => e.nt.includes(m)) ? 50 : 0) + (norm(e.titre).startsWith(mots[0]) ? 20 : 0) - e.titre.length / 50;
    trouves.push([score, e]);
  }
  trouves.sort((a, b) => b[0] - a[0]);
  const vus = new Set(); const liste = [];
  for (const [, e] of trouves) { const k = e.url + '|' + e.titre; if (vus.has(k)) continue; vus.add(k); liste.push(e); if (liste.length >= 40) break; }
  if (!liste.length) { res.innerHTML = `<p class="vide-r muted">Aucun résultat pour « ${esc(brut)} ».</p>`; return; }
  const surligne = t => { let h = esc(t); for (const m of mots) { const r = new RegExp('(' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split('').map(c => `${c}[\\u0300-\\u036f]?`).join('') + ')', 'gi'); h = h.normalize('NFD').replace(r, '<mark>$1</mark>').normalize('NFC'); } return h; };
  const extrait = t => { const n = norm(t), i = n.indexOf(mots[0]); const d = Math.max(0, i - 60); return (d ? '…' : '') + t.slice(d, d + 170) + (t.length > d + 170 ? '…' : ''); };
  res.innerHTML = liste.map(e => `<a href="${esc(e.url)}" style="--c:${e.couleur}" role="option"><span class="k">${e.kanji}</span><span class="c"><b>${surligne(e.titre)}</b><small>${esc(e.ou)}</small>${e.texte ? `<em>${surligne(extrait(e.texte))}</em>` : ''}</span></a>`).join('')
    + (trouves.length > liste.length ? `<p class="vide-r muted">${trouves.length - liste.length} autres résultats : précise ta recherche.</p>` : '');
}

async function construireIndex() {
  const E = [];
  const ajouter = (s, titre, texte, url, ou) => {
    titre = String(titre).replace(/\s+/g, ' ').trim(); texte = String(texte || '').replace(/\s+/g, ' ').trim();
    if (!titre) return;
    E.push({ titre, texte: texte.slice(0, 400), url, ou: ou || s.nom, kanji: s.kanji, couleur: s.couleur, n: norm(titre + ' ' + texte + ' ' + (ou || '')), nt: norm(titre) });
  };
  const indexerHtml = (s, html, base, defaut, ongletTitre) => {
    const d = document.createElement('div'); d.innerHTML = html;
    const ancre = el => el.closest('[id]')?.id || defaut;
    d.querySelectorAll('h2, h3').forEach(h => {
      const bloc = h.closest('.kcard, .tstep, .step, .ccard, .src') || h.parentElement;
      const texte = [...bloc.childNodes].filter(n => n !== h).map(n => n.textContent).join(' ');
      ajouter(s, h.textContent, texte, base + '#' + ancre(h), s.nom + ' › ' + ongletTitre);
    });
    d.querySelectorAll('table tr').forEach((tr, i) => {
      const c = tr.querySelectorAll('td'); if (!c.length || i === 0 && tr.querySelector('th')) return;
      ajouter(s, c[0].textContent, [...c].slice(1).map(x => x.textContent).join(' · '), base + '#' + ancre(tr), s.nom + ' › ' + ongletTitre);
    });
  };
  const sections = GROUPES().flatMap(g => g.sections);
  await Promise.all(sections.map(async s => {
    try {
      if (s.id === 'fuinjutsu') await indexerRunique(s, ajouter, indexerHtml);
      else if (s.parVillage) {
        const p = await lirePage(s.id);
        const parts = [p?.texte || ''];
        const vils = SESSION.admin ? ['konoha', 'suna'] : [SESSION.village];
        for (const v of vils) { const pv = await lireVillage(v, s.id).catch(() => null); if (pv?.texte) parts.push(pv.texte); }
        for (const t of parts) {
          let titre = null, corps = [];
          const pousser = () => { if (titre) ajouter(s, titre, corps.join(' '), lienSection(s), s.nom + ' › Histoire'); };
          for (const l of t.split('\n')) { const m = l.match(/^#{1,3} (.+)/); if (m) { pousser(); titre = m[1]; corps = []; } else corps.push(l); }
          pousser();
        }
      } else if (s.page) {
        const d = await lirePage(s.id); if (!d?.onglets) return;
        for (const o of JSON.parse(d.onglets)) indexerHtml(s, o.html, s.page.split('#')[0], o.id, o.titre);
      }
    } catch (e) { /* section inaccessible pour ce compte : on l'ignore */ }
  }));
  return E;
}

async function indexerRunique(s, ajouter, indexerHtml) {
  const lire = async id => { try { const d = await getDoc(doc(db, 'runique', id)); return d.exists() ? d.data() : null; } catch (e) { return null; } };
  const m = await lire('meta'); if (!m) return;
  const meta = JSON.parse(m.donnees);
  const fam = Object.fromEntries(meta.familles.map(f => [f.id, f.t]));
  const cats = SESSION.admin ? ['c', 's', 'k', 't', 'r'] : ((await lire('acces'))?.[SESSION.village] || []);
  const NOM = { c: 'Commun', s: 'Suna', k: 'Konoha', t: 'Trame', r: 'Réserve' };
  for (const c of cats) {
    const d = await lire(c); if (!d) continue;
    for (const [fid, , n] of JSON.parse(d.runes)) ajouter(s, n, `Rune de la famille ${fam[fid] || ''} · ${NOM[c]}`, 'fuinjutsu.html#' + fid, 'Fuinjutsu › Rune');
  }
  if (meta.APP) indexerHtml(s, meta.APP, 'fuinjutsu.html', 'apprentissage', 'Apprentissage');
  if (meta.ROLLS) indexerHtml(s, meta.ROLLS, 'fuinjutsu.html', 'rolls', 'Rolls');
}
