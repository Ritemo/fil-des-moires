/* Cohérence des données : épreuves 1 à 60, ennemis, choix et conditions du Chant, personnages, cartes. node tests/coherence.js */
const D=require('../data.js'),E=require('../epreuves.js'),C=require('../chant1.js'),A=require('../activites.js'),P=require('../progression.js');
const pb=[];
const H={choix:{},jauges:{},sceaux:[]};
for(let j=1;j<=60;j++){ let ep; try{ep=E.epreuve(j,'2027-01-'+String((j%28)+1).padStart(2,'0'),H);}catch(e){pb.push('épreuve '+j+' : '+e.message);continue;}
  if(!ep.titre) pb.push('épreuve '+j+' sans titre');
  if(!ep.presage) pb.push('épreuve '+j+' sans présage');
  (ep.rencontres||[]).forEach(r=>r.ennemis.forEach(id=>{ if(!D.ENNEMIS[id]) pb.push('épreuve '+j+' : ennemi inconnu '+id); }));
}
// choix : toutes les combinaisons de j6/j14/j17/j21
const opts={}; for(let j=1;j<=30;j++){ const d=C.JOURS[j]; if(d&&d.choix) opts['j'+j]=d.choix.options.map(o=>o.id); }
// conditions qui référencent des choix inexistants
const src=require('fs').readFileSync(__dirname + '/../chant1.js','utf8'); (src.match(/'(j\d+)(!?=)(\w+)'/g)||[]).forEach(c=>{const m=c.match(/'(j\d+)!?=(\w+)'/); if(!opts[m[1]]||!opts[m[1]].includes(m[2])) pb.push('condition orpheline '+c);});
// personnages
for(let j=1;j<=30;j++){ const d=C.JOURS[j]; if(!d) {pb.push('jour '+j+' absent du Chant');continue;} (d.scene||[]).forEach(l=>{ if(!C.PERSOS[l[0]]) pb.push('jour '+j+' : personnage inconnu '+l[0]); }); }
// cartes et évolutions
const cartes=new Set(D.HEROS.concat(D.CREATURES).flatMap(h=>h.competences.map(c=>c.id)));
Object.keys(D.EVOLUTIONS||{}).forEach(id=>{ if(!cartes.has(id)) pb.push('évolution d\'une carte inconnue '+id); });
// créatures liables ont des compétences
D.CREATURES.forEach(c=>{ if(!c.competences||!c.competences.length) pb.push('créature sans carte '+c.id); if(!D.ENNEMIS[c.id]) pb.push('créature sans ennemi '+c.id); });
// Chant II : toutes les combinaisons des choix j41, j48, j57 (après le Sceau de Maïa)
const C2=require('../chant2.js');
const opts2={}; for(let j=31;j<=60;j++){ const d=C2.JOURS[j]; if(!d){pb.push('jour '+j+' absent du Chant II');continue;} if(d.choix) opts2['j'+j]=d.choix.options.map(o=>o.id);
  (d.scene||[]).concat(...Object.values(d.variantes||{}).map(v=>v.scene||[])).forEach(l=>{ if(!C.PERSOS[l[0]]) pb.push('Chant II jour '+j+' : personnage inconnu '+l[0]); }); }
const toutes=Object.assign({},opts,opts2);
const src2=require('fs').readFileSync(__dirname + '/../chant2.js','utf8'); (src2.match(/'(j\d+)(!?=)(\w+)'/g)||[]).forEach(c=>{const m=c.match(/'(j\d+)!?=(\w+)'/); if(!toutes[m[1]]||!toutes[m[1]].includes(m[2])) pb.push('condition orpheline (Chant II) '+c);});
['liberer','marteau','offrande'].forEach(a=>['nom','partir','lame'].forEach(b=>['creature','gloire','ruse'].forEach(c=>{
  const H2={choix:{j14:'rester',j41:a,j48:b,j57:c},jauges:{},sceaux:['maia'],debutChant2:33,dominante:'honneur'};
  for(let j=33;j<=66;j++){ let ep; try{ep=E.epreuve(j,'2027-03-'+String((j%28)+1).padStart(2,'0'),H2);}catch(e){pb.push('Chant II jour '+j+' : '+e.message);continue;}
    if(!ep.titre||!ep.presage) pb.push('Chant II jour '+j+' incomplet');
    if(ep.invite&&!D.INVITES[ep.invite]) pb.push('invité inconnu '+ep.invite);
    (ep.rencontres||[]).forEach(r=>r.ennemis.forEach(id=>{ if(!D.ENNEMIS[id]) pb.push('Chant II jour '+j+' : ennemi inconnu '+id); })); }
})));
const fin=E.epreuve(70,'2027-03-07',{choix:{},sceaux:['maia','campe'],debutChant2:31}); if(fin.chant!=='III') pb.push('après Campé : pas de Chant III');
const finII=E.epreuve(70,'2027-03-07',{choix:{},sceaux:['maia'],debutChant2:31});
(finII.rencontres||[]).forEach(r=>r.ennemis.forEach(id=>{ if(!D.ENNEMIS[id]) pb.push('finale II rejouée : ennemi inconnu '+id); }));
// emojis utilisés dans les données sans image
// Chant III : toutes les combinaisons des choix j71, j79, j86 (et j48, j57 du Chant II)
const C3=require('../chant3.js');
const opts3={}; for(let j=61;j<=90;j++){ const d=C3.JOURS[j]; if(!d){pb.push('jour '+j+' absent du Chant III');continue;} if(d.choix) opts3['j'+j]=d.choix.options.map(o=>o.id);
  (d.scene||[]).concat(...Object.values(d.variantes||{}).map(v=>v.scene||[])).forEach(l=>{ if(!C.PERSOS[l[0]]) pb.push('Chant III jour '+j+' : personnage inconnu '+l[0]); }); }
const toutes3=Object.assign({},toutes,opts3);
const src3=require('fs').readFileSync(__dirname + '/../chant3.js','utf8'); (src3.match(/'(j\d+|dominante)(!?=)(\w+)'/g)||[]).forEach(c=>{const m=c.match(/'(j\d+|dominante)!?=(\w+)'/); if(m[1]==='dominante') return; if(!toutes3[m[1]]||!toutes3[m[1]].includes(m[2])) pb.push('Chant III : condition sur un choix inexistant '+c); });
['moly','vin','epee'].forEach(a=>['chanter','achever','passer'].forEach(b=>['nouer','refuser','ciseaux'].forEach(c=>['nom','lame'].forEach(d=>{
  const H3={choix:{j14:'rester',j41:'liberer',j48:d,j57:'ruse',j71:a,j79:b,j86:c},jauges:{},sceaux:['maia','campe'],debutChant2:31,debutChant3:61,dominante:'piete'};
  for(let j=61;j<=95;j++){ let ep; try{ep=E.epreuve(j,'2027-05-'+String((j%28)+1).padStart(2,'0'),H3);}catch(e){pb.push('Chant III jour '+j+' : '+e.message);continue;}
    if(ep.chant!=='III') pb.push('Chant III jour '+j+' : mauvais Chant '+ep.chant);
    if(!ep.titre||!ep.presage) pb.push('Chant III jour '+j+' incomplet');
    if(ep.invite&&!D.INVITES[ep.invite]) pb.push('invité inconnu '+ep.invite);
    if(b!=='passer'&&(ep.jc===80||ep.jc===81)&&ep.invite==='glaucos') pb.push('Glaucos encore là au jour '+ep.jc);
    (ep.rencontres||[]).forEach(r=>r.ennemis.forEach(id=>{ if(!D.ENNEMIS[id]) pb.push('Chant III jour '+j+' : ennemi inconnu '+id); })); }
}))));
const fin3=E.epreuve(100,'2027-05-07',{choix:{},sceaux:['maia','campe','ketos'],debutChant2:31,debutChant3:61}); if(!fin3.genere) pb.push('après Kétos : pas d\'épreuve générée');
(fin3.rencontres||[]).forEach(r=>r.ennemis.forEach(id=>{ if(!D.ENNEMIS[id]) pb.push('épreuve générée III : ennemi inconnu '+id); }));
// tous les emojis des ennemis, créatures et personnages ont une image
const EM=require('fs').readFileSync(__dirname + '/../emojis.js','utf8');
Object.values(D.ENNEMIS).map(e=>e.emoji).concat(Object.values(C.PERSOS).map(p=>p.emoji)).forEach(e=>{ if(e&&!EM.includes('"'+e+'"')&&!EM.includes('"'+e.replace(/️/g,'')+'"')) pb.push('emoji sans image '+e); });
console.log(pb.length ? '❌ ' + pb.join('\n❌ ') : '✅ Cohérence des données : aucun problème');
process.exit(pb.length ? 1 : 0);
