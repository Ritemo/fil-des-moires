/* Équilibrage : simule des campagnes entières avec l'IA « joueur raisonnable » et donne, pour chaque jour du Chant,
   le pourcentage de victoires. Usage : node outils/equilibrage.js [nombre de campagnes] [jour de fin]
   Options (variables d'environnement) :
     REEL=1   équipe réaliste : talismans (niveau 1 au jour 10, 2 au jour 25, 3 au jour 40) et butin équipé
     DE=31    n'affiche que les jours à partir de celui-ci
     RENFORT=dryade  une créature liée en renfort dès le jour 6 (son lien progresse à chaque victoire)
   Le joueur simulé améliore ses cartes dès qu'il peut, prend les dons, choisit la première option des choix. */
const M = require('../engine.js'), D = require('../data.js'), P = require('../progression.js');
const E = require('../epreuves.js'), A = require('../activites.js'), B = require('../butin.js');
const { choisirAction } = require('../tests/ia.js');

const N = +process.argv[2] || 12, FIN = +process.argv[3] || 66, REEL = !!process.env.REEL, DE = +process.env.DE || 1;
const date0 = new Date('2027-01-04T12:00:00Z');
const dateDu = j => { const d = new Date(date0); d.setUTCDate(d.getUTCDate() + j); return d.toISOString().slice(0, 10); };

function jouerJour(profil, jour, graine) {
  const ep = E.epreuve(jour, dateDu(jour), profil.histoire);
  let allies = P.equipeDuJoueur(ep, profil, jour).concat(ep.invite ? [P.invite(ep.invite, profil)] : []);
  if (REEL && profil.activites) allies = A.appliquerTalisman(allies, profil.activites);
  let reprise = null, gloire = P.gloireDepart ? Math.max(0, Math.min(100, P.gloireDepart(profil) + (ep.gloireBonus || 0))) : 0, etat = null;
  for (let k = 0; k < ep.rencontres.length; k++) {
    const r = ep.rencontres[k];
    etat = M.creerCombat({ graine: graine + k * 101, allies: JSON.parse(JSON.stringify(allies)), ennemis: P.ennemisPourJoueur(r, profil, jour), reprise, gloire,
      gloireActive: ep.gloire, chaleur: !!ep.chaleur, maree: !!ep.maree, renfort: P.renfortDuJoueur(profil) });
    let garde = 0;
    while (!etat.fini && garde++ < 800) {
      const d = M.debutTour(etat);
      if (M.verifierFin(etat)) break;
      if (d.passe) continue;
      if (d.acteur.camp === 'ennemi') M.tourEnnemi(etat, d.acteur);
      else { const c = choisirAction(etat, d.acteur, false); if (!c) { M.agir(etat, d.acteur.uid, 'garde', d.acteur.uid); continue; } M.agir(etat, d.acteur.uid, c.comp.id, c.cible ? c.cible.uid : null); }
      M.verifierFin(etat);
    }
    if (etat.fini !== 'victoire') return { ep, victoire: false, etoiles: 0 };
    reprise = {};
    etat.unites.filter(u => u.camp === 'allie').forEach(u => { reprise[u.id] = { pv: u.ko ? Math.round(u.pvMax * 0.25) : Math.min(u.pvMax, u.pv + Math.round(u.pvMax * D.SOIN_ENTRE)), energie: u.energie, hubris: u.hubris }; });
    gloire = etat.gloire;
  }
  return { ep, victoire: true, etoiles: M.etoiles(etat) };
}

function campagne(n) {
  const profil = P.initialiser({ pseudo: 'sim' + n, drachmes: 0 });
  profil.joursJoues = 0; profil.rangs = []; profil.vus = {};
  if (REEL) A.initialiser(profil);
  const res = [];
  for (let jour = 1; jour <= FIN; jour++) {
    if (process.env.RENFORT && jour === 6) { const l = P.lierCreature(profil, process.env.RENFORT, n, dateDu(jour)); if (l && l.lien) profil.renfort = l.lien.uid; }
    if (process.env.CHIMERE && jour === +process.env.CHIMERE) { // CHIMERE=32 : forge une Chimère type ce jour-là (sirène, crabe, harpie, salamandre, chien de cendre)
      const uids = ['sirene', 'crabe', 'harpie', 'salamandre', 'chien_cendre'].map(id => (P.lierCreature(profil, id, n + id, dateDu(jour)).lien || {}).uid);
      profil.sangTitan = 9; profil.drachmes += 200; profil.histoire.sceaux = profil.histoire.sceaux.includes('maia') ? profil.histoire.sceaux : profil.histoire.sceaux.concat('maia');
      P.forgerChimere(profil, { tete: uids[0], corps: uids[1], pattes: uids[2], queue: uids[3], attribut: uids[4] }, 'Sim');
    }
    const r = jouerJour(profil, jour, 1000 * n + jour * 7);
    if (r.victoire && P.renfortLien(profil)) P.progresserLien(profil, P.renfortLien(profil));
    profil.joursJoues = jour;
    if (process.env.KELOS) profil.kelos = { plumes: Math.round(jour * +process.env.KELOS) }; // KELOS=1.6 : plumes d'orage moyennes par jour
    res.push({ jour, jc: r.ep.jc || r.ep.jour, chant: r.ep.chant || 'I', titre: r.ep.titre, victoire: r.victoire, gardien: r.ep.rencontres.some(x => x.ennemis.some(id => D.ENNEMIS[id].gardien)) });
    const g = P.bonusDuJour(P.gains(r.victoire, r.etoiles), r.ep);
    P.ajouterXp(profil, g.xp); profil.drachmes += g.drachmes;
    if (r.victoire) {
      P.butin(profil, 77 * n + jour, r.etoiles);
      const dons = P.genererDon(profil, 31 * n + jour); if (dons && dons.length) P.appliquerDon(profil, dons[0]);
      const sceau = r.ep.sceau || 'maia';
      if (r.ep.final && !profil.histoire.sceaux.includes(sceau)) {
        profil.histoire.sceaux.push(sceau);
        if (sceau === 'maia') profil.histoire.debutChant2 = jour + 1;
        if (sceau === 'campe') profil.histoire.debutChant3 = jour + 1;
      }
      if (REEL && jour >= 4) B.ouvrirCoffre(profil, 'sim|' + n + '|' + jour, { etoiles: r.etoiles, chant: r.ep.chant === 'III' ? 3 : r.ep.chant === 'II' ? 2 : 1 });
    }
    if (r.ep.choix) { const o = r.ep.choix.options[0]; P.appliquerChoix(profil, r.ep.cle || ('j' + (r.ep.jc || jour)), o); }
    // choix de niveau
    for (let k = 0; k < 4; k++) { const c = P.choixEnAttente(profil); if (!c) break;
      if (c.type === 'voie') P.choisirVoie(profil, 'hoplite'); else if (c.type === 'voie2') P.choisirVoie(profil, 'chasseur', true); else if (c.type === 'serment') P.choisirSerment(profil, c.niveau, D.SERMENTS[c.niveau][0].id); else break; }
    // améliorer tout ce qui peut l'être
    for (let k = 0; k < 40; k++) { const id = Object.keys(profil.cartes).find(i => P.peutAmeliorer(profil, i)); if (!id) break; P.ameliorer(profil, id); }
    if (REEL) {
      const nt = jour >= 40 ? 3 : jour >= 25 ? 2 : jour >= 10 ? 1 : 0;
      if (nt) { profil.activites.talismans = Object.assign(profil.activites.talismans || {}, { zeus: nt, olivier: nt, athena: nt }); profil.activites.portes = { errant: 'zeus', phaena: 'olivier', griffon: 'athena' }; }
      if (profil.activites.butin) B.equiperMeilleur(profil, ['errant', 'phaena', 'griffon']);
    }
  }
  return res;
}

const stats = {};
for (let n = 0; n < N; n++) campagne(n).forEach(x => {
  if (x.jour < DE) return;
  const k = x.chant + '|' + x.jc + (/encore/.test(x.titre) ? 'b' : '');
  const s = stats[k] = stats[k] || { n: 0, v: 0, titre: x.titre, gardien: x.gardien };
  s.n++; if (x.victoire) s.v++;
});
const ordre = Object.keys(stats).sort((a, b) => { const [ca, ja] = a.split('|'), [cb, jb] = b.split('|'); return ca.length - cb.length || parseInt(ja) - parseInt(jb) || ja.length - jb.length; });
let sOrd = 0, nOrd = 0;
ordre.forEach(k => { const s = stats[k]; if (!s.gardien) { sOrd += s.v; nOrd += s.n; }
  console.log(k.padEnd(9) + String(Math.round(100 * s.v / s.n)).padStart(4) + ' %  (' + s.n + ')  ' + (s.gardien ? '👑 ' : '   ') + s.titre); });
console.log('Jours ordinaires : ' + Math.round(100 * sOrd / Math.max(1, nOrd)) + ' % de victoires');
