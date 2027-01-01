/* Le Fil des Moires : le Bazar (acheter et vendre l'équipement), module d'interface.
   Reçoit du jeu un contexte (le profil courant, les aides d'affichage) et rend ses fonctions. */
(function (racine) {
  racine.UiBazar = function (ctx) {
    const { $, P, A, SON, BU, aujourdhui, majBandeau, ouvrirModale, porteurEmoji, porteurNom, porteursEquipe, rareteDe, sauver, toast } = ctx;
    let ongletBazar = 'vendre';
    // ---------- Le Bazar : vendre le butin qui ne sert pas, acheter de quoi s'équiper ----------
    function gainPour(o) { // à qui cet objet servirait, et de combien (en points de puissance)
      const profil = ctx.profil();
      let best = null;
      porteursEquipe().forEach(x => { if (!BU().peutPorter(o, x)) return; const a = BU().objetPorte(profil, x, o.type), g = BU().puissance(o) - (a ? BU().puissance(a) : 0);
        if (g > 0 && (!best || g > best.g)) best = { x, g, vide: !a }; });
      return best;
    }
    function ouvrirBazar(retour, onglet) {
      const profil = ctx.profil(); if (onglet) ongletBazar = onglet;
      const b = BU().etat(profil), portes = new Set(Object.values(b.portes).flatMap(x => Object.values(x)));
      const inut = BU().inutiles(profil, porteursEquipe()), totalInut = inut.reduce((s, o) => s + BU().RARETES[o.rarete].prix, 0);
      const libres = b.sac.filter(o => !portes.has(o.uid)).sort((p, q) => BU().puissance(q) - BU().puissance(p));
      const ligneV = o => { const g = gainPour(o), inutile = inut.includes(o);
        return `<div class="bazarL" style="--r:${rareteDe(o).couleur}"><span class="e">${o.emoji}</span><span class="t"><b>${o.nom}</b><br><span class="small">${rareteDe(o).nom} · ${BU().texteStats(o)}</span><br>
          <span class="small ${g ? 'up' : ''}">${g ? (g.vide ? '▲ emplacement vide chez ' : '▲ mieux pour ') + porteurEmoji(g.x) + ' ' + porteurNom(g.x) : inutile ? 'personne n\'en a besoin' : ''}</span></span>
          <span class="act">${g ? `<button class="secondaire" data-porter="${o.uid}" data-qui="${g.x}">Équiper</button>` : ''}<button data-vb="${o.uid}">+${BU().RARETES[o.rarete].prix} 🪙</button></span></div>`; };
      const vendreH = `<div class="bazarTete"><span>${inut.length ? `<b>${inut.length}</b> objet${inut.length > 1 ? 's' : ''} dont personne n'a besoin` : 'Rien d\'inutile dans ton sac.'}</span>
          ${inut.length ? `<button class="principal" id="bzTout">Tout vendre (+${totalInut} 🪙)</button>` : ''}</div>
        <p class="small">Les objets portés et les légendaires ne sont jamais vendus d'office. Sac : ${b.sac.length}/${BU().SAC_MAX}.</p>
        ${libres.length ? libres.map(ligneV).join('') : '<p class="small">Aucun objet libre : tout ce que tu as est porté.</p>'}`;
      const etal = BU().etalBazar(profil, aujourdhui(), ((profil.histoire && profil.histoire.sceaux) || []).includes('maia') ? 2 : 1);
      const ligneA = o => { const g = gainPour(o), pris = etal.achetes.includes(o.uid);
        return `<div class="bazarL${pris ? ' pris' : ''}" style="--r:${rareteDe(o).couleur}"><span class="e">${o.emoji}</span><span class="t"><b>${o.nom}</b><br><span class="small">${rareteDe(o).nom} · ${BU().TYPES[o.type].nom} · ${BU().texteStats(o)}${BU().texteEffet(o) ? ' · ✨ ' + BU().texteEffet(o) : ''}</span><br>
          <span class="small ${g ? 'up' : ''}">${pris ? '✓ acheté' : g ? '▲ ' + (g.vide ? 'remplirait un emplacement vide chez ' : 'mieux pour ') + porteurEmoji(g.x) + ' ' + porteurNom(g.x) : 'ne surpasse rien de ce que porte ton équipe'}</span></span>
          <span class="act">${pris ? '' : `<button class="${g ? 'secondaire' : ''}" data-achat="${o.uid}" ${profil.drachmes >= o.prix ? '' : 'disabled'}>${o.prix} 🪙</button>`}</span></div>`; };
      const acheterH = `<p class="small">L'étal change chaque matin. Tu as ${profil.drachmes} 🪙.</p>` + etal.objets.map(ligneA).join('');
      ouvrirModale('🏺 Le Bazar', `<div class="ongletsCol bazarOnglets"><button data-bz="vendre" class="${ongletBazar === 'vendre' ? 'on' : ''}">Vendre${inut.length ? ' · ' + inut.length : ''}</button><button data-bz="acheter" class="${ongletBazar === 'acheter' ? 'on' : ''}">Acheter</button></div>` +
        (ongletBazar === 'vendre' ? vendreH : acheterH) + (retour ? '<button id="bzRetour" style="width:100%;margin-top:10px">Retour</button>' : ''));
      const R = $('lexiqueCorps'), re = () => ouvrirBazar(retour);
      R.querySelectorAll('[data-bz]').forEach(x => x.onclick = () => { ongletBazar = x.dataset.bz; SON.jouer('clic'); re(); });
      if ($('bzTout')) $('bzTout').onclick = () => { const ep = inut.filter(o => o.rarete >= 3).length; if (ep && !confirm('Dont ' + ep + ' objet' + (ep > 1 ? 's' : '') + ' épique' + (ep > 1 ? 's' : '') + '. Tout vendre quand même ?')) return; const r = BU().vendreInutiles(profil, porteursEquipe()); if (r.n) { SON.jouer('amphore'); sauver(); toast('🪙 ' + r.n + ' objet' + (r.n > 1 ? 's' : '') + ' vendu' + (r.n > 1 ? 's' : '') + ' : +' + r.total + ' drachmes.'); majBandeau(); } re(); };
      R.querySelectorAll('[data-vb]').forEach(x => x.onclick = () => { const o = b.sac.find(y => y.uid === x.dataset.vb); if (!o) return;
        if (o.rarete >= 3 && !confirm(o.nom + ' est ' + rareteDe(o).nom.toLowerCase() + '. Le vendre pour ' + BU().RARETES[o.rarete].prix + ' drachmes ?')) return;
        const p = BU().vendre(profil, o.uid); SON.jouer('amphore'); sauver(); toast('🪙 ' + o.nom + ' vendu : +' + p + ' drachmes.'); majBandeau(); re(); });
      R.querySelectorAll('[data-porter]').forEach(x => x.onclick = () => { if (BU().porter(profil, x.dataset.qui, x.dataset.porter)) { SON.jouer('evolue'); sauver(); toast('🎒 ' + porteurNom(x.dataset.qui) + ' le porte.'); } re(); });
      R.querySelectorAll('[data-achat]').forEach(x => x.onclick = () => { const o = BU().acheter(profil, x.dataset.achat); if (!o) return;
        SON.jouer('amphore'); sauver(); majBandeau(); const g = gainPour(o);
        if (g) { BU().porter(profil, g.x, o.uid); sauver(); toast('🏺 ' + o.nom + ' acheté, et porté par ' + porteurNom(g.x) + '.'); } else toast('🏺 ' + o.nom + ' acheté : il est dans ton sac.');
        re(); });
      if ($('bzRetour')) $('bzRetour').onclick = () => { $('modale').classList.remove('visible'); retour(); };
    }
    function bazarBoutonHtml() {
      const profil = ctx.profil();
      if (!(window.Butin && profil.activites && A.debloquee(profil, 'forge'))) return '';
      const n = BU().inutiles(profil, porteursEquipe()).length;
      return `<button class="bazarBtn" id="btnBazar"><span class="e">🏺</span><span><b>Le Bazar</b><br><span class="small">acheter et vendre l'équipement${n ? ' · ' + n + ' objet' + (n > 1 ? 's' : '') + ' inutile' + (n > 1 ? 's' : '') + ' à vendre' : ''}</span></span>${n ? `<span class="pastilleN">${n}</span>` : ''}</button>`;
    }
    return { ouvrir: ouvrirBazar, boutonHtml: bazarBoutonHtml, gainPour };
  };
})(window);
