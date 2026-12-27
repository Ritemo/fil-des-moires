/* Le Fil des Moires : le portrait de la Chimère, dessiné en vecteurs.
   Une seule bête cohérente (vue de profil, tournée vers la gauche) :
   la tête donne la forme du crâne, le corps la robe (écailles, fourrure, bronze...),
   les pattes la forme des membres, la queue son extrémité, et l'attribut l'habille (ailes, cornes, flammes...).
   Chaque espèce apporte sa palette, si bien que toutes les combinaisons restent harmonieuses. */
(function (racine) {
  // Palette par espèce : principale, sombre, claire, accent
  const PAL = {
    satyre: ['#8a5a3a', '#4e301e', '#c49064', '#e8c45a'],
    harpie: ['#7a6a8e', '#433856', '#b4a6c8', '#e0c47a'],
    sirene: ['#2f9fa8', '#18606a', '#86dadb', '#f2b8d2'],
    dryade: ['#5f8f3e', '#35541f', '#a2cd6e', '#e6d47a'],
    salamandre: ['#d0542a', '#842a14', '#f59c4c', '#ffd34a'],
    chien_cendre: ['#5c5762', '#2c2830', '#928c99', '#ff7a2a'],
    automate: ['#b07a3a', '#674419', '#e2b272', '#6ad8ff'],
    stymphalide: ['#9c6c3a', '#5a3a1c', '#d8a462', '#f2d27e'],
    biche: ['#c8943e', '#7a5620', '#f2ca7c', '#ffe08a'],
    nereide: ['#3f7fc8', '#20467e', '#90c2f2', '#e8f6ff'],
    crabe: ['#c0483a', '#6e221a', '#f08c6c', '#ffd2a2']
  };
  // Familles de forme
  const TETE = { chien_cendre: 'canin', satyre: 'bouc', biche: 'cerf', harpie: 'oiseau', stymphalide: 'oiseau', salamandre: 'saurien', sirene: 'marin', nereide: 'marin', automate: 'bronze', dryade: 'plante', crabe: 'crabe' };
  const ROBE = { chien_cendre: 'fourrure', satyre: 'fourrure', biche: 'fourrure', harpie: 'plumes', stymphalide: 'plumes', salamandre: 'ecailles', sirene: 'ecailles', nereide: 'ecailles', automate: 'plaques', dryade: 'ecorce', crabe: 'carapace' };
  const PIED = { chien_cendre: 'griffe', salamandre: 'griffe', satyre: 'sabot', biche: 'sabot', harpie: 'serre', stymphalide: 'serre', sirene: 'nageoire', nereide: 'nageoire', automate: 'bronze', dryade: 'racine', crabe: 'crabe' };
  const BOUT = { salamandre: 'flamme', sirene: 'nageoire', nereide: 'nageoire', harpie: 'plumes', stymphalide: 'plumes', satyre: 'touffe', biche: 'touffe', chien_cendre: 'braise', dryade: 'feuille', crabe: 'pince', automate: 'lame' };
  const p = id => PAL[id] || PAL.satyre;

  // ---------- Tête (centre vers 30,36) ----------
  function tete(esp, uid) {
    const [c, s, l, a] = p(esp), f = TETE[esp] || 'canin';
    const oeil = (x, y, coul, fente) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${coul}"/>` + (fente ? `<ellipse cx="${x}" cy="${y}" rx=".7" ry="2" fill="#140c08"/>` : `<circle cx="${x - .5}" cy="${y}" r="1.1" fill="#140c08"/><circle cx="${x - 1}" cy="${y - .8}" r=".5" fill="#fff"/>`);
    switch (f) {
      case 'canin': return `<path d="M33 26 L36 13 L40 28Z M38 28 L44 16 L45 31Z" fill="${s}"/><path d="M34.5 22 L36 16 L38 24Z" fill="${a}" opacity=".7"/>
        <path d="M22 30 C27 24 38 24 43 31 C45 38 41 44 35 45 L20 45 C13 45 10 42 12 39 C14 36 18 33 22 30Z" fill="url(#${uid}t)"/>
        <path d="M12 39 C16 41 22 42 28 41" stroke="${s}" stroke-width="1.2" fill="none"/><ellipse cx="12.5" cy="38.6" rx="2.2" ry="1.7" fill="#1a1214"/>${oeil(28, 33, a, true)}`;
      case 'bouc': return `<path d="M22 33 C23 26 35 24 41 30 C44 37 39 44 31 46 L22 47 C17 47 15 43 16 39Z" fill="url(#${uid}t)"/>
        <path d="M21 46 L23 54 L27 46Z" fill="${l}"/><path d="M33 27 C30 17 41 12 46 19 C48 25 42 28 40 24" stroke="${a}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M38 31 L45 29 L41 34Z" fill="${s}"/><ellipse cx="16.5" cy="41" rx="1.4" ry="1" fill="#1a1214"/>${oeil(27, 34, '#f2d27a', true)}`;
      case 'cerf': return `<path d="M33 27 L29 14 M29 14 L25 10 M29 14 L30 7 M38 28 L41 15 M41 15 L45 11 M41 15 L39 8" stroke="${a}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M14 41 C17 33 28 27 39 30 C43 35 41 41 35 43 L21 45 C17 45 14 44 14 41Z" fill="url(#${uid}t)"/>
        <path d="M37 30 C42 25 47 26 46 30 C45 33 41 33 38 33Z" fill="${s}"/><ellipse cx="14.8" cy="40.6" rx="1.6" ry="1.2" fill="#1a1214"/>${oeil(27, 34, '#3a2414')}`;
      case 'oiseau': return `<path d="M40 30 L50 24 L44 32 L52 31 L43 35Z" fill="${s}"/>
        <circle cx="32" cy="35" r="11" fill="url(#${uid}t)"/>
        ${esp === 'harpie' ? `<path d="M23 31 C15 31 11 36 13 42 C15 38 19 38 23 39Z" fill="${a}"/>` : `<path d="M23 32 L10 37 L23 40Z" fill="${a}"/><path d="M23 36 L12 37" stroke="${s}" stroke-width=".8"/>`}
        ${oeil(28, 33, '#fff3c4')}`;
      case 'saurien': return `<path d="M37 29 L43 21 L42 30 L49 27 L43 34 L49 36 L41 38Z" fill="${a}" opacity=".9"/>
        <path d="M9 39 C13 32 28 28 40 32 C43 38 39 43 31 44 L14 44 C10 44 8 41 9 39Z" fill="url(#${uid}t)"/>
        <path d="M10 40 C17 41 24 41 31 40" stroke="${s}" stroke-width="1.1" fill="none"/>${oeil(26, 34, '#ffe066', true)}`;
      case 'marin': return `<path d="M24 28 C31 19 45 22 47 33 C46 41 51 47 56 50 C47 51 40 45 37 41Z" fill="${l}" opacity=".85"/>
        <ellipse cx="30" cy="36" rx="10.5" ry="11.5" fill="url(#${uid}t)"/>
        <path d="M37 33 L45 28 L42 37Z" fill="${a}" opacity=".8"/><path d="M21 40 C23 42 26 42 27 41" stroke="${s}" stroke-width="1" fill="none"/>${oeil(26, 34, a)}`;
      case 'bronze': return `<path d="M30 25 L30 18" stroke="${s}" stroke-width="1.6"/><circle cx="30" cy="17" r="2" fill="${a}"/>
        <rect x="18" y="25" width="25" height="20" rx="4" fill="url(#${uid}t)"/><rect x="16" y="31" width="24" height="6" rx="2" fill="#1a1410"/>
        <rect x="19" y="33" width="11" height="2" rx="1" fill="${a}"/><circle cx="39" cy="28" r="1" fill="${s}"/><circle cx="39" cy="42" r="1" fill="${s}"/>`;
      case 'plante': return `<ellipse cx="30" cy="36" rx="11" ry="10.5" fill="url(#${uid}t)"/>
        ${[[22, 25, -40], [28, 22, -10], [35, 23, 20], [41, 28, 50]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="6.5" transform="rotate(${r} ${x} ${y})" fill="${l}" stroke="${s}" stroke-width=".7"/>`).join('')}
        <path d="M26 44 C30 46 34 45 37 42" stroke="#6b4a2e" stroke-width="1.2" fill="none"/>${oeil(26, 35, '#e6ff7a')}`;
      case 'crabe': return `<path d="M26 28 L24 19 M33 28 L35 19" stroke="${s}" stroke-width="1.6"/><circle cx="24" cy="18" r="2.6" fill="#fff4dc"/><circle cx="35" cy="18" r="2.6" fill="#fff4dc"/>
        <circle cx="23.5" cy="18" r="1.2" fill="#140c08"/><circle cx="34.5" cy="18" r="1.2" fill="#140c08"/>
        <path d="M16 38 C16 29 42 27 44 38 C42 45 18 47 16 38Z" fill="url(#${uid}t)"/><path d="M17 41 L11 44 M19 43 L14 47" stroke="${s}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    return '';
  }
  // ---------- Robe du corps (motif découpé dans la silhouette) ----------
  function motif(esp) {
    const [c, s, l] = p(esp), f = ROBE[esp];
    const g = [];
    if (f === 'ecailles') for (let y = 52; y < 88; y += 5) for (let x = 38 + (y % 10 ? 3 : 0); x < 96; x += 6) g.push(`<path d="M${x} ${y} q3 4 6 0" stroke="${s}" stroke-width=".9" fill="none" opacity=".55"/>`);
    if (f === 'fourrure') for (let i = 0; i < 16; i++) { const x = 44 + (i * 7) % 46, y = 55 + (i * 11) % 26; g.push(`<path d="M${x} ${y} l3 4" stroke="${s}" stroke-width="1.1" opacity=".45" stroke-linecap="round"/>`); }
    if (f === 'plumes') for (let y = 54; y < 86; y += 6) for (let x = 42 + (y % 12 ? 0 : 4); x < 96; x += 8) g.push(`<path d="M${x} ${y} q4 6 8 0" stroke="${l}" stroke-width="1" fill="none" opacity=".6"/>`);
    if (f === 'plaques') { g.push(`<path d="M52 49 V86 M70 49 V86 M38 67 H96" stroke="${s}" stroke-width="1.2" opacity=".6"/>`); [[47, 56], [58, 56], [76, 56], [87, 60], [47, 76], [76, 78]].forEach(([x, y]) => g.push(`<circle cx="${x}" cy="${y}" r="1.1" fill="${l}"/>`)); }
    if (f === 'ecorce') for (let x = 44; x < 94; x += 7) g.push(`<path d="M${x} 50 q-3 9 0 18 q3 9 0 18" stroke="#4a3220" stroke-width="1.2" fill="none" opacity=".5"/>`);
    if (f === 'carapace') { for (let x = 50; x < 94; x += 9) g.push(`<path d="M${x} 49 q-4 18 0 37" stroke="${s}" stroke-width="1.3" fill="none" opacity=".55"/>`); g.push(`<path d="M42 60 Q66 48 92 60" stroke="${l}" stroke-width="1.4" fill="none" opacity=".6"/>`); }
    // Ventre plus clair
    g.push(`<path d="M42 74 C52 84 76 86 90 76" stroke="${l}" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>`);
    return g.join('');
  }
  // ---------- Pattes ----------
  function patte(esp, x, y0, arriere) {
    const [c, s, l, a] = p(esp), f = PIED[esp] || 'griffe', h = 101 - y0;
    const fut = f === 'crabe' ? `<path d="M${x} ${y0} L${x - 5} ${y0 + h * .5} L${x - 1} 101" stroke="${c}" stroke-width="4.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
      : f === 'serre' ? `<path d="M${x} ${y0} L${x + (arriere ? 2 : -1)} 99" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>`
      : `<path d="M${x - 5.5} ${y0 - 2} C${x - 6} ${y0 + 8} ${x - 2.6} ${y0 + 11} ${x - 2.6} 98 L${x + 2.8} 98 C${x + 2.8} ${y0 + 12} ${x + 6.5} ${y0 + 8} ${x + 5.5} ${y0 - 2}Z" fill="${c}"/><path d="M${x + 2} ${y0 + 4} C${x + 3} ${y0 + 9} ${x + 1} ${y0 + 13} ${x + 1} 96" stroke="${l}" stroke-width="1" fill="none" opacity=".45"/>`;
    const pied = {
      sabot: `<rect x="${x - 3.8}" y="96" width="7.6" height="5" rx="1.2" fill="${s}"/>`,
      griffe: `<path d="M${x - 4} 99 h8 v2 h-8Z" fill="${c}"/><path d="M${x - 4} 101 l-1.5 1.5 M${x} 101 l-1.5 1.5 M${x + 4} 101 l-1.5 1.5" stroke="${a}" stroke-width="1.1" stroke-linecap="round"/>`,
      serre: `<path d="M${x} 99 l-5 3 M${x} 99 l0 4 M${x} 99 l4 3 M${x} 99 l2 -3" stroke="${a}" stroke-width="1.4" stroke-linecap="round"/>`,
      nageoire: `<path d="M${x - 3} 96 L${x - 8} 102 Q${x} 100 ${x + 7} 102 L${x + 3} 96Z" fill="${l}" opacity=".9"/>`,
      bronze: `<circle cx="${x}" cy="${y0 + h * .45}" r="2.6" fill="${s}" stroke="${l}" stroke-width=".8"/><rect x="${x - 4.4}" y="97" width="8.8" height="4.4" rx="1" fill="${s}"/>`,
      racine: `<path d="M${x - 2} 99 q-4 2 -6 4 M${x} 99 q0 3 -1 5 M${x + 2} 99 q4 2 6 3" stroke="#6b4a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
      crabe: `<path d="M${x - 1} 101 l-2 2" stroke="${a}" stroke-width="1.4" stroke-linecap="round"/>`
    }[f] || '';
    return `<g opacity="${arriere ? .78 : 1}">${fut}${pied}</g>`;
  }
  // ---------- Queue ----------
  function queue(esp) {
    const [c, s, l, a] = p(esp), f = BOUT[esp] || 'touffe';
    const tige = `<path d="M90 64 C102 64 104 52 106 42" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
    const bout = {
      flamme: `<path d="M106 44 C100 38 104 30 107 24 C108 30 113 32 112 38 C114 36 115 40 113 43 C111 46 108 46 106 44Z" fill="${a}"/><path d="M107 42 C105 38 107 34 108 31 C109 35 111 37 109 41Z" fill="#fff4b0"/>`,
      nageoire: `<path d="M106 43 L98 30 Q107 34 108 40 Q110 32 118 28 L110 44Z" fill="${l}" stroke="${s}" stroke-width=".8"/>`,
      plumes: `${[-26, 0, 26].map(r => `<ellipse cx="106" cy="33" rx="2.8" ry="9" transform="rotate(${r} 106 42)" fill="${l}" stroke="${s}" stroke-width=".7"/>`).join('')}`,
      touffe: `<ellipse cx="106.5" cy="38" rx="4.2" ry="6.5" fill="${s}"/>`,
      braise: `<ellipse cx="106.5" cy="38" rx="4.2" ry="6.5" fill="${s}"/><ellipse cx="106.5" cy="35" rx="2.6" ry="3.6" fill="${a}"/><circle cx="110" cy="29" r="1" fill="${a}"/><circle cx="103" cy="27" r=".8" fill="${a}"/>`,
      feuille: `<path d="M106 43 C98 36 100 26 108 22 C114 30 112 38 106 43Z" fill="${l}" stroke="${s}" stroke-width=".8"/><path d="M106 42 L108 24" stroke="${s}" stroke-width=".7"/>`,
      pince: `<path d="M106 44 C100 40 100 30 106 28 L107 35 L110 30 C114 34 112 42 106 44Z" fill="${c}" stroke="${s}" stroke-width=".8"/>`,
      lame: `<path d="M104 44 L108 24 L111 44Z" fill="${l}" stroke="${s}" stroke-width=".8"/><circle cx="107" cy="44" r="2.2" fill="${a}"/>`
    }[f] || '';
    return tige + bout;
  }
  // ---------- Attribut : ce qui habille la bête ----------
  function derriere(at) {
    const [c, s, l, a] = p(at);
    const aile = (coul, bord, lame) => `<path d="M62 54 C56 34 64 18 82 10 C80 22 88 26 96 24 C90 32 94 38 100 40 C88 44 76 48 66 56Z" fill="${coul}" stroke="${bord}" stroke-width="1"/>` +
      (lame ? `<path d="M70 48 L84 18 M74 50 L92 30 M78 52 L98 40" stroke="${a}" stroke-width="1" opacity=".8"/>` : `<path d="M66 50 C72 40 78 30 82 14 M68 52 C78 44 88 34 96 26 M70 54 C82 50 92 44 100 40" stroke="${bord}" stroke-width=".8" fill="none" opacity=".7"/>`);
    return {
      harpie: aile(l, s), stymphalide: aile(c, s, true),
      salamandre: [56, 64, 72, 80, 88].map((x, i) => `<path d="M${x - 4} ${53 - (i === 2 ? 2 : 0)} Q${x} ${38 - (i % 2) * 5} ${x + 4} ${53}" fill="${a}" opacity=".9"/>`).join(''),
      crabe: `<path d="M48 54 C56 40 84 40 92 56" fill="${c}" stroke="${s}" stroke-width="1.2"/><path d="M58 46 L60 54 M70 43 V53 M82 46 L80 54" stroke="${s}" stroke-width="1"/>`,
      chien_cendre: `<path d="M40 56 C44 44 54 42 60 50 C56 44 64 40 68 48" fill="${c}" opacity=".9"/>` + [[60, 30], [74, 26], [52, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${a}"/>`).join(''),
      dryade: `<circle cx="64" cy="60" r="44" fill="none" stroke="${l}" stroke-width="1.4" stroke-dasharray="3 6" opacity=".5"/>`,
      sirene: `<path d="M50 52 C58 46 68 46 76 50" stroke="${a}" stroke-width="2" fill="none"/>` + [52, 58, 64, 70, 76].map((x, i) => `<circle cx="${x}" cy="${50 - (i === 2 ? 2 : i % 2 ? 1 : 0)}" r="1.8" fill="#fff6f0" stroke="${a}" stroke-width=".5"/>`).join(''),
      nereide: `<path d="M48 52 C56 40 62 46 66 40 C70 46 76 40 84 52" fill="${l}" opacity=".8"/>`
    }[at] || '';
  }
  function devant(at, teteEsp) {
    const [c, s, l, a] = p(at), t = TETE[teteEsp];
    return {
      satyre: t === 'bouc' ? '' : `<path d="M30 27 C25 19 32 13 38 16 C41 19 38 23 35 21" stroke="${a}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      biche: t === 'cerf' ? '' : `<path d="M31 27 L28 16 M28 16 L24 13 M28 16 L29 10 M37 27 L40 17 M40 17 L44 14" stroke="${a}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
      automate: `<path d="M50 56 L58 54 L60 62 L52 64Z" fill="${l}" opacity=".7"/><circle cx="76" cy="66" r="5" fill="none" stroke="${a}" stroke-width="1.6" stroke-dasharray="2 1.6"/><circle cx="76" cy="66" r="1.6" fill="${a}"/>`,
      dryade: `<path d="M44 70 C54 62 64 76 74 66 C82 60 88 70 92 64" stroke="${c}" stroke-width="1.8" fill="none"/>` + [[54, 66], [74, 66], [88, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y - 3}" rx="1.8" ry="3.2" fill="${l}"/>`).join(''),
      nereide: [[20, 22, 2.2], [14, 30, 1.5], [96, 84, 1.8], [102, 76, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${a}" stroke-width=".9" opacity=".9"/>`).join(''),
      chien_cendre: `<circle cx="28" cy="33" r="5" fill="${a}" opacity=".25"/>`,
      stymphalide: '', harpie: '', crabe: '', salamandre: [[40, 18], [26, 20]].map(([x, y]) => `<path d="M${x} ${y + 4} q-2 -4 0 -7 q2 3 0 7Z" fill="${a}"/>`).join(''),
      sirene: ''
    }[at] || '';
  }

  let n = 0;
  function dessiner(parties, taille, cls) {
    if (!parties) return '🐉';
    const uid = 'pch' + (++n) + Math.random().toString(36).slice(2, 5);
    const T = p(parties.tete), C = p(parties.corps), aura = T[3];
    const corpsD = 'M38 66 C38 52 56 47 71 49 C87 51 95 60 93 72 C91 82 77 87 62 86 C48 85 38 79 38 66Z';
    return `<svg class="portraitChim ${cls || ''}" viewBox="0 0 120 112" width="${taille}" height="${Math.round(taille * 112 / 120)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chimère">
      <defs>
        <radialGradient id="${uid}a" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="${aura}" stop-opacity=".38"/><stop offset=".7" stop-color="${aura}" stop-opacity=".08"/><stop offset="1" stop-color="${aura}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${uid}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C[2]}"/><stop offset=".45" stop-color="${C[0]}"/><stop offset="1" stop-color="${C[1]}"/></linearGradient>
        <linearGradient id="${uid}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T[2]}"/><stop offset=".5" stop-color="${T[0]}"/><stop offset="1" stop-color="${T[1]}"/></linearGradient>
        <clipPath id="${uid}k"><path d="${corpsD}"/></clipPath>
      </defs>
      <ellipse cx="62" cy="58" rx="58" ry="54" fill="url(#${uid}a)"/>
      <ellipse cx="64" cy="103" rx="36" ry="4" fill="#000" opacity=".28"/>
      ${derriere(parties.attribut)}
      ${queue(parties.queue)}
      ${patte(parties.pattes, 81, 76, true)}${patte(parties.pattes, 51, 76, true)}
      <path d="M40 66 C33 58 30 50 32 42 L45 39 C45 48 49 54 55 58Z" fill="url(#${uid}c)"/>
      <path d="${corpsD}" fill="url(#${uid}c)" stroke="${C[1]}" stroke-width="1.2"/>
      <g clip-path="url(#${uid}k)">${motif(parties.corps)}</g>
      ${patte(parties.pattes, 88, 78, false)}${patte(parties.pattes, 45, 76, false)}
      ${tete(parties.tete, uid)}
      ${devant(parties.attribut, parties.tete)}
    </svg>`;
  }
  racine.PortraitChimere = { dessiner, PAL };
})(typeof window !== 'undefined' ? window : globalThis);
