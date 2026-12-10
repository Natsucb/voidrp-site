/* Le runique (fuinjutsu) : lexique + apprentissage.
   Ce fichier est public mais ne contient AUCUNE rune : tout vient de Firestore.
   - runique/meta  : familles, règles, exemples, textes, page Apprentissage (lisible par les 3 comptes)
   - runique/c|s|k|t|r : les runes de chaque catégorie. Firebase ne donne à un village que
     les catégories listées dans runique/acces (Commun + son village). L'admin lit tout. */
import { exiger, db } from './auth.js';
import { doc, getDoc, writeBatch } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
import { monterCalculateurs } from './calc.js';
import { habiller, setOnglet, sommaire } from './ui.js';

const S = await exiger();
habiller(S, { section: 'fuinjutsu' });
const ADMIN = S.admin;
const PAGE = document.getElementById('page');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const message = html => { PAGE.innerHTML = `<main class="band"><div class="wrap">${html}</div></main>`; };
const lire = async id => { const d = await getDoc(doc(db, 'runique', id)); return d.exists() ? d.data() : null; };

const T = {
  c: { n: 'Commun', l: 'tous les villages, dès le départ', c: 'var(--ind)' },
  s: { n: 'Suna', l: 'au départ, Suna seulement', c: 'var(--suna)' },
  k: { n: 'Konoha', l: 'au départ, Konoha seulement', c: 'var(--konoha)' },
  t: { n: 'Trame', l: 'obtenue lors d\'une trame', c: 'var(--red)' },
  r: { n: 'Réserve', l: 'révélée plus tard par l\'équipe', c: 'var(--res)' },
};

// Rang à partir duquel une rune s'apprend. Les points dans les coins de la rune le montrent :
// Apprenti aucun, Aspirant haut gauche, Confirmé + haut droite, Expert + bas gauche, Maître les quatre coins.
const RANGS = ['Apprenti', 'Aspirant', 'Confirmé', 'Expert', 'Maître'];
const COINS = [[9, 9], [91, 9], [9, 91], [91, 91]];
const rangDe = v => (Number.isInteger(v) && v >= 0 && v < RANGS.length) ? v : 0; // anciennes données (genre f/m) = Apprenti

let meta, cats, runes = {};
try {
  const m = await lire('meta');
  if (!m) {
    message(`<h1>Runique pas encore en ligne</h1><p class="muted">${ADMIN
      ? 'Envoie-le depuis ton PC : lance serveur-local.ps1 puis ouvre http://localhost:8080/prive/envoyer-lexique.html.'
      : 'Le contenu de cette page arrive bientôt.'}</p>`);
    throw new Error('vide');
  }
  meta = JSON.parse(m.donnees);
  cats = ADMIN ? Object.keys(T) : ((await lire('acces'))?.[S.village] || []);
  for (const c of cats) { const d = await lire(c); runes[c] = d ? JSON.parse(d.runes) : []; }
} catch (e) {
  if (e.message !== 'vide') message(`<h1>Accès refusé</h1><p class="muted">La base a refusé la lecture (${esc(e.code || e.message)}).</p>`);
  throw e;
}
afficher();

function afficher() {
const { familles: F, R, EX, TEXTES: X, APP, familleDe } = meta;
const FAM = Object.fromEntries(F.map((f, i) => [f.id, { ...f, rang: i }]));
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/gi, '-').toLowerCase();

// Runes que ce compte peut lire
const W = {}, ALL = [];
for (const c of cats) for (const [fid, ordre, n, rg, extra] of runes[c]) {
  const f = FAM[fid]; if (!f) continue;
  const o = { id: fid + '-' + slug(n), f, n, rang: rangDe(rg), p: [...f.b, ...extra], ordre, base: ordre === 0, cat: c };
  W[n] = o; ALL.push(o);
}
ALL.sort((a, b) => a.f.rang - b.f.rang || a.ordre - b.ordre);
const saved = Object.fromEntries(ALL.map(o => [o.id, o.cat]));
const savedR = Object.fromEntries(ALL.map(o => [o.id, o.rang]));
const curR = { ...savedR };
const rangCourant = o => o.id && o.id in curR ? curR[o.id] : (o.rang || 0);
const cur = { ...saved };
const lisible = mots => mots.every(m => W[m] || /^\d+$/.test(m));

function paths(o, tx, op) {
  tx = tx ? ` transform="${tx}"` : ''; const st = op ? ` opacity="${op}"` : '';
  let s = o.p.map(d => `<path d="${esc(d)}"${tx}${st} fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  COINS.slice(0, rangCourant(o)).forEach(([x, y]) => { s += `<circle class="pt" cx="${x}" cy="${y}" r="5" fill="currentColor"${tx}${st}/>`; });
  return s;
}
// Rune inconnue du lecteur : on dessine la rune de base de sa famille, en pâle (on sait la famille, pas le mot).
const inconnue = m => { const f = FAM[familleDe[m]]; return f ? { p: f.b, f, pale: true } : null; };
const runeDe = m => W[m] || inconnue(m);
const gl = o => o ? `<svg viewBox="0 0 100 100" aria-hidden="true">${paths(o, '', o.pale ? .35 : 0)}</svg>` : '';
function seal(tokens) {
  let x = 8, s = '';
  tokens.forEach(k => {
    const o = runeDe(k);
    if (o && o.f.li) { s += paths(o, `translate(${x} 33) scale(0.56)`, o.pale ? .35 : 0); x += 62; }
    else if (o) { s += paths(o, `translate(${x} 8)`, o.pale ? .35 : 0); x += 108; }
    else { const w = k.length * 36 + 18; s += `<text x="${x + w / 2}" y="84" text-anchor="middle" font-size="68" font-weight="700" fill="currentColor" font-family="Zen Kaku Gothic New, sans-serif">${esc(k)}</text>`; x += w + 6; }
  });
  return `<svg viewBox="0 0 ${x + 4} 116" role="img" aria-label="sceau">${s}</svg>`;
}

const hero = X.sceaux.find(s => lisible(s[0])) || X.sceaux[0];
const visT = Object.keys(T).filter(k => cats.includes(k));
const exemples = ADMIN ? EX : EX.filter(e => lisible(e[1]));
const sous = o => ADMIN
  ? `<select class="tsel" aria-label="Catégorie de ${esc(o.n)}">${Object.keys(T).map(k => `<option value="${k}">${T[k].n}</option>`).join('')}</select>`
    + `<select class="tsel rsel" aria-label="Rang de ${esc(o.n)}">${RANGS.map((r, i) => `<option value="${i}">${r}</option>`).join('')}</select>`
  : `<div class="moment"></div>`;
// Les 5 rangs dessinés sur une même rune de base (règles + page Apprentissage).
const demoRangs = () => { const f = F[0]; return `<div class="rangs-demo">${RANGS.map((r, i) => `<figure>${gl({ p: f.b, f, rang: i })}<figcaption>${r}</figcaption></figure>`).join('')}</div>`; };

PAGE.innerHTML = `
<div class="vtabs"><a href="#lexique" data-v="lex">Lexique</a><a href="#apprentissage" data-v="app">Apprentissage</a><a href="#rolls" data-v="rolls">Rolls</a></div>
<div id="v-lex">
<section class="band hero"><div class="wrap">
 <div><p class="kicker">Fuinjutsu · VoidRP</p><h1>${esc(X.titre)}</h1><p class="lead">${esc(X.intro)}</p><p class="muted">${esc(ADMIN ? X.introAdmin : X.introVillage)}</p>
  <div class="legend">${visT.map(k => `<span class="pill" style="--c:${T[k].c}"><i></i>${T[k].n}</span>`).join('')}</div></div>
 <div><div class="tag">${seal(hero[0])}<div class="hanko">sceau<br>actif</div></div><div class="cap">${esc(hero[1])}</div></div>
</div></section>
<nav class="fam-nav" aria-label="Familles"><div class="scroll"><a href="#regles">Règles</a><a href="#repartition">Répartition</a>${F.map(f => `<a href="#${esc(f.id)}">${esc(f.t)}</a>`).join('')}<a href="#nombres">Nombres</a>${exemples.length ? '<a href="#exemples">Exemples</a>' : ''}</div></nav>
<main>
 <section class="band" id="regles"><div class="wrap"><h2>Comment lire un sceau</h2><p class="muted">${esc(X.regles)}</p>
  <div class="rules">${R.map(r => { const a = r.alts.find(lisible); return `<div class="rule${r.rangs ? ' large' : ''}">${r.rangs ? demoRangs() : a ? `<div class="demo">${gl(W[a[0]])}<span>→</span>${gl(W[a[1]])}</div>` : ''}<h3>${esc(r.titre)}</h3><p class="muted">${esc(r.texte)}</p></div>`; }).join('')}</div></div></section>
 <section class="band fam" id="repartition"><div class="wrap"><h2>${ADMIN ? 'Catégories des runes' : 'Les runes de ton village'}</h2>
  <p class="muted">${ADMIN ? 'Cliquez sur une catégorie ou un rang pour n\'afficher que ses runes. Sous chaque carte, le premier menu choisit le village (catégorie), le second le rang à partir duquel la rune s\'apprend : les points de la rune changent tout de suite. Enregistrez ensuite : chaque village verra le changement à son prochain chargement.' : 'Cliquez sur une catégorie ou un rang pour n\'afficher que ses runes. Les points dans les coins d\'une rune indiquent à partir de quel rang on peut l\'apprendre.'}</p>
  <div class="tiers" id="tiers"></div>
  <div class="tiers rangf" id="rangf"></div>
  <div class="tools"><input id="q" type="search" placeholder="Chercher un mot…" aria-label="Chercher un mot"><button class="btn" id="copy">Copier la liste</button><span id="copied" class="muted" aria-live="polite"></span></div></div></section>
 <div id="fams">${F.map(f => { const os = ALL.filter(o => o.f.id === f.id); return `<section class="band fam" id="${esc(f.id)}"><div class="wrap"><div class="fhead"><div class="fbase">${gl({ p: f.b, f })}</div><div><h2>${esc(f.t)}</h2><p class="muted" style="margin:0">${esc(f.d)}</p><div class="counts" data-c="${esc(f.id)}"></div><div class="bar" data-b="${esc(f.id)}"></div></div></div><div class="grid">${os.map(o => `<div class="card${o.base ? ' base' : ''}" data-id="${esc(o.id)}">${gl(o)}<div class="nm">${esc(o.n)}</div><div class="meta">${o.base ? 'rune de base' : ''}</div>${sous(o)}</div>`).join('')}</div><p class="empty" hidden>Aucune rune ne correspond.</p></div></section>`; }).join('')}</div>
 <section class="band fam" id="nombres"><div class="wrap"><h2>Nombres</h2><p>${esc(X.nombres)}</p>
  <div class="digits">${[...'0123456789'].map(n => `<span>${n}</span>`).join('')}</div><p class="muted">${esc(X.nombres2)}</p></div></section>
 ${exemples.length ? `<section class="band fam" id="exemples"><div class="wrap"><h2>Exemples de sceaux</h2><p class="muted">${esc(X.exemples)}</p>
  <div class="ex">${exemples.map(e => `<div class="seal"><h3>${esc(e[0])}</h3><div class="strip">${seal(e[1])}</div><p style="margin:0 0 4px">${esc(e[2])}</p><div class="words">${esc(e[1].join(' · '))}</div></div>`).join('')}</div></div></section>` : ''}
</main>
</div>
<div id="v-app" hidden>${APP}</div>
<div id="v-rolls" hidden>${meta.ROLLS || '<main class="band"><div class="wrap"><p class="muted">Les rolls arrivent bientôt.</p></div></main>'}</div>
<footer class="band"><div class="wrap">${esc(X.pied)}</div></footer>`;

// Page Apprentissage : sceaux et icônes dessinés avec les runes connues (sinon rune de base pâle).
PAGE.querySelectorAll('.sealbox').forEach(b => { b.innerHTML = seal(b.dataset.seal.split(',')) + `<small>${esc(b.dataset.cap)}</small>`; });
PAGE.querySelectorAll('.ricons').forEach(b => { b.innerHTML = b.dataset.r.split(',').map(k => gl(runeDe(k))).join(''); });
PAGE.querySelectorAll('.rangdemo').forEach(b => { b.innerHTML = demoRangs(); });
// Paires d'opposés (« Contrer un sceau ») : seulement celles que le lecteur sait lire en entier.
const opp = document.getElementById('opp');
if (opp) opp.innerHTML = (meta.OPP || []).filter(p => lisible(p)).map(p => `<span>${gl(W[p[0]])}↔${gl(W[p[1]])}</span>`).join('');
document.getElementById('copyres')?.addEventListener('click', async () => {
  const o = document.getElementById('copres');
  try { await navigator.clipboard.writeText(document.getElementById('resume').textContent); o.textContent = 'Copié.'; }
  catch (e) { o.textContent = 'Copie refusée : sélectionnez le texte à la main.'; }
});
monterCalculateurs(PAGE, meta.CALCS || {});
function route() {
  const h = location.hash;
  const v = h === '#apprentissage' || h.startsWith('#app-') ? 'app' : h === '#rolls' || h.startsWith('#f-') ? 'rolls' : 'lex';
  for (const k of ['lex', 'app', 'rolls']) document.getElementById('v-' + k).hidden = k !== v;
  PAGE.querySelectorAll('.vtabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === v));
  if (['#apprentissage', '#lexique', '#rolls', ''].includes(h)) window.scrollTo(0, 0);
  else document.getElementById(h.slice(1))?.scrollIntoView();
  setOnglet({ lex: 'Lexique', app: 'Apprentissage', rolls: 'Rolls' }[v]);
  // Le Lexique a déjà sa barre des familles : pas de sommaire en plus.
  if (v === 'lex') sommaire(document.createElement('div')); else sommaire(document.getElementById('v-' + v));
}
window.addEventListener('hashchange', route); route();

let filter = '', filtreR = '', q = '', msgSticky = '';
const tierBox = document.getElementById('tiers'), rangBox = document.getElementById('rangf');
const barre = document.getElementById('save');
const change = id => cur[id] !== saved[id] || curR[id] !== savedR[id];
function render() {
  const showT = ADMIN ? Object.keys(T) : visT;
  const cnt = Object.fromEntries(showT.map(k => [k, 0])); ALL.forEach(o => cnt[cur[o.id]]++);
  tierBox.innerHTML = showT.map(k => `<button type="button" class="tier" data-f="${k}" aria-pressed="${filter === k}" style="--c:${T[k].c}"><b>${cnt[k]}</b><span>${T[k].n}</span><small>${T[k].l}</small><i style="width:${Math.round(cnt[k] / Math.max(ALL.length, 1) * 100)}%"></i></button>`).join('');
  const cntR = RANGS.map((_, i) => ALL.filter(o => curR[o.id] === i).length);
  rangBox.innerHTML = RANGS.map((r, i) => `<button type="button" class="tier rtier" data-r="${i}" aria-pressed="${filtreR === String(i)}" style="--c:var(--ink)"><span class="pts"><svg viewBox="0 0 100 100" aria-hidden="true">${[[22, 22], [78, 22], [22, 78], [78, 78]].slice(0, i).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="currentColor"/>`).join('')}</svg></span><b>${cntR[i]}</b><span>${r}</span></button>`).join('');
  PAGE.querySelectorAll('.card').forEach(c => {
    const id = c.dataset.id, t = cur[id], rg = curR[id], o = ALL.find(a => a.id === id);
    c.style.setProperty('--c', T[t].c); c.classList.toggle('changed', ADMIN && change(id));
    // Redessine la rune si son rang (donc ses points) a changé.
    if (c.dataset.r !== String(rg)) { c.querySelector('svg').outerHTML = gl(o); c.dataset.r = rg; }
    const sel = c.querySelector('.tsel:not(.rsel)'); if (sel) sel.value = t;
    const rs = c.querySelector('.rsel'); if (rs) rs.value = rg;
    const m = c.querySelector('.moment'); if (m) m.textContent = `${T[t].n} · ${RANGS[rg]}`;
    c.hidden = (filter && t !== filter) || (filtreR && String(rg) !== filtreR) || (q && !slug(o.n).includes(q));
  });
  F.forEach(f => {
    const os = ALL.filter(o => o.f.id === f.id), c = {}; os.forEach(o => c[cur[o.id]] = (c[cur[o.id]] || 0) + 1);
    const ks = Object.keys(T).filter(k => c[k]);
    PAGE.querySelector(`[data-c="${f.id}"]`).innerHTML = `<span class="pill">${os.length} rune${os.length > 1 ? 's' : ''}</span>` + ks.map(k => `<span class="pill" style="--c:${T[k].c}"><i></i>${T[k].n} ${c[k]}</span>`).join('');
    PAGE.querySelector(`[data-b="${f.id}"]`).innerHTML = ks.map(k => `<span style="flex:${c[k]};background:${T[k].c}"></span>`).join('');
    const sec = document.getElementById(f.id); sec.querySelector('.empty').hidden = [...sec.querySelectorAll('.card')].some(c => !c.hidden);
  });
  if (!ADMIN) return;
  const n = ALL.filter(o => change(o.id)).length;
  barre.classList.toggle('on', n > 0 || !!msgSticky);
  if (!msgSticky) document.getElementById('msg').textContent = n ? `${n} rune${n > 1 ? 's' : ''} modifiée${n > 1 ? 's' : ''}, non enregistrée${n > 1 ? 's' : ''}` : '';
}
PAGE.addEventListener('change', e => {
  const b = e.target.closest('.tsel'); if (!b || !ADMIN) return;
  const id = b.closest('.card').dataset.id;
  if (b.classList.contains('rsel')) curR[id] = Number(b.value); else cur[id] = b.value;
  msgSticky = ''; render();
});
tierBox.addEventListener('click', e => { const b = e.target.closest('.tier'); if (!b) return; filter = filter === b.dataset.f ? '' : b.dataset.f; render(); });
rangBox.addEventListener('click', e => { const b = e.target.closest('.tier'); if (!b) return; filtreR = filtreR === b.dataset.r ? '' : b.dataset.r; render(); });
document.getElementById('q').addEventListener('input', e => { q = slug(e.target.value.trim()); render(); });
document.getElementById('undo').addEventListener('click', () => { Object.assign(cur, saved); Object.assign(curR, savedR); msgSticky = ''; render(); });
document.getElementById('copy').addEventListener('click', async () => {
  const txt = (ADMIN ? Object.keys(T) : visT).map(k => `${T[k].n} (${T[k].l})\n` + F.map(f => { const l = ALL.filter(o => o.f.id === f.id && cur[o.id] === k).map(o => curR[o.id] ? `${o.n} (${RANGS[curR[o.id]]})` : o.n); return l.length ? `- ${f.t} : ${l.join(', ')}` : ''; }).filter(Boolean).join('\n')).join('\n\n');
  const out = document.getElementById('copied');
  try { await navigator.clipboard.writeText(txt); out.textContent = 'Copié.'; } catch (e) { out.textContent = 'La copie a été refusée par le navigateur.'; }
});
// Admin : réécrit les 5 documents de catégories d'un coup (tout ou rien).
// Chaque rune : [famille, ordre, nom, rang (0 Apprenti … 4 Maître), traits ajoutés à la rune de base].
document.getElementById('commit').addEventListener('click', async () => {
  const msg = document.getElementById('msg'); msg.textContent = 'Enregistrement…';
  const groupes = Object.fromEntries(Object.keys(T).map(k => [k, []]));
  ALL.forEach(o => groupes[cur[o.id]].push([o.f.id, o.ordre, o.n, curR[o.id], o.p.slice(o.f.b.length)]));
  try {
    const b = writeBatch(db);
    for (const k of Object.keys(groupes)) b.set(doc(db, 'runique', k), { runes: JSON.stringify(groupes[k]) });
    await b.commit();
    Object.assign(saved, cur); Object.assign(savedR, curR); msgSticky = 'Enregistré. Les villages verront le changement à leur prochain chargement.'; msg.textContent = msgSticky; render();
    setTimeout(() => { msgSticky = ''; render(); }, 5000);
  } catch (e) { msgSticky = 'Échec de l\'enregistrement : ' + (e.code || e.message); msg.textContent = msgSticky; render(); }
});
render();
}
