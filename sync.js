/* Le Fil des Moires : synchronisation de la sauvegarde entre appareils (via Google Apps Script). */
(function (racine) {
  'use strict';
  const lireConf = () => { try { return JSON.parse(localStorage.getItem('fdm_sync') || 'null'); } catch (e) { return null; } };
  const ecrireConf = c => { try { localStorage.setItem('fdm_sync', JSON.stringify(c)); } catch (e) { /* rien */ } };
  // joueur : vide pour le joueur principal, sinon le prénom d'un invité (sa partie est séparée)
  const adresse = (url, cle, joueur) => url + '?cle=' + encodeURIComponent(cle) + (joueur ? '&joueur=' + encodeURIComponent(joueur) : '');
  let etat = 'local'; // local | ok | envoi | horsligne | erreur
  let minuterie = null;
  let surEtat = () => {};

  function changer(e) { etat = e; surEtat(e); }

  // Récupère la sauvegarde distante. Renvoie le profil distant ou null.
  async function telecharger() {
    const c = lireConf(); if (!c) { changer('local'); return null; }
    try {
      const r = await fetch(adresse(c.url, c.cle, c.joueur), { cache: 'no-store' });
      const j = await r.json();
      if (!j.ok) { changer('erreur'); return null; }
      changer('ok');
      return j.donnees;
    } catch (e) { changer('horsligne'); return null; }
  }

  // Envoie le profil (avec un petit délai pour regrouper les sauvegardes rapprochées)
  function envoyer(profil, immediat) {
    const c = lireConf(); if (!c || !profil || !profil.maj) return;
    clearTimeout(minuterie);
    minuterie = setTimeout(async () => {
      changer('envoi');
      try {
        // text/plain évite la requête préalable CORS, refusée par Apps Script
        const r = await fetch(c.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ cle: c.cle, joueur: c.joueur || '', profil }) });
        const j = await r.json();
        changer(j.ok ? 'ok' : 'erreur');
      } catch (e) { changer('horsligne'); }
    }, immediat ? 0 : 800);
  }

  async function tester(url, cle, joueur) {
    try {
      const r = await fetch(adresse(url, cle, joueur), { cache: 'no-store' });
      const j = await r.json();
      if (j.ok) return 'ok';
      if (j.erreur === 'joueur') return 'joueur';              // propriété CLE_PRENOM absente du script
      if (j.erreur === 'cle' && !j.version) return 'ancien';   // script pas encore mis à jour (ou ancien déploiement)
      return j.erreur === 'cle' ? 'cle' : 'erreur';
    } catch (e) { return 'reseau'; }
  }

  // Classement de tous les joueurs du même script (nécessite la dernière version de sauvegarde/Code.gs)
  async function classement() {
    const c = lireConf(); if (!c) return { erreur: 'local' };
    try {
      const r = await fetch(adresse(c.url, c.cle, c.joueur) + '&classement=1', { cache: 'no-store' });
      const j = await r.json();
      if (!j.ok) return { erreur: 'cle' };
      if (!j.classement) return { erreur: 'script' }; // ancien script, pas encore mis à jour
      return { liste: j.classement };
    } catch (e) { return { erreur: 'reseau' }; }
  }

  // Messagerie : messages postés après « depuis » (ms). null si pas de sauvegarde commune ou script trop ancien.
  async function messages(depuis) {
    const c = lireConf(); if (!c) return null;
    try {
      const r = await fetch(adresse(c.url, c.cle, c.joueur) + '&messages=1&depuis=' + (depuis || 0), { cache: 'no-store' });
      const j = await r.json();
      return j.ok && Array.isArray(j.messages) ? j.messages : null;
    } catch (e) { return null; }
  }
  async function poster(message) {
    const c = lireConf(); if (!c) return null;
    try {
      const r = await fetch(c.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ cle: c.cle, joueur: c.joueur || '', message }) });
      const j = await r.json();
      return j.ok ? j.message : null;
    } catch (e) { return null; }
  }

  // Version du script (vérification sans clé)
  async function versionScript() {
    const c = lireConf(); if (!c) return null;
    try { const r = await fetch(c.url + (c.url.includes('?') ? '&' : '?') + 'version=1', { cache: 'no-store' }); const j = await r.json(); return j.version || 0; } catch (e) { return null; }
  }
  // Copies de secours (script 18 ou plus)
  async function secours() {
    const c = lireConf(); if (!c) return null;
    try { const r = await fetch(adresse(c.url, c.cle, c.joueur) + '&secours=1', { cache: 'no-store' }); const j = await r.json(); return j.ok && Array.isArray(j.secours) ? j.secours : null; } catch (e) { return null; }
  }
  async function restaurer(date) {
    const c = lireConf(); if (!c) return null;
    try { const r = await fetch(adresse(c.url, c.cle, c.joueur) + '&restaurer=' + encodeURIComponent(date), { cache: 'no-store' }); const j = await r.json(); return j.ok ? j.donnees : null; } catch (e) { return null; }
  }

  racine.Sync = { classement, messages, poster, versionScript, secours, restaurer,
    conf: lireConf, configurer: ecrireConf, telecharger, envoyer, tester,
    etat: () => etat, surChangement: f => { surEtat = f; }
  };
})(window);
