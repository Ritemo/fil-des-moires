/* Le Fil des Moires : icônes d'interface, au trait fin (style filet doré de céramique grecque).
   Les créatures, les cartes et les ennemis gardent leurs emojis ; ces icônes servent aux boutons et aux titres. */
(function (racine) {
  const T = {
    baguette: '<path d="M4 20 15 9"/><path d="M15 9l2-2"/><path d="M17 3v2M20 6h-2M19.5 3.5l-1.2 1.2M13 4.5l.8.8M20 11l-.8-.8"/>',
    balance: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0z"/><path d="M19 7l-3 6a3 3 0 0 0 6 0z"/>',
    enclos: '<path d="M4 20V8l2-2 2 2v12M16 20V8l2-2 2 2v12"/><path d="M4 11h16M4 16h16"/>',
    cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
    eclair: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
    fil: '<path d="M4 18c4-8 6 4 10-4s4-6 6-8"/><circle cx="20" cy="6" r="1.4"/>',
    chimere: '<path d="M5 15c0-4 3-6 7-6h4l3-3v5c0 3-2 6-6 6H9"/><path d="M7 17v3M12 17v3M5 15l-2 2"/>',
    epee: '<path d="M14 4h6v6L9 21l-6-6z"/><path d="M7 13l4 4M5 19l-2 2"/>',
    oeil: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    plume: '<path d="M20 4C10 4 6 10 5 19"/><path d="M20 4c0 8-5 12-11 12"/><path d="M9 12h5"/>',
    couronne: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>'
  };
  function ico(nom, taille) {
    const p = T[nom]; if (!p) return '';
    const t = taille || 18;
    return `<svg class="ico" viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }
  racine.Ico = ico;
})(typeof window !== 'undefined' ? window : globalThis);
