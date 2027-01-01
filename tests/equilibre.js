/* Garde-fou d'équilibrage : node tests/equilibre.js
   Joue 20 parties complètes (90 jours) avec l'IA et vérifie que le taux de victoire des épreuves ordinaires
   (hors Gardiens) reste dans sa fourchette pour chaque chant. Une modification qui rendrait un chant
   trop facile ou trop dur fait échouer les tests (et envoie l'alerte ntfy). */
const { execFileSync } = require('child_process');
const path = require('path');
const FOURCHETTES = { I: [80, 100], II: [58, 90], III: [58, 92] };
const sortie = execFileSync('node', [path.join(__dirname, '..', 'outils', 'equilibrage.js'), '20', '90'], { env: Object.assign({}, process.env, { REEL: '1' }), encoding: 'utf8', maxBuffer: 1 << 24 });
const par = {};
sortie.split('\n').forEach(l => {
  const m = l.match(/^(I+)\|\S+\s+(\d+) %\s+\((\d+)\)\s+(.*)$/);
  if (m && !m[4].includes('👑')) (par[m[1]] = par[m[1]] || []).push(+m[2]);
});
let ok = true;
Object.entries(FOURCHETTES).forEach(([ch, [min, max]]) => {
  const l = par[ch] || [], moy = l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : NaN;
  const bon = moy >= min && moy <= max; ok = ok && bon;
  console.log((bon ? '✓' : '✗') + ' Chant ' + ch + ' : ' + moy + ' % (attendu ' + min + '-' + max + ' %)');
});
if (!ok) { console.error('Équilibrage hors fourchette'); process.exit(1); }
console.log('Équilibrage OK');
