/* Calculateurs de seuil (d100), utilisés par les onglets « Rolls ».
   Les règles (valeurs) ne sont PAS ici : elles viennent de Firestore avec le contenu protégé.
   Format d'un calculateur : { titre, base, min, max, texte, champs: [{ label, options: [[texte, valeur], …] }] }
   Seuil = base + somme des valeurs choisies, borné entre min et max. */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function monterCalculateurs(racine, calcs) {
  racine.querySelectorAll('.calc[data-calc]').forEach(box => {
    const c = calcs?.[box.dataset.calc];
    if (!c) { box.remove(); return; }
    box.innerHTML = `<h3>${esc(c.titre)}</h3><div class="calc-champs">${c.champs.map((ch, i) => `
      <label><span>${esc(ch.label)}</span><select data-i="${i}">${ch.options.map(([t, v], j) => `<option value="${j}">${esc(t)}</option>`).join('')}</select></label>`).join('')}
      </div><div class="calc-res"><span>${esc(c.texte)}</span><b>—</b><div class="calc-barre"><i></i></div><small></small></div>`;
    const sels = [...box.querySelectorAll('select')];
    const maj = () => {
      const brut = c.base + sels.reduce((s, sel) => s + c.champs[+sel.dataset.i].options[+sel.value][1], 0);
      const seuil = Math.max(c.min, Math.min(c.max, brut));
      box.querySelector('.calc-res b').textContent = seuil + '+';
      box.querySelector('.calc-barre i').style.width = (101 - seuil) + '%';
      box.querySelector('.calc-res small').textContent = `Chance de réussite : ${101 - seuil} %` + (brut !== seuil ? ` (seuil borné entre ${c.min} et ${c.max})` : '');
    };
    sels.forEach(s => s.addEventListener('change', maj));
    maj();
  });
}
