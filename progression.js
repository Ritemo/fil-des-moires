/* Le Fil des Moires : progression (cartes, niveaux, XP, drachmes, Don des Moires).
   Logique pure, utilisable dans le navigateur (window.Progression) et dans Node. */
(function (racine) {
  'use strict';
  const D = typeof module !== 'undefined' && module.exports ? require('./data.js') : racine.Donnees;
  const M = typeof module !== 'undefined' && module.exports ? require('./engine.js') : racine.Moteur;

  const NIVEAU_MAX_CARTE = 5;
  const NIVEAU_MAX_EQUIPE = 20;
  const SLOTS = 4;
  // L'Enclos de Chiron : créatures liées, une fiche par créature (on peut lier plusieurs fois la même espèce)
  const LIENS_MAX = 10;
  const TRAITS = [
    { id: 'vif', nom: 'Vif', desc: '+8 vitesse', appliquer: u => { u.vitesse += 8; } },
    { id: 'robuste', nom: 'Robuste', desc: '+10 % PV', appliquer: u => { u.pvMax = Math.round(u.pvMax * 1.1); } },
    { id: 'feroce', nom: 'Féroce', desc: '+8 % attaque', appliquer: u => { u.attaque = Math.round(u.attaque * 1.08); } },
    { id: 'placide', nom: 'Placide', desc: '+10 % défense', appliquer: u => { u.defense = Math.round(u.defense * 1.1); } },
    { id: 'fidele', nom: 'Fidèle', desc: '+1 énergie au départ', appliquer: u => { u.energieDepart = (u.energieDepart != null ? u.energieDepart : 2) + 1; } }
  ];
  // Doublons nécessaires pour passer du niveau n au niveau n+1 (index n-1)
  const DOUBLONS = { commune: [2, 4, 6, 10], rare: [1, 2, 4, 6], epique: [1, 2, 3, 4], legendaire: [1, 1, 2, 2] };
  const DRACHMES = [20, 50, 100, 200];
  const NOMS_RARETE = { commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire' };
  const COULEURS_RARETE = { commune: '#b9a58f', rare: '#5fb2e8', epique: '#b07be0', legendaire: '#e0b04f' };

  // ---------- Profil ----------
  function initialiser(profil) {
    if (!profil.cartes) {
      profil.cartes = {};
      D.CARTES_DEPART.forEach(id => { profil.cartes[id] = { niveau: 1, doublons: 0 }; });
    }
    if (!profil.equipement) profil.equipement = JSON.parse(JSON.stringify(D.EQUIPEMENT_DEPART));
    if (profil.niveau == null) profil.niveau = 1;
    if (profil.xp == null) profil.xp = 0;
    if (profil.drachmes == null) profil.drachmes = 0;
    if (!profil.creatures) profil.creatures = [];
    if (!profil.creature) profil.creature = 'griffon';
    if (!profil.liens) {
      profil.liens = profil.creatures.map((id, k) => nouveauLien(profil, id, 'ancien' + k));
      const actif = profil.liens.find(l => l.espece === profil.creature);
      profil.lienActif = actif ? actif.uid : null;
    }
    (profil.liens || []).forEach(l => { if (niveauLien(l) >= NIVEAU_CARTE_LIEN) apprendreCarteLien(profil, l.espece); });
    if (profil.chimere && (!profil.chimere.nom || profil.chimere.nom === 'Chimère')) Object.assign(profil.chimere, nomChimere(profil.chimere.parties));
    if (!profil.codex) profil.codex = {};
    if (!profil.histoire) profil.histoire = { choix: {}, jauges: { honneur: 0, ruse: 0, piete: 0 }, sceaux: [] };
    return profil;
  }

  // ---------- Cartes ----------
  const rarete = id => D.RARETES[id] || 'commune';
  function carteInfo(id) {
    for (const h of D.HEROS.concat(D.CREATURES)) { const c = h.competences.find(x => x.id === id); if (c) return { carte: c, heros: h }; }
    return null;
  }
  // ---------- Évolutions (niveau 5) ----------
  const evolution = id => D.EVOLUTIONS[id] || null;
  function peutEvoluer(profil, id) {
    const c = profil.cartes[id];
    return !!(c && c.niveau >= NIVEAU_MAX_CARTE && !c.evoluee && evolution(id) && profil.drachmes >= D.COUT_EVOLUTION);
  }
  function evoluer(profil, id) {
    if (!peutEvoluer(profil, id)) return false;
    profil.drachmes -= D.COUT_EVOLUTION;
    profil.cartes[id].evoluee = true;
    return true;
  }
  // Applique l'évolution à une copie de la carte (nom, illustration, effet, puissance)
  function carteEvoluee(profil, carte) {
    const c = profil.cartes[carte.id], e = evolution(carte.id);
    if (!c || !c.evoluee || !e) return carte;
    const x = Object.assign({}, carte, JSON.parse(JSON.stringify(e.mod)), { nom: e.nom, art: e.art, evoluee: true, desc: carte.desc + ' Évoluée : ' + e.desc });
    if (x.puissance) x.puissance = Math.round(x.puissance * e.mult);
    return x;
  }
  function coutAmelioration(profil, id) {
    const c = profil.cartes[id];
    if (!c || c.niveau >= NIVEAU_MAX_CARTE) return null;
    return { doublons: DOUBLONS[rarete(id)][c.niveau - 1], drachmes: DRACHMES[c.niveau - 1] };
  }
  function peutAmeliorer(profil, id) {
    const cout = coutAmelioration(profil, id);
    return !!cout && profil.cartes[id].doublons >= cout.doublons && profil.drachmes >= cout.drachmes;
  }
  function ameliorer(profil, id) {
    if (!peutAmeliorer(profil, id)) return false;
    const cout = coutAmelioration(profil, id);
    profil.cartes[id].doublons -= cout.doublons;
    profil.drachmes -= cout.drachmes;
    profil.cartes[id].niveau++;
    return true;
  }
  // ---------- Éveil (au-delà du niveau 5) : trois étoiles ✦, +6 % de puissance chacune ----------
  const EVEIL_MAX = 3, EVEIL_BONUS = 0.06;
  const COUT_EVEIL = [{ doublons: 4, materiaux: { eclat: 2, perle: 1 } }, { doublons: 6, materiaux: { eclat: 3, perle: 2 } }, { doublons: 8, materiaux: { eclat: 4, perle: 3 } }];
  function coutEveil(profil, id) {
    const c = profil.cartes[id];
    if (!c || c.niveau < NIVEAU_MAX_CARTE || (c.eveil || 0) >= EVEIL_MAX) return null;
    return COUT_EVEIL[c.eveil || 0];
  }
  // Les exemplaires qui manquent peuvent se payer en drachmes (PRIX_EXEMPLAIRE chacun)
  const PRIX_EXEMPLAIRE = 60;
  function drachmesEveil(profil, id) {
    const cout = coutEveil(profil, id); if (!cout) return 0;
    return Math.max(0, cout.doublons - (profil.cartes[id].doublons || 0)) * PRIX_EXEMPLAIRE;
  }
  function peutEveiller(profil, id) {
    const cout = coutEveil(profil, id), m = (profil.activites && profil.activites.materiaux) || {};
    return !!cout && (profil.drachmes || 0) >= drachmesEveil(profil, id) && Object.keys(cout.materiaux).every(k => (m[k] || 0) >= cout.materiaux[k]);
  }
  function eveiller(profil, id) {
    if (!peutEveiller(profil, id)) return false;
    const cout = coutEveil(profil, id), c = profil.cartes[id];
    profil.drachmes -= drachmesEveil(profil, id);
    c.doublons = Math.max(0, (c.doublons || 0) - cout.doublons);
    Object.keys(cout.materiaux).forEach(k => { profil.activites.materiaux[k] -= cout.materiaux[k]; });
    c.eveil = (c.eveil || 0) + 1;
    return true;
  }
  // ---------- Emplacements : 4 cartes par personnage, jamais plus (la Garde et le Lien ne comptent pas) ----------
  function slots() { return SLOTS; }
  // Ramène à 4 les personnages qui en portaient plus (anciennes versions) : on garde les plus fortes,
  // avec au moins une attaque à 0 Énergie et, pour qui en a, un soin
  function ramenerA4(profil) {
    const eq = profil.equipement || {}; let fait = false;
    Object.keys(eq).forEach(h => {
      const liste = (eq[h] || []).filter(id => profil.cartes[id]); if (liste.length <= SLOTS) return;
      const cartes = liste.map(id => (carteInfo(id) || {}).carte).filter(Boolean);
      const val = c => c.type === 'attaque' ? (c.puissance || 0) * (c.coups || 1) * (c.zone ? 1.7 : 1) * (1 + 0.1 * ((profil.cartes[c.id] || {}).niveau - 1)) / (1 + 0.12 * (c.cout || 0)) : 45;
      const tri = cartes.slice().sort((a, b) => val(b) - val(a)), garde = [];
      const soin = tri.find(c => c.type === 'soin' || c.soin), zero = tri.find(c => c.type === 'attaque' && !c.cout);
      [soin, zero].forEach(c => { if (c && !garde.includes(c)) garde.push(c); });
      tri.forEach(c => { if (garde.length < SLOTS && !garde.includes(c)) garde.push(c); });
      eq[h] = liste.filter(id => garde.some(c => c.id === id)); fait = true;
    });
    return fait;
  }
  // ---------- Lien des créatures : une créature liée qui combat gagne des niveaux (PV et attaque +5 % par niveau) ----------
  const SEUILS_LIEN = [0, 2, 4, 7, 10, 14, 19, 25]; // victoires (en équipe ou en renfort) pour atteindre les niveaux 1 à 8
  const NIVEAU_CARTE_LIEN = 5; // à ce niveau, l'espèce apprend sa carte de lien (lien5)
  const niveauLien = l => SEUILS_LIEN.filter(x => (l.combats || 0) >= x).length;
  function progresserLien(profil, lien) {
    const la = lien || lienActif(profil); if (!la || (!lien && profil.creature !== la.espece)) return null;
    const avant = niveauLien(la); la.combats = (la.combats || 0) + 1;
    const apres = niveauLien(la);
    let carte = null;
    if (apres >= NIVEAU_CARTE_LIEN) carte = apprendreCarteLien(profil, la.espece);
    return apres > avant || carte ? { lien: la, niveau: apres, carte } : null;
  }
  // La carte de lien d'une espèce : apprise une fois, et équipée d'office
  function apprendreCarteLien(profil, espece) {
    const cr = D.CREATURES.find(c => c.id === espece); if (!cr) return null;
    const c = cr.competences.find(x => x.lien5); if (!c || profil.cartes[c.id]) return null;
    profil.cartes[c.id] = { niveau: 1, doublons: 0 };
    const eq = profil.equipement[espece] || (profil.equipement[espece] = []);
    if (!eq.includes(c.id) && eq.length < SLOTS) eq.push(c.id);
    return c;
  }
  // Le renfort : une créature liée, hors de l'équipe, qui intervient toutes les 3 actions de tes héros
  const renfortLien = profil => (profil.liens || []).find(l => l.uid === profil.renfort && l.uid !== profil.lienActif) || null;
  function renfortDuJoueur(profil) {
    const l = renfortLien(profil); if (!l) return null;
    const cr = JSON.parse(JSON.stringify(D.CREATURES.find(c => c.id === l.espece) || null)); if (!cr) return null;
    const comps = cr.competences.filter(c => profil.cartes[c.id]).map(c => { c = carteEvoluee(profil, c); const n = profil.cartes[c.id]; c.niveau = n.niveau; if (c.puissance) c.puissance = Math.round(c.puissance * multiplicateurCarte(n.niveau) * (1 + EVEIL_BONUS * (n.eveil || 0))); return c; });
    const m = multiplicateurEquipe(profil.niveau), nl = niveauLien(l), k = 1 + 0.05 * (nl - 1);
    const u = Object.assign(cr, { competences: comps, pvMax: Math.round(cr.pvMax * m * k), attaque: Math.round(cr.attaque * m * k), nom: l.surnom || cr.nom, niveauLien: nl, don: l.espece, lienUid: l.uid });
    const t = trait(l.trait); if (t) t.appliquer(u);
    return u;
  }
  // Équiper / déséquiper une carte (4 emplacements par personnage)
  function basculerEquipement(profil, herosId, carteId) {
    const liste = profil.equipement[herosId] || (profil.equipement[herosId] = []);
    const i = liste.indexOf(carteId);
    if (i >= 0) { if (liste.length > 1) liste.splice(i, 1); return true; }
    if (liste.length >= slots(profil, herosId)) return false;
    liste.push(carteId);
    return true;
  }
  const multiplicateurCarte = niveau => 1 + 0.1 * (niveau - 1);
  const multiplicateurEquipe = niveau => 1 + 0.04 * (niveau - 1);

  // Équipe pour une épreuve. Jours 1 à 3 : le tutoriel impose les compétences. Ensuite : l'équipement du joueur.
  function equipeDuJoueur(ep, profil, jour) {
    let base = D.equipeDuJour(ep);
    // La Chimère : remplace Kelos (à partir du jour 4)
    const chim = jour > 3 && profil.creature === CHIMERE.id ? chimereDuJoueur(profil) : null;
    if (chim) base = base.map(h => h.id === 'griffon' ? Object.assign(chim, { estChimere: true }) : h);
    // Créature d'équipe : remplace Kelos à partir du jour 4
    if (jour > 3 && profil.creature && profil.creature !== 'griffon' && profil.creatures.includes(profil.creature)) {
      const cr = JSON.parse(JSON.stringify(D.CREATURES.find(c => c.id === profil.creature)));
      base = base.map(h => h.id === 'griffon' ? cr : h);
    }
    return base.map(h => {
      if (h.estChimere) return h;
      const modele = D.HEROS.concat(D.CREATURES).find(x => x.id === h.id);
      let comps;
      if (jour > 3) {
        const equipees = (profil.equipement[h.id] || []).filter(id => profil.cartes[id]).slice(0, SLOTS);
        comps = modele.competences.filter(c => equipees.includes(c.id) || c.type === 'garde' || (c.prouesse && ep.gloire));
        comps = JSON.parse(JSON.stringify(comps)).map(c => carteEvoluee(profil, c));
        if (!comps.some(c => c.type === 'garde')) comps.push(JSON.parse(JSON.stringify(D.HEROS[0].competences.find(c => c.type === 'garde'))));
        if (h.id === 'errant') comps.push(JSON.parse(JSON.stringify(D.LIER)));
      } else comps = h.competences.filter(c => profil.cartes[c.id] || c.type === 'garde');
      comps.forEach(c => {
        const carte = profil.cartes[c.id];
        c.niveau = carte ? carte.niveau : 1;
        c.eveil = carte ? carte.eveil || 0 : 0;
        if (c.puissance) c.puissance = Math.round(c.puissance * multiplicateurCarte(c.niveau) * (1 + EVEIL_BONUS * c.eveil));
      });
      const m = multiplicateurEquipe(profil.niveau);
      const u = Object.assign({}, h, { competences: comps, pvMax: Math.round(h.pvMax * m), attaque: Math.round(h.attaque * m) });
      appliquerPassifs(u, profil);
      const la = lienActif(profil);
      if (la && la.espece === u.id && profil.creature === u.id) { const t = trait(la.trait); if (t) { t.appliquer(u); u.traitNom = t.nom; u.traitDesc = t.desc; } if (la.surnom) u.nom = la.surnom; u.lienUid = la.uid;
        const nl = niveauLien(la); if (nl > 1) { u.pvMax = Math.round(u.pvMax * (1 + 0.05 * (nl - 1))); u.attaque = Math.round(u.attaque * (1 + 0.05 * (nl - 1))); u.niveauLien = nl; } }
      return u;
    });
  }
  // Penchant du joueur (Honneur, Ruse, Piété) : choix du Chant (5 points) + activités (histoire.echos)
  function majDominante(profil) {
    const h = profil.histoire || {}, j = h.jauges || {}, e = h.echos || {};
    const sc = {}; ['honneur', 'ruse', 'piete'].forEach(k => { sc[k] = 10 * (j[k] || 0) + (e[k] || 0); });
    if (profil.histoire) profil.histoire.dominante = departager(sc, h);
  }
  // Le plus haut penchant ; en cas d'égalité, celui qui dominait déjà, sinon le dernier qui a bougé
  function departager(sc, h) {
    const max = Math.max(...Object.values(sc)); if (max < 5) return null;
    const ex = Object.keys(sc).filter(k => sc[k] === max);
    if (ex.length === 1) return ex[0];
    if (h && ex.includes(h.dominante)) return h.dominante;
    if (h && ex.includes(h.dernierPenchant)) return h.dernierPenchant;
    return ex[0];
  }
  // Passifs de Voie (Errant) et de Serments (toute l'équipe)
  // ---------- Périls : des difficultés qu'on choisit avant l'épreuve, contre plus de récompenses ----------
  const PERILS = [
    { id: 'robustes', icone: '🛡️', nom: 'Ennemis robustes', desc: '+25 % de PV pour les ennemis', bonus: 0.2 },
    { id: 'feroces', icone: '⚔️', nom: 'Ennemis féroces', desc: '+15 % d\'attaque pour les ennemis', bonus: 0.2 },
    { id: 'disette', icone: '🔹', nom: 'Disette', desc: 'tes héros commencent chaque combat avec 1 Énergie de moins', bonus: 0.15 },
    { id: 'sansGloire', icone: '🏆', nom: 'Sans Gloire', desc: 'pas de prouesse de Gloire', bonus: 0.15, siGloire: true },
    { id: 'rage', icone: '👑', nom: 'Rage du Gardien', desc: 'le Gardien est enragé dès le début (+25 % de dégâts)', bonus: 0.25, siGardien: true }
  ];
  function perilsPossibles(ep) {
    const gardien = (ep.rencontres || []).some(r => r.ennemis.some(id => (D.ENNEMIS[id] || {}).gardien));
    return PERILS.filter(p => (!p.siGardien || gardien) && (!p.siGloire || ep.gloire));
  }
  const bonusPerils = ids => (ids || []).reduce((s, id) => s + ((PERILS.find(p => p.id === id) || {}).bonus || 0), 0);
  // Applique les Périls à un combat tout juste créé
  function appliquerPerils(etat, ids, premiereRencontre) {
    const a = new Set(ids || []);
    etat.unites.forEach(u => {
      if (u.camp === 'ennemi') {
        if (a.has('robustes')) { u.pvMax = Math.round(u.pvMax * 1.25); u.pv = Math.round(u.pv * 1.25); }
        if (a.has('feroces')) u.attaque = Math.round(u.attaque * 1.15);
        if (a.has('rage') && u.gardien) u.enrage = true;
      } else if (u.camp === 'allie' && a.has('disette')) u.energie = Math.max(0, (u.energie || 0) - 1);
    });
    if (a.has('sansGloire')) etat.gloireActive = false;
    return etat;
  }

  // ---------- Troc et offrandes : les matériaux qui s'entassent deviennent utiles ----------
  const TROC = { lot: 10, drachmes: 5 };               // 10 matériaux d'un type contre 5 drachmes
  const BENEDICTIONS = {
    airain: { nom: "Peau d'airain", desc: '+3 de défense pour toute l\'équipe', cout: 30, appliquer: u => { u.defense += 3; } },
    olivier: { nom: 'Rameau d\'Athéna', desc: '+10 % de PV pour toute l\'équipe', cout: 30, appliquer: u => { u.pvMax = Math.round(u.pvMax * 1.1); u.pv = Math.round(u.pv * 1.1); } },
    laine: { nom: 'Fil de Clotho', desc: '+1 Énergie au début de chaque combat', cout: 30, appliquer: u => { u.energie = (u.energie || 0) + 1; } },
    eclat: { nom: 'Regard de l\'oracle', desc: '+8 % de coups critiques', cout: 30, appliquer: u => { u.critBonus = (u.critBonus || 0) + 0.08; } },
    perle: { nom: 'Faveur de Thétis', desc: '+10 % d\'attaque pour toute l\'équipe', cout: 30, appliquer: u => { u.attaque = Math.round(u.attaque * 1.1); } }
  };
  function troquer(profil, mat, lots) {
    const m = (profil.activites && profil.activites.materiaux) || {}, n = Math.min(lots, Math.floor((m[mat] || 0) / TROC.lot));
    if (n <= 0) return 0;
    m[mat] -= n * TROC.lot; profil.drachmes = (profil.drachmes || 0) + n * TROC.drachmes; return n * TROC.drachmes;
  }
  function offrir(profil, mat, date) {
    const m = (profil.activites && profil.activites.materiaux) || {}, b = BENEDICTIONS[mat];
    if (!b || (m[mat] || 0) < b.cout || (profil.benediction && profil.benediction.date === date)) return false;
    m[mat] -= b.cout; profil.benediction = { date, mat }; return true;
  }
  function appliquerBenediction(etat, profil, date) {
    const b = profil.benediction && profil.benediction.date === date && BENEDICTIONS[profil.benediction.mat];
    if (b) etat.unites.filter(u => u.camp === 'allie').forEach(b.appliquer);
    return !!b;
  }
  // Le fil partagé : les jours où les deux tisserands jouent, chacun gagne +15 % de drachmes
  const FIL_PARTAGE = 0.15;

  // ---------- Garde-fou des sauvegardes : une partie abîmée n'est jamais enregistrée ni envoyée ----------
  function validerProfil(p) {
    const pb = [], nombre = (v, nom, min) => { if (typeof v !== 'number' || !isFinite(v) || (min != null && v < min)) pb.push(nom); };
    if (!p || typeof p !== 'object') return ['profil absent'];
    nombre(p.joursJoues, 'jours joués', 0); nombre(p.niveau == null ? 1 : p.niveau, 'niveau', 1); nombre(p.drachmes == null ? 0 : p.drachmes, 'drachmes', 0); nombre(p.xp == null ? 0 : p.xp, 'expérience', 0);
    if (!Array.isArray(p.rangs)) pb.push('rangs'); else if (p.rangs.length > (p.joursJoues || 0) + 5) pb.push('trop de rangs');
    if (p.cartes && typeof p.cartes !== 'object') pb.push('cartes');
    if (p.equipement && typeof p.equipement !== 'object') pb.push('équipement');
    if (p.sangTitan != null) nombre(p.sangTitan, 'sang de Titan', 0);
    return pb;
  }

  // ---------- Kelos grandit avec le voyage : les Plumes d'orage ----------
  // +1 plume par épreuve jouée (même s'il reste au nid), +1 s'il a combattu et gagné, +3 par Gardien vaincu.
  // Tous les 3 plumes, un rang d'orage : +2,5 % de PV et d'attaque, et des paliers tous les 5 rangs.
  // Une Chimère garde la force de Kelos au jour de sa forge : Kelos finit donc toujours par la rattraper.
  const COMPENSATION_KELOS = +((typeof process !== 'undefined' && process.env && process.env.CK) || 0.5);
  const KELOS = { PLUMES_RANG: 3, RANG_MAX: 40, PAR_RANG: 0.025 };
  const PALIERS_KELOS = [
    { rang: 5, nom: "Œil d'orage", desc: '+8 % de coups critiques', appliquer: u => { u.critBonus = (u.critBonus || 0) + 0.08; } },
    { rang: 10, nom: 'Ailes de tempête', desc: "+1 Énergie au départ du combat", appliquer: u => { u.energieDepart = (u.energieDepart || 2) + 1; } },
    { rang: 15, nom: 'Foudre de Zeus', desc: '+12 de vitesse', appliquer: u => { u.vitesse += 12; } },
    { rang: 20, nom: 'Griffon de Titan', desc: '+10 % de PV et +3 de défense', appliquer: u => { u.pvMax = Math.round(u.pvMax * 1.1); u.defense += 3; } }
  ];
  function rangKelos(profil) { return Math.min(KELOS.RANG_MAX, Math.floor(((profil.kelos && profil.kelos.plumes) || 0) / KELOS.PLUMES_RANG)); }
  function bonusKelos(rang) { return KELOS.PAR_RANG * rang; }
  function gagnerPlumes(profil, o) {
    profil.kelos = profil.kelos || { plumes: 0 };
    const avant = rangKelos(profil), n = 1 + (o.victoire && o.kelosEnEquipe ? 1 : 0) + (o.victoire && o.gardien ? 3 : 0);
    profil.kelos.plumes += n;
    const apres = rangKelos(profil);
    return { plumes: n, avant, apres, palier: apres > avant ? PALIERS_KELOS.find(p => p.rang > avant && p.rang <= apres) || null : null };
  }
  // Kelos est né du fil des Moires : il frappe les Gardiens plus fort que toute autre créature (+20 %, +1 % par rang d'orage)
  const FLEAU_GARDIENS = 0.20;
  function appliquerKelos(u, profil) {
    const r = rangKelos(profil);
    u.fleauGardiens = FLEAU_GARDIENS + 0.01 * r;
    if (!r) return;
    const m = 1 + bonusKelos(r);
    u.pvMax = Math.round(u.pvMax * m); u.attaque = Math.round(u.attaque * m); u.rangOrage = r;
    PALIERS_KELOS.forEach(p => { if (r >= p.rang) p.appliquer(u); });
  }
  function appliquerPassifs(u, profil) {
    if (u.id === 'griffon') appliquerKelos(u, profil);
    // Faveur du penchant
    const d = profil.histoire && profil.histoire.dominante;
    if (d === 'honneur') u.pvMax = Math.round(u.pvMax * 1.05);
    if (d === 'ruse') u.critBonus = (u.critBonus || 0) + 0.05;
    if (d === 'piete') u.soinMult = (u.soinMult || 1) * 1.1;
    const s = profil.serments || {};
    const a = id => Object.values(s).includes(id);
    if (u.id === 'errant') {
      if (profil.voie === 'hoplite') { u.pvMax = Math.round(u.pvMax * 1.2); u.gardeReduction = 0.3; }
      if (profil.voie === 'chasseur') { u.vitesse += 15; u.critBonus = (u.critBonus || 0) + 0.1; }
      if (profil.voie === 'mystique') { u.energieDepart = (u.energieDepart || 2) + 1; u.energieMax = 6; }
    }
    if (a('aube')) u.energieDepart = (u.energieDepart || 2) + 1;
    if (a('sang')) u.pvMax = Math.round(u.pvMax * 1.1);
    if (a('vengeance')) u.vengeance = true;
    if (a('fil')) u.soinMult = 1.2;
    if (a('airain')) u.defense = Math.round(u.defense * 1.12);
    if (a('hermes')) u.vitesse += 10;
    if (a('nemesis')) u.critBonus = (u.critBonus || 0) + 0.08;
    if (a('or')) u.competences.filter(c => c.prouesse).forEach(c => { c.puissance = Math.round(c.puissance * 1.3); });
  }
  const gloireDepart = profil => Object.values(profil.serments || {}).includes('gloire') ? 30 : 0;
  const secondSouffle = profil => Object.values(profil.serments || {}).includes('souffle');

  // ---------- Voies et Serments ----------
  // Prochain choix en attente : { type: 'voie' | 'voie2' | 'serment', niveau? }
  function choixEnAttente(profil) {
    profil.serments = profil.serments || {};
    if (profil.niveau >= 5 && !profil.voie) return { type: 'voie' };
    for (const n of Object.keys(D.SERMENTS).map(Number)) if (profil.niveau >= n && !profil.serments[n]) return { type: 'serment', niveau: n };
    if (profil.niveau >= 10 && profil.voie && !profil.voie2) return { type: 'voie2' };
    return null;
  }
  function donnerCartesVoie(profil, voie) {
    D.VOIES[voie].cartes.forEach(id => { if (!profil.cartes[id]) profil.cartes[id] = { niveau: 1, doublons: 0 }; });
  }
  function choisirVoie(profil, voie, secondaire) {
    if (!D.VOIES[voie]) return false;
    if (secondaire) { if (voie === profil.voie) return false; profil.voie2 = voie; }
    else profil.voie = voie;
    donnerCartesVoie(profil, voie);
    return true;
  }
  function choisirSerment(profil, niveau, id) {
    profil.serments = profil.serments || {};
    if (profil.serments[niveau] || !D.SERMENTS[niveau].some(x => x.id === id)) return false;
    profil.serments[niveau] = id;
    return true;
  }
  // Les ennemis suivent le niveau de l'équipe à partir du jour 4
  // Le butin rend l'équipe plus forte : les ennemis en reprennent la moitié, pour que l'équipement aide sans tout écraser.
  // bonus = puissance moyenne (en fraction) de l'arme et de la parure portées par l'Errant, Phaéna et Kelos
  const COMPENSATION_BUTIN = 0.5;
  function bonusButin(profil) {
    const B = typeof window !== 'undefined' ? window.Butin : require('./butin.js');
    const b = profil.activites && profil.activites.butin; if (!B || !b || !b.portes) return 0;
    let total = 0;
    ['errant', 'phaena', 'griffon'].forEach(x => ['arme', 'parure'].forEach(t => { const uid = (b.portes[x] || {})[t], o = uid && b.sac.find(y => y.uid === uid); if (o) total += B.puissance(o); }));
    return total / 3 / 100;
  }
  function ennemisPourJoueur(r, profil, jour) {
    const e = D.ennemisDeRencontre(r);
    let m = 1;
    if (jour > 3) {
      m = 1.04 + 0.07 * (profil.niveau - 1) + 0.012 * (Math.min(jour, 30) - 4) + 0.0055 * Math.max(0, jour - 30); // après le Chant I, la pente ralentit
      m *= 1 + COMPENSATION_BUTIN * bonusButin(profil);
      // Le renfort aide beaucoup : comme pour le butin, le monde compense une partie de son aide (elle reste nette)
      const lr = renfortLien(profil); if (lr) m *= 1.05 + 0.006 * (niveauLien(lr) - 1);
      // Kelos grandit avec le voyage : le monde aussi (une vieille Chimère finit donc par être dépassée)
      m *= 1 + COMPENSATION_KELOS * bonusKelos(rangKelos(profil));
    }
    const echelle = x => Object.assign(x, { pvMax: Math.round(x.pvMax * m), attaque: Math.round(x.attaque * m) });
    const avecRenfort = jour > 3 && !!renfortLien(profil);
    return e.map(x => {
      echelle(x);
      if (avecRenfort && x.gardien) x.pvMax = Math.round(x.pvMax * 1.12); // un Gardien tient plus longtemps face à une créature de plus
      // Renforts de la deuxième phase d'un Gardien : préparés à la même échelle (un peu plus faibles)
      if (x.phase2 && x.phase2.renforts) x.renfortsModeles = D.ennemisDeRencontre({ ennemis: x.phase2.renforts, modif: Object.assign({}, r.modif || {}) }).map(y => {
        echelle(y); y.pvMax = Math.round(y.pvMax * 0.8); return y; });
      return x;
    });
  }

  // ---------- XP et drachmes ----------
  const xpPourNiveau = n => Math.round(50 * Math.pow(n, 1.2)); // XP pour passer du niveau n à n+1
  function gains(victoire, etoiles) {
    return { xp: victoire ? 100 + 30 * etoiles : 50, drachmes: victoire ? 30 + 15 * etoiles : 15 };
  }
  // Ajoute de l'XP. Renvoie le nombre de niveaux gagnés.
  function ajouterXp(profil, xp) {
    let niveaux = 0;
    profil.xp += xp;
    while (profil.niveau < NIVEAU_MAX_EQUIPE && profil.xp >= xpPourNiveau(profil.niveau)) {
      profil.xp -= xpPourNiveau(profil.niveau); profil.niveau++; niveaux++;
    }
    return niveaux;
  }

  // Butin automatique d'une victoire : quelques doublons de cartes équipées
  function butin(profil, graine, etoiles) {
    const hasard = M.creerHasard(graine);
    const heros = herosDisponibles(profil);
    const equipees = heros.flatMap(h => profil.equipement[h] || []).filter(id => profil.cartes[id]);
    const resultat = {};
    for (let i = 0; i < 1 + etoiles; i++) {
      const id = equipees[Math.floor(hasard() * equipees.length)];
      if (!id) break;
      profil.cartes[id].doublons++; resultat[id] = (resultat[id] || 0) + 1;
    }
    return resultat;
  }

  // ---------- Don des Moires : 1 récompense parmi 3 ----------
  function herosDisponibles(profil) { return D.HEROS.filter((h, i) => (profil.joursJoues || 0) >= i).map(h => h.id).concat(profil.creatures || []); }

  // ---------- Créatures liées et Codex ----------
  function nouveauLien(profil, id, graine, date, jour) {
    const cr = D.CREATURES.find(c => c.id === id) || { nom: id };
    const hasard = M.creerHasard(M.graineDuJour(id + '|' + graine));
    const meme = (profil.liens || []).filter(l => l.espece === id).length;
    return { uid: id + '-' + Date.now().toString(36) + Math.floor(hasard() * 1e6).toString(36), espece: id,
      surnom: cr.nom + (meme ? ' ' + ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(8, meme - 1)] : ''),
      trait: TRAITS[Math.floor(hasard() * TRAITS.length)].id, date: date || null, jour: jour || null };
  }
  // Lier une créature : une nouvelle fiche dans l'Enclos (10 au maximum). Enclos plein : son fil renforce ses cartes.
  function lierCreature(profil, id, graine, date) {
    const cr = D.CREATURES.find(c => c.id === id);
    if (!cr) return null;
    const nouvelle = !profil.creatures.includes(id);
    if (nouvelle) profil.creatures.push(id);
    const base = cr.competences.filter(c => !c.lien5);
    base.forEach(c => { if (!profil.cartes[c.id]) profil.cartes[c.id] = { niveau: 1, doublons: 0 }; });
    if (!profil.equipement[id]) profil.equipement[id] = base.map(c => c.id);
    if ((profil.liens || []).length >= LIENS_MAX) {
      base.forEach(c => { profil.cartes[c.id].doublons++; });
      return { id, nouvelle, plein: true };
    }
    const lien = nouveauLien(profil, id, graine || Date.now(), date, profil.joursJoues);
    profil.liens.push(lien);
    return { id, nouvelle, lien };
  }
  // ---------- La Chimère : forgée dans l'Antre d'Échidna à partir de cinq créatures liées (sacrifiées) ----------
  const CHIMERE = { sang: 5, drachmes: 150, sceau: 'maia', id: 'chimere_j' };
  const PARTIES = [
    { id: 'tete', nom: 'Tête', desc: "donne son affinité et sa meilleure attaque" },
    { id: 'corps', nom: 'Corps', desc: 'donne ses PV, sa défense et son trait' },
    { id: 'pattes', nom: 'Pattes', desc: 'donnent sa vitesse et une deuxième carte' },
    { id: 'queue', nom: 'Queue', desc: "donne une troisième carte et l'affinité de la Fureur" },
    { id: 'attribut', nom: 'Attribut', desc: 'donne un pouvoir propre à son espèce' }
  ];
  const ATTRIBUTS = {
    satyre: { nom: 'Cornes', desc: "+10 % d'attaque", appliquer: u => { u.attaque = Math.round(u.attaque * 1.1); } },
    harpie: { nom: 'Ailes', desc: '+15 vitesse', appliquer: u => { u.vitesse += 15; } },
    sirene: { nom: 'Voix des profondeurs', desc: '+1 énergie au départ', appliquer: u => { u.energieDepart = (u.energieDepart != null ? u.energieDepart : 2) + 1; } },
    dryade: { nom: 'Écorce', desc: '+12 % de PV et +10 % de défense', appliquer: u => { u.pvMax = Math.round(u.pvMax * 1.12); u.defense = Math.round(u.defense * 1.1); } },
    salamandre: { nom: 'Écailles de feu', desc: '+12 % de défense, brûle sa cible une fois sur quatre', appliquer: u => { u.defense = Math.round(u.defense * 1.12); u.competences.filter(c => c.type === 'attaque' && !c.brulure).forEach(c => { c.brulureChance = 0.25; }); } },
    chien_cendre: { nom: 'Crocs de cendre', desc: '+10 % de coups critiques', appliquer: u => { u.critBonus = (u.critBonus || 0) + 0.1; } },
    automate: { nom: 'Cœur de bronze', desc: '+15 % de PV', appliquer: u => { u.pvMax = Math.round(u.pvMax * 1.15); } },
    stymphalide: { nom: 'Plumes de bronze', desc: "+8 % d'attaque et +6 vitesse", appliquer: u => { u.attaque = Math.round(u.attaque * 1.08); u.vitesse += 6; } },
    biche: { nom: "Bois d'or", desc: '+20 % aux soins donnés', appliquer: u => { u.soinMult = (u.soinMult || 1) * 1.2; } },
    nereide: { nom: 'Écume', desc: 'regagne 10 % des dégâts infligés', appliquer: u => { u.volVie = (u.volVie || 0) + 0.1; } },
    crabe: { nom: 'Carapace', desc: '+18 % de défense', appliquer: u => { u.defense = Math.round(u.defense * 1.18); } }
  };
  const espece = id => D.CREATURES.find(c => c.id === id);
  // Les cartes données par chaque partie (sans doublon)
  // Les cartes de la Chimère : une par partie (tête, pattes, queue), choisie par le joueur parmi celles de l'espèce,
  // sinon la meilleure par défaut ; plus la Fureur hybride, qui lui est propre.
  const SLOTS_CHIMERE = [{ id: 'tete', nom: 'Tête' }, { id: 'pattes', nom: 'Pattes' }, { id: 'queue', nom: 'Queue' }];
  function cartesChimere(parties, choix) {
    const pris = new Set(); choix = choix || {};
    const base = id => espece(id).competences.filter(c => !c.lien5);
    const choisie = slot => { const id = choix[slot], c = id && !pris.has(id) && espece(parties[slot]).competences.find(x => x.id === id); if (c) pris.add(c.id); return c || null; };
    const prendre = (id, filtre, tri) => { const l = base(id).filter(c => !pris.has(c.id) && filtre(c)).sort(tri)[0]; if (l) pris.add(l.id); return l || null; };
    const parPuiss = (a, b) => (b.puissance || 0) - (a.puissance || 0);
    const ch = { tete: choisie('tete'), pattes: choisie('pattes'), queue: choisie('queue') };
    const tete = ch.tete || prendre(parties.tete, c => c.type === 'attaque', parPuiss);
    const pattes = ch.pattes || prendre(parties.pattes, c => c.type !== 'attaque', parPuiss) || prendre(parties.pattes, () => true, parPuiss);
    const queue = ch.queue || prendre(parties.queue, () => true, parPuiss) || prendre(parties.corps, () => true, parPuiss);
    const aq = espece(parties.queue).affinite;
    const fureur = { id: 'fureur_chimere', art: '🐉', nom: 'Fureur hybride', type: 'attaque', cible: 'ennemi', zone: true, puissance: 46, cout: 3, poids: 'normal', affinite: aq, etourdit: 0.15, desc: 'Touche tous les ennemis, 15 % d\'étourdir. Son affinité vient de la queue.' };
    return [tete, pattes, queue].filter(Boolean).concat([fureur]);
  }
  // Modèle de base (avant les niveaux du joueur), pour l'aperçu et le combat
  function modeleChimere(rec) {
    const P_ = rec.parties, t = espece(P_.tete), c = espece(P_.corps), p = espece(P_.pattes);
    if (!t || !c || !p || !espece(P_.queue) || !espece(P_.attribut)) return null;
    return { id: CHIMERE.id, nom: rec.nom || nomChimere(P_).nom, titre: rec.titre || nomChimere(P_).titre, parties: P_, emoji: '🐉', affinite: t.affinite,
      pvMax: Math.round(c.pvMax * 1.25), defense: Math.round(c.defense * 1.2), vitesse: p.vitesse + 10, attaque: Math.round((t.attaque + c.attaque) / 2 * 1.15),
      competences: JSON.parse(JSON.stringify(cartesChimere(P_, rec.cartes))), chimere: true };
  }
  // Le nom de la Chimère se compose de ce qu'elle est : la tête donne le début, le corps la fin, l'attribut l'épithète
  const PREFIXE_CHIM = { satyre: 'Tragi', harpie: 'Harpo', sirene: 'Thalasso', dryade: 'Dendro', salamandre: 'Pyro', chien_cendre: 'Cyno', automate: 'Chalco', stymphalide: 'Ornitho', biche: 'Élapho', nereide: 'Néréo', crabe: 'Carcino' };
  const SUFFIXE_CHIM = { satyre: 'tragos', harpie: 'harpie', sirene: 'sirène', dryade: 'dryade', salamandre: 'saure', chien_cendre: 'cyon', automate: 'talos', stymphalide: 'ornis', biche: 'élaphe', nereide: 'néride', crabe: 'carcine' };
  const EPITHETE_CHIM = { satyre: 'aux cornes torses', harpie: 'aux ailes de tempête', sirene: 'à la voix des profondeurs', dryade: "à l'écorce", salamandre: 'aux écailles de feu', chien_cendre: 'aux crocs de cendre', automate: 'au cœur de bronze', stymphalide: 'aux plumes de bronze', biche: "aux bois d'or", nereide: "d'écume", crabe: 'à carapace' };
  function nomChimere(parties) {
    const t = parties.tete, c = parties.corps;
    let pre = t === c ? 'Archi' : (PREFIXE_CHIM[t] || 'Chimé'), suf = SUFFIXE_CHIM[c] || 'chimère';
    if (/[aeiouyéè]$/i.test(pre) && /^[aeiouyéèh]/i.test(suf) && pre !== 'Archi') pre = pre.slice(0, -1);
    const nom = pre + suf;
    return { nom, titre: nom + ' ' + (EPITHETE_CHIM[parties.attribut] || '') };
  }
  const bonusSacrifice = niveaux => Math.min(0.3, niveaux.reduce((s, n) => s + 0.015 * Math.max(0, n - 1), 0));
  function peutForger(profil, choix) {
    const rendu = profil.chimere ? LIBERER : { sang: 0, drachmes: 0 }; // l'ancienne Chimère, libérée à la forge, rend sa part
    const ok = { sceau: ((profil.histoire && profil.histoire.sceaux) || []).includes(CHIMERE.sceau), sang: (profil.sangTitan || 0) + rendu.sang >= CHIMERE.sang, drachmes: profil.drachmes + rendu.drachmes >= CHIMERE.drachmes };
    const uids = PARTIES.map(x => choix && choix[x.id]).filter(Boolean);
    ok.parties = uids.length === 5 && new Set(uids).size === 5 && uids.every(u => (profil.liens || []).some(l => l.uid === u));
    ok.tout = ok.sceau && ok.sang && ok.drachmes && ok.parties;
    return ok;
  }
  // Forge : les cinq créatures sont sacrifiées, la Chimère reprend leur force (lien de chacune)
  function forgerChimere(profil, choix, nom) {
    if (!peutForger(profil, choix).tout) return null;
    const parties = {}, niveaux = [], trait_ = (profil.liens.find(l => l.uid === choix.corps) || {}).trait;
    PARTIES.forEach(x => { const l = profil.liens.find(y => y.uid === choix[x.id]); parties[x.id] = l.espece; niveaux.push(niveauLien(l)); });
    PARTIES.forEach(x => libererLien(profil, choix[x.id]));
    const ancienne = profil.chimere ? libererChimere(profil) : null; // une nouvelle forge libère l'ancienne Chimère
    profil.sangTitan -= CHIMERE.sang; profil.drachmes -= CHIMERE.drachmes;
    const auto = nomChimere(parties);
    profil.chimere = { nom: (nom || auto.nom).slice(0, 20), titre: nom && nom !== auto.nom ? nom.slice(0, 20) : auto.titre, parties, bonus: bonusSacrifice(niveaux), heritage: heritageChimere(profil), trait: trait_ || null, forgeRang: rangKelos(profil), ...forgeKelos(profil), date: new Date().toISOString().slice(0, 10) };
    profil.lienActif = null; profil.creature = CHIMERE.id;
    return profil.chimere;
  }
  // La Chimère prête au combat : niveaux du joueur, cartes améliorées, attribut, trait et force des sacrifiés
  // Cartes possibles pour une partie : celles de l'espèce (les cartes de lien seulement si on les a apprises), hors celles déjà prises ailleurs
  function optionsCarteChimere(profil, slot) {
    const ch = profil.chimere; if (!ch) return [];
    const actuelles = modeleChimere(ch).competences, autres = actuelles.filter((c, i) => SLOTS_CHIMERE[i] && SLOTS_CHIMERE[i].id !== slot).map(c => c.id);
    return espece(ch.parties[slot]).competences.filter(c => (!c.lien5 || profil.cartes[c.id]) && !autres.includes(c.id));
  }
  function choisirCarteChimere(profil, slot, id) {
    if (!optionsCarteChimere(profil, slot).some(c => c.id === id)) return false;
    profil.chimere.cartes = Object.assign({}, profil.chimere.cartes, { [slot]: id }); return true;
  }
  // Valeur d'une carte pour la Chimère : puissance au niveau possédé, coups multiples, zone, vitesse (léger), coût en Énergie, effets
  function valeurCarteChimere(profil, c, cibleFaible) {
    const ch = profil.chimere || {}, n = profil.cartes[c.id], niv = Math.max(n ? n.niveau : 1, ch.niveauForge || 1), m = (1 + 0.1 * (niv - 1)) * (1 + EVEIL_BONUS * Math.max((n && n.eveil) || 0, ch.eveilForge || 0));
    let v;
    if (c.type === 'attaque') {
      v = (c.puissance || 0) * (c.coups || 1) * m;
      if (c.zone) v *= 1.7;
      if (c.poids === 'leger') v *= 1.25; else if (c.poids === 'lourd') v *= 0.9;
      v /= 1 + 0.12 * (c.cout || 0);
      if (c.etourdit) v += 40 * c.etourdit; if (c.drain) v *= 1 + c.drain * 0.5; if (c.brulure || c.poison || c.saignement) v *= 1.1;
      if (cibleFaible && cibleFaible.includes(c.affinite)) v *= 1.25;
    } else v = (c.soin || c.type === 'soin' ? 42 : c.type === 'bouclier' ? 38 : 32) * m / (1 + 0.08 * (c.cout || 0));
    return { v, niv, possedee: !!n };
  }
  // Le meilleur jeu de cartes pour la Chimère : toutes les combinaisons tête × pattes × queue, avec un bonus de variété
  // (affinités différentes, une carte à 0 Énergie, une attaque de zone) ; cibleFaible = affinités efficaces contre le prochain Gardien
  function meilleuresCartesChimere(profil, cibleFaible) {
    const ch = profil.chimere; if (!ch) return null;
    const pool = SLOTS_CHIMERE.map(sl => espece(ch.parties[sl.id]).competences.filter(c => !c.lien5 || profil.cartes[c.id]));
    let best = null;
    pool[0].forEach(a => pool[1].forEach(b => pool[2].forEach(c => {
      const jeu = [a, b, c]; if (new Set(jeu.map(x => x.id)).size < 3) return;
      const vals = jeu.map(x => valeurCarteChimere(profil, x, cibleFaible));
      let sc = vals.reduce((s, x) => s + x.v, 0);
      const affs = new Set(jeu.filter(x => x.type === 'attaque').map(x => x.affinite)); sc += 8 * affs.size;
      if (jeu.some(x => x.type === 'attaque' && !(x.cout))) sc += 10;
      if (jeu.some(x => x.zone)) sc += 6;
      if (jeu.every(x => x.type === 'attaque')) sc += 0; else if (jeu.filter(x => x.type !== 'attaque').length > 1) sc -= 25;
      if (!best || sc > best.score) best = { score: sc, cartes: { tete: a.id, pattes: b.id, queue: c.id }, jeu, vals };
    })));
    return best;
  }
  // ---------- Vie d'une Chimère : la nourrir un peu, puis la libérer quand Kelos l'a dépassée ----------
  const NOURRIR = { sang: 1, drachmes: 80, max: 5 };   // chaque repas : +1 rang d'orage hérité (+2,5 % PV et attaque)
  const LIBERER = { sang: 2, drachmes: 100 };          // ce qu'elle rend en partant
  const HERITAGE = { parChimere: 0.05, max: 3 };        // chaque Chimère libérée laisse +5 % à la suivante (3 au plus)
  function peutNourrir(profil) { const c = profil.chimere; return !!c && (c.nourrie || 0) < NOURRIR.max && (profil.sangTitan || 0) >= NOURRIR.sang && (profil.drachmes || 0) >= NOURRIR.drachmes; }
  function nourrirChimere(profil) {
    if (!peutNourrir(profil)) return false;
    profil.sangTitan -= NOURRIR.sang; profil.drachmes -= NOURRIR.drachmes;
    profil.chimere.nourrie = (profil.chimere.nourrie || 0) + 1; return true;
  }
  function libererChimere(profil) {
    const c = profil.chimere; if (!c) return null;
    profil.chimeresPassees = (profil.chimeresPassees || []).concat({ nom: c.nom, titre: c.titre, parties: c.parties, forgeRang: c.forgeRang || 0, jour: profil.joursJoues });
    profil.sangTitan = (profil.sangTitan || 0) + LIBERER.sang; profil.drachmes = (profil.drachmes || 0) + LIBERER.drachmes;
    profil.chimere = null; if (profil.creature === CHIMERE.id) profil.creature = 'griffon';
    return { sang: LIBERER.sang, drachmes: LIBERER.drachmes };
  }
  const heritageChimere = profil => HERITAGE.parChimere * Math.min(HERITAGE.max, (profil.chimeresPassees || []).length);
  // Ce que la Chimère hérite de Kelos à sa forge : le niveau moyen de ses 4 cartes et leur éveil moyen
  function forgeKelos(profil) {
    const ids = (profil.equipement.griffon || []).filter(id => profil.cartes[id]);
    if (!ids.length) return { niveauForge: 1, eveilForge: 0 };
    const moy = k => ids.reduce((s, id) => s + (profil.cartes[id][k] || 0), 0) / ids.length;
    return { niveauForge: Math.max(1, Math.round(moy('niveau'))), eveilForge: Math.floor(moy('eveil')) };
  }
  function chimereDuJoueur(profil) {
    if (profil.chimere && profil.chimere.niveauForge == null) Object.assign(profil.chimere, forgeKelos(profil)); // Chimères forgées avant cette règle
    if (!profil.chimere) return null;
    const u = modeleChimere(profil.chimere); if (!u) return null;
    // Ses cartes naissent au niveau (et à l'éveil) qu'avaient les cartes de Kelos le jour de la forge ; on peut les monter au-delà
    const nf = profil.chimere.niveauForge || 1, ef = profil.chimere.eveilForge || 0;
    u.competences = u.competences.map(c => { const n = profil.cartes[c.id]; c = n ? carteEvoluee(profil, c) : c; c.niveau = Math.max(n ? n.niveau : 1, nf); if (c.puissance) c.puissance = Math.round(c.puissance * multiplicateurCarte(c.niveau) * (1 + EVEIL_BONUS * Math.max((n && n.eveil) || 0, ef))); return c; });
    // La Fureur hybride monte avec les autres cartes : son niveau est la moyenne des leurs
    const fu = u.competences.find(c => c.id === 'fureur_chimere'), autres = u.competences.filter(c => c.id !== 'fureur_chimere');
    if (fu && autres.length) { fu.niveau = Math.max(nf, Math.round(autres.reduce((s, c) => s + (c.niveau || 1), 0) / autres.length)); fu.puissance = Math.round(fu.puissance * multiplicateurCarte(fu.niveau) * (1 + EVEIL_BONUS * ef)); }
    u.competences.push(JSON.parse(JSON.stringify(D.HEROS[0].competences.find(c => c.type === 'garde'))));
    // Elle naît avec la force de Kelos au jour de sa forge (rang d'orage figé), puis ne grandit plus que par ses cartes
    const m = multiplicateurEquipe(profil.niveau) * (1 + (profil.chimere.bonus || 0) + (profil.chimere.heritage || 0)) * (1 + bonusKelos((profil.chimere.forgeRang || 0) + (profil.chimere.nourrie || 0)));
    u.pvMax = Math.round(u.pvMax * m); u.attaque = Math.round(u.attaque * m);
    const at = ATTRIBUTS[profil.chimere.parties.attribut]; if (at) at.appliquer(u);
    const t = trait(profil.chimere.trait); if (t) { t.appliquer(u); u.traitNom = t.nom; u.traitDesc = t.desc; }
    appliquerPassifs(u, profil);
    return u;
  }
  // ---------- Aide à la forge : la meilleure Chimère pour un but, avec les créatures qu'on a ----------
  const BUTS_CHIMERE = [
    { id: 'robuste', emoji: '🛡️', nom: 'Robuste', desc: 'encaisser longtemps' },
    { id: 'degats', emoji: '⚔️', nom: 'Dévastatrice', desc: 'frapper fort' },
    { id: 'soutien', emoji: '🌿', nom: 'Soigneuse', desc: "garder l'équipe en vie" },
    { id: 'rapide', emoji: '💨', nom: 'Rapide', desc: 'jouer souvent' },
    { id: 'gardien', emoji: '👑', nom: 'Contre le prochain Gardien', desc: 'frapper là où il est faible' }
  ];
  // Ce que chaque espèce apporte à chaque partie (sert à l'aide et à l'aperçu des choix)
  function apportPartie(esp, partie) {
    const c = espece(esp); if (!c) return '';
    const base = c.competences.filter(x => !x.lien5), att = base.filter(x => x.type === 'attaque').sort((a, b) => (b.puissance || 0) - (a.puissance || 0));
    if (partie === 'tete') return (att[0] ? att[0].nom + ' ' + att[0].puissance : '') + ' · ' + c.affinite;
    if (partie === 'corps') return Math.round(c.pvMax * 1.25) + ' PV · déf. ' + Math.round(c.defense * 1.2);
    if (partie === 'pattes') { const k = base.find(x => x.type !== 'attaque') || att[1] || att[0]; return 'vit. ' + (c.vitesse + 10) + (k ? ' · ' + k.nom : ''); }
    if (partie === 'queue') { const k = att[1] || att[0]; return (k ? k.nom + ' · ' : '') + 'Fureur ' + c.affinite; }
    if (partie === 'attribut') { const a = ATTRIBUTS[esp]; return a ? a.nom + ' (' + a.desc + ')' : ''; }
    return '';
  }
  function scoreChimere(parties, but, mult) {
    const t = espece(parties.tete), c = espece(parties.corps), p = espece(parties.pattes), q = espece(parties.queue), at = parties.attribut;
    const cartes = cartesChimere(parties);
    let pv = c.pvMax * 1.25, def = c.defense * 1.2, att = (t.attaque + c.attaque) / 2 * 1.15, vit = p.vitesse + 10, crit = 0, soin = 1;
    ({ satyre: () => { att *= 1.1; }, harpie: () => { vit += 15; }, dryade: () => { pv *= 1.12; def *= 1.1; }, salamandre: () => { def *= 1.12; att *= 1.04; }, chien_cendre: () => { crit = 0.1; },
      automate: () => { pv *= 1.15; }, stymphalide: () => { att *= 1.08; vit += 6; }, biche: () => { soin = 1.2; }, nereide: () => { att *= 1.05; pv *= 1.04; }, crabe: () => { def *= 1.18; }, sirene: () => { att *= 1.06; } }[at] || (() => {}))();
    const puiss = cartes.filter(k => k.type === 'attaque').reduce((s, k, i) => s + (k.puissance || 0) * (k.zone ? 1.5 : 1) * (i === 0 ? 1.2 : 1), 0);
    const soins = cartes.filter(k => k.type === 'soin' || k.type === 'bouclier').reduce((s, k) => s + (k.puissance || 30), 0) * soin;
    const offensif = att * puiss / 100 * (1 + crit) * (mult || 1);
    const tenue = pv * (1 + def / 40);
    return but === 'robuste' ? tenue + offensif * 2 : but === 'soutien' ? soins * 4 + tenue * 0.5 + offensif : but === 'rapide' ? vit * 3 + offensif * 3 : offensif * 6 + tenue * 0.3;
  }
  // affContre : affinité du prochain Gardien (but « gardien »). Garde la créature de l'équipe et le renfort si possible.
  function suggestionChimere(profil, but, affContre, multiplicateurAff) {
    const liens = (profil.liens || []).slice();
    const especes = [...new Set(liens.map(l => l.espece))];
    const compte = {}; liens.forEach(l => { compte[l.espece] = (compte[l.espece] || 0) + 1; });
    if (liens.length < 5) return null;
    let mieux = null;
    const ids = PARTIES.map(x => x.id);
    const essayer = (k, choix, utilise) => {
      if (k === 5) {
        const mult = but === 'gardien' && affContre && multiplicateurAff ? (multiplicateurAff(espece(choix.tete).affinite, affContre) * 0.65 + multiplicateurAff(espece(choix.queue).affinite, affContre) * 0.35) : 1;
        const s = scoreChimere(choix, but === 'gardien' ? 'degats' : but, mult);
        if (!mieux || s > mieux.s) mieux = { s, parties: Object.assign({}, choix) };
        return;
      }
      especes.forEach(e => { if ((utilise[e] || 0) < compte[e]) { utilise[e] = (utilise[e] || 0) + 1; choix[ids[k]] = e; essayer(k + 1, choix, utilise); utilise[e]--; } });
    };
    essayer(0, {}, {});
    // Les créatures précises : on garde d'abord l'équipe et le renfort, puis on sacrifie les liens les plus forts (bonus)
    const garder = l => (l.uid === profil.lienActif ? 2 : 0) + (l.uid === profil.renfort ? 1 : 0);
    const pris = new Set(), choix = {};
    ids.forEach(id => {
      const l = liens.filter(x => x.espece === mieux.parties[id] && !pris.has(x.uid)).sort((a, b) => garder(a) - garder(b) || niveauLien(b) - niveauLien(a))[0];
      pris.add(l.uid); choix[id] = l.uid;
    });
    return { choix, parties: mieux.parties };
  }
  function lienActif(profil) { return (profil.liens || []).find(l => l.uid === profil.lienActif) || null; }
  function choisirLien(profil, uid) {
    if (uid === 'griffon') { profil.lienActif = null; profil.creature = 'griffon'; return true; }
    if (uid === CHIMERE.id) { if (!profil.chimere) return false; profil.lienActif = null; profil.creature = CHIMERE.id; return true; }
    const l = (profil.liens || []).find(x => x.uid === uid); if (!l) return false;
    profil.lienActif = uid; profil.creature = l.espece; if (profil.renfort === uid) profil.renfort = null; return true;
  }
  function libererLien(profil, uid) {
    const k = (profil.liens || []).findIndex(x => x.uid === uid); if (k < 0) return false;
    const l = profil.liens.splice(k, 1)[0];
    if (profil.lienActif === uid) { profil.lienActif = null; profil.creature = 'griffon'; }
    if (profil.renfort === uid) profil.renfort = null;
    // plus aucune créature de cette espèce : elle quitte la liste des créatures (ses cartes restent dans la collection)
    if (!profil.liens.some(x => x.espece === l.espece)) profil.creatures = profil.creatures.filter(id => id !== l.espece);
    return true;
  }
  function trait(id) { return TRAITS.find(t => t.id === id); }
  const liable = id => D.CREATURES.some(c => c.id === id);
  function noterCodex(profil, id, champ) {
    const e = profil.codex[id] || (profil.codex[id] = { vu: false, vaincus: 0, lie: false });
    if (champ === 'vu') e.vu = true;
    if (champ === 'vaincu') { e.vu = true; e.vaincus++; }
    if (champ === 'lie') { e.vu = true; e.lie = true; }
  }
  // Chaque spécimen déjà vaincu facilite le lien (+5 %, jusqu'à +30 %)
  function lienBonus(profil) {
    const b = {};
    Object.keys(profil.codex || {}).forEach(id => { b[id] = Math.min(0.3, 0.05 * profil.codex[id].vaincus); });
    return b;
  }
  // Invité de passage (Chant II) : à la force de l'équipe
  function invite(id, profil) {
    // la montée liée aux jours s'arrête après le Chant II (sinon un invité du Chant III écraserait tout)
    const m = multiplicateurEquipe(profil.niveau) * (1 + 0.012 * Math.min(30, Math.max(0, (profil.joursJoues || 0) - 30))) , x = JSON.parse(JSON.stringify(D.INVITES[id]));
    return Object.assign(x, { pvMax: Math.round(x.pvMax * m), attaque: Math.round(x.attaque * m) });
  }
  // ---------- Récit : choix du Chant ----------
  // option : { id, jauge, effet: { drachmes, xp, fil } }. Renvoie le nombre de niveaux gagnés.
  function appliquerChoix(profil, cle, option) {
    const h = profil.histoire;
    if (h.choix[cle]) return 0;
    h.choix[cle] = option.id;
    if (option.jauge) { h.jauges[option.jauge] = (h.jauges[option.jauge] || 0) + 1; h.dernierPenchant = option.jauge; }
    majDominante(profil);
    const e = option.effet || {};
    if (e.drachmes) profil.drachmes += e.drachmes;
    if (e.fil) profil.filsReserve = Math.min(3, (profil.filsReserve || 0) + e.fil);
    if (e.carte && !profil.cartes[e.carte]) profil.cartes[e.carte] = { niveau: 1, doublons: 0 };
    if (e.talisman && profil.activites) { // Héphaïstos bénit le talisman de l'Errant (ou lui offre l'Amulette d'Athéna)
      const a = profil.activites; a.talismans = a.talismans || {};
      const portes = a.portes || (a.talisman ? { errant: a.talisman } : {}), id = portes.errant || a.talisman || 'athena';
      a.talismans[id] = Math.min(3, (a.talismans[id] || 0) + e.talisman);
      if (!Object.values(portes).includes(id)) { a.portes = Object.assign({}, portes, { errant: id }); a.talisman = id; }
    }
    if (e.liberer && (profil.liens || []).length) { // la créature liée la plus récente (hors créature active si possible) part tenir le Sceau
      const l = profil.liens.filter(x => x.uid !== profil.lienActif).slice(-1)[0] || profil.liens.slice(-1)[0];
      h.offerte = { espece: l.espece, surnom: l.surnom };
      libererLien(profil, l.uid);
    }
    return e.xp ? ajouterXp(profil, e.xp) : 0;
  }
  // Applique les bonus du jour (fêtes, dieux, finale) aux gains
  function bonusDuJour(g, ep) {
    const b = ep && ep.bonus;
    if (!b || !g) return g;
    return { xp: Math.round(g.xp * (b.xp || 1)), drachmes: Math.round(g.drachmes * (b.drachmes || 1)) };
  }

  function genererDon(profil, graine) {
    const hasard = M.creerHasard(graine);
    const heros = herosDisponibles(profil);
    const options = [];
    // 1. Une carte inédite, si possible
    const inedites = Object.keys(D.RARETES).filter(id => !profil.cartes[id] && !carteInfo(id).carte.voie && !carteInfo(id).carte.secret && heros.includes(carteInfo(id).heros.id));
    if (inedites.length && hasard() < 0.5) options.push({ type: 'carte', id: inedites[Math.floor(hasard() * inedites.length)] });
    // 2. Des doublons d'une carte équipée (ou possédée)
    const equipees = heros.flatMap(h => profil.equipement[h] || []).filter(id => profil.cartes[id] && profil.cartes[id].niveau < NIVEAU_MAX_CARTE);
    const candidates = equipees.length ? equipees : Object.keys(profil.cartes);
    const id = candidates[Math.floor(hasard() * candidates.length)];
    const nb = { commune: 4, rare: 3, epique: 2, legendaire: 1 }[rarete(id)];
    options.push({ type: 'doublons', id, nombre: nb });
    // 3. Une bourse de drachmes
    options.push({ type: 'drachmes', nombre: 40 + Math.floor(hasard() * 4) * 10 });
    // Toujours 3 options : à défaut de carte inédite, des doublons d'une autre carte
    if (options.length < 3) {
      const autre = candidates.filter(x => x !== id);
      const id2 = autre.length ? autre[Math.floor(hasard() * autre.length)] : id;
      options.unshift({ type: 'doublons', id: id2, nombre: { commune: 4, rare: 3, epique: 2, legendaire: 1 }[rarete(id2)] });
    }
    return options;
  }
  function appliquerDon(profil, option) {
    if (!option) { profil.drachmes += 25; return; } // passer
    if (option.type === 'carte') {
      profil.cartes[option.id] = { niveau: 1, doublons: 0 };
      const h = carteInfo(option.id).heros.id;
      if ((profil.equipement[h] || []).length < slots(profil, h)) profil.equipement[h].push(option.id);
    } else if (option.type === 'doublons') {
      profil.cartes[option.id].doublons += option.nombre;
    } else if (option.type === 'drachmes') profil.drachmes += option.nombre;
  }

  // ---------- Offrande du jour, série douce, Fil de réserve ----------
  const PALIERS_SERIE = [0, 3, 7, 14];
  const QUALITES = {
    argile: { nom: 'Amphore d\'argile', icone: '🏺', objets: 2, inedite: 0.05, drachmes: [15, 25] },
    bronze: { nom: 'Amphore de bronze', icone: '🏺', objets: 3, inedite: 0.08, drachmes: [20, 35] },
    argent: { nom: 'Amphore d\'argent', icone: '⚱️', objets: 3, inedite: 0.12, drachmes: [40, 60] },
    doree: { nom: 'Amphore dorée', icone: '🏆', objets: 4, inedite: 0.2, drachmes: [60, 90] }
  };
  const qualiteSerie = n => n >= 14 ? 'doree' : n >= 7 ? 'argent' : n >= 3 ? 'bronze' : 'argile';
  function ecartJours(a, b) { const [x, y] = [a, b].map(d => { const [an, m, j] = d.split('-').map(Number); return Date.UTC(an, m - 1, j); }); return Math.round((y - x) / 86400000); }
  function offrandeDisponible(profil, date) { return !profil.offrande || profil.offrande.date !== date; }
  // Contenu d'une amphore de qualité donnée
  function remplirAmphore(profil, qualite, graine) {
    const q = QUALITES[qualite], hasard = M.creerHasard(graine), objets = [];
    const heros = herosDisponibles(profil);
    const equipees = heros.flatMap(h => profil.equipement[h] || []).filter(id => profil.cartes[id] && profil.cartes[id].niveau < NIVEAU_MAX_CARTE);
    const inedites = Object.keys(D.RARETES).filter(id => !profil.cartes[id] && !carteInfo(id).carte.voie && !carteInfo(id).carte.secret && heros.includes(carteInfo(id).heros.id));
    objets.push({ type: 'drachmes', nombre: q.drachmes[0] + Math.floor(hasard() * (q.drachmes[1] - q.drachmes[0] + 1)) });
    for (let i = 1; i < q.objets; i++) {
      if (inedites.length && hasard() < q.inedite) { const id = inedites.splice(Math.floor(hasard() * inedites.length), 1)[0]; objets.push({ type: 'carte', id }); continue; }
      const id = equipees.length ? equipees[Math.floor(hasard() * equipees.length)] : Object.keys(profil.cartes)[0];
      objets.push({ type: 'doublons', id, nombre: { commune: 2, rare: 1, epique: 1, legendaire: 1 }[rarete(id)] + (qualite === 'argent' || qualite === 'doree' ? 1 : 0) });
    }
    return objets;
  }
  function appliquerObjets(profil, objets) { objets.forEach(o => appliquerDon(profil, o)); }
  // Ouvre l'Offrande : met à jour la série, puis remplit l'amphore
  function ouvrirOffrande(profil, date, graine) {
    if (!offrandeDisponible(profil, date)) return null;
    const serie = profil.serie || (profil.serie = { jours: 0, dernier: null });
    let protege = false, recul = false;
    if (serie.dernier) {
      const ecart = ecartJours(serie.dernier, date);
      if (ecart === 1) serie.jours++;
      else if (ecart === 2 && (profil.filsReserve || 0) > 0) { profil.filsReserve--; serie.jours++; protege = true; }
      else if (ecart > 1) {
        // Série douce : on recule d'un palier au lieu de repartir à zéro
        const palier = PALIERS_SERIE.filter(p => p <= serie.jours).pop();
        const idx = PALIERS_SERIE.indexOf(palier);
        serie.jours = PALIERS_SERIE[Math.max(0, idx - 1)] + 1; recul = true;
      }
    } else serie.jours = 1;
    serie.dernier = date;
    let filGagne = false;
    if (serie.jours % 7 === 0 && (profil.filsReserve || 0) < 3) { profil.filsReserve = (profil.filsReserve || 0) + 1; filGagne = true; }
    const qualite = qualiteSerie(serie.jours);
    const objets = remplirAmphore(profil, qualite, graine);
    appliquerObjets(profil, objets);
    profil.offrande = { date };
    return { qualite, objets, serie: serie.jours, protege, recul, filGagne };
  }

  // ---------- Route de la Tapisserie ----------
  const ROUTE = { 2: 'carte', 4: 'fil', 6: 'carte', 9: 'amphore', 12: 'carte', 15: 'carte' };
  const ORDRE_ROUTE = ['ralliement', 'aube', 'rafale', 'pommeau', 'oeil', 'cri'];
  function prochainPalier(profil) {
    const n = profil.rangs.length;
    const p = Object.keys(ROUTE).map(Number).find(k => k > n);
    return p ? { rang: p, type: ROUTE[p] } : null;
  }
  // Réclame la récompense du palier atteint (une seule fois)
  function reclamerRoute(profil, graine) {
    const n = profil.rangs.length, type = ROUTE[n];
    profil.route = profil.route || {};
    if (!type || profil.route[n]) return null;
    profil.route[n] = true;
    if (type === 'fil') { profil.filsReserve = Math.min(3, (profil.filsReserve || 0) + 1); return { rang: n, type }; }
    if (type === 'amphore') { const objets = remplirAmphore(profil, 'doree', graine); appliquerObjets(profil, objets); return { rang: n, type, objets }; }
    const heros = herosDisponibles(profil);
    const id = ORDRE_ROUTE.find(x => !profil.cartes[x] && heros.includes(carteInfo(x).heros.id)) || ORDRE_ROUTE.find(x => !profil.cartes[x]);
    if (!id) { profil.drachmes += 100; return { rang: n, type: 'drachmes', nombre: 100 }; }
    appliquerDon(profil, { type: 'carte', id });
    return { rang: n, type: 'carte', id };
  }

  const Progression = {
    peutEvoluer, evoluer, carteEvoluee, lierCreature, liable, noterCodex, lienBonus, appliquerChoix, bonusDuJour,
    choixEnAttente, choisirVoie, choisirSerment, gloireDepart, secondSouffle, appliquerPassifs,
    QUALITES, ROUTE, offrandeDisponible, ouvrirOffrande, remplirAmphore, qualiteSerie, prochainPalier, reclamerRoute, ecartJours,
    NOURRIR, LIBERER, HERITAGE, FLEAU_GARDIENS, peutNourrir, nourrirChimere, libererChimere, heritageChimere, forgeKelos, valeurCarteChimere, meilleuresCartesChimere, SLOTS_CHIMERE, optionsCarteChimere, choisirCarteChimere, KELOS, PALIERS_KELOS, rangKelos, bonusKelos, gagnerPlumes,
    PERILS, perilsPossibles, bonusPerils, appliquerPerils, TROC, BENEDICTIONS, troquer, offrir, appliquerBenediction, FIL_PARTAGE,
    validerProfil, NIVEAU_MAX_CARTE, NIVEAU_MAX_EQUIPE, SLOTS, slots, ramenerA4, NIVEAU_CARTE_LIEN, apprendreCarteLien, renfortLien, renfortDuJoueur, CHIMERE, PARTIES, ATTRIBUTS, BUTS_CHIMERE, apportPartie, suggestionChimere, nomChimere, modeleChimere, peutForger, forgerChimere, chimereDuJoueur, bonusSacrifice, EVEIL_MAX, EVEIL_BONUS, PRIX_EXEMPLAIRE, coutEveil, drachmesEveil, peutEveiller, eveiller, SEUILS_LIEN, niveauLien, progresserLien, LIENS_MAX, TRAITS, trait, lienActif, choisirLien, libererLien, NOMS_RARETE, COULEURS_RARETE,
    initialiser, rarete, carteInfo, coutAmelioration, peutAmeliorer, ameliorer, basculerEquipement,
    equipeDuJoueur, ennemisPourJoueur, bonusButin, COMPENSATION_BUTIN, butin, xpPourNiveau, gains, ajouterXp, herosDisponibles, genererDon, appliquerDon,
    multiplicateurCarte, multiplicateurEquipe, invite, departager
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Progression;
  else racine.Progression = Progression;
})(typeof window !== 'undefined' ? window : this);
