/* Le Fil des Moires : le butin (armes et parures trouvées dans les coffres).
   Chaque personnage porte un talisman (forgé), une arme et une parure (trouvées).
   Cinq raretés aux valeurs fixes : pas de mauvais tirage, pas d'objet écrasant.
   Logique pure : window.Butin dans le navigateur, module.exports dans Node. */
(function (racine) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;

  const RARETES = [
    { id: 'commun', nom: 'Commun', couleur: '#a9a39a', poids: 52, prix: 12 },
    { id: 'peu_commun', nom: 'Peu commun', couleur: '#6fbf73', poids: 30, prix: 25 },
    { id: 'rare', nom: 'Rare', couleur: '#5aa9e6', poids: 13.5, prix: 50 },
    { id: 'epique', nom: 'Épique', couleur: '#b77be8', poids: 4, prix: 100 },
    { id: 'legendaire', nom: 'Légendaire', couleur: '#f0a53a', poids: 0.5, prix: 250 }
  ];
  const SAC_MAX = 30;            // au-delà, les objets les plus modestes sont vendus d'office
  const GARANTIE_EPIQUE = 12;    // au moins un épique (ou mieux) tous les 12 coffres
  const GARANTIE_LEGENDAIRE = 40; // un légendaire au plus tard au 40e coffre

  // Statistiques : valeur de base (rareté commune) ; une stat principale et, dès « rare », une secondaire
  const STATS = {
    attaque: { nom: 'attaque', unite: '%', base: 0.035, emoji: '⚔️' },
    pv: { nom: 'PV', unite: '%', base: 0.04, emoji: '❤️' },
    vitesse: { nom: 'vitesse', unite: '', base: 3, emoji: '💨' },
    critique: { nom: 'critique', unite: '%', base: 0.025, emoji: '🎯' },
    soin: { nom: 'soins', unite: '%', base: 0.05, emoji: '🌿' }
  };
  // Multiplicateur par rareté pour la stat principale et la secondaire
  const ECHELLE = [[1, 0], [1.4, 0], [1.5, 0.8], [1.8, 1]];
  const TYPES = {
    arme: { nom: 'Arme', emoji: '🗡️', principales: ['attaque', 'critique'], secondaires: ['attaque', 'critique', 'vitesse'],
      // chaque base a sa statistique principale : une hache frappe fort, une dague cherche la faille
      bases: [['Glaive', '🗡️', 'attaque'], ['Lance', '🔱', 'attaque'], ['Hache', '🪓', 'attaque'], ['Arc', '🏹', 'critique'], ['Dague', '🔪', 'critique'], ['Fronde', '🪨', 'critique']] },
    parure: { nom: 'Parure', emoji: '📿', principales: ['pv', 'vitesse', 'soin'], secondaires: ['pv', 'vitesse', 'soin', 'critique'],
      bases: [['Bracelet', '📿', 'pv'], ['Fibule', '🪡', 'pv'], ['Ceinture', '🎗️', 'pv'], ['Cape', '🧣', 'vitesse'], ['Sandales', '🩴', 'vitesse'], ['Anneau', '💍', 'soin'], ['Couronne', '👑', 'soin']] }
  };
  const SUFFIXES = { attaque: 'de force', pv: 'de vigueur', vitesse: 'du vent', critique: 'de la Pythie', soin: 'de Péon' };
  const MATIERES = ['de bronze', "d'airain", "d'argent", 'de corne', "d'olivier"];
  const DIEUX = ["d'Arès", "d'Athéna", "d'Hécate", "d'Apollon", "d'Artémis", 'de Poséidon', "d'Héphaïstos", 'de Nyx'];
  // Effets des objets épiques (un seul par objet)
  const EFFETS = {
    vol: { nom: 'Vol de vie 5 %', appliquer: u => { u.volVie = (u.volVie || 0) + 0.05; } },
    etourdir: { nom: '+5 % de chances d\'étourdir', appliquer: u => { u.etourdirBonus = (u.etourdirBonus || 0) + 0.05; } },
    epines: { nom: 'Renvoie 10 % des dégâts reçus', appliquer: u => { u.epines = (u.epines || 0) + 0.10; } }
  };
  // Légendaires : uniques, chacun réservé à un héros
  const LEGENDAIRES = [
    { id: 'lance_achille', type: 'arme', heros: 'errant', nom: "Lance d'Achille", emoji: '🔱', stats: { attaque: 0.08, critique: 0.04 },
      effet: 'Son premier coup de chaque combat est un critique', appliquer: u => { u.premierCritique = true; } },
    { id: 'bouclier_ajax', type: 'parure', heros: 'errant', nom: "Bouclier d'Ajax", emoji: '🛡️', stats: { pv: 0.10, vitesse: 3 },
      effet: 'Sa Garde encaisse 35 % au lieu de 50 %', appliquer: u => { u.gardeReduction = Math.min(u.gardeReduction || 0.5, 0.35); } },
    { id: 'baton_asclepios', type: 'arme', heros: 'phaena', nom: "Bâton d'Asclépios", emoji: '⚕️', stats: { soin: 0.12, attaque: 0.05 },
      effet: 'Vol de vie 8 %', appliquer: u => { u.volVie = (u.volVie || 0) + 0.08; } },
    { id: 'coupe_hebe', type: 'parure', heros: 'phaena', nom: "Coupe d'Hébé", emoji: '🏺', stats: { pv: 0.08, soin: 0.06 },
      effet: 'Se relève une fois avec 25 % de ses PV (une fois par épreuve)', appliquer: u => { u.releve = 0.25; } },
    { id: 'eclair_cyclopes', type: 'arme', heros: 'griffon', nom: 'Éclair des Cyclopes', emoji: '⚡', stats: { attaque: 0.08, vitesse: 4 },
      effet: '+8 % de chances d\'étourdir', appliquer: u => { u.etourdirBonus = (u.etourdirBonus || 0) + 0.08; } },
    { id: 'plumes_pegase', type: 'parure', heros: 'griffon', nom: 'Plumes de Pégase', emoji: '🪽', stats: { vitesse: 8, pv: 0.05 },
      effet: '+1 énergie au départ', appliquer: u => { u.energieDepart = (u.energieDepart != null ? u.energieDepart : 2) + 1; } }
  ];
  const legendaire = id => LEGENDAIRES.find(l => l.id === id);

  // ---------- Hasard ----------
  function hasardDe(graine) {
    let h = 2166136261; const s = String(graine);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    let x = h >>> 0;
    return () => { x = (x + 0x6D2B79F5) >>> 0; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const choisir = (h, l) => l[Math.floor(h() * l.length)];

  // ---------- État ----------
  function etat(profil) {
    const a = profil.activites = profil.activites || {};
    if (!a.butin) a.butin = { sac: [], portes: {}, coffres: 0, sansEpique: 0, sansLegendaire: 0, compteur: 0, vendus: 0 };
    const b = a.butin; b.sac = b.sac || []; b.portes = b.portes || {};
    return b;
  }

  // ---------- Création d'un objet ----------
  function creerObjet(rarete, h, b, exclure) {
    if (rarete === 4) {
      const pris = new Set(b.sac.filter(o => o.leg).map(o => o.leg).concat(b.legendairesVus || []));
      const libres = LEGENDAIRES.filter(l => !pris.has(l.id) && (!exclure || !exclure.includes(l.heros)));
      if (!libres.length) rarete = 3;
      else {
        const l = choisir(h, libres);
        b.legendairesVus = (b.legendairesVus || []).concat(l.id);
        return { uid: 'o' + (++b.compteur), type: l.type, rarete: 4, leg: l.id, nom: l.nom, emoji: l.emoji, stats: Object.assign({}, l.stats), heros: l.heros };
      }
    }
    const type = h() < 0.5 ? 'arme' : 'parure', T = TYPES[type];
    const base = choisir(h, T.bases), p = base[2], ech = ECHELLE[rarete], stats = {};
    // Chaque valeur est tirée entre 75 % et 125 % de la valeur de sa rareté : deux objets de même rareté ne se valent pas,
    // mais un bon tirage d'une rareté reste proche d'un tirage moyen de la rareté au-dessus (pas d'objet écrasant)
    const tirages = [0.75 + 0.5 * h()];
    stats[p] = arrondir(p, Math.max(STATS[p].base * ech[0] * tirages[0], STATS[p].unite === '%' ? 0.01 : 1));
    if (ech[1]) { const s2 = choisir(h, T.secondaires.filter(x => x !== p)); tirages.push(0.75 + 0.5 * h()); stats[s2] = arrondir(s2, Math.max(STATS[s2].base * ech[1] * tirages[1], STATS[s2].unite === '%' ? 0.01 : 1)); }
    const nom = rarete === 3 ? base[0] + ' ' + choisir(h, DIEUX) : rarete >= 1 ? base[0] + ' ' + choisir(h, MATIERES) + ' ' + SUFFIXES[p] : base[0] + ' ' + SUFFIXES[p];
    const o = { uid: 'o' + (++b.compteur), type, rarete, nom, emoji: base[1], stats, tirage: Math.round(100 * (tirages.reduce((x, y) => x + y, 0) / tirages.length - 0.75) / 0.5) };
    if (rarete === 3) o.effet = choisir(h, Object.keys(EFFETS));
    return o;
  }
  const arrondir = (k, v) => STATS[k].unite === '%' ? Math.round(v * 200) / 200 : Math.round(v); // au demi-point près

  // Tirage de la rareté. bonus : décale les chances vers le haut (étoiles, Chant II) ; min : rareté plancher
  function tirerRarete(h, bonus, min) {
    const poids = RARETES.map((r, i) => r.poids * (i >= 2 ? 1 + bonus : 1));
    let t = h() * poids.reduce((a, x) => a + x, 0), r = 0;
    for (let i = 0; i < poids.length; i++) { if (t < poids[i]) { r = i; break; } t -= poids[i]; }
    return Math.max(r, min || 0);
  }

  // Ouvre un coffre : source (épreuve, labyrinthe, titan, bienvenue), graine (reproductible), options { etoiles, chant, min }
  function ouvrirCoffre(profil, graine, opt) {
    opt = opt || {};
    const b = etat(profil), h = hasardDe('coffre|' + graine + '|' + b.coffres);
    b.coffres++; b.sansEpique++; b.sansLegendaire++;
    const bonus = 0.15 * Math.max(0, (opt.etoiles || 0) - 1) + (opt.chant >= 2 ? 0.25 : 0);
    let r = tirerRarete(h, bonus, opt.min);
    if (b.sansLegendaire >= GARANTIE_LEGENDAIRE) r = 4;
    else if (b.sansEpique >= GARANTIE_EPIQUE) r = Math.max(r, 3);
    const o = creerObjet(r, h, b, opt.exclure);
    if (o.rarete >= 3) b.sansEpique = 0;
    if (o.rarete === 4 || r === 4) b.sansLegendaire = 0; // plus de légendaire libre : la garantie repart quand même
    o.neuf = true;
    b.sac.push(o);
    const vendu = ranger(profil);
    return { objet: o, vendu };
  }
  // Sac plein : vend d'office le plus modeste des objets non portés (jamais un légendaire)
  function ranger(profil) {
    const b = etat(profil); let total = 0;
    while (b.sac.length > SAC_MAX) {
      const portes = new Set(Object.values(b.portes).flatMap(x => Object.values(x)));
      const c = b.sac.filter(o => !portes.has(o.uid) && o.rarete < 4).sort((x, y) => x.rarete - y.rarete || puissance(x) - puissance(y))[0];
      if (!c) break;
      total += vendre(profil, c.uid) || 0;
    }
    return total;
  }

  // ---------- Porter ----------
  // portes[porteur] = { arme: uid, parure: uid } ; porteur = 'errant', 'phaena', 'griffon' ou l'uid d'une créature liée
  function peutPorter(o, porteur) { return !o.heros || o.heros === porteur; }
  function porter(profil, porteur, uid) {
    const b = etat(profil), o = b.sac.find(x => x.uid === uid);
    if (!o || !peutPorter(o, porteur)) return false;
    Object.keys(b.portes).forEach(p => { if (b.portes[p][o.type] === uid) delete b.portes[p][o.type]; });
    b.portes[porteur] = Object.assign({}, b.portes[porteur], { [o.type]: uid });
    delete o.neuf;
    return true;
  }
  function retirer(profil, porteur, type) {
    const b = etat(profil); if (b.portes[porteur]) delete b.portes[porteur][type]; return true;
  }
  function porteur(profil, uid) {
    const b = etat(profil); return Object.keys(b.portes).find(p => Object.values(b.portes[p]).includes(uid)) || null;
  }
  function objetPorte(profil, qui, type) {
    const b = etat(profil), uid = (b.portes[qui] || {})[type]; return uid ? b.sac.find(o => o.uid === uid) || null : null;
  }
  function vendre(profil, uid) {
    const b = etat(profil), i = b.sac.findIndex(o => o.uid === uid);
    if (i < 0) return null;
    const o = b.sac[i], prix = RARETES[o.rarete].prix;
    b.sac.splice(i, 1);
    Object.keys(b.portes).forEach(p => { if (b.portes[p][o.type] === uid) delete b.portes[p][o.type]; });
    profil.drachmes = (profil.drachmes || 0) + prix; b.vendus = (b.vendus || 0) + 1;
    if (o.leg) b.legendairesVus = (b.legendairesVus || []).filter(x => x !== o.leg); // il pourra retomber
    return prix;
  }
  // Vend d'un coup tous les objets non portés jusqu'à une rareté (incluse)
  function vendreJusqua(profil, rarete) {
    const b = etat(profil), portes = new Set(Object.values(b.portes).flatMap(x => Object.values(x)));
    let total = 0, n = 0;
    b.sac.filter(o => !portes.has(o.uid) && o.rarete <= rarete && o.rarete < 4).forEach(o => { total += vendre(profil, o.uid); n++; });
    return { total, n };
  }

  // Équiper le meilleur : pour chaque porteur (dans l'ordre donné), la meilleure arme et la meilleure parure libres,
  // si elles valent mieux que ce qu'il porte. Renvoie la liste des changements.
  function equiperMeilleur(profil, porteurs) {
    const b = etat(profil), faits = [];
    porteurs.forEach(x => ['arme', 'parure'].forEach(t => {
      const pris = new Set(Object.keys(b.portes).filter(p => p !== x).map(p => b.portes[p][t]).filter(Boolean));
      const actuel = objetPorte(profil, x, t);
      const o = b.sac.filter(y => y.type === t && peutPorter(y, x) && !pris.has(y.uid)).sort((p, q) => puissance(q) - puissance(p))[0];
      if (o && (!actuel || puissance(o) > puissance(actuel)) && (!actuel || o.uid !== actuel.uid)) { porter(profil, x, o.uid); faits.push({ qui: x, objet: o }); }
    }));
    return faits;
  }
  // Un emplacement vide alors qu'un objet libre pourrait le remplir (pour ces porteurs)
  function emplacementsVides(profil, porteurs) {
    const b = etat(profil), portes = new Set(Object.values(b.portes).flatMap(v => Object.values(v)));
    const vides = [];
    porteurs.forEach(x => ['arme', 'parure'].forEach(t => {
      if (!objetPorte(profil, x, t) && b.sac.some(y => y.type === t && peutPorter(y, x) && !portes.has(y.uid))) vides.push({ qui: x, type: t });
    }));
    return vides;
  }

  // ---------- Le Bazar : vendre ce qui ne sert à rien, acheter de quoi s'équiper ----------
  // Un objet du sac est « inutile » s'il n'est pas porté et que personne de l'équipe n'y gagnerait :
  // chaque porteur qui pourrait le prendre porte déjà mieux ou aussi bien dans cet emplacement. Jamais un légendaire.
  function inutiles(profil, porteurs) {
    const b = etat(profil), portes = new Set(Object.values(b.portes).flatMap(x => Object.values(x)));
    return b.sac.filter(o => !portes.has(o.uid) && o.rarete < 4 && !porteurs.some(x => {
      if (!peutPorter(o, x)) return false;
      const a = objetPorte(profil, x, o.type); return !a || puissance(o) > puissance(a);
    }));
  }
  function vendreInutiles(profil, porteurs) {
    let total = 0, n = 0; inutiles(profil, porteurs).forEach(o => { total += vendre(profil, o.uid) || 0; n++; }); return { total, n };
  }
  const PRIX_ACHAT = [45, 95, 190, 380]; // environ quatre fois le prix de revente
  const prixAchat = o => PRIX_ACHAT[Math.min(3, o.rarete)];
  // L'étal du jour : quatre objets (du peu commun à l'épique), le même toute la journée, renouvelé chaque matin
  function etalBazar(profil, date, chant) {
    const b = etat(profil);
    if (!b.bazar || b.bazar.date !== date) {
      const h = hasardDe('bazar|' + date + '|' + (profil.joursJoues || 0)), objets = [];
      for (let i = 0; i < 4; i++) {
        const r = Math.min(3, tirerRarete(h, 0.35 + (chant >= 2 ? 0.25 : 0), 1));
        const o = creerObjet(r, h, b); if (o.rarete === 4) continue; o.prix = prixAchat(o); objets.push(o);
      }
      b.bazar = { date, objets, achetes: [] };
    }
    return b.bazar;
  }
  function acheter(profil, uid) {
    const b = etat(profil), z = b.bazar; if (!z) return null;
    const o = z.objets.find(x => x.uid === uid); if (!o || z.achetes.includes(uid) || (profil.drachmes || 0) < o.prix) return null;
    profil.drachmes -= o.prix; z.achetes.push(uid);
    const copie = JSON.parse(JSON.stringify(o)); delete copie.prix; copie.neuf = true;
    b.sac.push(copie); ranger(profil);
    return copie;
  }

  // ---------- Effet en combat ----------
  function appliquerObjet(u, o) {
    const s = o.stats || {};
    if (s.attaque) u.attaque = Math.round(u.attaque * (1 + s.attaque));
    if (s.pv) u.pvMax = Math.round(u.pvMax * (1 + s.pv));
    if (s.vitesse) u.vitesse += s.vitesse;
    if (s.critique) u.critBonus = (u.critBonus || 0) + s.critique;
    if (s.soin) u.soinMult = (u.soinMult || 1) * (1 + s.soin);
    if (o.effet && EFFETS[o.effet]) EFFETS[o.effet].appliquer(u);
    if (o.leg && legendaire(o.leg)) legendaire(o.leg).appliquer(u);
  }
  // cle(u) : même clé de porteur que les talismans
  function appliquer(equipe, act, cle) {
    const b = act && act.butin; if (!b) return equipe;
    equipe.forEach(u => {
      const k = cle(u), p = k && b.portes[k]; if (!p) return;
      u.butinPorte = [];
      ['arme', 'parure'].forEach(t => { const o = p[t] && b.sac.find(x => x.uid === p[t]); if (o && peutPorter(o, k)) { appliquerObjet(u, o); u.butinPorte.push(o.emoji); } });
    });
    return equipe;
  }

  // ---------- Affichage ----------
  function texteStats(o) {
    return Object.keys(o.stats || {}).map(k => { const S = STATS[k], v = o.stats[k];
      return '+' + (S.unite === '%' ? String(Math.round(v * 1000) / 10).replace('.', ',') + ' %' : v) + ' ' + S.nom; }).join(', ');
  }
  // Qualité du tirage (0 à 100) en mots, pour savoir quoi garder et quoi vendre
  function texteTirage(o) { const t = o.tirage; if (t == null || o.leg) return ''; return t >= 80 ? 'excellent tirage' : t >= 55 ? 'bon tirage' : t >= 25 ? 'tirage moyen' : 'tirage faible'; }
  function texteEffet(o) { return o.leg ? legendaire(o.leg).effet : o.effet ? EFFETS[o.effet].nom : ''; }
  // Valeur approximative (pour trier et comparer) : 1 point ≈ 1 % d'attaque
  function puissance(o) {
    const s = o.stats || {}; return Math.round(100 * ((s.attaque || 0) + (s.pv || 0) * 0.8 + (s.vitesse || 0) * 0.006 + (s.critique || 0) * 0.9 + (s.soin || 0) * 0.5)) + (o.effet || o.leg ? 6 : 0) + (o.rarete || 0);
  }

  const Butin = {
    RARETES, STATS, TYPES, EFFETS, LEGENDAIRES, SAC_MAX, GARANTIE_EPIQUE, GARANTIE_LEGENDAIRE,
    inutiles, vendreInutiles, etalBazar, acheter, prixAchat, etat, ouvrirCoffre, equiperMeilleur, emplacementsVides, tirerRarete, creerObjet, hasardDe, porter, retirer, porteur, objetPorte, peutPorter, vendre, vendreJusqua,
    appliquer, appliquerObjet, texteStats, texteEffet, texteTirage, puissance, legendaire
  };
  if (node) module.exports = Butin; else racine.Butin = Butin;
})(typeof window !== 'undefined' ? window : this);
