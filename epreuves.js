/* Le Fil des Moires : épreuve du jour.
   Jours 1 à 30 : le Chant I écrit (chant1.js ; les jours 1 à 3 gardent les combats du prologue).
   Si l'Hydre éveillée n'est pas vaincue au jour 30, la finale revient chaque jour.
   Une fois le Sceau de Maïa tenu : le Chant II (chant2.js), compté à partir du lendemain de la victoire (histoire.debutChant2).
   Si Campé n'est pas vaincue au jour 60 du Chant, la finale revient chaque jour.
   Une fois le Sceau des Monts tenu (Campé) : le Chant III (chant3.js), compté à partir du lendemain (histoire.debutChant3).
   Si Kétos n'est pas vaincu au jour 90 du Chant, la finale revient chaque jour.
   Ensuite, en attendant le Chant IV : une épreuve générée à partir de la date. */
(function (racine) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const D = node ? require('./data.js') : racine.Donnees;
  const M = node ? require('./engine.js') : racine.Moteur;
  const C = node ? require('./chant1.js') : racine.Chant1;
  const C2 = node ? require('./chant2.js') : racine.Chant2;
  const C3 = node ? require('./chant3.js') : racine.Chant3;

  // Gardien selon le jour de la semaine (0 = dimanche)
  const GARDIENS = ['hydre', 'hydre', 'cyclope', 'chimere', 'hydre', 'cyclope', 'chimere'];
  const LIEUX = {
    hydre: ["L'Étang des Sept Têtes", "Les Roselières noires", "Le Gué des Brumes"],
    cyclope: ["Le Col du Géant", "Les Éboulis gris", "La Carrière oubliée"],
    chimere: ["La Lande brûlée", "Les Ruines fumantes", "Le Vallon des Cendres"]
  };
  const PRESAGES = {
    hydre: ["« L'eau dort, mais ce qui dort dessous a plusieurs têtes. »", "« Coupe une tête, deux autres te regardent. Le feu se souvient de la recette. »"],
    cyclope: ["« Un œil unique veille sur la pierre. La lumière le blesse plus que l'acier. »", "« La montagne marche. Elle ne voit qu'une chose à la fois. »"],
    chimere: ["« Trois bêtes, une seule faim. Les crocs vont par deux. »", "« La lande fume encore. Ce qui l'a brûlée respire tout près. »"]
  };
  const PAIRES = [['satyre', 'harpie'], ['sirene', 'harpie'], ['satyre', 'sirene'], ['harpie', 'harpie'], ['sirene', 'sirene'], ['stymphalide', 'dryade'], ['biche', 'satyre'], ['gegenes', 'harpie'], ['lampade', 'sirene']];

  function jourSemaine(date) { const [a, m, j] = date.split('-').map(Number); return new Date(a, m - 1, j).getDay(); }

  const DURCI = { pvMax: 1.35, attaque: 1.2 };
  // Chants II et III : plus durs, pour une équipe qui a ses talismans, son butin et ses cartes au maximum (réglé par simulation)
  const DURCI2 = { pvMax: 1.35, attaque: 1.2 }, GARDE2 = { pvMax: 1.3, attaque: 1.2 };
  const DURCI3 = { pvMax: 1.75, attaque: 1.35 }, GARDE3 = { pvMax: 1.8, attaque: 1.45 }; // le Chant III arrive avec une équipe plus forte (niveau, butin, invités)
  // Applique un durcissement (ou un adoucissement) à toutes les rencontres
  const durcir = (rencontres, k) => rencontres.map(r => Object.assign({}, r, { modif: Object.assign({ pvMax: 1, attaque: 1 }, r.modif || {}, { pvMax: (r.modif && r.modif.pvMax || 1) * k.pvMax, attaque: (r.modif && r.modif.attaque || 1) * k.attaque }) }));
  const EQUIPE_COMPLETE = { errant: 'tout', phaena: 'tout', griffon: 'tout' };
  function epreuve(jour, date, histoire) {
    histoire = histoire || {};
    const chap = C.chapitreDu(jour);
    if (jour <= 3) return Object.assign({ jour, chant: 'I', chapitre: chap }, D.JOURS[jour - 1], C.jourDuChant(jour, histoire));
    const finaleRatee = jour > C.DERNIER_JOUR && !(histoire.sceaux || []).includes('maia');
    if (jour <= C.DERNIER_JOUR || finaleRatee) {
      const j = C.jourDuChant(finaleRatee ? C.DERNIER_JOUR : jour, histoire);
      const ep = Object.assign({ jour, chant: 'I', chapitre: C.chapitreDu(finaleRatee ? C.DERNIER_JOUR : jour), equipe: EQUIPE_COMPLETE, gloire: true }, j);
      // Les jours sans Gardien comptent trois rencontres : on les durcit un peu pour qu'ils restent des épreuves
      if (!ep.rencontres.some(r => r.ennemis.some(id => D.ENNEMIS[id].gardien)))
        ep.rencontres = ep.rencontres.map(r => Object.assign({}, r, { modif: Object.assign({ pvMax: 1, attaque: 1 }, r.modif || {}, { pvMax: (r.modif && r.modif.pvMax || 1) * DURCI.pvMax, attaque: (r.modif && r.modif.attaque || 1) * DURCI.attaque }) }));
      varier(ep, jour, 'I', ep.chapitre && ep.chapitre.num);
      if (finaleRatee) { ep.titre = j.titre + ', encore'; ep.presage = "« L'Hydre a replongé, mais le Sceau de Maïa tremble toujours. Le Chant ne s'achèvera pas sans toi. »"; }
      return ep;
    }
    // Chant II
    const debut = histoire.debutChant2 || (C.DERNIER_JOUR + 1);
    const jc = jour - debut + C2.PREMIER_JOUR;
    const campe = (histoire.sceaux || []).includes('campe');
    if (jc >= C2.PREMIER_JOUR && (jc <= C2.DERNIER_JOUR || !campe)) {
      const ratee = jc > C2.DERNIER_JOUR;
      const k = ratee ? C2.DERNIER_JOUR : jc;
      const j = C2.jourDuChant(k, histoire);
      const ep = Object.assign({ jour, jc: k, cle: 'j' + k, chant: 'II', chapitre: C2.chapitreDu(k), equipe: EQUIPE_COMPLETE, gloire: true }, j);
      // Les ennemis du Chant II sont plus forts de nature : les jours sans Gardien ne sont durcis que légèrement
      ep.rencontres = durcir(ep.rencontres, ep.rencontres.some(r => r.ennemis.some(id => D.ENNEMIS[id].gardien)) ? GARDE2 : DURCI2);
      varier(ep, jour, 'II', ep.chapitre && ep.chapitre.num);
      if (ratee) { ep.titre = j.titre + ', encore'; ep.presage = "« Campé a resserré ses chaînes, mais le deuxième Sceau tremble toujours. Le Chant ne s'achèvera pas sans toi. »";
        // chaque nouvelle tentative compense la montée des ennemis avec les jours
        const k2 = Math.max(0.55, 1 - 0.08 * (jc - C2.DERNIER_JOUR));
        ep.rencontres = ep.rencontres.map(r => Object.assign({}, r, { modif: Object.assign({}, r.modif || {}, { pvMax: (r.modif && r.modif.pvMax || 1) * k2, attaque: (r.modif && r.modif.attaque || 1) * k2 }) })); }
      return ep;
    }
    // Chant III
    const ketos = (histoire.sceaux || []).includes('ketos');
    if (campe && C3) {
      const debut3 = histoire.debutChant3 || (debut + C2.DERNIER_JOUR - C2.PREMIER_JOUR + 1);
      const jc3 = jour - debut3 + C3.PREMIER_JOUR;
      if (jc3 >= C3.PREMIER_JOUR && (jc3 <= C3.DERNIER_JOUR || !ketos)) {
        const ratee = jc3 > C3.DERNIER_JOUR;
        const k = ratee ? C3.DERNIER_JOUR : jc3;
        const j = C3.jourDuChant(k, histoire);
        const ep = Object.assign({ jour, jc: k, cle: 'j' + k, chant: 'III', chapitre: C3.chapitreDu(k), equipe: EQUIPE_COMPLETE, gloire: true }, j);
        ep.rencontres = durcir(ep.rencontres, ep.rencontres.some(r => r.ennemis.some(id => D.ENNEMIS[id].gardien)) ? GARDE3 : DURCI3);
        // un invité (Glaucos, Ismène) fait un quatrième combattant : les ennemis se renforcent d'autant
        if (ep.invite) ep.rencontres = durcir(ep.rencontres, { pvMax: 1.4, attaque: 1.2 });
        varier(ep, jour, 'III', ep.chapitre && ep.chapitre.num);
        if (ratee) { ep.titre = j.titre + ', encore'; ep.presage = "« Kétos a replongé avec le troisième Sceau dans la gorge. La marée revient, et toi aussi. Le Chant ne s'achèvera pas sans toi. »";
          const k2 = Math.max(0.55, 1 - 0.08 * (jc3 - C3.DERNIER_JOUR)); ep.rencontres = durcir(ep.rencontres, { pvMax: k2, attaque: k2 }); }
        return ep;
      }
      if (ketos) return generee3(jour, date);
    }
    return generee(jour, date, campe);
  }

  // ---------- Variété : de temps en temps, une bête de la région prend la place d'un ennemi habituel ----------
  // Même tirage pour tous les tisserands au même jour (seulement le numéro du jour), jamais sur les Gardiens ni les Effilés.
  const VARIANTES = {
    I: { I: ['biche', 'stymphalide'], II: ['stymphalide', 'gegenes', 'biche'], III: ['lampade', 'gegenes', 'stymphalide'], IV: ['lampade', 'biche', 'gegenes', 'stymphalide'] },
    II: { V: ['gegenes', 'lampade', 'stymphalide'], VI: ['lampade', 'stymphalide'], VII: ['gegenes', 'lampade'], VIII: ['lampade', 'gegenes'] },
    III: { IX: ['stymphalide', 'crabe', 'sirene'], X: ['biche', 'stymphalide'], XI: ['sirene', 'stymphalide', 'gegenes'], XII: ['lampade', 'sirene', 'crabe'] }
  };
  // Chaque bête surprise n'apparaît que dans un lieu qui lui ressemble (d'après le nom de la rencontre) : le récit reste cohérent
  const EAU = /étang|eau|roseau|rive|berge|noy|digue|gué|bassin|source|therme|mer\b|grève|écume|récif|quai|ponton|marée|chenal|crique|vague|abîme|tourbillon|anneaux|faille|fleuve|sable|passe|épave|figuier|sœurs|chœur|cercle des sœurs|chant de deuil|aînée/i;
  const LIEUX_BETES = {
    sirene: EAU, crabe: EAU,
    biche: /bois|forêt|orée|lisière|chêne|vallon|battue|curée|clairière|jardin|allée|sentier|ronc|biche|fontaine|plage aux lions/i,
    stymphalide: /col\b|colline|chemin|route|ciel|plaine|tertre|nid|champ|camp|rocher|marches|palier|phare|falaise|vol noir|carrefour|sortie|grève sans ombre/i,
    lampade: /forge|cendre|feu|brasier|lave|fourneau|four\b|suie|braise|lueur|étincelle|ombre|nuit|voile|lanterne|bibliothèque|rayonnage|soufflet|couloir rouge|seuil brûlant|fumée|cheminée|coulée/i,
    gegenes: /galerie|éboulis|montagne|pierre|roche|statue|socle|gonds|chaîne|cellule|escalier|ruine|colonne|théâtre|autel|troncs|moule|réserve|tunnel|vestibule|passage|soupirs|enclume/i
  };
  const REMPLACABLES = ['satyre', 'harpie', 'sirene', 'dryade', 'salamandre', 'chien_cendre', 'automate', 'nereide', 'pirate', 'pourceau'];
  function varier(ep, jour, chant, chap) {
    let pool = (VARIANTES[chant] || {})[chap]; if (!pool || jour <= 3 || ep.final) return;
    // un jour de chasse aux créatures : seulement des bêtes qu'on peut lier
    if (ep.lienBonus || /\blier\b|à lier/.test(ep.nouveau || '')) pool = pool.filter(id => D.CREATURES.some(c => c.id === id));
    const h = M.creerHasard(M.graineDuJour('variante|' + chant + '|' + jour)), vus = [];
    ep.rencontres = ep.rencontres.map((r, k) => {
      if (vus.length >= 2 || r.ennemis.some(id => D.ENNEMIS[id].gardien) || h() > (chant === 'I' ? 0.45 : 0.3)) return r;
      const places = r.ennemis.map((id, i) => i).filter(i => REMPLACABLES.includes(r.ennemis[i]));
      const choix = pool.filter(id => !r.ennemis.includes(id) && (!LIEUX_BETES[id] || LIEUX_BETES[id].test(r.nom)));
      if (!places.length || !choix.length) return r;
      const i = places[Math.floor(h() * places.length)], nouveau = choix[Math.floor(h() * choix.length)];
      vus.push(nouveau);
      return Object.assign({}, r, { ennemis: r.ennemis.map((id, n) => (n === i ? nouveau : id)) });
    });
    if (vus.length) {
      const noms = [...new Set(vus)].map(id => D.ENNEMIS[id].emoji + ' ' + D.ENNEMIS[id].nom).join(', ');
      ep.nouveau = (ep.nouveau ? ep.nouveau + ' ' : '') + 'En chemin, une rencontre inattendue : ' + noms + '.';
    }
  }

  const GARDIENS2 = ['campe', 'chimere_forges', 'arges', 'talos', 'chimere_forges', 'arges', 'talos'];
  const LIEUX2 = { chimere_forges: ['Le Col de cendre', 'Les Forges froides', 'La Route des charbonniers'], arges: ['La Forge de la lueur', "L'Atelier de l'éclair", 'Les Galeries de suie'],
    talos: ['Le Lac de lave', 'La Statue sans visage', 'Le Labyrinthe de bronze'], campe: ['Les Portes de bronze', 'Le Phlégéthon', 'Les Cellules vides'] };
  const PRESAGES2 = { chimere_forges: ["« La Chimère des Forges a retrouvé la route. Elle crache encore du bronze. »"], arges: ["« Une lueur blanche dans les galeries : Argès forge de nouveau, et il a oublié qui tu es. »"],
    talos: ["« Le géant de bronze s'est relevé du lac. L'Onde fend toujours son bronze. »"], campe: ["« Les chaînes du Tartare s'agitent. Campé veut éprouver le Sceau, encore une fois. »"] };
  const PAIRES2 = [['salamandre', 'chien_cendre'], ['kere', 'automate'], ['salamandre', 'kere'], ['chien_cendre', 'chien_cendre'], ['automate', 'salamandre'], ['gegenes', 'lampade'], ['stymphalide', 'kere'], ['biche', 'automate']];
  function generee(jour, date, chant2) {
    if (chant2) return generee2(jour, date);
    const hasard = M.creerHasard(M.graineDuJour(date + '|epreuve|' + jour));
    const choisir = l => l[Math.floor(hasard() * l.length)];
    const js = jourSemaine(date);
    const dimanche = js === 0;
    const gardien = dimanche ? choisir(['hydre', 'cyclope', 'chimere']) : GARDIENS[js];
    const paire = choisir(PAIRES);
    const lieu = choisir(LIEUX[gardien]);
    const g = D.ENNEMIS[gardien];
    return {
      jour, genere: true, dimanche, gardienId: gardien, interlude: true,
      titre: (dimanche ? 'Épreuve des Dieux : ' : '') + lieu,
      presage: choisir(PRESAGES[gardien]) + ' Le Chant II se prépare.',
      bonus: dimanche ? { xp: 1.5, drachmes: 1.5 } : null,
      nouveau: dimanche ? 'Dimanche : un Gardien renforcé, et des récompenses multipliées par 1,5.' : 'Gardien du jour : ' + g.emoji + ' ' + g.nom + '.',
      equipe: { errant: 'tout', phaena: 'tout', griffon: 'tout' },
      gloire: true,
      rencontres: [
        { nom: 'Rencontre : ' + paire.map(id => D.ENNEMIS[id].nom).join(' et '), ennemis: paire },
        { nom: 'Le Gardien : ' + g.nom, ennemis: [gardien], modif: dimanche ? { pvMax: 1.2, attaque: 1.1 } : null }
      ]
    };
  }

  function generee2(jour, date) {
    const hasard = M.creerHasard(M.graineDuJour(date + '|epreuve2|' + jour));
    const choisir = l => l[Math.floor(hasard() * l.length)];
    const js = jourSemaine(date), dimanche = js === 0;
    const gardien = dimanche ? 'campe' : GARDIENS2[js];
    const paire = choisir(PAIRES2), g = D.ENNEMIS[gardien];
    const garde = gardien === 'campe' ? { nom: 'Le Gardien : ' + g.nom, ennemis: ['chaine', 'campe', 'chaine'], modif: dimanche ? { pvMax: 1.1, attaque: 1.05 } : null }
      : { nom: 'Le Gardien : ' + g.nom, ennemis: [gardien], modif: dimanche ? { pvMax: 1.2, attaque: 1.1 } : null };
    return {
      jour, genere: true, dimanche, gardienId: gardien, interlude: true, chaleur: gardien === 'arges' || gardien === 'talos',
      titre: (dimanche ? 'Épreuve des Dieux : ' : '') + choisir(LIEUX2[gardien]),
      presage: choisir(PRESAGES2[gardien]) + ' Le Chant III se prépare.',
      bonus: dimanche ? { xp: 1.5, drachmes: 1.5 } : null,
      nouveau: dimanche ? 'Dimanche : un Gardien renforcé, et des récompenses multipliées par 1,5.' : 'Gardien du jour : ' + g.emoji + ' ' + g.nom + '.',
      equipe: EQUIPE_COMPLETE, gloire: true,
      rencontres: [{ nom: 'Rencontre : ' + paire.map(id => D.ENNEMIS[id].nom).join(' et '), ennemis: paire }, garde]
    };
  }

  // Après le Chant III : épreuves générées dans les Îles du Couchant, en attendant le Chant IV
  const GARDIENS3 = ['ketos', 'triton', 'circe', 'scylla', 'charybde', 'triton', 'scylla'];
  const LIEUX3 = { triton: ['La Mer des tempêtes', 'Le Chenal de Phalère', 'Les Vagues hautes'], circe: ["Le Jardin d'Aiaié", 'Le Palais de pierre', 'La Plage aux lions'],
    scylla: ['La Grotte aux six voix', 'Le Rocher de gauche', 'La Grève blanche'], charybde: ['Le Tourbillon', 'Le Figuier de Charybde', 'Le Détroit'], ketos: ["Le Rocher d'Andromède", 'Les Abysses', "L'Île sans ombre"] };
  const PRESAGES3 = { triton: ["« Triton souffle de nouveau dans une conque noire. Quelqu'un lui en a vendu une autre. »"], circe: ["« Circé s'ennuie. Quand Circé s'ennuie, elle invite. »"],
    scylla: ["« Six têtes sortent de la grotte. Une seule regarde ailleurs, vers la crique de Zancle. »"], charybde: ["« La mer descend dans le trou sans fond. Entre deux souffles, compte jusqu'à cent. »"],
    ketos: ["« Kétos se retourne dans son sommeil. La marée suit. »"] };
  const PAIRES3 = [['nereide', 'crabe'], ['pirate', 'nereide'], ['pourceau', 'pourceau'], ['crabe', 'pirate'], ['nereide', 'nereide'], ['sirene', 'pirate'], ['kere', 'nereide']];
  function generee3(jour, date) {
    const hasard = M.creerHasard(M.graineDuJour(date + '|epreuve3|' + jour));
    const choisir = l => l[Math.floor(hasard() * l.length)];
    const js = jourSemaine(date), dimanche = js === 0;
    const gardien = GARDIENS3[js], paire = choisir(PAIRES3), g = D.ENNEMIS[gardien];
    const garde = gardien === 'circe' ? { nom: 'Le Gardien : ' + g.nom, ennemis: ['pourceau', 'circe', 'pourceau'], modif: dimanche ? { pvMax: 1.1, attaque: 1.05 } : null }
      : { nom: 'Le Gardien : ' + g.nom, ennemis: [gardien], modif: dimanche ? { pvMax: 1.2, attaque: 1.1 } : null };
    return {
      jour, genere: true, dimanche, gardienId: gardien, interlude: true, maree: true,
      titre: (dimanche ? 'Épreuve des Dieux : ' : '') + choisir(LIEUX3[gardien]),
      presage: choisir(PRESAGES3[gardien]) + ' Le Chant IV se prépare.',
      bonus: dimanche ? { xp: 1.5, drachmes: 1.5 } : null,
      nouveau: dimanche ? 'Dimanche : un Gardien renforcé, et des récompenses multipliées par 1,5.' : 'Gardien du jour : ' + g.emoji + ' ' + g.nom + '.',
      equipe: EQUIPE_COMPLETE, gloire: true,
      rencontres: [{ nom: 'Rencontre : ' + paire.map(id => D.ENNEMIS[id].nom).join(' et '), ennemis: paire }, garde]
    };
  }

  const Epreuves = { epreuve, jourSemaine };
  if (node) module.exports = Epreuves; else racine.Epreuves = Epreuves;
})(typeof window !== 'undefined' ? window : this);
