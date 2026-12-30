/* Le Fil des Moires : moteur de combat (logique pure, sans interface).
   Fonctionne dans le navigateur (window.Moteur) et dans Node (module.exports). */
(function (racine) {
  'use strict';

  // ---------- Hasard avec graine (mulberry32) ----------
  function creerHasard(graine) {
    let a = graine >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function graineDuJour(date, profil) {
    const texte = date + '|' + (profil || 'errant');
    let h = 2166136261;
    for (let i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  // ---------- Affinités ----------
  const AFFINITES = {
    flamme: { nom: 'Flamme', couleur: '#e4572e', icone: '🔥' },
    sylve: { nom: 'Sylve', couleur: '#4caf50', icone: '🌿' },
    onde: { nom: 'Onde', couleur: '#2e86de', icone: '🌊' },
    foudre: { nom: 'Foudre', couleur: '#f1c40f', icone: '⚡' },
    vent: { nom: 'Vent', couleur: '#76d7c4', icone: '🌪️' },
    roc: { nom: 'Roc', couleur: '#a0785a', icone: '🪨' },
    lumiere: { nom: 'Lumière', couleur: '#f5e6a8', icone: '☀️' },
    ombre: { nom: 'Ombre', couleur: '#7d5ba6', icone: '🌑' },
    airain: { nom: 'Airain', couleur: '#b8a07a', icone: '🛡️' }
  };
  const FORT_CONTRE = {
    flamme: ['sylve'], sylve: ['onde'], onde: ['flamme'],
    foudre: ['vent'], vent: ['roc'], roc: ['foudre'],
    lumiere: ['ombre'], ombre: ['lumiere'], airain: []
  };
  function multiplicateur(attaque, defense) {
    if ((FORT_CONTRE[attaque] || []).includes(defense)) return 1.5;
    if ((FORT_CONTRE[defense] || []).includes(attaque) && attaque !== 'lumiere' && attaque !== 'ombre') return 0.67;
    return 1;
  }

  // ---------- Marques et réactions entre affinités ----------
  // Un coup d'affinité (pas l'Airain) laisse une marque sur sa cible pendant 2 de ses tours.
  // Un coup d'une autre affinité sur une cible marquée peut déclencher une réaction, puis la marque s'efface.
  const MARQUES = {
    flamme: { nom: 'Embrasé', icone: '🔥' }, sylve: { nom: 'Enraciné', icone: '🌿' }, onde: { nom: 'Trempé', icone: '💧' },
    foudre: { nom: 'Chargé', icone: '⚡' }, vent: { nom: 'Soufflé', icone: '🌪️' }, roc: { nom: 'Ébranlé', icone: '🪨' },
    lumiere: { nom: 'Ébloui', icone: '☀️' }, ombre: { nom: 'Voilé', icone: '🌑' }
  };
  // Réactions : la paire d'affinités (dans un sens ou dans l'autre) et leur effet
  const REACTIONS = {
    electrocution: { paire: ['onde', 'foudre'], nom: 'Électrocution', icone: '⚡', texte: "Les autres ennemis prennent la moitié du coup, et la cible peut être étourdie." },
    brasier: { paire: ['flamme', 'vent'], nom: 'Brasier', icone: '🔥', texte: 'Tout le camp de la cible prend une brûlure.' },
    incendie: { paire: ['sylve', 'flamme'], nom: 'Incendie', icone: '🌋', texte: '60 % de dégâts en plus, et une forte brûlure.' },
    vapeur: { paire: ['onde', 'flamme'], nom: 'Vapeur', icone: '♨️', texte: 'La cible est aveuglée : son prochain coup a une chance sur deux de rater.' },
    eboulement: { paire: ['roc', 'vent'], nom: 'Éboulement', icone: '🪨', texte: '30 % de dégâts en plus, et la cible recule dans la file.' },
    petrification: { paire: ['roc', 'sylve'], nom: 'Pétrification', icone: '🗿', texte: 'La cible est étourdie (60 %).' },
    floraison: { paire: ['onde', 'sylve'], nom: 'Floraison', icone: '🌸', texte: "Ton équipe récupère des PV (un quart du coup chacun)." },
    eclipse: { paire: ['lumiere', 'ombre'], nom: 'Éclipse', icone: '🌗', texte: 'La moitié du coup frappe une seconde fois sans tenir compte de la défense, et la cible est affaiblie.' },
    tempete: { paire: ['foudre', 'vent'], nom: 'Tempête', icone: '🌩️', texte: 'Les autres ennemis prennent 35 % du coup et reculent.' },
    fracture: { paire: ['roc', 'foudre'], nom: 'Fracture', icone: '💥', texte: 'La garde de la cible se brise : sa défense baisse de 40 % pendant 2 tours.' }
  };
  function reactionEntre(marque, attaque) {
    if (!marque || !attaque || marque === attaque) return null;
    const id = Object.keys(REACTIONS).find(k => REACTIONS[k].paire.includes(marque) && REACTIONS[k].paire.includes(attaque));
    return id || null;
  }
  // États qui s'usent au début du tour de leur porteur
  const ETATS_TOURS = ['marqueTours', 'affaibli', 'brisegarde'];

  // ---------- Poids des actions (délai avant le prochain tour) ----------
  const POIDS = { leger: 60, normal: 100, lourd: 150 };
  const NOM_POIDS = { leger: 'Léger', normal: 'Normal', lourd: 'Lourd' };
  function delai(poids, vitesse) { return POIDS[poids] * 100 / vitesse; }

  // ---------- Création ----------
  function copier(o) { return JSON.parse(JSON.stringify(o)); }

  function creerUnite(modele, camp, index) {
    const u = copier(modele);
    u.uid = camp + index + '_' + modele.id;
    u.camp = camp;
    u.pv = u.pvDepart ? Math.min(u.pvMax, u.pvDepart) : u.pvMax;
    u.energie = u.energieDepart != null ? u.energieDepart : 2;
    u.energieMax = u.energieMax || 5;
    u.hubris = 0;
    u.etats = {}; // brulure: {tours, degats}, etourdi: tours, cauterise: tours
    if (u.premierCritique) u.etats.critique = true; // butin : le premier coup est critique
    u.gardePar = null;
    u.prochain = 0;
    u.tetes = u.tetes || 0;
    u.intention = null;
    u.ko = false;
    return u;
  }

  function creerCombat(options) {
    const hasard = creerHasard(options.graine || 1);
    const etat = {
      hasard,
      temps: 0,
      tour: 0,
      gloire: options.gloire || 0,
      gloireActive: options.gloireActive !== false,
      secondSouffle: !!options.secondSouffle,
      lienBonus: options.lienBonus || {},
      unites: [],
      journal: [],
      premieresFois: options.premieresFois || {},
      chaleur: options.chaleur ? { compte: 0, niveau: 0 } : null,
      maree: options.maree ? { haute: false, fois: 0 } : null,
      fini: null
    };
    options.allies.forEach((m, i) => etat.unites.push(creerUnite(m, 'allie', i)));
    options.ennemis.forEach((m, i) => etat.unites.push(creerUnite(m, 'ennemi', i)));
    // Renfort : une créature liée hors de l'équipe, qui intervient seule toutes les N actions de tes héros
    if (options.renfort) {
      const r = creerUnite(options.renfort, 'renfort', 9);
      r.renfort = true; r.don = options.renfort.don || options.renfort.id;
      etat.unites.push(r);
      etat.renfort = { uid: r.uid, compte: 0, tous: options.renfort.tous || 4 };
    }
    // Report des PV / énergie entre deux rencontres
    if (options.reprise) {
      etat.unites.forEach(u => {
        const r = options.reprise[u.id];
        if (r && u.camp === 'allie') { u.pv = r.pv; u.energie = r.energie; u.ko = u.pv <= 0; u.hubris = r.hubris || 0; } // seulement ton équipe : un ennemi de la même espèce garde toute sa vie
      });
    }
    etat.unites.forEach(u => { u.prochain = u.renfort ? Infinity : delai('normal', u.vitesse) * (0.4 + 0.6 * hasard()); });
    etat.unites.filter(u => u.camp === 'ennemi').forEach(u => planifier(etat, u));
    return etat;
  }

  function vivants(etat, camp) { return etat.unites.filter(u => !u.ko && (camp ? u.camp === camp : !u.renfort)); }
  function unite(etat, uid) { return etat.unites.find(u => u.uid === uid); }

  // ---------- File d'initiative ----------
  function acteurSuivant(etat) {
    const v = vivants(etat);
    v.sort((a, b) => a.prochain - b.prochain || b.vitesse - a.vitesse);
    return v[0] || null;
  }

  // Prévision des n prochains tours (on suppose des actions de poids normal,
  // sauf pour les ennemis dont l'intention est connue).
  function prevision(etat, n, fantome) {
    const sim = vivants(etat).map(u => ({ uid: u.uid, t: u.prochain, v: u.vitesse, intention: u.intention, camp: u.camp }));
    if (fantome) {
      // L'acteur actuel a déjà joué ce tour : on le replace là où l'action choisie le renverra
      const a = sim.find(s => s.uid === fantome.uid);
      if (a) { a.t = etat.temps + delai(fantome.poids || 'normal', a.v); a.fantome = true; }
    }
    const resultat = [];
    const premiers = {};
    for (let i = 0; i < n && sim.length; i++) {
      sim.sort((a, b) => a.t - b.t || b.v - a.v);
      const s = sim[0];
      const montrerIntention = s.camp === 'ennemi' && !premiers[s.uid] && s.intention && s.intention.annonce;
      resultat.push({ uid: s.uid, annonce: montrerIntention ? s.intention.competence : null, fantome: !!(s.fantome && !premiers[s.uid]) });
      premiers[s.uid] = true;
      s.t += delai('normal', s.v);
    }
    return resultat;
  }

  // ---------- Début de tour ----------
  function debutTour(etat) {
    const acteur = acteurSuivant(etat);
    const evenements = [];
    if (!acteur) return { acteur: null, evenements, passe: true };
    etat.temps = acteur.prochain;
    etat.tour++;
    // Chaleur des Forges : toutes les 9 actions (environ 3 tours de chacun), la chaleur monte et brûle tout le monde, sauf l'Onde
    if (etat.chaleur && etat.tour % 9 === 0) {
      etat.chaleur.niveau++;
      const pct = Math.min(0.12, 0.04 + 0.02 * etat.chaleur.niveau);
      evenements.push({ type: 'chaleur', niveau: etat.chaleur.niveau });
      vivants(etat).filter(u => u.affinite !== 'onde' && u.affinite !== 'flamme').forEach(u => {
        const d = Math.max(1, Math.round(u.pvMax * pct));
        u.pv = Math.max(0, u.pv - d);
        evenements.push({ type: 'brulure', cible: u.uid, degats: d, chaleur: true });
        if (u.pv <= 0) tomber(etat, u, evenements);
      });
      if (verifierFin(etat) || acteur.ko) { if (acteur.ko) finTour(etat, acteur, 'normal'); return { acteur, evenements, passe: true }; }
    }
    // Marée (Chant III) : toutes les 8 actions, la mer monte ou descend. Marée haute : l'Onde frappe 25 % plus fort (des deux côtés).
    if (etat.maree && etat.tour % 8 === 0) {
      etat.maree.haute = !etat.maree.haute; etat.maree.fois++;
      evenements.push({ type: 'maree', haute: etat.maree.haute });
    }
    // une Garde dure jusqu'au prochain tour du gardien
    etat.unites.forEach(u => { if (u.gardePar === acteur.uid) u.gardePar = null; });
    acteur.energie = Math.min(acteur.energieMax, acteur.energie + 1);

    // Brûlure
    if (acteur.etats.brulure) {
      const b = acteur.etats.brulure;
      acteur.pv = Math.max(0, acteur.pv - b.degats);
      evenements.push({ type: 'brulure', cible: acteur.uid, degats: b.degats });
      b.tours--;
      if (b.tours <= 0) delete acteur.etats.brulure;
      if (acteur.pv <= 0) { tomber(etat, acteur, evenements); finTour(etat, acteur, 'normal'); verifierFin(etat); return { acteur, evenements, passe: true }; }
    }
    // Poison : des dégâts qui ignorent la défense, chaque tour
    if (acteur.etats.poison) {
      const p = acteur.etats.poison, d = Math.max(1, p.degats);
      acteur.pv = Math.max(0, acteur.pv - d);
      evenements.push({ type: 'poison', cible: acteur.uid, degats: d });
      if (--p.tours <= 0) delete acteur.etats.poison;
      if (acteur.pv <= 0) { tomber(etat, acteur, evenements); finTour(etat, acteur, 'normal'); verifierFin(etat); return { acteur, evenements, passe: true }; }
    }
    // Régénération
    if (acteur.etats.regen) {
      const r = acteur.etats.regen, s2 = Math.min(acteur.pvMax - acteur.pv, Math.round(acteur.pvMax * r.pct));
      if (s2 > 0) { acteur.pv += s2; evenements.push({ type: 'soin', source: acteur.uid, cible: acteur.uid, soin: s2, regen: true }); }
      if (--r.tours <= 0) delete acteur.etats.regen;
    }
    ETATS_TOURS.forEach(k => { if (acteur.etats[k]) { acteur.etats[k]--; if (acteur.etats[k] <= 0) { delete acteur.etats[k]; if (k === 'marqueTours') delete acteur.etats.marque; } } });
    if (acteur.etats.cauterise) {
      acteur.etats.cauterise--;
      if (acteur.etats.cauterise <= 0) delete acteur.etats.cauterise;
    }
    // Étourdi (ou Némésis)
    if (acteur.etats.etourdi) {
      acteur.etats.etourdi--;
      if (acteur.etats.etourdi <= 0) delete acteur.etats.etourdi;
      evenements.push({ type: 'etourdi', cible: acteur.uid });
      finTour(etat, acteur, 'leger');
      return { acteur, evenements, passe: true };
    }
    return { acteur, evenements, passe: false };
  }

  function finTour(etat, acteur, poids) {
    acteur.prochain = etat.temps + delai(poids, acteur.vitesse);
  }

  function tomber(etat, u, evenements) {
    // Butin légendaire (Coupe d'Hébé) : son porteur se relève une fois
    if (u.releve && !u.releveUse) {
      u.releveUse = true;
      u.pv = Math.round(u.pvMax * u.releve); u.etats = {};
      evenements.push({ type: 'releve', cible: u.uid, hebe: true });
      return;
    }
    if (u.camp === 'allie' && etat.secondSouffle) {
      etat.secondSouffle = false;
      u.pv = Math.round(u.pvMax * 0.25); u.etats = {};
      evenements.push({ type: 'releve', cible: u.uid });
      return;
    }
    u.ko = true; u.pv = 0; u.etats = {};
    evenements.push({ type: 'ko', cible: u.uid });
    if (u.chaine && !vivants(etat, u.camp).some(x => x.chaine)) vivants(etat, u.camp).filter(x => x.mecanique === 'campe' && !x.enrage).forEach(x => {
      x.enrage = true; evenements.push({ type: 'phase2', cible: x.uid });
    });
    if (u.camp === 'ennemi') gagnerGloire(etat, 20, evenements);
  }

  function gagnerGloire(etat, n, evenements) {
    if (!etat.gloireActive) return;
    const avant = etat.gloire;
    etat.gloire = Math.min(100, etat.gloire + n);
    if (avant < 100 && etat.gloire >= 100) evenements.push({ type: 'gloirePleine' });
  }

  function verifierFin(etat) {
    if (!vivants(etat, 'ennemi').length) etat.fini = 'victoire';
    else if (!vivants(etat, 'allie').length) etat.fini = 'defaite';
    return etat.fini;
  }

  // ---------- Actions possibles ----------
  function competencesDisponibles(etat, acteur) {
    return acteur.competences.map(c => {
      let ok = acteur.energie >= (c.cout || 0);
      if (c.prouesse && etat.gloire < 100) ok = false;
      return Object.assign({}, c, { possible: ok });
    });
  }

  function ciblesPossibles(etat, acteur, comp) {
    if (comp.cible === 'ennemi') {
      const v = vivants(etat, acteur.camp === 'allie' ? 'ennemi' : 'allie');
      // Provocation : tant qu'un protecteur est debout, les coups simples doivent le viser (pas les coups de zone)
      const prot = !comp.zone ? v.filter(u => u.role === 'protecteur') : [];
      return prot.length ? prot : v;
    }
    if (comp.cible === 'allie') return vivants(etat, acteur.camp);
    if (comp.cible === 'autreAllie') return vivants(etat, acteur.camp).filter(u => u.uid !== acteur.uid);
    if (comp.cible === 'liable') return vivants(etat, 'ennemi').filter(u => !u.gardien && u.liable !== false && u.pv / u.pvMax <= 0.35);
    return [];
  }

  // ---------- Dégâts ----------
  function calculerDegats(etat, attaquant, cible, comp) {
    const mult = multiplicateur(comp.affinite, cible.affinite);
    let critique = etat.hasard() < (comp.critique || 0.1) + (attaquant.critBonus || 0);
    if (attaquant.etats && attaquant.etats.critique) { critique = true; delete attaquant.etats.critique; }
    const variation = 0.9 + 0.2 * etat.hasard();
    const att = attaquant.attaque * (attaquant.etats && attaquant.etats.affaibli ? 0.75 : 1);
    const def = cible.defense * (cible.etats && cible.etats.brisegarde ? 0.6 : 1);
    let d = comp.puissance * att / (att + def) * 1.6;
    d = d * mult * (critique ? 1.5 : 1) * variation;
    if (attaquant.vengeance && etat.unites.some(u => u.camp === attaquant.camp && u.ko)) d *= 1.15;
    if (cible.etats && cible.etats.fissure) d *= 1.5;
    if (attaquant.enrage) d *= 1.25;
    if (attaquant.fleauGardiens && cible.gardien) d *= 1 + attaquant.fleauGardiens; // Kelos, Fléau des Gardiens
    if (etat.maree && etat.maree.haute && comp.affinite === 'onde') d *= 1.25;
    // Kétos : sous l'eau à marée haute (il encaisse 40 % de moins), échoué à marée basse (30 % de plus)
    if (cible.mecanique === 'ketos' && etat.maree) d *= etat.maree.haute ? 0.6 : 1.3;
    return { degats: Math.max(1, Math.round(d)), mult, critique };
  }

  function infliger(etat, attaquant, cibleInitiale, comp, evenements) {
    let cible = cibleInitiale;
    let reduction = 1;
    // Garde : un allié intercepte le coup et en encaisse la moitié
    if (cible.gardePar) {
      const gardien = unite(etat, cible.gardePar);
      if (gardien && !gardien.ko) {
        evenements.push({ type: 'interception', gardien: gardien.uid, protege: cible.uid });
        cible = gardien; reduction = gardien.gardeReduction || 0.5; cibleInitiale.gardePar = null;
      }
    }
    const precision = attaquant.etats && attaquant.etats.aveugle ? 0.55 : (comp.precision || 0.95);
    if (etat.hasard() > precision) {
      evenements.push({ type: 'rate', source: attaquant.uid, cible: cible.uid });
      return;
    }
    const r = calculerDegats(etat, attaquant, cible, comp);
    if (cible.etats.bouclier) { reduction *= 0.5; delete cible.etats.bouclier; evenements.push({ type: 'bouclierUse', cible: cible.uid }); }
    // Campé : tant qu'une chaîne tient, elle ne prend que 35 % des dégâts
    if (cible.mecanique === 'campe' && vivants(etat, cible.camp).some(u => u.chaine)) { reduction *= 0.35; evenements.push({ type: 'chaines', cible: cible.uid }); }
    if (cible.etats.fissure && comp.affinite !== 'onde') { cible.etats.fissure--; if (cible.etats.fissure <= 0) delete cible.etats.fissure; }
    const degats = Math.max(1, Math.round(r.degats * reduction));
    cible.pv = Math.max(0, cible.pv - degats);
    evenements.push({ type: 'degats', source: attaquant.uid, cible: cible.uid, degats, mult: r.mult, critique: r.critique, affinite: comp.affinite });

    if (attaquant.camp === 'allie') {
      gagnerGloire(etat, 6 + (r.mult > 1 ? 10 : 0) + (r.critique ? 8 : 0), evenements);
    }
    // Marques et réactions
    if (comp.affinite && comp.affinite !== 'airain' && !comp.sansMarque) {
      const reac = cible.pv > 0 || cible.etats.marque ? reactionEntre(cible.etats.marque, comp.affinite) : null;
      if (reac) {
        delete cible.etats.marque; delete cible.etats.marqueTours;
        evenements.push({ type: 'reaction', reaction: reac, source: attaquant.uid, cible: cible.uid });
        declencher(etat, reac, attaquant, cible, degats, evenements);
        if (attaquant.camp === 'allie') gagnerGloire(etat, 12, evenements);
      } else if (cible.pv > 0 && cible.etats.marque !== comp.affinite) {
        cible.etats.marque = comp.affinite; cible.etats.marqueTours = 2;
        evenements.push({ type: 'marque', cible: cible.uid, affinite: comp.affinite });
      } else if (cible.pv > 0) cible.etats.marqueTours = 2;
    }
    // Nouveaux états
    if (comp.poison && cible.pv > 0) {
      // Poison : une part du coup, chaque tour ; il se cumule jusqu'à trois fois
      const p = cible.etats.poison, unit = Math.max(1, Math.round(degats * (comp.poison.part || 0.2)));
      cible.etats.poison = { tours: comp.poison.tours || 3, degats: Math.min(unit * 3, (p && p.degats ? p.degats : 0) + unit) };
      evenements.push({ type: 'etat', cible: cible.uid, etat: 'poison' });
    }
    if (comp.affaiblit && cible.pv > 0 && etat.hasard() < (comp.affaiblit.chance || 1)) {
      cible.etats.affaibli = comp.affaiblit.tours || 2; evenements.push({ type: 'etat', cible: cible.uid, etat: 'affaibli' });
    }
    if (comp.briseGarde && cible.pv > 0 && etat.hasard() < (comp.briseGarde.chance || 1)) {
      cible.etats.brisegarde = comp.briseGarde.tours || 2; evenements.push({ type: 'etat', cible: cible.uid, etat: 'brisegarde' });
    }
    // Saboteur : vole de l'énergie
    if (comp.voleEnergie && cible.pv > 0 && cible.energie > 0) {
      const n = Math.min(cible.energie, comp.voleEnergie); cible.energie -= n; attaquant.energie = Math.min(attaquant.energieMax, attaquant.energie + n);
      evenements.push({ type: 'vole', source: attaquant.uid, cible: cible.uid, n });
    }
    // Gardien à mi-vie : deuxième phase
    if (cible.gardien && cible.phase2 && !cible.enPhase2 && cible.pv > 0 && cible.pv <= cible.pvMax / 2) phaseDeux(etat, cible, evenements);
    // Effets
    if (comp.brulure && cible.pv > 0) {
      cible.etats.brulure = { tours: comp.brulure.tours, degats: comp.brulure.degats };
      evenements.push({ type: 'etat', cible: cible.uid, etat: 'brulure' });
    }
    if (comp.brulureChance && !comp.brulure && cible.pv > 0 && etat.hasard() < comp.brulureChance) { // Écailles de feu de la Chimère
      cible.etats.brulure = { tours: 2, degats: Math.max(2, Math.round(attaquant.attaque * 0.3)) };
      evenements.push({ type: 'etat', cible: cible.uid, etat: 'brulure' });
    }
    const etourdit = (comp.etourdit || 0) + (attaquant.etourdirBonus || 0);
    if (etourdit && cible.pv > 0 && etat.hasard() < etourdit) etourdir(etat, attaquant, cible, evenements);
    if (comp.recul && cible.pv > 0) {
      cible.prochain += comp.recul;
      evenements.push({ type: 'recul', cible: cible.uid });
    }
    // Mécanique de l'Hydre : la Flamme cautérise, sinon un gros coup fait repousser une tête
    if (cible.mecanique === 'hydre' && cible.pv > 0) {
      if (comp.affinite === 'flamme') {
        cible.etats.cauterise = 2;
        evenements.push({ type: 'cauterise', cible: cible.uid });
      } else if (degats >= 30 && !cible.etats.cauterise && cible.tetes < cible.tetesMax) {
        cible.tetes++;
        evenements.push({ type: 'tete', cible: cible.uid, tetes: cible.tetes });
      }
    }
    // Soif de la Kère : elle boit une part des dégâts
    const drain = (comp.drain || 0) + (attaquant.volVie || 0);
    if (drain && attaquant.pv > 0) {
      const soin = Math.min(attaquant.pvMax - attaquant.pv, Math.round(degats * drain));
      if (soin > 0) { attaquant.pv += soin; evenements.push({ type: 'soin', source: attaquant.uid, cible: attaquant.uid, soin }); }
    }
    // Mécanique de Talos : l'Onde refroidit son bronze et le fend
    if (cible.mecanique === 'talos' && comp.affinite === 'onde' && cible.pv > 0) {
      cible.etats.fissure = 2;
      evenements.push({ type: 'fissure', cible: cible.uid });
    }
    // Mécanique du Cyclope : la Lumière l'aveugle
    if (cible.mecanique === 'cyclope' && comp.affinite === 'lumiere' && cible.pv > 0 && !cible.etats.aveugle) {
      cible.etats.aveugle = true;
      evenements.push({ type: 'aveugle', cible: cible.uid });
    }
    // Butin : les épines renvoient une part des dégâts reçus
    if (cible.epines && attaquant.pv > 0 && attaquant.uid !== cible.uid) {
      const r2 = Math.max(1, Math.round(degats * cible.epines));
      attaquant.pv = Math.max(0, attaquant.pv - r2);
      evenements.push({ type: 'degats', source: cible.uid, cible: attaquant.uid, degats: r2, mult: 1, critique: false, affinite: cible.affinite });
      if (attaquant.pv <= 0) tomber(etat, attaquant, evenements);
    }
    if (cible.pv <= 0) tomber(etat, cible, evenements);
  }

  // Étourdir : si la cible préparait une grande attaque, elle est interrompue
  function etourdir(etat, source, cible, evenements) {
    cible.etats.etourdi = 1;
    evenements.push({ type: 'etat', cible: cible.uid, etat: 'etourdi' });
    if (cible.camp === 'ennemi' && cible.intention && cible.intention.grand) {
      evenements.push({ type: 'interrompu', source: source.uid, cible: cible.uid, competence: cible.intention.competence });
      planifierNormal(etat, cible);
      if (source.camp === 'allie') gagnerGloire(etat, 25, evenements);
    }
  }
  // Dégâts directs (réactions) : ni défense, ni Garde
  function blesser(etat, source, u, d, evenements, reaction) {
    if (u.ko || u.pv <= 0 || d <= 0) return; // une cible déjà à terre (elle tombera à la fin du coup) ne reprend rien
    d = Math.max(1, Math.round(d));
    u.pv = Math.max(0, u.pv - d);
    evenements.push({ type: 'degats', source: source.uid, cible: u.uid, degats: d, mult: 1, critique: false, affinite: reaction ? REACTIONS[reaction].paire[1] : null, reaction });
    if (u.pv <= 0) tomber(etat, u, evenements);
    else if (u.gardien && u.phase2 && !u.enPhase2 && u.pv <= u.pvMax / 2) phaseDeux(etat, u, evenements);
  }
  function declencher(etat, id, attaquant, cible, degats, evenements) {
    const autres = vivants(etat, cible.camp).filter(u => u.uid !== cible.uid);
    if (id === 'electrocution') {
      autres.forEach(u => blesser(etat, attaquant, u, degats * 0.5, evenements, id));
      if (cible.pv > 0 && etat.hasard() < 0.4) etourdir(etat, attaquant, cible, evenements);
    } else if (id === 'brasier') {
      vivants(etat, cible.camp).forEach(u => { u.etats.brulure = { tours: 3, degats: Math.max(2, Math.round(degats * 0.15)) }; evenements.push({ type: 'etat', cible: u.uid, etat: 'brulure' }); });
    } else if (id === 'incendie') {
      blesser(etat, attaquant, cible, degats * 0.6, evenements, id);
      if (cible.pv > 0) { cible.etats.brulure = { tours: 3, degats: Math.max(3, Math.round(degats * 0.3)) }; evenements.push({ type: 'etat', cible: cible.uid, etat: 'brulure' }); }
    } else if (id === 'vapeur') {
      if (cible.pv > 0) { cible.etats.aveugle = true; evenements.push({ type: 'aveugle', cible: cible.uid }); }
    } else if (id === 'eboulement') {
      blesser(etat, attaquant, cible, degats * 0.3, evenements, id);
      if (cible.pv > 0) { cible.prochain += 45; evenements.push({ type: 'recul', cible: cible.uid }); }
    } else if (id === 'petrification') {
      if (cible.pv > 0 && etat.hasard() < 0.6) etourdir(etat, attaquant, cible, evenements);
    } else if (id === 'floraison') {
      vivants(etat, attaquant.camp).forEach(u => { const s2 = Math.min(u.pvMax - u.pv, Math.round(degats * 0.25)); if (s2 > 0) { u.pv += s2; evenements.push({ type: 'soin', source: attaquant.uid, cible: u.uid, soin: s2 }); } });
    } else if (id === 'eclipse') {
      blesser(etat, attaquant, cible, degats * 0.5, evenements, id);
      if (cible.pv > 0) { cible.etats.affaibli = 2; evenements.push({ type: 'etat', cible: cible.uid, etat: 'affaibli' }); }
    } else if (id === 'tempete') {
      autres.forEach(u => { blesser(etat, attaquant, u, degats * 0.35, evenements, id); if (!u.ko) { u.prochain += 20; evenements.push({ type: 'recul', cible: u.uid }); } });
    } else if (id === 'fracture') {
      if (cible.pv > 0) { cible.etats.brisegarde = 2; evenements.push({ type: 'etat', cible: cible.uid, etat: 'brisegarde' }); }
    }
  }
  // Deuxième phase d'un Gardien (à la moitié de ses PV) : rage, renforts, carapace ou régénération selon ses données
  function phaseDeux(etat, g, evenements) {
    g.enPhase2 = true;
    const p = g.phase2;
    if (p.rage) { g.attaque = Math.round(g.attaque * 1.15); g.vitesse = Math.round(g.vitesse * 1.1); }
    if (p.bouclier) g.etats.bouclier = true;
    if (p.regen) g.etats.regen = { tours: 4, pct: p.regen };
    const renforts = [];
    if (g.renfortsModeles && vivants(etat, g.camp).length < 4) g.renfortsModeles.forEach((m, i) => {
      const u = creerUnite(m, g.camp, 'r' + etat.unites.length + i); u.prochain = etat.temps + delai('normal', u.vitesse) * 0.6; u.renfort = true;
      etat.unites.push(u); planifier(etat, u); renforts.push(u.uid);
    });
    delete g.etats.marque; delete g.etats.marqueTours; delete g.etats.etourdi;
    evenements.push({ type: 'phase', cible: g.uid, texte: p.texte || '', renforts });
  }

  // ---------- Exécution d'une action ----------
  function agir(etat, acteurUid, compId, cibleUid) {
    const acteur = unite(etat, acteurUid);
    const comp = acteur.competences.find(c => c.id === compId);
    const evenements = [{ type: 'action', source: acteur.uid, competence: comp.id, nom: comp.nom }];
    if (!comp) throw new Error('Compétence inconnue : ' + compId);
    acteur.energie -= comp.cout || 0;
    if (comp.prouesse) etat.gloire = 0;
    const cible = cibleUid ? unite(etat, cibleUid) : null;

    if (comp.type === 'attaque') {
      const cibles = comp.zone ? ciblesPossibles(etat, acteur, comp) : [cible];
      const coups = comp.coups || 1;
      cibles.forEach(c => { for (let i = 0; i < coups && !c.ko; i++) infliger(etat, acteur, c, comp, evenements); });
      if (comp.bouclierSoi && !acteur.ko) { acteur.etats.bouclier = true; evenements.push({ type: 'bouclier', cible: acteur.uid }); }
    } else if (comp.type === 'soin') {
      const cibles = comp.zone ? vivants(etat, acteur.camp) : [cible];
      cibles.forEach(c => {
        const soin = Math.round(comp.puissance * (acteur.soinMult || 1) * (0.9 + 0.2 * etat.hasard()));
        const avant = c.pv;
        c.pv = Math.min(c.pvMax, c.pv + soin);
        evenements.push({ type: 'soin', source: acteur.uid, cible: c.uid, soin: c.pv - avant });
        if (comp.regen) { c.etats.regen = { tours: comp.regen.tours || 2, pct: comp.regen.pct || 0.05 }; evenements.push({ type: 'etat', cible: c.uid, etat: 'regen' }); }
      });
    } else if (comp.type === 'garde') {
      cible.gardePar = acteur.uid;
      evenements.push({ type: 'garde', source: acteur.uid, cible: cible.uid });
      // Se mettre en garde efface la marque : c'est la parade aux combos ennemis
      if (cible.etats.marque) { delete cible.etats.marque; delete cible.etats.marqueTours; evenements.push({ type: 'marqueEffacee', cible: cible.uid }); }
    } else if (comp.type === 'ralliement') {
      vivants(etat, acteur.camp).forEach(c => {
        const avant = c.pv;
        c.pv = Math.min(c.pvMax, c.pv + Math.round(comp.puissance * (0.9 + 0.2 * etat.hasard())));
        evenements.push({ type: 'soin', source: acteur.uid, cible: c.uid, soin: c.pv - avant });
      });
      gagnerGloire(etat, comp.gloire || 0, evenements);
    } else if (comp.type === 'lier') {
      const chance = chanceLien(etat, cible);
      if (etat.hasard() < chance) {
        cible.ko = true; cible.lie = true; cible.pv = 0; cible.etats = {};
        evenements.push({ type: 'lie', source: acteur.uid, cible: cible.uid, chance });
        gagnerGloire(etat, 20, evenements);
      } else evenements.push({ type: 'lienRate', source: acteur.uid, cible: cible.uid, chance });
    } else if (comp.type === 'bouclier') {
      vivants(etat, acteur.camp).forEach(c => { c.etats.bouclier = true; evenements.push({ type: 'bouclier', cible: c.uid }); });
    } else if (comp.type === 'benediction') {
      const avant = cible.pv;
      cible.pv = Math.min(cible.pvMax, cible.pv + Math.round(comp.puissance * (acteur.soinMult || 1) * (0.9 + 0.2 * etat.hasard())));
      evenements.push({ type: 'soin', source: acteur.uid, cible: cible.uid, soin: cible.pv - avant });
      cible.etats.critique = true;
      evenements.push({ type: 'oeil', source: acteur.uid, cible: cible.uid });
    } else if (comp.type === 'oeil') {
      cible.etats.critique = true;
      evenements.push({ type: 'oeil', source: acteur.uid, cible: cible.uid });
    } else if (comp.type === 'presage') {
      // Avance un allié : il jouera juste après
      cible.prochain = etat.temps + 1;
      evenements.push({ type: 'presage', source: acteur.uid, cible: cible.uid });
    }

    // Hubris
    if (comp.hubris) {
      acteur.hubris += comp.hubris;
      evenements.push({ type: 'hubris', cible: acteur.uid, valeur: acteur.hubris });
      if (acteur.hubris >= 100) {
        acteur.hubris = 0;
        acteur.etats.etourdi = 1;
        const perte = Math.round(acteur.pvMax * 0.15);
        acteur.pv = Math.max(1, acteur.pv - perte);
        evenements.push({ type: 'nemesis', cible: acteur.uid, degats: perte });
      }
    }

    // Mécanique de l'Hydre : attaques supplémentaires par tête
    if (acteur.mecanique === 'hydre' && comp.type === 'attaque' && !comp.zone) {
      for (let i = 1; i < acteur.tetes; i++) {
        const v = vivants(etat, 'allie');
        if (!v.length) break;
        const c = v[Math.floor(etat.hasard() * v.length)];
        evenements.push({ type: 'teteAttaque', source: acteur.uid });
        infliger(etat, acteur, c, comp, evenements);
      }
    }

    if (acteur.etats.aveugle && comp.type === 'attaque') delete acteur.etats.aveugle;
    finTour(etat, acteur, comp.poids || 'normal');
    if (acteur.camp === 'ennemi') planifier(etat, acteur);
    verifierFin(etat);
    // Le renfort compte les actions de tes héros, et intervient toutes les N
    if (etat.renfort && acteur.camp === 'allie' && !etat.fini) {
      etat.renfort.compte++;
      if (etat.renfort.compte % etat.renfort.tous === 0) { agirRenfort(etat, evenements); verifierFin(etat); }
    }
    return evenements;
  }
  // ---------- Renfort : chaque espèce a son don ----------
  const DONS = {
    satyre: { nom: 'Flûte enivrante', desc: "Frappe et affaiblit la cible (-25 % d'attaque, 2 tours).", attaque: true, apres: (etat, r, c, ev) => { if (c && !c.ko) { c.etats.affaibli = 2; ev.push({ type: 'etat', cible: c.uid, etat: 'affaibli' }); } } },
    harpie: { nom: 'Larcin', desc: "Frappe et donne 1 énergie au héros qui en a le moins.", attaque: true, apres: (etat, r, c, ev) => { const a = heros(etat).sort((x, y) => x.energie - y.energie)[0]; if (a && a.energie < a.energieMax) { a.energie++; ev.push({ type: 'energie', source: r.uid, cible: a.uid, gain: 1 }); } } },
    sirene: { nom: 'Chant des profondeurs', desc: "Frappe, puis pose la marque Onde sur tous les ennemis.", attaque: true, apres: (etat, r, c, ev) => vivants(etat, 'ennemi').forEach(u => { if (!u.etats.marque) { u.etats.marque = 'onde'; u.etats.marqueTours = 2; ev.push({ type: 'marque', cible: u.uid, marque: 'onde' }); } }) },
    dryade: { nom: 'Sève partagée', desc: "Soigne toute l'équipe (6 % des PV, plus 0,6 % par niveau de lien).", soin: (etat, r, ev) => heros(etat).forEach(u => soignerPct(etat, r, u, 0.06 + 0.006 * (r.niveauLien || 1), ev)) },
    salamandre: { nom: 'Langue de feu', desc: "Frappe et brûle la cible.", attaque: true, apres: (etat, r, c, ev) => { if (c && !c.ko) { c.etats.brulure = { tours: 3, degats: Math.max(2, Math.round(r.attaque * 0.35)) }; ev.push({ type: 'etat', cible: c.uid, etat: 'brulure' }); } } },
    chien_cendre: { nom: 'Morsures', desc: "Frappe deux fois.", attaque: true, coups: 2 },
    automate: { nom: 'Rempart de bronze', desc: "Pose un bouclier sur les deux héros les plus blessés.", avant: (etat, r, ev) => heros(etat).sort((a, b) => a.pv / a.pvMax - b.pv / b.pvMax).slice(0, 2).forEach(a => { a.etats.bouclier = true; ev.push({ type: 'bouclier', cible: a.uid }); }) },
    stymphalide: { nom: 'Pluie de plumes', desc: "Frappe tous les ennemis (moitié de puissance).", attaque: true, zone: true },
    biche: { nom: 'Lumière des bois', desc: "Toute l'équipe se régénère pendant 2 tours.", soin: (etat, r, ev) => heros(etat).forEach(u => { u.etats.regen = { tours: 2, pct: 0.035 + 0.005 * (r.niveauLien || 1) }; ev.push({ type: 'etat', cible: u.uid, etat: 'regen' }); }) },
    nereide: { nom: 'Caresse des flots', desc: "Soigne le héros le plus blessé (12 %) et efface les marques de l'équipe.", soin: (etat, r, ev) => { const a = plusBlesse(etat); if (a) soignerPct(etat, r, a, 0.12, ev); heros(etat).forEach(u => { if (u.etats.marque) { delete u.etats.marque; delete u.etats.marqueTours; ev.push({ type: 'marqueEffacee', cible: u.uid }); } }); } },
    crabe: { nom: 'Carapace', desc: "Le héros le plus blessé reçoit un bouclier et perd sa marque, puis le crabe frappe (moins fort).", attaque: true, faible: true, avant: (etat, r, ev) => { const a = plusBlesse(etat); if (a) { a.etats.bouclier = true; ev.push({ type: 'bouclier', cible: a.uid }); if (a.etats.marque) { delete a.etats.marque; delete a.etats.marqueTours; ev.push({ type: 'marqueEffacee', cible: a.uid }); } } } }
  };
  // Les héros seulement : pendant son intervention, le renfort agit comme un allié mais ne se soigne ni ne se protège lui-même
  function heros(etat) { return vivants(etat, 'allie').filter(u => !u.renfort); }
  function plusBlesse(etat) { return heros(etat).sort((a, b) => a.pv / a.pvMax - b.pv / b.pvMax)[0]; }
  function soignerPct(etat, src, u, pct, ev) { const avant = u.pv; u.pv = Math.min(u.pvMax, u.pv + Math.round(u.pvMax * pct)); if (u.pv > avant) ev.push({ type: 'soin', source: src.uid, cible: u.uid, soin: u.pv - avant, renfort: true }); }
  function agirRenfort(etat, ev) {
    const r = unite(etat, etat.renfort.uid); if (!r) return;
    const don = DONS[r.don] || { attaque: true };
    ev.push({ type: 'renfort', source: r.uid, don: don.nom || '' });
    r.camp = 'allie'; // le temps de son intervention, il agit comme un héros
    try {
      if (don.avant) don.avant(etat, r, ev);
      if (don.soin) don.soin(etat, r, ev);
      if (don.attaque) {
        const comp = r.competences.filter(c => c.type === 'attaque').sort((a, b) => (b.puissance || 0) - (a.puissance || 0))[0];
        if (comp) {
          const cc = Object.assign({}, comp, { puissance: Math.round((comp.puissance || 30) * (don.zone ? 0.4 : don.faible ? 0.45 : 0.7)) });
          const possibles = ciblesPossibles(etat, r, cc);
          const cibles = don.zone ? vivants(etat, 'ennemi') : [possibles.find(u => reactionEntre(u.etats.marque, cc.affinite)) || possibles.slice().sort((a, b) => a.pv - b.pv)[0]].filter(Boolean);
          cibles.forEach(c => { for (let i = 0; i < (don.coups || 1) && !c.ko; i++) infliger(etat, r, c, cc, ev); });
          if (don.apres) don.apres(etat, r, cibles[0], ev);
        }
      }
    } finally { r.camp = 'renfort'; }
  }

  // ---------- IA ennemie ----------
  function planifier(etat, ennemi) {
    const comps = ennemi.competences;
    ennemi.compteur = (ennemi.compteur || 0) + 1;
    let choix = comps.find(c => c.chaque && ennemi.compteur % c.chaque === 0);
    if (!choix && ennemi.ombre) {
      // L'ombre d'un joueur : elle respecte son énergie, soigne seulement si un allié est blessé, préfère ses gros coups
      const e = ennemi.energie + 1, blesse = vivants(etat, ennemi.camp).some(u => u.pv < u.pvMax * 0.6);
      let options = comps.filter(c => c.type !== 'garde' && c.type !== 'lier' && !c.prouesse && (c.cout || 0) <= e && (c.type !== 'soin' || blesse)
        && (!c.cible || c.zone || ciblesPossibles(etat, ennemi, c).length));
      if (!options.length) options = comps.filter(c => c.type === 'attaque').sort((a, b) => (a.cout || 0) - (b.cout || 0)).slice(0, 1);
      options.sort((a, b) => (b.cout || 0) - (a.cout || 0));
      choix = etat.hasard() < 0.6 ? options[0] : options[Math.floor(etat.hasard() * options.length)];
    }
    if (!choix) {
      const normales = comps.filter(c => !c.chaque);
      // Une fois sur deux, un ennemi qui peut faire réagir un héros (marque posée ou annoncée) choisit ce coup
      const reactives = normales.filter(c => c.type === 'attaque' && ciblesPossibles(etat, ennemi, c).some(u => comboSur(etat, ennemi, u, c)));
      choix = reactives.length && etat.hasard() < 0.7 ? reactives[Math.floor(etat.hasard() * reactives.length)]
        : normales[Math.floor(etat.hasard() * normales.length)];
    }
    viser(etat, ennemi, choix);
  }
  // Réaction qu'un coup ennemi déclencherait sur u : marque déjà posée, ou marque qu'un autre ennemi a annoncé poser
  function comboSur(etat, ennemi, u, comp) {
    if (!comp || comp.type !== 'attaque' || !comp.affinite) return null;
    const r = reactionEntre(u.etats && u.etats.marque, comp.affinite);
    if (r) return { reaction: r, avec: null };
    const autre = vivants(etat, 'ennemi').find(o => o !== ennemi && o.intention && o.intention.cible === u.uid
      && reactionEntre((o.competences.find(c => c.id === o.intention.competence) || {}).affinite, comp.affinite));
    return autre ? { reaction: reactionEntre(autre.competences.find(c => c.id === autre.intention.competence).affinite, comp.affinite), avec: autre.uid } : null;
  }
  // Après une interruption : une action ordinaire, et la grande attaque reviendra plus tard
  function planifierNormal(etat, ennemi) {
    const normales = ennemi.competences.filter(c => !c.chaque);
    if (!normales.length) { ennemi.intention = null; return; }
    viser(etat, ennemi, normales[Math.floor(etat.hasard() * normales.length)]);
  }
  // Choix de la cible : les agressifs visent le plus faible ; les autres tirent au sort, mais préfèrent
  // une cible qu'ils peuvent faire réagir, et évitent celle qu'un allié protège de sa Garde
  function viser(etat, ennemi, choix) {
    let cible = null;
    if (!choix.zone) {
      const cibles = ciblesPossibles(etat, ennemi, choix);
      const combos = cibles.filter(u => comboSur(etat, ennemi, u, choix));
      if (ennemi.comportement === 'agressif') cible = (combos.length ? combos : cibles).slice().sort((a, b) => a.pv - b.pv)[0];
      else {
        const poids = cibles.map(u => 1 + (comboSur(etat, ennemi, u, choix) ? 3 : 0) + (u.pv < u.pvMax * 0.35 ? 1 : 0) - (u.gardePar ? 0.6 : 0));
        let t = etat.hasard() * poids.reduce((a, b) => a + b, 0), k = 0;
        for (; k < poids.length - 1; k++) { if (t < poids[k]) break; t -= poids[k]; }
        cible = cibles[k];
      }
    }
    ennemi.intention = { competence: choix.id, annonce: true, cible: cible ? cible.uid : null, grand: !!choix.chaque };
  }

  function tourEnnemi(etat, ennemi) {
    const comp = ennemi.competences.find(c => c.id === ennemi.intention.competence);
    let cible = null;
    if (!comp.zone) {
      cible = ennemi.intention.cible ? unite(etat, ennemi.intention.cible) : null;
      if (!cible || cible.ko) {
        const cibles = ciblesPossibles(etat, ennemi, comp);
        cible = cibles[Math.floor(etat.hasard() * cibles.length)];
      }
    }
    return agir(etat, ennemi.uid, comp.id, cible ? cible.uid : null);
  }

  // Fourchette de dégâts attendue (sans critique, sans Garde)
  function estimer(attaquant, cible, comp) {
    const mult = multiplicateur(comp.affinite, cible.affinite);
    const att = attaquant.attaque * (attaquant.etats && attaquant.etats.affaibli ? 0.75 : 1);
    const def = cible.defense * (cible.etats && cible.etats.brisegarde ? 0.6 : 1);
    const base = comp.puissance * att / (att + def) * 1.6 * mult;
    const reaction = comp.type === 'attaque' && cible.etats ? reactionEntre(cible.etats.marque, comp.affinite) : null;
    return { min: Math.max(1, Math.round(base * 0.9)), max: Math.max(1, Math.round(base * 1.1)), mult, reaction };
  }

  // Chance de lier une créature : 40 % à 35 % de PV, jusqu'à 100 % près de 0, + bonus (spécimens déjà vaincus)
  function chanceLien(etat, cible) {
    const ratio = cible.pv / cible.pvMax;
    const base = 0.4 + 0.6 * Math.max(0, (0.35 - ratio) / 0.35);
    const bonus = (etat.lienBonus && etat.lienBonus[cible.id]) || 0;
    return Math.min(0.98, base + bonus);
  }

  // ---------- Résultat ----------
  function etoiles(etat) {
    if (etat.fini !== 'victoire') return 0;
    const ko = etat.unites.filter(u => u.camp === 'allie' && u.ko).length;
    return ko === 0 ? 3 : ko === 1 ? 2 : 1;
  }

  const Moteur = {
    AFFINITES, FORT_CONTRE, POIDS, NOM_POIDS, MARQUES, REACTIONS, reactionEntre, comboSur, DONS,
    creerHasard, graineDuJour, multiplicateur, creerCombat, vivants, unite,
    acteurSuivant, prevision, debutTour, competencesDisponibles, ciblesPossibles,
    agir, tourEnnemi, verifierFin, chanceLien, etoiles, calculerDegats, estimer, delai, planifier
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Moteur;
  else racine.Moteur = Moteur;
})(typeof window !== 'undefined' ? window : this);
