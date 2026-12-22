/* IA « joueur raisonnable » (et naïf) partagée par les tests */
const M = require('../engine.js');
function choisirAction(etat, acteur, naif) {
  const comps = M.competencesDisponibles(etat, acteur).filter(c => c.possible);
  const ennemis = M.vivants(etat, 'ennemi');
  const allies = M.vivants(etat, 'allie');
  if (naif) {
    const c = comps.find(c => c.type === 'attaque' && !c.zone) ;
    return { comp: c, cible: ennemis[0] };
  }
  const pro = comps.find(c => c.prouesse);
  if (pro) return { comp: pro, cible: null };
  const blesse = allies.slice().sort((a, b) => a.pv / a.pvMax - b.pv / b.pvMax)[0];
  const soin = comps.find(c => c.type === 'soin');
  if (soin && blesse.pv / blesse.pvMax < 0.45) return { comp: soin, cible: blesse };
  // Un joueur attentif voit l'annonce d'un combo ennemi et protège le héros visé (une fois sur deux)
  const garde = comps.find(c => c.type === 'garde');
  if (garde && M.comboSur && etat.hasard() < 0.5) {
    const menace = ennemis.map(e => {
      const c = e.intention && e.competences.find(c => c.id === e.intention.competence);
      const v = e.intention && e.intention.cible && M.unite(etat, e.intention.cible);
      return v && !v.ko && !v.gardePar && M.comboSur(etat, e, v, c) ? v : null;
    }).find(Boolean);
    if (menace && M.ciblesPossibles(etat, acteur, garde).some(u => u.uid === menace.uid)) return { comp: garde, cible: menace };
  }
  const hydre = ennemis.find(e => e.mecanique === 'hydre');
  if (hydre && hydre.tetes >= 2 && !hydre.etats.cauterise) {
    const torche = comps.find(c => c.affinite === 'flamme');
    if (torche) return { comp: torche, cible: hydre };
  }
  let meilleur = null;
  for (const c of comps.filter(c => c.type === 'attaque' && !c.prouesse)) {
    if (c.hubris && acteur.hubris + c.hubris >= 100) continue;
    // les cibles permises (un protecteur ennemi oblige à le viser)
    for (const e of (M.ciblesPossibles ? M.ciblesPossibles(etat, acteur, c) : ennemis)) {
      let score = c.puissance * M.multiplicateur(c.affinite, e.affinite) / (c.poids === 'lourd' ? 1.3 : c.poids === 'leger' ? 0.75 : 1);
      if (M.reactionEntre && M.reactionEntre(e.etats.marque, c.affinite)) score *= 1.5; // un joueur attentif enchaîne les réactions
      if (hydre && e === hydre && !hydre.etats.cauterise && c.affinite !== 'flamme' && c.puissance >= 60) score *= 0.6;
      score += (1 - e.pv / e.pvMax) * 10;
      if (!meilleur || score > meilleur.score) meilleur = { comp: c, cible: e, score };
    }
  }
  return meilleur;
}

module.exports = { choisirAction };
