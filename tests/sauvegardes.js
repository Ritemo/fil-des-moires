/* Tests sur de vraies sauvegardes (anonymisées) : node tests/sauvegardes.js
   Chaque nouvelle version doit charger ces parties sans rien casser : validité, équipe, Chimère, butin, Bazar,
   et une épreuve complète jouée jusqu'au bout avec l'équipe réelle du joueur. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const M = require('../engine.js');
const D = require('../data.js');
const P = require('../progression.js');
const E = require('../epreuves.js');
const BU = require('../butin.js');
const { choisirAction } = require('./ia.js');

const dossier = path.join(__dirname, 'sauvegardes');
const fichiers = fs.readdirSync(dossier).filter(f => f.endsWith('.json'));
assert(fichiers.length >= 2, 'au moins deux sauvegardes de test');

for (const f of fichiers) {
  const p = JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8'));
  P.initialiser(p);
  P.ramenerA4(p);
  // 1. La partie est valide, et le garde-fou refuse bien une partie abîmée
  assert.deepStrictEqual(P.validerProfil(p), [], f + ' : ' + P.validerProfil(p).join(', '));
  assert(P.validerProfil(Object.assign({}, p, { drachmes: NaN })).length, 'NaN refusé');
  assert(P.validerProfil(Object.assign({}, p, { rangs: null })).length, 'rangs absents refusés');
  // 2. 4 cartes au plus par personnage
  Object.entries(p.equipement || {}).forEach(([h, l]) => assert(l.length <= P.SLOTS, f + ' : ' + h + ' porte ' + l.length + ' cartes'));
  // 3. L'équipe réelle du prochain jour se construit, sans valeur impossible
  const jour = p.joursJoues + 1, ep = E.epreuve(jour, '2027-01-02', p.histoire);
  const equipe = P.equipeDuJoueur(ep, p, jour);
  assert(equipe.length >= 2, f + ' : équipe trop courte');
  equipe.forEach(u => {
    ['pvMax', 'attaque', 'defense', 'vitesse'].forEach(k => assert(isFinite(u[k]) && u[k] >= 0, f + ' : ' + u.nom + ' ' + k + ' = ' + u[k]));
    assert(u.competences.length >= 2 && u.competences.length <= P.SLOTS + 3, f + ' : ' + u.nom + ' a ' + u.competences.length + ' compétences');
    u.competences.forEach(c => assert(!('puissance' in c) || isFinite(c.puissance), f + ' : ' + c.nom + ' puissance'));
  });
  // 4. La Chimère (si elle existe) et Kelos
  if (p.chimere) {
    const ch = P.chimereDuJoueur(p);
    assert(ch && isFinite(ch.pvMax) && ch.competences.length >= 4, f + ' : Chimère');
    const best = P.meilleuresCartesChimere(p, null); assert(best && best.jeu.length === 3, f + ' : conseil de cartes');
  }
  // 5. Butin et Bazar
  if (p.activites && p.activites.butin) {
    const copie = JSON.parse(JSON.stringify(p));
    const porteurs = ['errant', 'phaena', 'griffon'];
    const inut = BU.inutiles(copie, porteurs), avant = copie.drachmes;
    const r = BU.vendreInutiles(copie, porteurs);
    assert.strictEqual(r.n, inut.length); assert(copie.drachmes === avant + r.total, 'drachmes de la vente');
    const etal = BU.etalBazar(copie, '2027-01-02', 2); assert.strictEqual(etal.objets.length > 0, true);
    assert(etal === BU.etalBazar(copie, '2027-01-02', 2), 'étal stable dans la journée');
  }
  // 6. Une vraie épreuve, jouée jusqu'au bout avec cette équipe
  let reprise = null, gloire = 0, etat;
  for (const r of ep.rencontres) {
    etat = M.creerCombat({ graine: 7 + jour, allies: P.equipeDuJoueur(ep, p, jour), ennemis: P.ennemisPourJoueur(r, p, jour), reprise, gloire, gloireActive: ep.gloire });
    let garde = 0;
    while (!etat.fini && garde++ < 800) {
      const d = M.debutTour(etat);
      if (M.verifierFin(etat)) break;
      if (d.passe) continue;
      if (d.acteur.camp === 'ennemi') M.tourEnnemi(etat, d.acteur);
      else { const a = choisirAction(etat, d.acteur, false); if (!a) M.agir(etat, d.acteur.uid, 'garde', d.acteur.uid); else M.agir(etat, d.acteur.uid, a.comp.id, a.cible ? a.cible.uid : null); }
      M.verifierFin(etat);
    }
    assert(etat.fini, f + ' : combat sans fin');
    if (etat.fini !== 'victoire') break;
    reprise = etat.unites.filter(u => u.camp === 'allie').map(u => ({ id: u.id, pv: u.pv })); gloire = etat.gloire;
  }
  console.log('✓', f, '· jour', jour, '·', etat.fini);
}
console.log('Tests sur sauvegardes OK');
