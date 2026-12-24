/* Tests et équilibrage : node tests/simulation.js
   Joue des centaines d'épreuves avec une IA « joueur raisonnable » et une IA « joueur naïf ». */
const M = require('../engine.js');
const D = require('../data.js');
const assert = require('assert');

const { choisirAction } = require('./ia.js');

function jouerEpreuve(graine, naif, jour) {
  let reprise = null, gloire = 0, tours = 0, etat;
  const ep = D.epreuveDuJour(jour);
  for (const r of ep.rencontres) {
    etat = M.creerCombat({ graine: graine + tours, allies: D.equipeDuJour(ep), ennemis: D.ennemisDeRencontre(r), reprise, gloire, gloireActive: ep.gloire });
    let garde = 0;
    while (!etat.fini && garde++ < 500) {
      const d = M.debutTour(etat);
      if (M.verifierFin(etat)) break;
      if (d.passe) continue;
      if (d.acteur.camp === 'ennemi') M.tourEnnemi(etat, d.acteur);
      else {
        const choix = choisirAction(etat, d.acteur, naif);
        M.agir(etat, d.acteur.uid, choix.comp.id, choix.cible ? choix.cible.uid : null);
      }
      // invariants
      etat.unites.forEach(u => { assert(u.pv >= 0 && u.pv <= u.pvMax, 'PV hors bornes'); assert(u.energie <= u.energieMax); });
    }
    assert(etat.fini, 'Combat sans fin');
    tours += etat.tour;
    if (etat.fini === 'defaite') return { victoire: false, tours, etoiles: 0 };
    reprise = {};
    etat.unites.filter(u => u.camp === 'allie').forEach(u => {
      const pv = u.ko ? Math.round(u.pvMax * 0.25) : Math.min(u.pvMax, u.pv + Math.round(u.pvMax * D.SOIN_ENTRE));
      reprise[u.id] = { pv, energie: u.energie, hubris: u.hubris };
    });
    gloire = etat.gloire;
  }
  return { victoire: true, tours, etoiles: M.etoiles(etat) };
}

// Tests unitaires
assert.strictEqual(M.multiplicateur('flamme', 'sylve'), 1.5);
assert.strictEqual(M.multiplicateur('flamme', 'onde'), 0.67);
assert.strictEqual(M.multiplicateur('lumiere', 'ombre'), 1.5);
assert.strictEqual(M.multiplicateur('ombre', 'lumiere'), 1.5);
assert.strictEqual(M.multiplicateur('airain', 'onde'), 1);
const h1 = M.creerHasard(42), h2 = M.creerHasard(42);
assert.strictEqual(h1(), h2(), 'Graine non déterministe');
assert.strictEqual(M.graineDuJour('2026-11-16'), M.graineDuJour('2026-11-16'));
const e = M.creerCombat({ graine: 7, allies: D.HEROS, ennemis: [D.ENNEMIS.satyre] });
assert.strictEqual(M.prevision(e, 8).length, 8);

// Équilibrage
for (const jour of [1, 2, 3]) for (const naif of [false, true]) {
  let v = 0, et = 0, t = 0; const N = 300;
  for (let i = 0; i < N; i++) { const r = jouerEpreuve(1000 + i * 7, naif, jour); if (r.victoire) v++; et += r.etoiles; t += r.tours; }
  console.log('Jour ' + jour + ' · ' + (naif ? 'joueur naïf       ' : 'joueur raisonnable') + ' : victoires ' + Math.round(100 * v / N) + ' %, étoiles ' + (et / N).toFixed(2) + ', tours ' + Math.round(t / N));
}
// Intentions : chaque ennemi a une cible prévue valide
const e2 = M.creerCombat({ graine: 3, allies: D.equipeDuJour(D.epreuveDuJour(3)), ennemis: D.ennemisDeRencontre(D.epreuveDuJour(3).rencontres[0]) });
M.vivants(e2, 'ennemi').forEach(e => assert(e.intention && (e.intention.cible || e.competences.find(c => c.id === e.intention.competence).zone)));
const d2 = M.debutTour(e2);
assert(M.prevision(e2, 8, { uid: d2.acteur.uid, poids: 'leger' }).some(p => p.fantome), 'Jeton fantôme absent');
const est = M.estimer(e2.unites[0], M.vivants(e2, 'ennemi')[0], e2.unites[0].competences[0]);
assert(est.min <= est.max && est.min > 0);
console.log('Tests OK');

// Réactions entre affinités : une cible Trempée frappée par la Foudre déclenche l'Électrocution
{
  const M2 = require('../engine.js');
  const al = { id: 'a', nom: 'A', emoji: 'A', affinite: 'airain', pvMax: 500, attaque: 50, defense: 10, vitesse: 100,
    competences: [{ id: 'eau', nom: 'Eau', type: 'attaque', cible: 'ennemi', puissance: 20, poids: 'normal', affinite: 'onde', precision: 1 },
      { id: 'zap', nom: 'Zap', type: 'attaque', cible: 'ennemi', puissance: 20, poids: 'normal', affinite: 'foudre', precision: 1 }] };
  const en = { id: 'b', nom: 'B', emoji: 'B', affinite: 'airain', pvMax: 900, attaque: 10, defense: 10, vitesse: 50, competences: [{ id: 'x', nom: 'X', type: 'attaque', cible: 'ennemi', puissance: 1, poids: 'normal', affinite: 'airain' }] };
  const e = M2.creerCombat({ graine: 1, allies: [al], ennemis: [en, en] });
  const [c1, c2] = M2.vivants(e, 'ennemi');
  M2.agir(e, M2.vivants(e, 'allie')[0].uid, 'eau', c1.uid);
  assert.strictEqual(c1.etats.marque, 'onde', 'marque Trempé posée');
  const pv2 = c2.pv;
  const ev = M2.agir(e, M2.vivants(e, 'allie')[0].uid, 'zap', c1.uid);
  assert(ev.some(x => x.type === 'reaction' && x.reaction === 'electrocution'), 'Électrocution déclenchée');
  assert(c2.pv < pv2, "l'Électrocution touche l'autre ennemi");
  assert(!c1.etats.marque, 'la marque est consommée');
  // Provocation : un protecteur doit être visé par les coups simples
  const prot = Object.assign({}, en, { id: 'p', role: 'protecteur' });
  const e2 = M2.creerCombat({ graine: 2, allies: [al], ennemis: [en, prot] });
  const cibles = M2.ciblesPossibles(e2, M2.vivants(e2, 'allie')[0], al.competences[0]);
  assert(cibles.length === 1 && cibles[0].role === 'protecteur', 'provocation');
  // Deuxième phase : à mi-vie, un Gardien change
  const g = Object.assign({}, en, { id: 'g', gardien: true, pvMax: 50, defense: 0, phase2: { rage: true, texte: 'x' } });
  const e3 = M2.creerCombat({ graine: 3, allies: [Object.assign({}, al, { attaque: 400 })], ennemis: [g] });
  const ev3 = M2.agir(e3, M2.vivants(e3, 'allie')[0].uid, 'eau', M2.vivants(e3, 'ennemi')[0].uid);
  assert(ev3.some(x => x.type === 'phase') || M2.vivants(e3, 'ennemi').length === 0, 'deuxième phase');
  // Combo ennemi annoncé, et la garde efface la marque
  const garde = { id: 'garde', nom: 'Garde', type: 'garde', cible: 'allie', poids: 'leger' };
  const h = Object.assign({}, al, { competences: al.competences.concat([garde]) });
  const ze = Object.assign({}, en, { competences: [{ id: 'z', nom: 'Z', type: 'attaque', cible: 'ennemi', puissance: 5, poids: 'normal', affinite: 'foudre' }] });
  const e4 = M2.creerCombat({ graine: 4, allies: [h], ennemis: [ze] });
  const heros = M2.vivants(e4, 'allie')[0], z = M2.vivants(e4, 'ennemi')[0];
  heros.etats.marque = 'onde'; heros.etats.marqueTours = 2;
  assert.strictEqual((M2.comboSur(e4, z, heros, ze.competences[0]) || {}).reaction, 'electrocution', 'combo ennemi repéré');
  const ev4 = M2.agir(e4, heros.uid, 'garde', heros.uid);
  assert(!heros.etats.marque && ev4.some(x => x.type === 'marqueEffacee'), 'la garde efface la marque');
  // Renfort : il ne joue pas dans la file, n'est jamais visé, et intervient toutes les 4 actions des héros
  const Dd = require('../data.js'), Pp = require('../progression.js');
  const e5 = M2.creerCombat({ graine: 5, allies: Dd.HEROS.slice(0, 2), ennemis: [Dd.ENNEMIS.satyre], renfort: Object.assign({}, Dd.CREATURES.find(c => c.id === 'dryade')) });
  assert(!M2.vivants(e5).some(u => u.renfort) && !M2.vivants(e5, 'allie').some(u => u.renfort), 'le renfort reste hors de la file');
  let interv = 0;
  for (let k = 0; k < 4; k++) { const h = M2.vivants(e5, 'allie')[k % 2]; interv += M2.agir(e5, h.uid, 'garde', h.uid).filter(x => x.type === 'renfort').length; }
  assert.strictEqual(interv, 1, 'une intervention du renfort toutes les 4 actions');
  // Chimère : forge et combat
  const prof = Pp.initialiser({ pseudo: 't', drachmes: 400 }); prof.sangTitan = 5; prof.histoire.sceaux = ['maia']; prof.niveau = 5;
  const uids = ['crabe', 'sirene', 'harpie', 'salamandre', 'chien_cendre'].map(id => Pp.lierCreature(prof, id, 1, '2026-12-24').lien.uid);
  const ch = Pp.forgerChimere(prof, { tete: uids[1], corps: uids[0], pattes: uids[2], queue: uids[3], attribut: uids[4] }, 'Test');
  assert(ch && prof.liens.length === 0 && prof.sangTitan === 0 && prof.creature === Pp.CHIMERE.id, 'la Chimère est forgée, les créatures sacrifiées');
  const cu = Pp.chimereDuJoueur(prof);
  assert(cu.affinite === 'onde' && cu.competences.some(c => c.id === 'fureur_chimere') && cu.critBonus >= 0.1, 'la Chimère prend la tête, la Fureur et l\'attribut');
  console.log('Réactions, provocation et phases : OK');
}
