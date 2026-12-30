/* Le Fil des Moires : les interludes, de petites transitions animées aux moments charnières.
   Format « stories » (comme le film de Carton Plein) : barres de progression en haut, une scène animée en CSS/SVG,
   une bulle avec le personnage qui parle. Toucher à droite : suivant. À gauche : précédent. Appui long : pause.
   Moments : ouverture d'un chapitre, entrée d'un Gardien, Sceau tenu, grandes révélations.
   Les robots de test ne les voient pas (sauf window.INTERLUDE_TEST). */
(function (racine) {
  'use strict';
  const E = racine.Emojis, V = racine.Voix;
  const img = (e, x, y, t, cls, style) => { const s = E && E.src(e);
    return s ? `<image class="${cls || ''}" style="${style || ''}" href="${s}" x="${x - t / 2}" y="${y - t / 2}" width="${t}" height="${t}"/>`
      : `<text class="${cls || ''}" style="${style || ''}" x="${x}" y="${y + t * 0.35}" font-size="${t}" text-anchor="middle">${e}</text>`; };
  const imgH = e => { const s = E && E.src(e); return s ? `<img src="${s}" alt="">` : `<span>${e}</span>`; };
  const h = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const d = s => `animation-delay:${s}s`;
  const etoiles = (n, haut) => Array.from({ length: n }, (_, i) => `<circle class="il-scint" style="${d((h(i, 1) * 3).toFixed(1))}" cx="${(h(i, 2) * 360).toFixed(0)}" cy="${(h(i, 3) * (haut || 300)).toFixed(0)}" r="${(0.6 + h(i, 4)).toFixed(1)}" fill="#fff6d8"/>`).join('');
  const ciel = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="360" height="300" fill="url(#${id})"/>`;

  // ---------- Décors (360 × 300) ----------
  const DECORS = {
    bois: () => `${ciel('cb', '#0e1a14', '#1f3324')}${etoiles(20, 120)}
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 44 - 10} 300 L${i * 44 + 8} ${120 + h(i, 5) * 60} L${i * 44 + 26} 300 Z" fill="#0b130e" opacity="${(0.7 + h(i, 6) * 0.3).toFixed(2)}"/>`).join('')}
      ${Array.from({ length: 14 }, (_, i) => `<circle class="il-luciole" style="${d((h(i, 7) * 3).toFixed(1))}" cx="${(h(i, 8) * 360).toFixed(0)}" cy="${(150 + h(i, 9) * 130).toFixed(0)}" r="1.8" fill="#d8f07a"/>`).join('')}`,
    ruines: () => `${ciel('cr', '#2a1c2e', '#b8705a')}<circle cx="270" cy="90" r="26" fill="#ffd8a0" opacity=".85"/>
      ${[40, 95, 150, 230, 300].map((x, i) => `<rect x="${x}" y="${120 + (i % 2) * 30 + (i === 3 ? 60 : 0)}" width="22" height="${180 - (i % 2) * 30 - (i === 3 ? 60 : 0)}" fill="#e8dcc6"/><rect x="${x - 4}" y="${116 + (i % 2) * 30 + (i === 3 ? 60 : 0)}" width="30" height="8" fill="#d8ccb6"/>`).join('')}
      <rect x="0" y="270" width="360" height="30" fill="#5a4a46"/>
      ${Array.from({ length: 5 }, (_, i) => `<ellipse class="il-brume" style="${d(i * 0.7)}" cx="${i * 90}" cy="${255 + i % 2 * 10}" rx="90" ry="14" fill="#fff" opacity=".12"/>`).join('')}`,
    effiles: () => `${DECORS.ruines()}${Array.from({ length: 5 }, (_, i) => `<g class="il-marche" style="${d(i * 0.35)}">${img('🧎', 40 + i * 26, 250, 34, '', 'filter:grayscale(1) brightness(.6)')}</g>`).join('')}
      ${Array.from({ length: 16 }, (_, i) => `<circle class="il-etincelle" style="${d((h(i, 3) * 2.5).toFixed(1))}" cx="${(200 + h(i, 4) * 140).toFixed(0)}" cy="${(260 - h(i, 5) * 40).toFixed(0)}" r="1.6" fill="#ffb04a"/>`).join('')}`,
    etang: () => `${ciel('ce', '#07070f', '#141a26')}${etoiles(40, 170)}
      <ellipse cx="180" cy="235" rx="200" ry="70" fill="#05070c"/>
      <circle class="il-pouls" cx="180" cy="240" r="16" fill="#f6d27a" opacity=".5"/>
      ${[0, 1, 2].map(i => `<ellipse class="il-onde" style="${d(i * 1.1)}" cx="180" cy="240" rx="30" ry="8" fill="none" stroke="#f6d27a" stroke-width="1" opacity=".5"/>`).join('')}
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${10 + i * 8} 300 q ${2 + h(i, 2) * 4} -40 ${-2 + h(i, 3) * 6} -${60 + h(i, 4) * 30}" stroke="#0d1410" stroke-width="3" fill="none"/><path d="M${340 - i * 7} 300 q -3 -35 ${h(i, 5) * 5} -${55 + h(i, 6) * 30}" stroke="#0d1410" stroke-width="3" fill="none"/>`).join('')}`,
    nord: () => `${ciel('cn', '#3a2a2a', '#9a5a3a')}<path d="M0 300 L90 150 L140 200 L200 90 L260 190 L300 140 L360 300 Z" fill="#2a1a14"/><path d="M190 100 L200 88 L212 100 Z" fill="#e0763a"/>
      ${Array.from({ length: 7 }, (_, i) => `<circle class="il-fumee" style="${d(i * 0.5)}" cx="${(200 + (h(i, 5) - 0.5) * 20).toFixed(0)}" cy="80" r="${10 + i * 3}" fill="#6a5a55" opacity=".5"/>`).join('')}
      ${Array.from({ length: 24 }, (_, i) => `<circle class="il-cendre" style="${d((h(i, 7) * 4).toFixed(1))}" cx="${(h(i, 8) * 360).toFixed(0)}" cy="${(h(i, 9) * 120).toFixed(0)}" r="1.4" fill="#c9b8a8"/>`).join('')}`,
    forge: () => `<rect width="360" height="300" fill="#1a0a06"/><rect x="0" y="230" width="360" height="70" fill="#5a1a0a"/><rect class="il-lueur" x="0" y="226" width="360" height="8" fill="#f08a3a"/>
      <path d="M120 230 L120 120 Q180 70 240 120 L240 230 Z" fill="#2a120a" stroke="#6a3a1a" stroke-width="4"/><path class="il-lueur" d="M140 230 L140 140 Q180 105 220 140 L220 230 Z" fill="#a8401a"/>
      ${Array.from({ length: 18 }, (_, i) => `<circle class="il-etincelle" style="${d((h(i, 3) * 3).toFixed(1))}" cx="${(20 + h(i, 4) * 320).toFixed(0)}" cy="${(290 - h(i, 5) * 40).toFixed(0)}" r="1.8" fill="#ffb04a"/>`).join('')}`,
    lave: () => `<rect width="360" height="300" fill="#120806"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${i * 100 - 10}" y="40" width="50" height="200" fill="#24120c" stroke="#3a1a10"/>`).join('')}
      <path class="il-lave" d="M0 250 Q 60 235 120 250 T 240 250 T 360 250 V300 H0 Z" fill="#e0582a"/><path class="il-lave l2" d="M0 262 Q 60 250 120 262 T 240 262 T 360 262 V300 H0 Z" fill="#ffa040" opacity=".8"/>
      ${Array.from({ length: 12 }, (_, i) => `<circle class="il-etincelle" style="${d((h(i, 3) * 3).toFixed(1))}" cx="${(h(i, 4) * 360).toFixed(0)}" cy="250" r="1.6" fill="#ffd070"/>`).join('')}`,
    tartare: () => `${ciel('ct', '#06080e', '#1a2230')}
      <rect x="70" y="30" width="105" height="250" fill="#5a4a2a" stroke="#8a7440" stroke-width="3"/><rect x="185" y="30" width="105" height="250" fill="#5a4a2a" stroke="#8a7440" stroke-width="3"/>
      <rect class="il-entrebaille" x="175" y="30" width="10" height="250" fill="#9ad0ff" opacity=".4"/>
      ${[0, 1].map(k => `<path class="il-chaine" style="${d(k * 0.4)}" d="M${k ? 290 : 70} 60 Q 180 ${150 + k * 20} ${k ? 70 : 290} 240" stroke="#9a9080" stroke-width="5" fill="none" stroke-dasharray="8 6"/>`).join('')}
      ${Array.from({ length: 10 }, (_, i) => `<circle class="il-cendre" style="${d((h(i, 2) * 3).toFixed(1))}" cx="${(h(i, 3) * 360).toFixed(0)}" cy="${(h(i, 4) * 60).toFixed(0)}" r="1.2" fill="#9ad0ff"/>`).join('')}`,
    mer: () => `${ciel('cm', '#2e1a3e', '#f6c070')}<circle cx="180" cy="200" r="26" fill="#ffd890"/><rect y="200" width="360" height="100" fill="#1e4a62"/>
      ${Array.from({ length: 9 }, (_, i) => `<path class="il-vague" style="${d((i * 0.25).toFixed(2))}" d="M${i * 44 - 10} ${214 + (i % 3) * 22} q 11 -6 22 0 t 22 0" stroke="#7ab8c8" stroke-width="2" fill="none"/>`).join('')}
      <g class="il-tangue">${img('⛵', 90, 205, 46)}</g>`,
    ile: () => `${ciel('ci', '#1a2a3a', '#6a8aa0')}<rect y="220" width="360" height="80" fill="#1e4a62"/><path d="M40 225 Q 180 120 320 225 Z" fill="#1e3a22"/>
      ${Array.from({ length: 6 }, (_, i) => `<circle class="il-fumee bleue" style="${d(i * 0.6)}" cx="180" cy="150" r="${8 + i * 3}" fill="#7a9aff" opacity=".45"/>`).join('')}
      ${img('🦁', 110, 215, 26)}${img('🦁', 250, 215, 26)}${img('🐖', 180, 222, 22)}`,
    detroit: () => `${ciel('cd', '#0e1620', '#2a4a5a')}<rect y="170" width="360" height="130" fill="#183848"/>
      <path d="M0 300 L0 60 L60 40 L90 170 L80 300 Z" fill="#141a1e"/><path d="M360 300 L360 110 L300 120 L280 200 L300 300 Z" fill="#141a1e"/>
      <g class="il-tourbillon" style="transform-origin:300px 230px">${[0, 1, 2, 3].map(i => `<ellipse cx="300" cy="230" rx="${50 - i * 11}" ry="${16 - i * 3}" fill="none" stroke="#7ab8c8" stroke-width="2" opacity="${0.8 - i * 0.15}"/>`).join('')}</g>
      <circle cx="58" cy="90" r="10" fill="#000"/>${img('🐙', 58, 90, 22, 'il-surgit')}`,
    phare: () => `${ciel('cp', '#08061a', '#2a2050')}${etoiles(35, 200)}<rect y="250" width="360" height="50" fill="#0e0c18"/>
      <path d="M165 250 L172 70 L188 70 L195 250 Z" fill="#d8d0c0"/><rect x="168" y="56" width="24" height="16" fill="#fff6d0"/>
      <g class="il-faisceau" style="transform-origin:180px 64px"><path d="M180 64 L360 30 L360 100 Z" fill="#fff6d0" opacity=".25"/></g>`,
    abysses: () => `${ciel('ca', '#06142a', '#010408')}
      ${Array.from({ length: 16 }, (_, i) => `<circle class="il-bulle" style="${d((h(i, 2) * 4).toFixed(1))}" cx="${(h(i, 3) * 360).toFixed(0)}" cy="300" r="${(1.5 + h(i, 4) * 3).toFixed(1)}" fill="none" stroke="#7ab8e8"/>`).join('')}
      <ellipse class="il-oeil" cx="180" cy="190" rx="60" ry="22" fill="#e0c04a"/><ellipse class="il-oeil" cx="180" cy="190" rx="10" ry="20" fill="#120a04"/>`,
    ciel: () => `${ciel('cc', '#140c1e', '#06040a')}${etoiles(60)}`
  };
  const DECOR_CHAP = { I: 'bois', II: 'ruines', III: 'effiles', IV: 'etang', V: 'nord', VI: 'forge', VII: 'lave', VIII: 'tartare', IX: 'mer', X: 'ile', XI: 'detroit', XII: 'phare' };

  // ---------- Éléments superposés ----------
  const carteTitre = (haut, titre) => `<rect x="40" y="96" width="280" height="96" rx="12" fill="rgba(10,6,4,.55)" class="il-pop"/>
    <text class="il-pop" style="${d(0.3)}" x="180" y="132" text-anchor="middle" fill="#e0b04f" font-size="15" letter-spacing="3" font-family="Georgia">${haut.toUpperCase()}</text>
    <text class="il-in" style="${d(0.7)}" x="180" y="168" text-anchor="middle" fill="#f6ecd8" font-size="26" font-family="Georgia" font-variant="small-caps">${titre}</text>`;
  const tampon = (txt, coul) => `<g class="il-tampon" style="transform-origin:180px 150px"><rect x="70" y="124" width="220" height="52" rx="10" fill="${coul || '#e0b04f'}" stroke="#1a1008" stroke-width="4"/>
    <text x="180" y="160" text-anchor="middle" fill="#1a1008" font-size="24" font-family="Georgia" font-weight="bold" letter-spacing="2">${txt}</text></g>`;
  const filOr = (x1, y1, x2, y2, del) => `<line class="il-fil" style="${d(del || 0)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f6d27a" stroke-width="2.5" stroke-linecap="round"/>`;
  const halo = (x, y, r) => `<circle class="il-halo" cx="${x}" cy="${y}" r="${r}" fill="url(#ilHalo)"/>`;
  const pierre = (x, y, r) => `${halo(x, y, r * 2.4)}<path class="il-pouls" d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="#f6d27a" stroke="#fff6d0" stroke-width="1.5"/>`;

  // ---------- Les plans des révélations ----------
  const SCENES = {
    // Sept étoiles enchaînent une bête immense
    kronar: () => `${DECORS.ciel()}<path class="il-in" style="${d(0.2)}" d="M70 280 Q 70 170 130 150 Q 150 90 180 90 Q 210 90 230 150 Q 290 170 290 280 Z" fill="#120a14" stroke="#3a2a40" stroke-width="2"/>
      <path class="il-fissure" style="animation-delay:2.4s" d="M176 22 L182 30 L178 36 L184 42" stroke="#e0402a" stroke-width="2" fill="none"/>
      <ellipse class="il-oeil" cx="160" cy="125" rx="6" ry="3" fill="#e0402a"/><ellipse class="il-oeil" cx="200" cy="125" rx="6" ry="3" fill="#e0402a"/>
      ${[[60, 60], [120, 40], [180, 30], [240, 40], [300, 60], [40, 150], [320, 150]].map(([x, y], i) => `<g class="il-pop" style="${d(0.8 + i * 0.25)}">${pierre(x, y, 9)}</g>${filOr(x, y, 180 + (x - 180) * 0.3, 200, 1 + i * 0.25)}`).join('')}`,
    fuseau: () => `${DECORS.ciel()}${[0, 1, 2, 3].map(k => `<g class="il-pop" style="${d(0.3 + k * 0.5)}"><rect x="${70 + k * 62}" y="120" width="14" height="80" rx="6" fill="${k === 3 ? '#f2c96a' : '#8a6446'}"/>
      <ellipse cx="${77 + k * 62}" cy="120" rx="18" ry="6" fill="${k === 3 ? '#f6d27a' : '#a07a52'}"/></g>`).join('')}
      <g class="il-tourne" style="transform-origin:263px 160px;${d(2.4)}">${halo(263, 160, 50)}</g>${filOr(263, 200, 263, 290, 2.8)}`,
    statue: () => `${DECORS.lave()}<g class="il-in" style="${d(0.2)}"><rect x="150" y="200" width="60" height="40" fill="#6a5a3a"/>
      <path d="M160 200 L162 120 Q180 104 198 120 L200 200 Z" fill="#a07a3a"/><circle cx="180" cy="100" r="20" fill="#a07a3a"/><line x1="200" y1="140" x2="232" y2="96" stroke="#c0a060" stroke-width="5"/></g>
      ${[0, 1, 2, 3, 4].map(i => `<line class="il-rature" style="${d(1.2 + i * 0.25)}" x1="${166 + i * 2}" y1="${88 + i * 5}" x2="${194 - i * 2}" y2="${92 + i * 5}" stroke="#4a3a20" stroke-width="3"/>`).join('')}
      <text class="il-in" style="${d(2.6)}" x="180" y="232" text-anchor="middle" fill="#f3e6cf" font-size="9" font-family="Georgia" font-style="italic">Celui qui fit tourner le quatrième fuseau</text>`,
    atropos: () => `${DECORS.ciel()}${filOr(0, 150, 360, 150, 0.2)}
      <g class="il-ciseaux" style="transform-origin:180px 150px">${img('✂️', 180, 150, 110)}</g>
      ${Array.from({ length: 10 }, (_, i) => `<line class="il-chute" style="${d((1.6 + h(i, 2) * 1.5).toFixed(1))}" x1="${40 + i * 30}" y1="0" x2="${44 + i * 30}" y2="40" stroke="${['#c4492a', '#4b8a3a', '#2c6fb3', '#c9a417'][i % 4]}" stroke-width="2"/>`).join('')}`,
    filPremier: () => `${DECORS.abysses()}${filOr(180, 300, 180, 40, 0.8)}${halo(180, 60, 50)}${img('🧔🏻', 180, 60, 40, 'il-pop', d(2.4))}`
  };

  // ---------- Lecteur ----------
  let actif = null;
  function jouer(plans, fin) {
    if (!plans || !plans.length) return fin && fin();
    if (navigator.webdriver && !racine.INTERLUDE_TEST) return fin && fin();
    const C = racine.Chant1, persos = (C && C.PERSOS) || {};
    let i = 0, fini = false, t0 = 0, tm = null, page = 0;
    const el = document.createElement('div');
    el.className = 'interlude'; el.setAttribute('role', 'dialog');
    document.body.appendChild(el);
    actif = el;
    const quitter = () => {
      if (fini) return; fini = true; V && V.stop && V.stop();
      el.classList.add('sortie');
      setTimeout(() => { el.remove(); actif = null; if (fin) fin(); }, 280);
    };
    const montrer = k => {
      i = Math.max(0, Math.min(k, plans.length - 1));
      const p = plans[i], dernier = i === plans.length - 1, P = persos[p.qui] || {};
      const parle = !!(p.texte && V && V.actif && V.actif());
      // Avec la voix, la barre suit le rythme de la lecture (environ 75 ms par caractère)
      const duree = Math.max(p.d || 4.5, parle ? (p.texte || '').length * 0.075 : Math.min(9, (p.texte || '').length * 0.055));
      el.innerHTML = `<div class="il-barres">${plans.map((x, n) => `<i class="${n < i ? 'vu' : n === i ? 'en-cours' : ''}" style="--dur:${duree}s"><b></b></i>`).join('')}</div>
        <div class="il-haut"><span>${p.titre || ''}</span><button class="lien" type="button">Passer</button></div>
        <div class="il-scene"><svg viewBox="0 0 360 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="ilHalo"><stop offset="0" stop-color="#f6d27a" stop-opacity=".75"/><stop offset="1" stop-color="#f6d27a" stop-opacity="0"/></radialGradient></defs>${p.scene}</svg></div>
        ${p.texte ? `<div class="il-legende ${p.qui === 'narrateur' || !P.nom ? 'recit' : ''}">${P.emoji && p.qui !== 'narrateur' ? `<div class="il-por">${imgH(P.emoji)}</div>` : ''}<p>${P.nom && p.qui !== 'narrateur' ? `<b>${P.nom}</b>` : ''}${p.texte}</p></div>` : ''}
        <div class="il-indice">${dernier ? 'Touche pour continuer' : 'Touche pour passer à la suite'}</div>`;
      el.querySelector('.il-haut button').onclick = e => { e.stopPropagation(); quitter(); };
      if (p.son && racine.Son) try { racine.Son.jouer(p.son); } catch (e) { /* son facultatif */ }
      // On ne tourne la page que quand la barre est pleine ET que la voix a fini de parler : jamais de parole coupée
      const ma = ++page; let barreFinie = false, voixFinie = !parle;
      const avancer = () => { if (fini || ma !== page || !barreFinie || !voixFinie) return; if (dernier) quitter(); else montrer(i + 1); };
      if (parle) V.dire(p.qui || 'narrateur', p.texte).then(() => { if (ma !== page) return; setTimeout(() => { voixFinie = true; avancer(); }, 450); });
      el.querySelector('.il-barres .en-cours b').addEventListener('animationend', () => { barreFinie = true; avancer(); }, { once: true });
    };
    el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; t0 = Date.now(); clearTimeout(tm); tm = setTimeout(() => el.classList.add('pause'), 220); });
    el.addEventListener('pointerup', e => {
      clearTimeout(tm); const pause = el.classList.contains('pause'); el.classList.remove('pause');
      if (e.target.closest('button') || pause || Date.now() - t0 > 450 || fini) return;
      V && V.stop && V.stop();
      if (e.clientX < innerWidth * 0.3) montrer(i - 1); else if (i < plans.length - 1) montrer(i + 1); else quitter();
    });
    el.addEventListener('pointercancel', () => { clearTimeout(tm); el.classList.remove('pause'); });
    el.addEventListener('contextmenu', e => e.preventDefault());
    montrer(0);
  }

  // ---------- Les séquences ----------
  // Ouverture d'un chapitre : la carte-titre, ce qui vient de se passer, où l'on va, la quête
  function chapitre(o) {
    const dec = DECORS[DECOR_CHAP[o.num]] || DECORS.ciel, plans = [];
    plans.push({ titre: o.bilan || (o.chant ? 'Chant ' + o.chant : ''), scene: dec() + carteTitre('Chapitre ' + o.num, o.titre), qui: o.fin ? o.fin[0] : 'narrateur', texte: o.fin ? o.fin[1] : '', d: 4.5, son: 'page' });
    (o.ouverture || []).forEach((l, k) => {
      const P = ((racine.Chant1 || {}).PERSOS || {})[l[0]] || {};
      plans.push({ titre: 'Chapitre ' + o.num, scene: dec() + (P.emoji ? `<g class="il-in" style="${d(0.2)}">${halo(180, 150, 60)}${img(P.emoji, 180, 150, 64)}</g>` : ''), qui: l[0], texte: l[1] });
    });
    if (o.objectif) plans.push({ titre: 'Ta quête', scene: dec() + `<rect x="24" y="70" width="312" height="160" rx="14" fill="rgba(245,230,200,.92)" class="il-pop"/>
      <text class="il-in" style="${d(0.3)}" x="180" y="104" text-anchor="middle" fill="#8a5a1e" font-size="14" letter-spacing="3" font-family="Georgia">🧵 TA QUÊTE</text>
      <foreignObject x="40" y="114" width="280" height="110"><div xmlns="http://www.w3.org/1999/xhtml" class="il-obj">${o.objectif}</div></foreignObject>`, d: 5 });
    return plans;
  }
  // Un Gardien se lève
  function gardien(g, texte) {
    const lieu = DECORS[g.decor] || DECORS.ciel;
    return [{ titre: 'Le Gardien', son: 'tete', d: 4.2, qui: 'narrateur', texte,
      scene: `${lieu()}<rect width="360" height="300" fill="rgba(0,0,0,.45)"/>
        <g class="il-surgit">${halo(180, 150, 90)}${img(g.emoji, 180, 150, 120, '', 'filter:drop-shadow(0 0 12px rgba(224,64,42,.8))')}</g>
        <text class="il-tampon" style="transform-origin:180px 262px;${d(1.1)}" x="180" y="268" text-anchor="middle" fill="#f6ecd8" font-size="22" font-family="Georgia" font-variant="small-caps" stroke="#1a1008" stroke-width="1">${g.nom}</text>` }];
  }
  // Un Sceau tient
  function sceau(nom, n, texte, qui) {
    return [
      { titre: nom, son: 'niveau', d: 4.5, qui: qui || 'clotho', texte,
        scene: `${DECORS.ciel()}${pierre(180, 140, 34)}${[0, 1, 2, 3].map(k => `<path class="il-chaine" style="${d(0.6 + k * 0.3)}" d="M${k % 2 ? 360 : 0} ${60 + k * 50} Q 180 ${140 + (k - 1.5) * 20} 180 140" stroke="#c0a060" stroke-width="4" fill="none" stroke-dasharray="7 5"/>`).join('')}${tampon('SCEAU TENU')}` },
      { titre: 'Les sept Sceaux', d: 4.5, qui: 'narrateur', texte: `${n} Sceau${n > 1 ? 'x' : ''} sur sept tienne${n > 1 ? 'nt' : ''}. Kronar dort encore.`,
        scene: `${DECORS.ciel()}${[0, 1, 2, 3, 4, 5, 6].map(k => { const a = -Math.PI / 2 + k * 2 * Math.PI / 7, x = 180 + Math.cos(a) * 95, y = 150 + Math.sin(a) * 95;
          return k < n ? `<g class="il-pop" style="${d(0.3 + k * 0.35)}">${pierre(Math.round(x), Math.round(y), 14)}</g>` : `<circle class="il-in" style="${d(0.3 + k * 0.2)}" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="12" fill="none" stroke="#5a4a40" stroke-width="2" stroke-dasharray="3 4"/>`; }).join('')}
          <text class="il-in" style="${d(2.6)}" x="180" y="158" text-anchor="middle" fill="#e0b04f" font-size="28" font-family="Georgia">${n} / 7</text>` }
    ];
  }
  // Une révélation : un plan par réplique, sur la même scène
  function revelation(id, lignes, titre) {
    const sc = SCENES[id] || DECORS.ciel;
    return lignes.map((l, k) => ({ titre: titre || 'Révélation', scene: sc(), qui: l[0], texte: l[1], d: 5, son: k === 0 ? 'evolue' : null }));
  }

  // Naissance de la Chimère : les cinq parties se rejoignent, puis elle apparaît
  function naissance(emojis, nom, titre, portrait) {
    const pos = [[60, 70], [300, 70], [40, 230], [320, 230], [180, 40]];
    return [
      { titre: "L'Antre d'Échidna", son: 'evolue', d: 4, qui: 'narrateur', texte: 'Échidna coud les bêtes entre elles, fil par fil.',
        scene: `${DECORS.ciel()}${halo(180, 160, 70)}${emojis.map((e, k) => `<g class="il-converge" style="--dx:${180 - pos[k][0]}px;--dy:${160 - pos[k][1]}px;${d(0.2 + k * 0.25)}">${img(e, pos[k][0], pos[k][1], 46)}</g>${filOr(pos[k][0], pos[k][1], 180, 160, 0.2 + k * 0.25)}`).join('')}` },
      { titre: nom, son: 'niveau', d: 5, qui: 'narrateur', texte: (titre || nom) + ' ouvre les yeux. Elle se souvient de chacune des cinq.',
        scene: `${DECORS.ciel()}${halo(180, 140, 95)}<g class="il-surgit">${portrait ? `<g transform="translate(105 62)">${portrait}</g>` : img('🐉', 180, 150, 120)}</g>${emojis.map((e, k) => `<g class="il-pop" style="${d(1 + k * 0.15)}">${img(e, 70 + k * 55, 262, 22)}</g>`).join('')}<g transform="translate(0 70)">${tampon(nom.toUpperCase().slice(0, 16))}</g>` }
    ];
  }
  racine.Interlude = { jouer, chapitre, gardien, sceau, revelation, naissance, DECORS, DECOR_CHAP, enCours: () => !!actif };
})(window);
