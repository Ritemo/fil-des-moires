/* Chaque rencontre des Chants I à III a son étape de récit, et chaque jour son enjeu. */
global.window = undefined;
const assert = require('assert');
const R = require('../recit.js');
const C = [require('../chant1.js'), require('../chant2.js'), require('../chant3.js')];
let n = 0;
C.forEach(c => Object.keys(c.JOURS).forEach(j => {
  const d = c.JOURS[j];
  assert(R.enjeu(+j), 'enjeu manquant, jour ' + j);
  (d.rencontres || []).forEach(r => { assert(R.etape(+j, r.nom), `étape manquante : jour ${j}, « ${r.nom} »`); n++; });
}));
const Q = require('../quete.js');
Object.keys(Q.CHAPITRES).forEach(k => assert(R.FINS_CHAPITRE[k] && R.FINS_CHAPITRE[k].tenu && R.FINS_CHAPITRE[k].fragile, 'fin de chapitre ' + k));
const tout = JSON.stringify(R);
assert(!tout.includes('\u2014'), 'pas de tiret cadratin');
console.log('Récit : ' + n + ' étapes, ' + Object.keys(R.JOURS).length + ' enjeux, OK');
