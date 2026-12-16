/* Tests des activités de l'Agora : node tests/activites.js */
const A = require('../activites.js'), M = require('../engine.js');
let ok = 0, ko = 0;
const verifier = (c, m) => { if (c) ok++; else { ko++; console.log('❌ ' + m); } };
const profil = () => ({ joursJoues: 8, niveau: 5, xp: 0, drachmes: 1000, pseudo: 'Test', compagnons: ['errant', 'phaena', 'griffon'], creatures: ['satyre'], creature: 'griffon',
  cartes: { frappe: { niveau: 2 }, torche: { niveau: 1 }, charge: { niveau: 1 }, ares: { niveau: 1 }, rayon: { niveau: 1 }, ronces: { niveau: 1 }, soin: { niveau: 1 }, presage: { niveau: 1 }, serres: { niveau: 1 }, eclair: { niveau: 1 }, pique: { niveau: 1 }, epines_s: { niveau: 1 } },
  equipement: { errant: ['frappe', 'torche', 'charge', 'ares'], phaena: ['rayon', 'ronces', 'soin', 'presage'], griffon: ['serres', 'eclair', 'pique'] }, vus: {} });

// Oracle : une question par jour, identique pour tous, pas de répétition avant d'avoir tout vu
const n0 = Math.ceil(A.joursDepuis('2027-01-01') / A.QUESTIONS.length) * A.QUESTIONS.length, vues = new Set();
for (let i = 0; i < A.QUESTIONS.length; i++) vues.add(A.oracleDuJour(new Date((n0 + i) * 864e5).toISOString().slice(0, 10)).question);
verifier(vues.size === A.QUESTIONS.length, 'Oracle : questions répétées dans un cycle (' + vues.size + ')');
A.QUESTIONS.forEach(q => verifier(q[1].length === 3 && q[2] >= 0 && q[2] < 3, 'Oracle : question mal formée ' + q[0]));
let p = profil(); A.initialiser(p);
const q = A.oracleDuJour('2026-11-20'), r = A.repondreOracle(p, '2026-11-20', q.bonne);
verifier(r.juste && p.activites.materiaux.eclat === 1 && p.drachmes === 1020, 'Oracle : récompense');
verifier(A.repondreOracle(p, '2026-11-20', 0) === null, 'Oracle : une seule réponse par jour');

// Forge
p.activites.materiaux = { airain: 20, olivier: 20, laine: 20, eclat: 20, perle: 5 };
verifier(A.forger(p, 'athena') === 1 && p.activites.portes.errant === 'athena', 'Forge : premier talisman porté par l\'Errant');
A.forger(p, 'athena'); A.forger(p, 'athena');
verifier(p.activites.talismans.athena === 3 && !A.peutForger(p, 'athena'), 'Forge : niveau 3 maximum');
const sans = A.equipeHorsChant(Object.assign(profil(), { activites: null })), avec = A.equipeHorsChant(p);
verifier(avec[0].pvMax > sans[0].pvMax && avec[1].pvMax === sans[1].pvMax, 'Forge : le talisman ne renforce que son porteur');
A.forger(p, 'zeus'); verifier(p.activites.portes.phaena === 'zeus', 'Forge : le deuxième talisman va à Phaéna');
A.porter(p, 'griffon', 'athena'); verifier(!p.activites.portes.errant && p.activites.portes.griffon === 'athena', 'Forge : un talisman ne se porte qu\'une fois');
const eq3 = A.equipeHorsChant(p); verifier(eq3[2].pvMax > sans[2].pvMax && eq3[1].attaque > sans[1].attaque && eq3[0].pvMax === sans[0].pvMax, 'Forge : chacun son talisman');
const v127 = profil(); v127.activites = { talismans: { athena: 1, zeus: 1 }, portes: { errant: 'zeus', compagnon: 'athena' } }; v127.liens = [{ uid: 'd1', espece: 'dryade', surnom: 'Dryade' }]; v127.lienActif = 'd1'; v127.creature = 'dryade'; v127.creatures = ['dryade']; A.initialiser(v127);
verifier(v127.activites.portes.d1 === 'athena' && !v127.activites.portes.compagnon, 'Forge : l\'emplacement « compagnon » passe à la créature de l\'équipe');
const eqd = A.equipeHorsChant(v127), sansD = (() => { const q = JSON.parse(JSON.stringify(v127)); q.activites.portes = {}; return A.equipeHorsChant(q); })();
const dU = eqd.find(u => u.id === 'dryade'), dS = sansD.find(u => u.id === 'dryade');
verifier(dU && dS && dU.pvMax > dS.pvMax, 'Forge : une créature liée porte son talisman en combat');
A.porter(v127, 'griffon', 'zeus'); verifier(v127.activites.portes.griffon === 'zeus' && !v127.activites.portes.errant, 'Forge : Kelos peut porter un talisman même au repos');
const vieux = profil(); vieux.activites = { talisman: 'athena', talismans: { athena: 2 } }; A.initialiser(vieux);
verifier(vieux.activites.portes.errant === 'athena', 'Forge : ancienne partie, talisman donné à l\'Errant');
verifier(A.equipeOmbre({ equipement: p.equipement, cartes: p.cartes, compagnons: p.compagnons, creature: 'griffon', niveau: 5, activites: { talisman: 'athena', talismans: { athena: 3 } } }, 'x').length === 3, 'Forge : ombre d\'un ancien script');

// Expéditions (en parallèle)
p = profil(); A.initialiser(p);
p.liens = [{ uid: 'l1', espece: 'satyre', surnom: 'Bacchos' }, { uid: 'l2', espece: 'satyre', surnom: 'Silène' }, { uid: 'l3', espece: 'satyre', surnom: 'Pan' }];
const t0 = Date.UTC(2026, 10, 20, 8);
verifier(A.explorateursEnclos(p).length === 4, 'Expédition : Kelos + 3 liens explorateurs');
verifier(A.partirExpedition(p, t0, 'l1', 'foret', 'court'), 'Expédition : départ courte');
verifier(!A.partirExpedition(p, t0, 'l1', 'foret', 'long'), 'Expédition : une créature ne part pas deux fois');
verifier(A.partirExpedition(p, t0, 'l2', 'foret', 'long') && A.partirExpedition(p, t0, 'griffon', 'foret', 'moyen'), 'Expédition : trois en parallèle');
verifier(!A.partirExpedition(p, t0, 'l3', 'foret', 'court'), 'Expédition : trois places au maximum');
const idc = p.activites.expeditions[0].id;
verifier(!A.recolterExpedition(p, '2026-11-20', t0 + 3600e3, idc), 'Expédition : pas de retour avant 2 h');
const e = A.recolterExpedition(p, '2026-11-20', t0 + 2 * 3600e3, idc);
verifier(e && e.affine && Object.values(e.materiaux).reduce((x, y) => x + y, 0) >= 2, 'Expédition : butin de la courte (bonus d\'affinité)');
verifier(A.partirExpedition(p, t0 + 2 * 3600e3, 'l3', 'foret', 'court'), 'Expédition : place libérée');
const el = A.recolterExpedition(p, '2026-11-20', t0 + 9 * 3600e3, p.activites.expeditions.find(x => x.creature === 'l2').id);
verifier(el && el.drachmes > e.drachmes && Object.values(el.materiaux).reduce((x, y) => x + y, 0) >= 5, 'Expédition : la longue rapporte plus');
const anc = profil(); A.initialiser(anc); anc.activites.expedition = { creature: 'griffon', lieu: 'foret', date: '2026-11-19' };
verifier(A.migrerExpeditions(anc).length === 1 && A.expeditionPrete(anc, '2026-11-20', t0), 'Expédition : l\'ancienne expédition est migrée et prête');

// Lieu du jour
{ const q = profil(); A.initialiser(q); q.joursJoues = 30; q.liens = [{ uid: 'a', espece: 'satyre', surnom: 'A' }, { uid: 'b', espece: 'satyre', surnom: 'B' }];
  const t = Date.UTC(2026, 10, 20, 8), dl = new Date(t), dd = dl.getFullYear() + '-' + String(dl.getMonth() + 1).padStart(2, '0') + '-' + String(dl.getDate()).padStart(2, '0');
  const v = A.lieuDuJour(q, dd), autre = A.lieuxOuverts(q).find(l => l.id !== v.id);
  verifier(v && A.lieuDuJour(q, dd).id === v.id, 'Lieu du jour : stable dans la journée');
  A.partirExpedition(q, t, 'a', v.id, 'long'); A.partirExpedition(q, t, 'b', autre.id, 'long');
  const ra = A.recolterExpedition(q, dd, t + 9 * 3600e3, q.activites.expeditions[0].id), rb = A.recolterExpedition(q, dd, t + 9 * 3600e3, q.activites.expeditions[0].id);
  const tot = r => Object.values(r.materiaux).reduce((x, y) => x + y, 0);
  verifier(ra.vogue && !rb.vogue && tot(ra) > tot(rb) && ra.materiaux.perle >= 1, 'Lieu du jour : butin doublé et une perle'); }

// Champions de l'Arène
{ const q = profil(); A.initialiser(q); q.joursJoues = 12;
  const c = A.championsDuJour(q, '2026-11-27');
  verifier(c.length === 2 && c.every(x => x.jour <= 12) && JSON.stringify(A.championsDuJour(q, '2026-11-27')) === JSON.stringify(c), 'Arène : deux champions du jour, déjà rencontrés');
  verifier(A.CHAMPIONS.every(x => A.equipeChampion(q, x).every(u => u.pvMax > 0 && u.attaque > 0 && u.liable === false)), 'Arène : équipes de champions valides'); }

// Titan tous ensemble et paliers
{ const q = profil(); A.initialiser(q); const d = '2026-11-26';
  ['2026-11-23', '2026-11-24', '2026-11-25'].forEach(x => A.enregistrerTitan(q, x, 100));
  const autres = [{ nom: 'Marion', titan: { semaine: A.semaine(d), degats: 300, essais: ['2026-11-23', '2026-11-25'] } }];
  verifier(!A.ensembleTitan(q, d, autres).ok, 'Titan : pas de récompense commune si un tisserand a moins de 3 assauts');
  autres[0].titan.essais.push('2026-11-26');
  verifier(A.ensembleTitan(q, d, autres).ok && A.reclamerEnsemble(q, d, autres) && !A.reclamerEnsemble(q, d, autres), 'Titan : récompense commune réclamée une fois');
  verifier(A.palierFranchi(400, 600, 2000) === 25 && A.palierFranchi(600, 700, 2000) === null && A.palierFranchi(900, 2000, 2000) === 100, 'Titan : palier franchi'); }

// Défi de la semaine
{ const q = profil(); A.initialiser(q); const d = '2026-11-26';
  q.rangs = [1, 2, 3, 4].map(j => ({ jour: j, date: '2026-11-2' + (2 + j), victoire: true, etoiles: 3 })).concat([{ jour: 0, date: '2026-11-16', victoire: true, etoiles: 3 }]);
  const autres = [{ nom: 'Marion', fiche: { recents: [{ date: '2026-11-24', victoire: true, etoiles: 2 }] } }];
  const e = A.etatDefi(q, d, autres);
  verifier(e.defi.id === 'etoiles' && e.valeur === 14 && e.cible === 28 && !e.ok, 'Défi : étoiles de la semaine comptées à deux');
  q.rangs.push(...[5, 6, 7, 8, 9].map(j => ({ jour: j, date: '2026-11-26', victoire: true, etoiles: 3 })));
  verifier(A.etatDefi(q, d, autres).ok && A.reclamerDefi(q, d, autres) && !A.reclamerDefi(q, d, autres), 'Défi : récompense réclamée une fois');
  verifier(!A.etatDefi(q, '2026-11-30', autres).pris, 'Défi : nouveau défi le lundi'); }

// Penchant : égalité départagée
{ const q = profil(); A.initialiser(q); q.histoire = { choix: {}, jauges: { honneur: 1 }, echos: { ruse: 20, honneur: 10 }, sceaux: [] };
  A.noterPenchant(q, 'ruse', 1); verifier(q.histoire.dominante === 'ruse', 'Penchant : en tête, la Ruse domine');
  q.histoire = { choix: {}, jauges: { honneur: 1 }, echos: { ruse: 20, honneur: 10 }, sceaux: [] }; A.noterPenchant(q, 'honneur', 1);
  verifier(q.histoire.dominante === 'honneur', 'Penchant : à égalité, le dernier qui a bougé l\'emporte'); }

// Atelier et colis
{ const q = profil(); A.initialiser(q); q.activites.materiaux = { airain: 30, olivier: 20, laine: 0, eclat: 4, perle: 3 };
  verifier(A.transmuter(q, 'perle') && q.activites.materiaux.airain === 20 && q.activites.materiaux.perle === 4, 'Atelier : airain fondu en perle');
  const id = Object.keys(q.cartes)[0], av = q.cartes[id].doublons || 0;
  verifier(A.affuter(q, '2026-12-01', id) && q.cartes[id].doublons === av + 2, 'Atelier : affûtage = 2 doublons');
  A.affuter(q, '2026-12-01', id); verifier(!A.affuter(q, '2026-12-01', id) || q.activites.affutage.n <= 3, 'Atelier : 3 affûtages par jour au plus');
  const c = A.preparerColis(q, { airain: 5, perle: 99 }); verifier(c === null, 'Colis : impossible d\'envoyer ce qu\'on n\'a pas');
  const c2 = A.preparerColis(q, { olivier: 5 }); verifier(c2 && q.activites.materiaux.olivier === 15, 'Colis : matériaux retirés à l\'envoi');
  const r = profil(); A.initialiser(r); const m = { id: 'x1', colis: { olivier: 5 } };
  verifier(A.recevoirColis(r, m) && !A.recevoirColis(r, m) && r.activites.materiaux.olivier === 5, 'Colis : reçu une seule fois'); }

// Semaine dernière
{ const q = profil(); A.initialiser(q); A.enregistrerTitan(q, '2026-11-25', 500); q.activites.defi = { semaine: '2026-11-23', pris: false };
  q.rangs = [23, 24, 25, 26, 27].map(j => ({ jour: j, date: '2026-11-' + j, victoire: true, etoiles: 3 }));
  const autres = [{ nom: 'Marion', titan: { semaine: '2026-11-30', degats: 10, essais: [] }, fiche: { recents: [] } }];
  let r = A.recompensesPrec(q, '2026-12-01', autres, 100);
  verifier(r.paliers.length === 4 && r.defi.ok === false, 'Semaine dernière : paliers annoncés réclamables');
  A.reclamerPalierPrec(q, '2026-12-01', autres, 100, 100); r = A.recompensesPrec(q, '2026-12-01', autres, 100);
  verifier(r.paliers.length === 3 && !r.paliers.some(p => p.pct === 100), 'Semaine dernière : un palier réclamé une fois');
  const neuf = profil(); A.initialiser(neuf); neuf.activites.titan = { semaine: '2026-11-30', degats: 0, essais: [], paliers: [] };
  verifier(!A.recompensesPrec(neuf, '2026-12-01', autres, 100).paliers.length, 'Semaine dernière : rien sans trace de sa semaine'); }

// Butin : migration du barda, coffres, raretés, garanties, porter, vendre, effets en combat
{ const B = require('../butin.js');
  const q = profil(); A.initialiser(q); q.activites.materiaux = { airain: 0, olivier: 0, laine: 0, eclat: 0, perle: 0 }; q.activites.barda = { ambroisie: 1, pelote: 2 };
  const mb = A.migrerButin(q);
  verifier(mb && !q.activites.barda && q.activites.materiaux.perle === 2 && q.activites.materiaux.laine === 15, 'Butin : barda remboursé');
  verifier(mb.coffres.length === 3 && mb.coffres[2].rarete >= 2, 'Butin : trois coffres de bienvenue (le dernier au moins rare)');
  verifier(A.migrerButin(q) === null, 'Butin : migration une seule fois');
  // Répartition des raretés et garanties sur 2000 coffres
  const r = profil(); A.initialiser(r); const n = [0, 0, 0, 0, 0]; let maxSansEpique = 0, sans = 0;
  for (let k = 0; k < 2000; k++) { const o = B.ouvrirCoffre(r, 't' + k, { etoiles: 3 }).objet; n[o.rarete]++; sans = o.rarete >= 3 ? 0 : sans + 1; maxSansEpique = Math.max(maxSansEpique, sans); }
  verifier(n[0] > n[1] && n[1] > n[2] && n[2] > n[3], 'Butin : raretés décroissantes ' + n.join('/'));
  verifier(maxSansEpique < B.GARANTIE_EPIQUE, 'Butin : un épique au moins tous les ' + B.GARANTIE_EPIQUE + ' coffres');
  verifier(n[4] >= 6 && n[4] <= 6 + 0, 'Butin : chaque légendaire est unique (' + n[4] + ')');
  verifier(B.etat(r).sac.length <= B.SAC_MAX && r.drachmes > 1000, 'Butin : sac plafonné, le surplus vendu');
  // Valeurs fixes et bornées
  B.etat(r).sac.forEach(o => { const s2 = o.stats; verifier(!s2.attaque || s2.attaque <= 0.10, 'Butin : attaque bornée ' + o.nom); verifier(!s2.pv || s2.pv <= 0.12, 'Butin : PV bornés ' + o.nom); });
  // Porter et appliquer
  const u = profil(); A.initialiser(u); B.etat(u);
  const leg = B.creerObjet(4, B.hasardDe('x'), B.etat(u)); B.etat(u).sac.push(leg);
  const autre = ['errant', 'phaena', 'griffon'].find(x => x !== leg.heros);
  verifier(!B.porter(u, autre, leg.uid) && B.porter(u, leg.heros, leg.uid), 'Butin : un légendaire ne va qu\'à son héros');
  const arme = { uid: 'z1', type: 'arme', rarete: 2, nom: 'Test', emoji: '🗡️', stats: { attaque: 0.1 } }; B.etat(u).sac.push(arme);
  B.porter(u, 'errant', 'z1');
  const sans2 = A.equipeHorsChant(Object.assign({}, u, { activites: Object.assign({}, u.activites, { butin: { sac: [], portes: {} } }) })).find(x => x.id === 'errant');
  const avec = A.equipeHorsChant(u).find(x => x.id === 'errant');
  verifier(Math.abs(avec.attaque / sans2.attaque - 1.1) < 0.03, 'Butin : +10 % d\'attaque appliqué (' + sans2.attaque + ' → ' + avec.attaque + ')');
  const d0 = u.drachmes, p0 = B.vendre(u, 'z1');
  verifier(p0 === B.RARETES[2].prix && u.drachmes === d0 + p0 && !B.objetPorte(u, 'errant', 'arme'), 'Butin : vente');
  // Coupe d'Hébé : le porteur se relève une fois
  const M2 = require('../engine.js'), D2 = require('../data.js');
  const al = JSON.parse(JSON.stringify(D2.HEROS[1])); al.releve = 0.3;
  const en = JSON.parse(JSON.stringify(D2.ENNEMIS.satyre)); en.attaque = 900; en.vitesse = 300;
  const e = M2.creerCombat({ graine: 3, allies: [al], ennemis: [en] }); let evs = [];
  for (let k = 0; k < 10 && !e.fini; k++) { const x = M2.acteurSuivant(e); evs = evs.concat(x.camp === 'ennemi' ? M2.tourEnnemi(e, x) || [] : M2.agir(e, x.uid, 'garde', x.uid) || []); M2.verifierFin(e); }
  verifier(evs.filter(x => x.type === 'releve' && x.hebe).length === 1, 'Butin : la Coupe d\'Hébé relève son porteur une seule fois'); }

// Colis avec drachmes, Éveil payé en drachmes, équiper le meilleur
{ const q = profil(); A.initialiser(q); q.drachmes = 300; q.activites.materiaux.laine = 10;
  const c = A.preparerColis(q, { laine: 4, drachmes: 200 });
  verifier(c && c.drachmes === 200 && q.drachmes === 100 && q.activites.materiaux.laine === 6, 'Colis : drachmes retirées');
  verifier(A.preparerColis(q, { drachmes: 500 }) === null, 'Colis : pas plus de drachmes qu\'on n\'en a');
  A.annulerColis(q, c); verifier(q.drachmes === 300 && q.activites.materiaux.laine === 10, 'Colis : annulation rend tout');
  const r = profil(); A.initialiser(r); const d0 = r.drachmes || 0;
  verifier(A.recevoirColis(r, { id: 'x1', colis: { perle: 2, drachmes: 900 } }).drachmes === 500 && r.drachmes === d0 + 500, 'Colis : drachmes reçues, plafonnées à 500');
  const P2 = require('../progression.js');
  const e = profil(); A.initialiser(e); const id = Object.keys(e.cartes)[0]; e.cartes[id].niveau = P2.NIVEAU_MAX_CARTE; e.cartes[id].doublons = 1; e.activites.materiaux.eclat = 9; e.activites.materiaux.perle = 9; e.drachmes = 1000;
  verifier(P2.drachmesEveil(e, id) === 3 * P2.PRIX_EXEMPLAIRE && P2.eveiller(e, id) && e.cartes[id].eveil === 1 && e.drachmes === 1000 - 180 && e.cartes[id].doublons === 0, 'Éveil : exemplaires manquants payés en drachmes');
  const B2 = require('../butin.js'); const t = profil(); A.initialiser(t); for (let k = 0; k < 8; k++) B2.ouvrirCoffre(t, 'eq' + k, { etoiles: 3 });
  const f = B2.equiperMeilleur(t, ['errant', 'phaena']);
  verifier(f.length >= 3 && B2.emplacementsVides(t, ['errant', 'phaena']).length === 0 && B2.equiperMeilleur(t, ['errant', 'phaena']).length === 0, 'Butin : équiper le meilleur, une seule fois'); }

// Astragales en deux temps
{ const q = profil(); A.initialiser(q); q.drachmes = 100; let k = 0; const h = () => [0.1, 0.3, 0.6, 0.9][k++ % 4];
  const e = A.lancerAstragales(q, '2026-12-09', h); verifier(e && q.drachmes === 90 && A.lancerAstragales(q, '2026-12-09', h) === e, 'Astragales : mise engagée au lancer, une seule partie en cours');
  const r = A.finirAstragales(q, '2026-12-09', [0], () => 0.99); verifier(r && r.toi[0] === 6 && q.drachmes === 100 + r.gain, 'Astragales : relance et règlement'); }

// Labyrinthe
p = profil(); A.initialiser(p); p.vus = { satyre: 1, sanglier: 1, harpie: 1 };
const s1 = A.salleLabyrinthe(p, 1, 42), s5 = A.salleLabyrinthe(p, 5, 42);
verifier(s1.ennemis.length > 0 && s5.ennemis.length > 0, 'Labyrinthe : des ennemis à chaque salle');
verifier(JSON.stringify(A.salleLabyrinthe(p, 3, 42)) === JSON.stringify(A.salleLabyrinthe(p, 3, 42)), 'Labyrinthe : salle déterministe');
const bf = A.deuxBienfaits(2, 42); verifier(bf.length === 2 && bf[0].id !== bf[1].id, 'Labyrinthe : deux bienfaits différents');
const f3 = A.finLabyrinthe(p, '2026-11-20', 3), d0 = p.drachmes;
verifier(f3.nouveau && f3.gains.drachmes > 0, 'Labyrinthe : première descente récompensée');
const f2 = A.finLabyrinthe(p, '2026-11-20', 2);
verifier(!f2.nouveau && p.drachmes === d0 && A.etatLabyrinthe(p, '2026-11-20').descentes === 2, 'Labyrinthe : une descente moins bonne ne rapporte rien');
const hon = (p.histoire && p.histoire.penchants && p.histoire.penchants.honneur) || 0;
A.finLabyrinthe(p, '2026-11-20', 6);
verifier(A.etatLabyrinthe(p, '2026-11-20').best === 6 && p.drachmes > d0, 'Labyrinthe : amélioration récompensée');
verifier(A.etatLabyrinthe(p, '2026-11-21').best === 0, 'Labyrinthe : remise à zéro le lendemain');

// Astragales
const sc = c => A.valeurCoup(c).score;
verifier(sc([1, 3, 4, 6]) === 100 && sc([1, 1, 1, 1]) === -1 && sc([6, 6, 6, 6]) === 56 && sc([1, 3, 3, 6]) === 13, 'Astragales : valeur des coups');
p = profil(); A.initialiser(p); p.drachmes = 1000;
let n = 0; while (A.jouerAstragales(p, '2026-11-20')) n++;
verifier(n === A.PARTIES_MAX, 'Astragales : dix parties par jour');
const x = A.etatAstragales(p, '2026-11-20'); verifier(p.drachmes === 1000 + x.bilan, 'Astragales : bilan cohérent');
p.drachmes = 5; verifier(!A.jouerAstragales(p, '2026-11-21'), 'Astragales : pas de partie sans la mise');

// Arène : l'ombre joue et le combat se termine
p = profil(); A.initialiser(p);
let fins = 0;
for (let g = 1; g <= 20; g++) {
  const etat = M.creerCombat({ graine: g, allies: A.equipeHorsChant(p), ennemis: A.equipeOmbre(p, 'x'), gloireActive: false });
  for (let n = 0; n < 500 && !etat.fini; n++) {
    const d = M.debutTour(etat); if (etat.fini || M.verifierFin(etat) || d.passe) continue;
    if (d.acteur.camp === 'ennemi') { M.tourEnnemi(etat, d.acteur); continue; }
    const c = M.competencesDisponibles(etat, d.acteur).filter(x => x.possible && x.type === 'attaque').pop();
    if (!c) { M.agir(etat, d.acteur.uid, 'garde', (M.vivants(etat, 'allie').find(u => u !== d.acteur) || d.acteur).uid); continue; }
    M.agir(etat, d.acteur.uid, c.id, M.ciblesPossibles(etat, d.acteur, c)[0].uid);
  }
  if (etat.fini) fins++;
}
verifier(fins === 20, 'Arène : combats terminés ' + fins + '/20');
A.resultatArene(p, '2026-11-20', 'x', false);
verifier(p.activites.arene.trophees === 0, 'Arène : les trophées ne passent pas sous zéro');

// Titan : semaine, objectif, paliers
verifier(A.semaine('2026-11-22') === '2026-11-16' && A.semaine('2026-11-23') === '2026-11-23', 'Titan : la semaine commence le lundi');
p = profil(); A.initialiser(p);
A.enregistrerTitan(p, '2026-11-20', 2000);
const t = A.totalTitan(p, '2026-11-20', [{ nom: 'M', titan: { semaine: '2026-11-16', degats: 1500 } }]);
verifier(t.total === 3500 && t.objectif === 6000, 'Titan : dégâts additionnés');
verifier(A.paliersAReclamer(p, '2026-11-20', t.total, t.objectif).length === 2, 'Titan : paliers 25 et 50 %');
verifier(A.reclamerPalier(p, '2026-11-20', 25) && !A.reclamerPalier(p, '2026-11-20', 25), 'Titan : palier réclamé une fois');
verifier(A.etatTitan(p, '2026-11-24').degats === 0, 'Titan : remise à zéro chaque lundi');

// Penchant : un choix du Chant (10) pèse plus que quelques activités
p = profil(); A.initialiser(p); p.histoire = { choix: {}, jauges: { honneur: 1 }, sceaux: [] };
for (let i = 0; i < 5; i++) A.noterPenchant(p, 'ruse', 1);
verifier(A.dominante(p) === 'honneur', 'Penchant : le choix du Chant domine');
for (let i = 0; i < 6; i++) A.noterPenchant(p, 'ruse', 1);
verifier(A.dominante(p) === 'ruse', 'Penchant : les activités finissent par compter');

// Fêtes : 2 jours tous les 9 jours, les mêmes pour tous
let jf = 0; for (let i = 0; i < 90; i++) if (A.feteDuJour(new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10))) jf++;
verifier(jf === 20, 'Fêtes : 20 jours de fête sur 90 (' + jf + ')');

// Marchand : 4 articles, un achat par article et par semaine
p = profil(); A.initialiser(p); p.drachmes = 2000;
const et = A.etalage(p, '2026-11-23');
verifier(et.length === 4 && JSON.stringify(et) === JSON.stringify(A.etalage(p, '2026-11-26')), 'Marchand : étalage stable dans la semaine');
verifier(A.acheter(p, '2026-11-23', et[0].id) && !A.acheter(p, '2026-11-24', et[0].id), 'Marchand : un seul achat par article');

// Fragments et hauts faits
p = profil(); A.initialiser(p);
for (let i = 0; i < 12; i++) A.donnerFragment(p, () => 0);
verifier(p.activites.fragments.length === 12 && A.donnerFragment(p) === null && A.serieComplete(p, 'atropos'), 'Fragments : 12 au total, pas de doublon');
const hf = A.verifierHautsFaits(p, '2026-11-23');
verifier(hf.some(h => h.id === 'fragments') && hf.some(h => h.id === 'premier') && A.verifierHautsFaits(p, '2026-11-24').length === 0, 'Hauts faits : débloqués une seule fois');
verifier(A.titresDisponibles(p).some(t => t.nom === 'Lecteur de fils') && A.nomTitre('fragments') === 'Lecteur de fils', 'Hauts faits : titres');

console.log((ko ? '❌ ' : '✅ ') + ok + ' vérifications réussies, ' + ko + ' échec(s) (activités).');
process.exit(ko ? 1 : 0);
