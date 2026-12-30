/* Le Fil des Moires : mini-cinématiques de combat, au style « céramique à figures noires et fil d'or ».
   - Cine.coup() : une seconde de mise en scène pour les moments rares (combo, prouesse, Fureur de la Chimère,
     grande attaque d'un ennemi, seconde phase d'un Gardien). On touche pour passer.
   - Cine.fin() : le fil qui se tisse (victoire) ou se rompt (défaite) avant l'écran de fin.
   - Réglage « Animations complètes / réduites », mémorisé sur l'appareil ; « réduites » est choisi d'office
     si le téléphone demande moins de mouvements. */
(function (racine) {
  const CLE = 'fdm_anim';
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE) || '{}'); } catch (e) { return {}; } };
  const ecrire = r => { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch (e) { /* rien */ } };
  const reduitSysteme = () => !!(racine.matchMedia && racine.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function reglages() { const r = lire(); return { mode: r.mode || (reduitSysteme() ? 'reduites' : 'completes'), vitesse: r.vitesse || 1 }; }
  function regler(cle, v) { const r = lire(); r[cle] = v; ecrire(r); appliquerClasse(); }
  const actif = () => reglages().mode === 'completes';
  function appliquerClasse() { if (racine.document && document.body) document.body.classList.toggle('animReduites', !actif()); }
  // En vitesse x2, les cinématiques raccourcissent à peine : ce sont les moments qu'on veut voir
  let facteur = () => reglages().vitesse === 2 ? 0.8 : 1;

  const img = e => {
    const src = racine.Emojis && racine.Emojis.src ? racine.Emojis.src(e) : null;
    return src ? `<img class="cineFig" src="${src}" alt="">` : `<span class="cineFig">${e}</span>`;
  };
  let enCours = null;
  function fermer(el) { if (!el || el.dataset.ferme) return; el.dataset.ferme = '1'; el.classList.add('sortie'); setTimeout(() => el.remove(), 200); }

  // Durée d'une mini-cinématique, à réserver dans la file des animations du combat
  const DUREES = { combo: 1900, phase: 1900, prouesse: 1600, gardien: 1400 };
  const base = accent => DUREES[accent] || 1500;
  function duree(accent) { return actif() ? Math.round(base(accent) * facteur()) : 0; }

  // o = { titre, sous, emoji, camp: 'allie' | 'ennemi', couleur, accent: 'combo' | 'prouesse' | 'gardien' | 'phase' }
  // o.attendre : la bande reste jusqu'à ce qu'on touche l'écran, puis o.surFin() (le combat reprend)
  function coup(o) {
    if (!actif() || !racine.document) { if (o.surFin) o.surFin(); return; }
    if (enCours) fermer(enCours);
    const el = document.createElement('div');
    el.className = 'cine ' + (o.camp === 'ennemi' ? 'ennemi' : 'allie') + ' ' + (o.accent || '');
    el.style.setProperty('--c', o.couleur || '#e8c45a');
    const d = duree(o.accent);
    el.style.setProperty('--d', d + 'ms');
    el.innerHTML = `<div class="cineBarre h"></div><div class="cineBarre b"></div>
      <div class="cineBande"><div class="cineFrise h"></div><div class="cineHalo"></div>${img(o.emoji || '✦')}
        <svg class="cineFil" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 28 C60 8 110 36 170 20 S290 6 400 18" /></svg>
        <div class="cineTxt"><div class="cineTitre">${o.titre || ''}</div>${o.sous ? `<div class="cineSous">${o.sous}</div>` : ''}</div>
        <div class="cineFrise b"></div></div>${o.attendre ? '<div class="cineTouche">Touche l\'écran pour continuer</div>' : ''}`;
    const t0 = Date.now();
    const finir = () => { if (el.dataset.ferme) return; fermer(el); if (o.surFin) setTimeout(o.surFin, 120); };
    el.addEventListener('pointerdown', () => { if (o.attendre && Date.now() - t0 < 450) return; finir(); }); // un toucher trop rapide ne compte pas
    document.body.appendChild(el); enCours = el;
    if (o.attendre) el.classList.add('attend'); else setTimeout(finir, d - 150);
  }

  // Fin de l'épreuve : le fil se tisse et se noue (victoire) ou se rompt (défaite), puis suite()
  function fin(victoire, suite) {
    if (!actif() || !racine.document) return suite();
    const el = document.createElement('div');
    el.className = 'cineFin ' + (victoire ? 'gagne' : 'perdu');
    el.innerHTML = `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid meet">
        <path class="f1" d="M-10 110 C50 70 110 140 170 100 S200 96 200 100" />
        <path class="f2" d="M200 100 C210 104 250 60 300 104 S380 126 410 90" />
        ${victoire ? '<circle class="noeud" cx="200" cy="100" r="7" />' : '<g class="eclat"><path d="M194 92 l-8 -10 M206 92 l8 -10 M196 110 l-6 10 M204 110 l6 10"/></g>'}
      </svg><div class="cineFinTxt">${victoire ? 'Le rang est tissé' : 'Le fil se rompt'}</div>`;
    let fait = false;
    const finir = () => { if (fait) return; fait = true; el.classList.add('sortie'); setTimeout(() => { el.remove(); suite(); }, 220); };
    el.addEventListener('pointerdown', finir, { once: true });
    document.body.appendChild(el);
    setTimeout(finir, Math.round(1700 * facteur()));
  }

  racine.Cine = { coup, fin, actif, reglages, regler, duree, appliquerClasse };
  if (racine.document) document.addEventListener('DOMContentLoaded', appliquerClasse);
})(typeof window !== 'undefined' ? window : globalThis);
