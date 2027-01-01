/* Le Fil des Moires : conseils d'équipe (comparateur de créatures, Équipe suggérée), module d'interface.
   Reçoit du jeu un contexte : le profil et la partie en cours (lus à chaque appel) et les aides d'affichage. */
(function (racine) {
  racine.UiEquipe = function (ctx) {
    const { $, P, M, D, SON, aff, analyseCreatures, echapper, faiblesses, modeleCrea, ouvrirCollection, ouvrirModale, portraitChimere, sauver, toast } = ctx;
    // ---------- Comparateur : Kelos, la Chimère et les créatures liées, avec leurs vraies valeurs de combat ----------
    function candidatsCreature() {
      const heros = P.herosDisponibles(ctx.profil), CH = P.CHIMERE.id;
      return [{ uid: 'griffon', espece: 'griffon' }].concat(ctx.profil.chimere ? [{ uid: CH, espece: CH, surnom: ctx.profil.chimere.nom }] : [], (ctx.profil.liens || []).filter(l => heros.includes(l.espece)));
    }
    function uniteCandidat(l) {
      const copie = JSON.parse(JSON.stringify(ctx.profil));
      if (!P.choisirLien(copie, l.uid)) return null;
      const ep = ctx.partie && ctx.partie.ep ? ctx.partie.ep : { equipe: { errant: 'tout', phaena: 'tout', griffon: 'tout' }, gloire: false };
      const eq = P.equipeDuJoueur(ep, copie, Math.max(4, ctx.profil.joursJoues + 1));
      return eq.find(u => u.id === (l.uid === 'griffon' ? 'griffon' : l.espece)) || null;
    }
    const forceTotale = u => u ? u.pvMax / 4 + u.attaque * 2 + u.defense * 3 + u.vitesse / 2 : 0;
    function kelosDevant() {
      if (!ctx.profil.chimere) return false;
      return forceTotale(uniteCandidat({ uid: 'griffon', espece: 'griffon' })) > forceTotale(uniteCandidat({ uid: P.CHIMERE.id, espece: P.CHIMERE.id }));
    }
    function infoKelos() {
      const r = P.rangKelos(ctx.profil), pl = (ctx.profil.kelos && ctx.profil.kelos.plumes) || 0, max = r >= P.KELOS.RANG_MAX;
      const prochain = P.PALIERS_KELOS.find(p => p.rang > r);
      return `🪶 Rang d'orage <b>${r}</b>${r ? ' (+' + Math.round(100 * P.bonusKelos(r)) + ' %)' : ''}${max ? ' · au sommet' : ' · prochain rang dans ' + (P.KELOS.PLUMES_RANG * (r + 1) - pl) + ' plume' + (P.KELOS.PLUMES_RANG * (r + 1) - pl > 1 ? 's' : '')}${prochain ? ' · au rang ' + prochain.rang + ' : ' + prochain.nom : ''}`;
    }
    function ouvrirComparateur(retour) {
      const liste = candidatsCreature(), duJour = !!(ctx.modePreparation && ctx.partie && ctx.partie.ep);
      const an = duJour ? analyseCreatures(liste) : {};
      const lignes = liste.map(l => {
        const u = uniteCandidat(l); if (!u) return null;
        const att = u.competences.filter(c => c.type === 'attaque');
        const affs = [...new Set(att.filter(c => c.affinite).map(c => c.affinite))];
        const roles = [];
        if (u.competences.some(c => c.type === 'soin' || c.soin)) roles.push('🌿 soigne');
        if (u.competences.some(c => c.type === 'bouclier')) roles.push('🛡️ protège');
        if (att.some(c => c.zone)) roles.push('🌪️ frappe en zone');
        if (u.competences.some(c => c.etourdit)) roles.push('💫 étourdit');
        if (u.fleauGardiens) roles.push('👑 +' + Math.round(100 * u.fleauGardiens) + ' % contre les Gardiens');
        const a = an[l.uid];
        return { l, u, affs, roles, a, coup: Math.max(0, ...att.map(c => c.puissance || 0)),
          nom: l.uid === 'griffon' ? 'Kelos' : l.uid === P.CHIMERE.id ? ctx.profil.chimere.nom : l.surnom || u.nom,
          visuel: l.uid === P.CHIMERE.id ? portraitChimere(ctx.profil.chimere.parties, 56) : `<span style="font-size:38px">${(modeleCrea(l.espece) || {}).emoji || u.emoji}</span>`,
          actif: l.uid === 'griffon' ? ctx.profil.creature === 'griffon' : l.uid === P.CHIMERE.id ? ctx.profil.creature === P.CHIMERE.id : ctx.profil.lienActif === l.uid };
      }).filter(Boolean);
      const STATS = [['pvMax', '❤️', 'PV'], ['attaque', '⚔️', 'Attaque'], ['defense', '🛡️', 'Défense'], ['ctx.vitesse', '💨', 'Vitesse'], ['coup', '💥', 'Meilleur coup']];
      const val = (x, k) => k === 'coup' ? x.coup : x.u[k] || 0;
      const max = {}; STATS.forEach(([k]) => { max[k] = Math.max(1, ...lignes.map(x => val(x, k))); });
      // Recommandation : conseil du jour d'abord (efficacité et combos), puis la somme des stats relatives
      const total = x => STATS.reduce((s, [k]) => s + val(x, k) / max[k], 0);
      const jourGardien = duJour && ctx.partie.ep.rencontres.some(r => r.ennemis.some(id => (D.ENNEMIS[id] || {}).gardien));
      lignes.forEach(x => { x.score = (x.a ? x.a.score * 0.6 : 0) + total(x) + (jourGardien && x.u.fleauGardiens ? 1.5 : 0); });
      lignes.sort((x, y) => y.score - x.score);
      const html = `<p class="small">${duJour ? 'Classées pour les ennemis d\'aujourd\'hui : ▲ efficace, ▼ résiste, puis leurs combos avec les cartes de tes héros. ' : ''}Kelos grandit à chaque épreuve (🪶 plumes d\'orage), et le monde avec lui. Une Chimère garde la force qu\'avait Kelos à sa forge : il finit par la rattraper, il est alors temps d\'en forger une nouvelle. Valeurs réelles en combat (niveau, cartes, trait, lien) : ❤️ PV · ⚔️ attaque · 🛡️ défense · 💨 ctx.vitesse · 💥 puissance de sa carte d\'attaque la plus forte. La barre dorée marque la meilleure de chaque ligne.</p>` +
        lignes.map((x, i) => `<div class="compCrea${x.actif ? ' actif' : ''}">
          <div class="compTete">${x.visuel}<div style="flex:1"><b>${echapper(x.nom)}</b>${i === 0 ? ' <span class="compReco">👑 conseillé</span>' : ''}${x.actif ? ' <span class="small" style="color:var(--or)">✓ en équipe</span>' : ''}
            <div class="small">${x.affs.map(f => aff(f).icone + ' ' + aff(f).nom).join(' · ') || 'sans affinité'}${x.u.traitNom ? ' · trait ' + x.u.traitNom : ''}</div>
            ${x.a ? `<div class="small">${x.a.eff ? '<b class="up">▲ efficace contre ' + x.a.eff + '</b> ' : ''}${x.a.res ? '<b class="down">▼ résiste ' + x.a.res + '</b> ' : ''}${x.a.combos.map(c => M.REACTIONS[c.r].icone + ' ' + M.REACTIONS[c.r].nom + ' avec ' + c.avec).join(' · ')}</div>` : ''}
            ${x.roles.length ? `<div class="small">${x.roles.join(' · ')}</div>` : ''}
            ${x.l.uid === 'griffon' ? `<div class="small">${infoKelos()}</div>` : x.l.uid === P.CHIMERE.id ? `<div class="small">🪶 Forgée avec la force de Kelos à ce jour-là : rang d'orage ${ctx.profil.chimere.forgeRang || 0}, cartes au niveau ${ctx.profil.chimere.niveauForge || 1}${ctx.profil.chimere.eveilForge ? ', éveil ' + ctx.profil.chimere.eveilForge : ''}. Kelos, lui, continue de grandir.</div>` : ''}</div></div>
          <div class="compStats">${STATS.map(([k, ic, nm]) => { const v = val(x, k), best = v === max[k];
            return `<div class="compL" title="${nm}"><span>${ic}</span><div class="compB"><i style="width:${Math.round(100 * v / max[k])}%" class="${best ? 'best' : ''}"></i></div><b>${v}</b></div>`; }).join('')}</div>
          ${x.actif ? '' : `<button class="compChoisir" data-uid="${x.l.uid}">Mettre dans l'équipe</button>`}</div>`).join('') +
        (retour ? '<button class="principal" id="compRetour" style="width:100%;margin-top:8px">Retour</button>' : '');
      ouvrirModale('⚖️ Comparer les créatures', html);
      $('lexiqueCorps').querySelectorAll('.compChoisir').forEach(b => b.onclick = () => { P.choisirLien(ctx.profil, b.dataset.uid); sauver(); SON.jouer('clic'); ouvrirComparateur(retour); if (ctx.modePreparation && $('collection').classList.contains('actif')) ouvrirCollection(true); $('modale').classList.add('visible'); });
      if ($('compRetour')) $('compRetour').onclick = () => { $('modale').classList.remove('visible'); retour(); };
    }
    // ---------- Équipe suggérée pour l'épreuve : cartes des héros, créature, renfort et cartes de la Chimère ----------
    const SOIGNEURS = ['dryade', 'nereide', 'biche'];
    function ennemisDuJour() { return [...new Set(ctx.partie.ep.rencontres.flatMap(r => r.ennemis))].map(id => D.ENNEMIS[id]).filter(Boolean); }
    // Les meilleures cartes d'un héros contre les ennemis du jour, dans ses emplacements
    function cartesSuggerees(h, ennemis, dejaPrises) {
      const k = P.slots(ctx.profil, h), mod = D.HEROS.concat(D.CREATURES).find(x => x.id === h); if (!mod) return null;
      const dispo = mod.competences.filter(c => ctx.profil.cartes[c.id] && !c.prouesse && c.type !== 'garde' && c.type !== 'lier');
      if (dispo.length <= k) return dispo.map(c => c.id);
      const affHeros = dejaPrises.map(id => (P.carteInfo(id) || {}).carte).filter(c => c && c.affinite);
      const note = c => {
        let v = P.valeurCarteChimere(ctx.profil, c, null).v;
        if (c.type === 'attaque' && c.affinite && ennemis.length) v *= ennemis.reduce((s, e) => s + M.multiplicateur(c.affinite, e.affinite), 0) / ennemis.length;
        if (c.affinite && affHeros.some(x => M.reactionEntre(x.affinite, c.affinite))) v *= 1.12; // combo avec un autre héros
        return v;
      };
      const tri = dispo.map(c => ({ c, v: note(c) })).sort((a, b) => b.v - a.v);
      const pris = [], affs = {};
      const prendre = x => { pris.push(x.c); affs[x.c.affinite] = (affs[x.c.affinite] || 0) + 1; };
      // Indispensables : un soin si le héros en a, et une attaque à 0 Énergie pour ne jamais rester sans rien
      const soin = tri.find(x => x.c.type === 'soin' || x.c.soin); if (soin && h === 'phaena') prendre(soin);
      const zero = tri.find(x => x.c.type === 'attaque' && !x.c.cout && !pris.includes(x.c)); if (zero) prendre(zero);
      while (pris.length < k) {
        const reste = tri.filter(x => !pris.includes(x.c)); if (!reste.length) break;
        const nonAtt = pris.filter(c => c.type !== 'attaque').length;
        const best = reste.map(x => ({ x, v: x.v * Math.pow(0.85, affs[x.c.affinite] || 0) * (x.c.type !== 'attaque' && nonAtt >= Math.floor(k / 2) ? 0.3 : 1) })).sort((a, b) => b.v - a.v)[0].x;
        prendre(best);
      }
      return pris.map(c => c.id);
    }
    function equipeSuggeree() {
      const ennemis = ennemisDuJour(), CH = P.CHIMERE.id, liste = candidatsCreature();
      const plan = { equipement: {} };
      ['errant', 'phaena'].forEach(h => { const ids = cartesSuggerees(h, ennemis, Object.values(plan.equipement).flat()); if (ids) plan.equipement[h] = ids; });
      // Les cartes de chaque créature possible, puis la créature : efficacité et combos du jour, et force réelle
      liste.forEach(l => { if (l.uid !== CH) { const h = l.uid === 'griffon' ? 'griffon' : l.espece; const ids = cartesSuggerees(h, ennemis, plan.equipement.errant.concat(plan.equipement.phaena)); if (ids) plan.equipement[h] = ids; } });
      const sauve = ctx.profil.equipement; ctx.profil.equipement = Object.assign({}, sauve, plan.equipement);
      const faibles = [...new Set(ennemis.flatMap(e => faiblesses(e.affinite)))];
      const chimBest = ctx.profil.chimere ? P.meilleuresCartesChimere(ctx.profil, faibles) : null;
      const sauveCh = ctx.profil.chimere && ctx.profil.chimere.cartes; if (chimBest) ctx.profil.chimere.cartes = chimBest.cartes;
      const an = analyseCreatures(liste);
      const lignes = liste.map(l => ({ l, u: uniteCandidat(l), a: an[l.uid] })).filter(x => x.u);
      const maxF = Math.max(1, ...lignes.map(x => forceTotale(x.u)));
      const jourGardien = ennemis.some(e => e.gardien);
      lignes.forEach(x => { x.score = (x.a ? x.a.score * 0.6 : 0) + 4 * forceTotale(x.u) / maxF + (jourGardien && x.u.fleauGardiens ? 1.5 : 0); });
      lignes.sort((a, b) => b.score - a.score);
      ctx.profil.equipement = sauve; if (ctx.profil.chimere) ctx.profil.chimere.cartes = sauveCh;
      plan.creature = lignes[0] ? lignes[0].l : liste[0];
      if (plan.creature.uid === CH && chimBest) plan.chimereCartes = chimBest.cartes;
      // Le renfort : une autre créature liée, de préférence un soigneur si personne ne soigne, sinon la plus efficace et la plus liée
      const soigne = plan.creature.uid !== CH && SOIGNEURS.includes(plan.creature.espece);
      const rens = (ctx.profil.liens || []).filter(l => l.uid !== plan.creature.uid).map(l => ({ l, v: 2 * P.niveauLien(l) + (an[l.uid] ? an[l.uid].score : 0) + (!soigne && SOIGNEURS.includes(l.espece) ? 6 : 0) })).sort((a, b) => b.v - a.v);
      plan.renfort = rens[0] ? rens[0].l : null;
      plan.nomCrea = x => x.uid === 'griffon' ? 'Kelos' : x.uid === CH ? ctx.profil.chimere.nom : x.surnom || x.espece;
      return plan;
    }
    function ouvrirEquipeSuggeree() {
      const plan = equipeSuggeree(), CH = P.CHIMERE.id;
      const hCrea = plan.creature.uid === 'griffon' ? 'griffon' : plan.creature.uid === CH ? null : plan.creature.espece;
      const blocs = ['errant', 'phaena'].concat(hCrea ? [hCrea] : []).map(h => {
        const nouv = plan.equipement[h] || [], avant = ctx.profil.equipement[h] || [];
        const mod = D.HEROS.concat(D.CREATURES).find(x => x.id === h);
        return `<div class="suggH"><b>${mod.emoji} ${h === 'griffon' ? 'Kelos' : mod.nom}</b><div>${nouv.map(id => { const c = P.carteInfo(id).carte, neuf = !avant.includes(id);
          return `<span class="suggC${neuf ? ' neuf' : ''}" title="${c.nom}">${c.art || '•'} ${c.nom}</span>`; }).join('')}</div></div>`;
      }).join('');
      const chimTxt = plan.chimereCartes ? '<div class="small">Cartes de la Chimère : ' + P.SLOTS_CHIMERE.map(sl => { const c = P.carteInfo(plan.chimereCartes[sl.id]); return c ? c.carte.nom : ''; }).join(' · ') + '</div>' : '';
      const ennemis = ennemisDuJour();
      ouvrirModale('🪄 Équipe suggérée', `<p class="small">Contre ${ennemis.map(e => e.emoji + ' ' + e.nom).join(', ')}. Les cartes en <b class="neufT">surbrillance</b> changent.</p>
        <div class="suggH"><b>🐾 Créature</b> ${echapper(plan.nomCrea(plan.creature))}${chimTxt}</div>
        <div class="suggH"><b>🐾 Renfort</b> ${plan.renfort ? echapper(plan.nomCrea(plan.renfort)) : 'aucun'}</div>${blocs}
        <button class="principal" id="suggOk" style="width:100%;margin-top:8px">Prendre cette équipe</button><button id="suggNon" style="width:100%;margin-top:6px">Garder la mienne</button>`);
      $('suggOk').onclick = () => {
        P.choisirLien(ctx.profil, plan.creature.uid);
        Object.keys(plan.equipement).forEach(h => { ctx.profil.equipement[h] = plan.equipement[h].slice(); });
        if (plan.chimereCartes) ctx.profil.chimere.cartes = Object.assign({}, plan.chimereCartes);
        ctx.profil.renfort = plan.renfort ? plan.renfort.uid : null;
        sauver(); SON.jouer('niveau'); $('modale').classList.remove('visible'); ouvrirCollection(true); toast('🪄 Équipe prête pour l\'épreuve');
      };
      $('suggNon').onclick = () => $('modale').classList.remove('visible');
    }
    return { candidatsCreature, uniteCandidat, kelosDevant, infoKelos, ouvrirComparateur, ennemisDuJour, cartesSuggerees, equipeSuggeree, ouvrirEquipeSuggeree, forceTotale, SOIGNEURS };
  };
})(window);
