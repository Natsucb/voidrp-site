/* Affichage du lexique du fuinjutsu.
   Ce fichier est public mais ne contient AUCUN mot du lexique : tout vient de Firestore
   (document pages/fuinjutsu), lisible seulement par les comptes connectés.
   Champs du document : donnees (texte JSON {F,R,EX,TEXTES}), repartition ({idSymbole: d|t|r}). */
import { exiger, lirePage, ecrirePage } from './auth.js';

const SESSION = await exiger();
const ADMIN = SESSION.admin;
const PAGE = document.getElementById('page');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const message = html => { PAGE.innerHTML = `<main class="band"><div class="wrap">${html}</div></main>`; };

let doc;
try { doc = await lirePage('fuinjutsu'); }
catch (e) { message(`<h1>Accès refusé</h1><p class="muted">La base a refusé la lecture (${esc(e.code || e.message)}).</p>`); throw e; }
if (!doc || !doc.donnees) {
  message(`<h1>Lexique pas encore en ligne</h1><p class="muted">${ADMIN
    ? 'Envoie-le depuis ton PC : lance serveur-local.ps1 puis ouvre http://localhost:8080/prive/envoyer-lexique.html.'
    : 'Le contenu de cette page arrive bientôt.'}</p>`);
} else {
  afficher(JSON.parse(doc.donnees), doc.repartition || {});
}

function afficher({ F, R, EX, TEXTES: X }, saved) {
const T={d:{n:"Départ",l:"donné aux villages au lancement",c:"var(--ind)"},t:{n:"Trame",l:"obtenu lors d'une trame",c:"var(--red)"},r:{n:"Réserve",l:"choisi plus tard par l'équipe",c:"var(--res)"}};
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/gi,'-').toLowerCase();
const W={},ALL=[];
F.forEach(f=>f.w.forEach((w,i)=>{const o={id:f.id+'-'+slug(w[0]),f,n:w[0],g:w[1],p:[...f.b,...w[2]],def:w[3],base:i===0};W[w[0]]=o;ALL.push(o)}));
const tierOf=(o,m)=>(T[m[o.id]]?m[o.id]:o.def);
const cur={};ALL.forEach(o=>cur[o.id]=tierOf(o,saved));

function paths(o,tx){tx=tx?` transform="${tx}"`:'';let s=o.p.map(d=>`<path d="${esc(d)}"${tx} fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
 if(o.g)s+=`<circle cx="${o.g==='f'?9:91}" cy="9" r="5" fill="currentColor"${tx}/>`;return s}
const gl=o=>`<svg viewBox="0 0 100 100" aria-hidden="true">${paths(o)}</svg>`;
function seal(tokens){let x=8,s='';tokens.forEach(k=>{const o=W[k];
 if(o&&o.f.li){s+=paths(o,`translate(${x} 33) scale(0.56)`);x+=62}
 else if(o){s+=paths(o,`translate(${x} 8)`);x+=108}
 else{const w=k.length*36+18;s+=`<text x="${x+w/2}" y="84" text-anchor="middle" font-size="68" font-weight="700" fill="currentColor" font-family="Zen Kaku Gothic New, sans-serif">${esc(k)}</text>`;x+=w+6}});
 return `<svg viewBox="0 0 ${x+4} 116" role="img" aria-label="${esc(tokens.join(' · '))}">${s}</svg>`}

const sous=o=>ADMIN
 ?`<div class="seg" role="group" aria-label="Moment d'apparition de ${esc(o.n)}">${Object.keys(T).map(k=>`<button type="button" data-t="${k}" style="--c:${T[k].c}" title="${T[k].l}">${T[k].n}</button>`).join('')}</div>`
 :`<div class="moment"></div>`;

PAGE.innerHTML=`
<section class="band hero"><div class="wrap">
 <div><h1>${esc(X.titre)}</h1><p class="lead">${esc(X.intro)}</p><p class="muted">${esc(X.intro2)}</p></div>
 <div><div class="tag">${seal(X.sceauAccueil)}<div class="hanko">sceau<br>actif</div></div><div class="cap">${esc(X.legendeAccueil)}</div></div>
</div></section>
<nav class="fam-nav" aria-label="Familles"><div class="scroll"><a href="#regles">Règles</a><a href="#repartition">Répartition</a>${F.map(f=>`<a href="#${esc(f.id)}">${esc(f.t)}</a>`).join('')}<a href="#nombres">Nombres</a><a href="#exemples">Exemples</a></div></nav>
<main>
 <section class="band" id="regles"><div class="wrap"><h2>Comment lire un sceau</h2><p class="muted">${esc(X.regles)}</p>
  <div class="rules">${R.map(r=>`<div class="rule"><div class="demo">${gl(W[r[0][0]])}<span>→</span>${gl(W[r[0][1]])}</div><h3>${esc(r[1])}</h3><p class="muted">${esc(r[2])}</p></div>`).join('')}</div></div></section>
 <section class="band fam" id="repartition"><div class="wrap"><h2>Moments d'apparition</h2>
  <p class="muted">Chaque symbole appartient à un des trois moments. Cliquez sur un moment pour n'afficher que ses symboles.${ADMIN?' En tant qu\'admin, changez le moment d\'un symbole avec les boutons sous sa carte, puis enregistrez.':''}</p>
  <div class="tiers" id="tiers"></div>
  <div class="tools"><input id="q" type="search" placeholder="Chercher un mot…" aria-label="Chercher un mot"><button class="btn" id="copy">Copier la répartition</button><span id="copied" class="muted" aria-live="polite"></span></div></div></section>
 <div id="fams">${F.map(f=>`<section class="band fam" id="${esc(f.id)}"><div class="wrap"><div class="fhead"><div class="fbase">${gl(ALL.find(o=>o.f===f&&o.base))}</div><div><h2>${esc(f.t)}</h2><p class="muted" style="margin:0">${esc(f.d)}</p><div class="counts" data-c="${esc(f.id)}"></div></div></div><div class="grid">${ALL.filter(o=>o.f===f).map(o=>`<div class="card${o.base?' base':''}" data-id="${esc(o.id)}">${gl(o)}<div class="nm">${esc(o.n)}</div><div class="meta">${o.base?'symbole de base':o.g==='f'?'féminin':o.g==='m'?'masculin':'—'}</div>${sous(o)}</div>`).join('')}</div><p class="empty" hidden>Aucun symbole ne correspond.</p></div></section>`).join('')}</div>
 <section class="band fam" id="nombres"><div class="wrap"><h2>Nombres</h2><p>${esc(X.nombres)}</p>
  <div class="digits">${[...'0123456789'].map(n=>`<span>${n}</span>`).join('')}</div><p class="muted">${esc(X.nombres2)}</p></div></section>
 <section class="band fam" id="exemples"><div class="wrap"><h2>Exemples de sceaux</h2><p class="muted">${esc(X.exemples)}</p>
  <div class="ex">${EX.map(e=>`<div class="seal"><h3>${esc(e[0])}</h3><div class="strip">${seal(e[1])}</div><p style="margin:0 0 4px">${esc(e[2])}</p><div class="words">${esc(e[1].join(' · '))}</div></div>`).join('')}</div></div></section>
</main>
<footer class="band"><div class="wrap">${esc(X.pied)}</div></footer>`;

let filter='',q='',msgSticky='';
const tierBox=document.getElementById('tiers');
function render(){
 const cnt={d:0,t:0,r:0};ALL.forEach(o=>cnt[cur[o.id]]++);
 tierBox.innerHTML=Object.keys(T).map(k=>`<button type="button" class="tier" data-f="${k}" aria-pressed="${filter===k}" style="--c:${T[k].c}"><b>${cnt[k]}</b><span>${T[k].n}</span><small>${T[k].l}</small></button>`).join('');
 document.querySelectorAll('.card').forEach(c=>{const id=c.dataset.id,t=cur[id],o=ALL.find(a=>a.id===id);
  c.style.setProperty('--c',T[t].c);c.classList.toggle('changed',ADMIN&&t!==tierOf(o,saved));
  c.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  const m=c.querySelector('.moment');if(m)m.textContent=T[t].n;
  c.hidden=(filter&&t!==filter)||(q&&!slug(o.n).includes(q));});
 F.forEach(f=>{const c={d:0,t:0,r:0};ALL.filter(o=>o.f===f).forEach(o=>c[cur[o.id]]++);
  document.querySelector(`[data-c="${f.id}"]`).innerHTML=Object.keys(T).map(k=>`<span class="pill" style="--c:${T[k].c}"><i></i>${T[k].n} : ${c[k]}</span>`).join('');
  const sec=document.getElementById(f.id);sec.querySelector('.empty').hidden=[...sec.querySelectorAll('.card')].some(c=>!c.hidden);});
 if(!ADMIN)return;
 const n=ALL.filter(o=>cur[o.id]!==tierOf(o,saved)).length;
 document.getElementById('save').classList.toggle('on',n>0||!!msgSticky);
 if(!msgSticky)document.getElementById('msg').textContent=n?`${n} changement${n>1?'s':''} non enregistré${n>1?'s':''}`:'';
}
document.getElementById('fams').addEventListener('click',e=>{const b=e.target.closest('.seg button');if(!b||!ADMIN)return;cur[b.closest('.card').dataset.id]=b.dataset.t;msgSticky='';render()});
tierBox.addEventListener('click',e=>{const b=e.target.closest('.tier');if(!b)return;filter=filter===b.dataset.f?'':b.dataset.f;render()});
document.getElementById('q').addEventListener('input',e=>{q=slug(e.target.value.trim());render()});
document.getElementById('undo').addEventListener('click',()=>{ALL.forEach(o=>cur[o.id]=tierOf(o,saved));msgSticky='';render()});
document.getElementById('copy').addEventListener('click',async()=>{
 const txt=Object.keys(T).map(k=>`${T[k].n} (${T[k].l})\n`+F.map(f=>{const l=ALL.filter(o=>o.f===f&&cur[o.id]===k).map(o=>o.n);return l.length?`- ${f.t} : ${l.join(', ')}`:''}).filter(Boolean).join('\n')).join('\n\n');
 const out=document.getElementById('copied');try{await navigator.clipboard.writeText(txt);out.textContent='Copié.'}catch(e){out.textContent='La copie a été refusée par le navigateur.'}});
// Admin : enregistre directement dans Firestore, visible tout de suite par les villages.
document.getElementById('commit').addEventListener('click',async()=>{
 const msg=document.getElementById('msg');msg.textContent='Enregistrement…';
 const rep={};ALL.forEach(o=>{if(cur[o.id]!==o.def)rep[o.id]=cur[o.id]});
 try{await ecrirePage('fuinjutsu',{repartition:rep});saved=rep;msgSticky='';render();msg.textContent='Enregistré.';document.getElementById('save').classList.add('on');setTimeout(render,2000)}
 catch(e){msgSticky='Échec de l\'enregistrement : '+(e.code||e.message);msg.textContent=msgSticky}});
render();
}
