/* Bilan d'une ou plusieurs sauvegardes : node outils/bilan.js partie1.json [partie2.json ...]
   Rythme de jeu, défaites, fonctions utilisées ou ignorées, réserves qui s'accumulent.
   Sert à décider des améliorations d'après ce que font vraiment les joueurs. */
const fs = require('fs');
const P = require('../progression.js');
const BU = require('../butin.js');

const pct = (a, b) => b ? Math.round(100 * a / b) + ' %' : '-';
for (const f of process.argv.slice(2)) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8')), p = d.profil || d;
  const rangs = p.rangs || [], n = rangs.length;
  const vict = rangs.filter(r => r.victoire).length, parfaits = rangs.filter(r => r.etoiles === 3).length;
  const dates = rangs.map(r => r.date).filter(Boolean).sort();
  const jours = dates.length > 1 ? Math.round((new Date(dates[dates.length - 1]) - new Date(dates[0])) / 864e5) + 1 : n;
  const sept = rangs.slice(-7), pertes = rangs.filter(r => !r.victoire).map(r => r.jour || '?');
  const act = p.activites || {}, b = act.butin || {};
  const portes = new Set(Object.values(b.portes || {}).flatMap(x => Object.values(x)));
  console.log('\n══ ' + f.split('/').pop() + ' ══');
  console.log('Avancée        : jour ' + p.joursJoues + ', niveau ' + (p.niveau || 1) + ', dernière partie le ' + (p.derniereDate || '?'));
  console.log('Rythme         : ' + n + ' épreuves en ' + jours + ' jours (' + pct(n, jours) + ' des jours joués)');
  console.log('Réussite       : ' + pct(vict, n) + ' de victoires, ' + pct(parfaits, n) + ' parfaites ; 7 derniers jours : ' + sept.filter(r => r.victoire).length + '/' + sept.length);
  console.log('Défaites       : ' + (pertes.length ? 'jours ' + pertes.join(', ') : 'aucune'));
  console.log('Réserves       : ' + (p.drachmes || 0) + ' 🪙, ' + Object.values(act.materiaux || {}).reduce((a, x) => a + x, 0) + ' matériaux, sac ' + (b.sac || []).length + ' objets dont ' + (b.sac || []).filter(o => !portes.has(o.uid)).length + ' non portés');
  console.log('Créatures      : ' + (p.liens || []).length + ' liées, renfort ' + (p.renfort ? 'oui' : 'non') + ', Chimère ' + (p.chimere ? p.chimere.nom + (p.chimere.nourrie ? ' (nourrie ' + p.chimere.nourrie + ')' : '') : 'non') + ', en équipe : ' + (p.creature || 'griffon'));
  console.log('Kelos          : rang d\'orage ' + P.rangKelos(p) + ' (' + ((p.kelos && p.kelos.plumes) || 0) + ' plumes)');
  const usage = {
    'Entraînement': !!(p.vus && Object.keys(p.vus).some(k => /lecon/.test(k))),
    'Oracle': !!(act.oracle && (act.oracle.serie || act.oracle.total)),
    'Arène': !!(act.arene && (act.arene.journal || []).length),
    'Expéditions': !!(act.expeditions || (act.expedition && Object.keys(act.expedition).length)),
    'Titan': !!(act.titan && (act.titan.essais || []).length),
    'Bazar (achats)': !!(b.bazar && b.bazar.achetes && b.bazar.achetes.length),
    'Éveil de cartes': Object.values(p.cartes || {}).some(c => c.eveil)
  };
  console.log('Fonctions      : ' + Object.entries(usage).map(([k, v]) => (v ? '✓ ' : '· ') + k).join('  '));
}
