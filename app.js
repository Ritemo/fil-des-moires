/* Le Fil des Moires : interface (phase 0 bis). */
(function () {
  'use strict';
  if (window.Emojis) window.Emojis.activer(document.body);
  const SON = window.Son || { coup() {}, jouer() {}, tissage() {}, ambiance() {}, regler() {}, reglages: () => ({}) };
  const VOIX = window.Voix || { dire: () => Promise.resolve(), stop() {}, regler() {}, actif: () => false, disponible: () => false };
  const AMB = { I: 'foret', II: 'ruines', III: 'fils', IV: 'etang', IX: 'etang', X: 'foret', XI: 'etang', XII: 'fils' };
  let ambChapitre = 'foret';
  const majAmbChapitre = ep => { ambChapitre = AMB[ep.chapitre ? ep.chapitre.num : 'IV'] || 'etang'; };
  // Un petit clic sur chaque bouton
  document.addEventListener('click', e => { if (e.target.closest('button, .tuile, .offrande, .option')) SON.jouer('clic'); }, true);
  // Au rafraîchissement, le navigateur restaure l'ancienne position de défilement : on la remet à zéro
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  // Hauteur réellement visible (certains Android comptent la barre de navigation dans 100vh / 100dvh)
  const majHauteur = () => document.documentElement.style.setProperty('--hauteur', (window.visualViewport ? window.visualViewport.height : window.innerHeight) + 'px');
  majHauteur();
  window.addEventListener('resize', majHauteur);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', majHauteur);
  window.addEventListener('pageshow', majHauteur);
  const M = window.Moteur, D = window.Donnees, T = window.Tapisserie, S = window.Sync, P = window.Progression, E = window.Epreuves, C = window.Chant1, C2 = window.Chant2, C3 = window.Chant3, A = window.Activites;
  const $ = id => document.getElementById(id);

  // ---------- Stockage (protégé : peut être indisponible) ----------
  const stock = {
    lire(cle, defaut) { try { const v = localStorage.getItem('fdm_' + cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } },
    ecrire(cle, v) { try { localStorage.setItem('fdm_' + cle, JSON.stringify(v)); } catch (e) { /* rien */ } }
  };
  const aujourdhui = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const profilVide = () => ({ joursJoues: 0, rangs: [], derniereDate: null, clotho: 'auto', vus: {}, compagnons: ['errant'] });
  // Complète un profil ancien (compagnons déjà rencontrés d'après les jours joués)
  // Calage du 16 novembre 2026 : la phase de test est finie. Une partie avancée au-delà du jour 3 est ramenée
  // à « Hydre vaincue le 16 novembre » : le jour 4 commence le lendemain. Les cartes et niveaux gagnés sont gardés.
  let recalee = false;
  // Calage du 16/11/2026 (retour au jour 3) : appliqué une seule fois à l'époque. Désactivé : une partie
  // recommencée après cette date n'avait pas le drapeau calage1 et était renvoyée au jour 3 après le jour 4.
  function caler(p) {
    return;
    p.calage1 = true; recalee = true;
    p.rangs = (p.rangs || []).filter(r => !r.echo && r.jour <= 3);
    p.joursJoues = 3; p.derniereDate = '2026-11-16';
    if (p.histoire) { Object.keys(p.histoire.choix || {}).forEach(k => { if (+k.slice(1) > 3) delete p.histoire.choix[k]; }); p.histoire.sceaux = []; }
    if (p.route) Object.keys(p.route).forEach(k => { if (+k > 3) delete p.route[k]; });
    p.maj = Date.now();
  }
  // Réparation du 19/11/2026 : le jour 4 de Mathieu avait été effacé par l'ancien calage (gains conservés, rang perdu)
  function reparer(p) {
    if (p.reparation1 || p.pseudo !== 'Mathieu' || p.joursJoues !== 3 || p.derniereDate !== '2026-11-16') return;
    const r = p.rangs || [];
    if (r.length !== 3 || (r[2] || {}).date !== '2026-11-18' || !(p.activites && p.activites.oracle && p.activites.oracle.date === '2026-11-19')) return;
    r.push({ jour: 4, date: '2026-11-19', titre: 'Myrtos, le village sans noms', victoire: true, etoiles: 2, couleur: 'airain', motif: '🐐',
      resume: 'Victoire sur les bêtes de Myrtos (rang restauré après un souci de sauvegarde).' });
    p.rangs = r; p.joursJoues = 4; p.derniereDate = '2026-11-19'; p.reparation1 = true; p.maj = Date.now();
    recalee = true;
  }
  // Rattrapage rétroactif (20/11/2026) : les jours manqués avant l'arrivée du rattrapage comptent aussi (2 au maximum)
  function rattrapageInitial(p) {
    if (p.rattrapageInit) return;
    p.rattrapageInit = true;
    const r = (p.rangs || []).filter(x => !x.echo);
    if (!r.length || !p.derniereDate) return;
    const manques = P.ecartJours(r[0].date, p.derniereDate) + 1 - r.length;
    if (manques > 0) { p.rattrapage = Math.min(2, (p.rattrapage || 0) + manques); p.maj = Date.now(); recalee = true; }
  }
  function migrer(p) {
    caler(p);
    reparer(p);
    rattrapageInitial(p);
    P.initialiser(p);
    if (P.ramenerA4(p)) p.maj = Date.now();
    A.initialiser(p);
    try { A.migrerButin(p); } catch (e) { /* le butin attendra */ }
    if (!p.compagnons || (p.compagnons.length === 1 && p.joursJoues >= 2)) p.compagnons = ['errant'].concat(p.joursJoues >= 2 ? ['phaena'] : [], p.joursJoues >= 3 ? ['griffon'] : []);
    return p;
  }
  let profil = migrer(Object.assign(profilVide(), stock.lire('profil', {})));
  // Prochaine épreuve (titre et Présage), lue par le script de sauvegarde pour le rappel du matin
  function noterProchaine() {
    try {
      const d = new Date(); if (profil.derniereDate === aujourdhui()) d.setDate(d.getDate() + 1);
      const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const jour = profil.joursJoues + 1, ep = E.epreuve(jour, date, profil.histoire);
      profil.prochaine = { jour, titre: ep.titre.replace(/^Le Prologue : /, ''), presage: ep.presage || '', nouveau: ep.nouveau || '' };
    } catch (e) { /* le rappel se contentera du numéro du jour */ }
  }
  // Copies sur ce téléphone : avant la première sauvegarde de chaque jour, la partie de la veille est mise de côté (5 jours gardés)
  function copieLocale() {
    const copies = stock.lire('copies', []), auj = aujourdhui();
    if (copies.length && copies[0].date === auj) return;
    const avant = stock.lire('profil', null); if (!avant || !avant.joursJoues || P.validerProfil(avant).length) return;
    copies.unshift({ date: auj, jours: avant.joursJoues, niveau: avant.niveau || 1, rangs: (avant.rangs || []).length, profil: avant });
    stock.ecrire('copies', copies.slice(0, 5));
  }
  let alerteSauvegarde = false, restaurationVoulue = false;
  const sauver = () => {
    noterProchaine();
    try { verifierMonde(); } catch (e) { /* les hauts faits attendront */ }
    // Garde-fou : une partie abîmée (valeur impossible) n'écrase jamais la bonne, ni ici ni sur Drive
    const pb = P.validerProfil(profil);
    if (pb.length) { if (!alerteSauvegarde) { alerteSauvegarde = true; toast('⚠️ Sauvegarde suspendue : anomalie (' + pb.join(', ') + '). Ta dernière bonne partie est conservée.'); } console.warn('Sauvegarde bloquée', pb); return; }
    try { copieLocale(); } catch (e) { /* facultatif */ }
    const precedente = stock.lire('profil', null);
    profil.maj = Date.now(); stock.ecrire('profil', profil);
    // Une partie qui recule de plusieurs jours (remise à zéro accidentelle) n'est pas envoyée sur Drive, sauf restauration voulue
    const recule = precedente && (profil.joursJoues || 0) < (precedente.joursJoues || 0) - 1;
    if (!recule || restaurationVoulue) S.envoyer(profil); else console.warn('Envoi bloqué : la partie recule de', precedente.joursJoues, 'à', profil.joursJoues);
    restaurationVoulue = false;
  };
  let derniereDominante;
  function verifierMonde() {
    if (!profil.activites || typeof A === 'undefined') return;
    A.majDominante(profil);
    const d = profil.histoire && profil.histoire.dominante;
    if (derniereDominante !== undefined && d && d !== derniereDominante) {
      const pe = A.PENCHANTS[d];
      toast(`📏 <b>Lachésis :</b> ton fil penche vers ${pe.emoji} ${pe.nom}. Faveur : ${pe.faveur}.`);
    }
    derniereDominante = d;
    const neufs = A.verifierHautsFaits(profil, aujourdhui());
    if (neufs.length > 2) toast(`🏅 <b>${neufs.length} hauts faits débloqués :</b> ${neufs.map(h => h.nom).join(', ')}. Choisis ton titre dans Codex, Hauts faits.`);
    else neufs.forEach(h => toast(`🏅 <b>Haut fait :</b> ${h.nom}${h.titre ? ' · titre « ' + h.titre + ' »' : ''}`));
  }
  function toast(html) {
    let z = document.getElementById('toasts'); if (!z) { z = document.createElement('div'); z.id = 'toasts'; document.body.appendChild(z); }
    // Un seul message à la fois : les suivants s'ajoutent dessous (3 lignes au plus) et prolongent l'affichage
    let t = z.querySelector('.toast:not(.part)');
    if (t && t.children.length < 3) { t.insertAdjacentHTML('beforeend', '<div>' + html + '</div>'); clearTimeout(t._a); clearTimeout(t._b); }
    else { if (t) t.remove(); t = document.createElement('div'); t.className = 'toast'; t.innerHTML = '<div>' + html + '</div>'; z.appendChild(t); }
    t._a = setTimeout(() => t.classList.add('part'), 4200); t._b = setTimeout(() => t.remove(), 5000);
  }

  // ---------- Sauvegarde commune ----------
  // Au démarrage et quand l'appli revient au premier plan : on prend la version la plus récente.
  async function synchroniser() {
    if (partie) return;
    const distant = await S.telecharger();
    // Garde-fou : une sauvegarde plus avancée (plus de rangs tissés) l'emporte toujours, même si l'autre est plus récente.
    // Un vieil appareil ne peut donc plus écraser la partie (cas du jour 4 effacé le 19/11/2026).
    const avancement = x => ((x && x.rangs) || []).filter(r => !r.echo).length;
    const razLocale = (profil.raz || 0) > ((distant && distant.raz) || 0);   // partie recommencée volontairement ici
    if (distant && distant.maj && !razLocale && (distant.maj > (profil.maj || 0) || avancement(distant) > avancement(profil))) {
      profil = migrer(Object.assign(profilVide(), distant));
      stock.ecrire('profil', profil);
      if (recalee) { recalee = false; S.envoyer(profil, true); }
      if (!partie && $('accueil').classList.contains('actif')) accueil();
    } else if (S.conf() && (!distant || (profil.maj || 0) > (distant.maj || 0)) && (razLocale || avancement(profil) >= avancement(distant))) {
      if (profil.maj) S.envoyer(profil, true);
    }
  }
  const LIBELLES_SYNC = { local: '💾 Sauvegarde sur cet appareil seulement', ok: '☁️ Sauvegarde commune à jour', envoi: '☁️ Envoi en cours...', horsligne: '⚠️ Hors ligne : sauvegarde locale, synchro au retour du réseau', erreur: '⚠️ Sauvegarde commune : clé ou adresse incorrecte' };
  S.surChangement(e => { if ($('etatSync')) $('etatSync').textContent = LIBELLES_SYNC[e]; });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') synchroniser(); });

  let partie = null;
  let enAttente = null;
  let occupe = false;
  let vitesse = window.Cine && Cine.reglages().vitesse === 2 ? 0.5 : 1; // 1 = normal, 0.5 = rapide (mémorisé sur l'appareil)
  const T_ = ms => Math.round(ms * vitesse);

  // ---------- Guidage de Clotho ----------
  // bavarde : tous les conseils + suggestions ; discrète : nouveautés + bouton 💡 ; muette : nouveautés seulement
  function guidage() {
    if (profil.clotho !== 'auto') return profil.clotho;
    const j = partie ? partie.jour : profil.joursJoues + 1;
    return j <= 3 ? 'bavarde' : j <= 10 ? 'discrete' : 'muette';
  }
  const NOUVEAUTES = ['debut', 'garde', 'gloire', 'gloireIntro', 'don', 'collection', 'niveau', 'gardien', 'tapisserie', 'discret', 'intention', 'lierCarte', 'lier', 'lienRate', 'lie', 'choixCrea', 'codex', 'evolution', 'energie', 'prouesseDispo', 'reaction', 'interrompu', 'phase', 'marque', 'combo', 'comboEnnemi', 'renfort', 'chimere'];
  const fileClotho = [];
  function clotho(cle) {
    if (profil.vus[cle]) return;
    if (guidage() !== 'bavarde' && !NOUVEAUTES.includes(cle)) return;
    profil.vus[cle] = true; sauver();
    fileClotho.push(D.CLOTHO[cle]);
    if (!$('clotho').classList.contains('visible')) montrerClotho();
  }
  function montrerClotho() {
    const t = fileClotho.shift();
    if (!t) { $('clotho').classList.remove('visible'); $('voile').classList.remove('visible'); reprendre(); return; }
    $('clothoTexte').textContent = t;
    $('clotho').classList.add('visible'); $('voile').classList.add('visible');
  }
  $('clothoOk').onclick = montrerClotho;
  const bloque = () => $('clotho').classList.contains('visible') || $('modale').classList.contains('visible');
  function reprendre() { if (enAttente && !bloque()) { const f = enAttente; enAttente = null; f(); } }
  // Exécute f après ms, ou dès que Clotho ou le lexique se ferment
  // Minuterie du combat qu'on peut suspendre (une cinématique attend qu'on touche l'écran)
  const Minut = { liste: [], pause: false,
    dans(f, ms) { const o = { f, reste: Math.max(0, ms) }; Minut.liste.push(o); if (!Minut.pause) Minut.armer(o); return o; },
    armer(o) { o.fin = Date.now() + o.reste; o.id = setTimeout(() => { Minut.liste = Minut.liste.filter(x => x !== o); o.f(); }, o.reste); },
    suspendre() { if (Minut.pause) return; Minut.pause = true; const n = Date.now(); Minut.liste.forEach(o => { clearTimeout(o.id); o.reste = Math.max(0, o.fin - n); }); },
    reprendre() { if (!Minut.pause) return; Minut.pause = false; Minut.liste.forEach(o => Minut.armer(o)); }
  };
  function ensuite(f, ms) { Minut.dans(() => { if (bloque()) enAttente = f; else f(); }, T_(ms || 0)); }

  // ---------- Petites aides ----------
  const aff = id => M.AFFINITES[id];
  // Ce à quoi une affinité résiste (coups à ×0,67) : ce contre quoi elle est forte, sauf Lumière et Ombre qui se blessent l'une l'autre sans résister
  const forces = a => (M.FORT_CONTRE[a] || []).filter(x => M.multiplicateur(x, a) < 1);
  const faiblesses = a => Object.keys(M.FORT_CONTRE).filter(k => M.FORT_CONTRE[k].includes(a));
  const listeAff = l => l.length ? l.map(a => aff(a).icone + ' ' + aff(a).nom).join(', ') : 'aucune';
  function resume(c) {
    const p = [c.cout ? '<b>🔹' + c.cout + '</b>' : 'Gratuit'];
    if (c.type === 'attaque') p.push('Puiss. ' + c.puissance + (c.zone ? ' (tous)' : ''));
    if (c.type === 'soin') p.push('Soin ' + c.puissance);
    p.push(M.NOM_POIDS[c.poids || 'normal']);
    return p.join(' · ');
  }
  const ONGLETS = ['tresors', 'collection', 'accueil', 'tapisserie', 'codex'];
  function ecran(id) {
    document.body.dataset.ecran = id;
    document.querySelectorAll('.ecran').forEach(e => e.classList.toggle('actif', e.id === id));
    const onglet = ONGLETS.includes(id) && !(id === 'collection' && modePreparation);
    document.body.classList.toggle('fixe', onglet); document.documentElement.classList.toggle('fixe', onglet);
    SON.ambiance(id === 'combat' ? 'combat' : ambChapitre);
    $('chipsAccueil').style.display = onglet ? 'flex' : 'none';
    document.querySelectorAll('#ongletsBas button').forEach(b => b.classList.toggle('on', b.dataset.onglet === id));
    if (onglet) { majBandeau(); window.scrollTo(0, 0); }
  }
  // Bandeau du haut (niveau, drachmes) et pastilles des onglets
  function majBandeau() {
    $('niveauEquipe').textContent = profil.niveau;
    $('xpAccueil').style.width = Math.round(100 * profil.xp / P.xpPourNiveau(profil.niveau)) + '%';
    $('drachmesAccueil').textContent = profil.drachmes;
    const pastille = (onglet, html) => { const b = document.querySelector(`#ongletsBas [data-onglet="${onglet}"]`); b.querySelectorAll('.pastille, .point').forEach(x => x.remove()); if (html) b.insertAdjacentHTML('beforeend', html); };
    // Peu de pastilles : seulement ce qui attend d'être récupéré (pas de compteur d'activités)
    // Cartes : un point seulement si un personnage de l'équipe a un emplacement vide alors qu'un objet l'attend
    const videsB = window.Butin && profil.activites && profil.activites.butin ? BU().emplacementsVides(profil, porteursEquipe()) : [];
    pastille('collection', videsB.length ? '<span class="point"></span>' : '');
    const d0 = aujourdhui(), tresor = (profil.joursJoues >= 1 && P.offrandeDisponible(profil, d0)) || P.choixEnAttente(profil) || (A.debloquee(profil, 'expedition') && A.expeditionPrete(profil, d0));
    pastille('tresors', tresor ? '<span class="point"></span>' : '');
    const fait = profil.derniereDate === aujourdhui() && !peutEncore();
    pastille('accueil', fait ? '' : '<span class="point"></span>');
  }
  document.querySelectorAll('#ongletsBas button').forEach(b => b.onclick = () => ({
    tresors: ouvrirTresors, collection: () => ouvrirCollection(false), accueil, tapisserie: ouvrirTapisserie, codex: ouvrirCodex
  })[b.dataset.onglet]());

  // ---------- Accueil ----------
  // ---------- « Aujourd'hui » : ce qui reste à faire, en une ligne sur l'accueil ----------
  // Les grands moments entre deux Chants : annonce avant la finale, cinématique après l'Hydre
  function evenementsDuRecit() {
    if ($('modale').classList.contains('visible') || (window.Cinematique && Cinematique.enCours())) return;
    const h = profil.histoire || {}, maia = (h.sceaux || []).includes('maia');
    const campe = (h.sceaux || []).includes('campe');
    if (campe && !profil.vus.transition3 && C3 && window.Cinematique) {
      window.__rangsChantII = profil.rangs.filter(r => r.chant === 'II');
      return Cinematique.jouer(() => { profil.vus.transition3 = true; profil.vus.transition2 = true; sauver(); }, C3.TRANSITION);
    }
    if (maia && !campe && !profil.vus.transition2 && C2 && window.Cinematique) {
      window.__rangsChantI = profil.rangs.filter(r => r.chant !== 'II');
      return Cinematique.jouer(() => { profil.vus.transition2 = true; sauver(); }, C2.TRANSITION);
    }
    // Ouverture de chapitre : une fois par chapitre, Clotho dit où l'on en est, où l'on va, et pourquoi
    if (ouvrirChapitre()) return;
    // Annonce du Chant III, quelques jours avant Campé
    const jc2 = h.debutChant2 ? profil.joursJoues - h.debutChant2 + 31 : 0;
    if (maia && !campe && jc2 >= 56 && !profil.vus.teaser3) {
      profil.vus.teaser3 = true; sauver();
      return ouvrirModale('🌅 À l\'Ouest, la mer chante faux', parole('phaena', "Errant, quand Campé sera tombée, il faudra aller voir la mer. À l'Ouest, les marins ne rentrent plus, et les fileuses des ports tissent des voiles pour rien. Je l'entends d'ici.") +
        '<p class="small">Après la finale (jour 60), le Chant III « Les Îles du Couchant » commencera tout seul : 30 nouveaux jours, la Marée, de nouveaux Gardiens, deux créatures à lier, et une troisième tapisserie.</p>');
    }
    if (!maia && profil.joursJoues >= 26 && !profil.vus.teaser2) {
      profil.vus.teaser2 = true; sauver();
      ouvrirModale('🌋 La montagne fume au Nord', parole('clotho', "Errant, les derniers rangs de ce Chant approchent. Mais regarde vers le Nord : une cendre tiède tombe sur les villages, et des fils y sont tirés vers le bas, sous la roche. Quand l'Hydre sera vaincue, ton chemin continuera là-haut.") +
        '<p class="small">Après la finale (jour 30), le Chant II « La Forge sous la Montagne » commencera tout seul : 30 nouveaux jours, de nouveaux Gardiens, de nouvelles créatures à lier, et une deuxième tapisserie.</p>');
    }
  }
  // ---------- Utile maintenant : ce qui fait vraiment progresser, en un geste ----------
  const porteursEquipe = () => (typeof A !== 'undefined' && profil.activites ? A.porteursDe(profil).filter(dansEquipe) : []);
  function equiperMeilleur() {
    const f = BU().equiperMeilleur(profil, porteursEquipe());
    if (f.length) { SON.jouer('evolue'); sauver(); toast('🎒 ' + f.map(x => porteurEmoji(x.qui) + ' ' + x.objet.emoji + ' ' + x.objet.nom).join('<br>')); }
    else toast('🎒 Ton équipe porte déjà ce que tu as de mieux.');
    majBandeau(); return f.length;
  }
  function utilesMaintenant(opts) {
    opts = opts || {};
    if (typeof A === 'undefined' || !profil.activites || profil.joursJoues < 1) return [];
    const d = aujourdhui(), a = profil.activites, u = [];
    const ch = P.choixEnAttente(profil);
    if (A.debloquee(profil, 'titan')) { const tt = A.totalTitan(profil, d), pal = A.paliersAReclamer(profil, d, tt.total, tt.objectif);
      if (pal.length) u.push({ id: 'titan', emo: '🎁', txt: pal.length + ' palier' + (pal.length > 1 ? 's' : '') + ' du Titan à réclamer (drachmes, matériaux et sang de Titan).', btn: 'Réclamer' }); }
    if (forgePrete() && !profil.chimere) u.push({ id: 'chimere', emo: '🐉', txt: 'Tu as tout pour forger ta Chimère : Échidna peut te conseiller selon ce que tu cherches.', btn: 'L\'Antre' });
    if (profil.creature === P.CHIMERE.id && profil.chimere && kelosDevant()) u.push({ id: 'comparer', emo: '🦅', txt: 'Kelos a grandi au point de dépasser ' + profil.chimere.nom + ' : compare-les, puis forge une nouvelle Chimère ou libère celle-ci (elle rend du sang de Titan).', btn: 'Comparer' });
    if ((profil.liens || []).length >= 2 && !P.renfortLien(profil) && profil.joursJoues >= 4) u.push({ id: 'renfort', emo: '🐾', txt: 'Aucune créature en renfort : elle aiderait sans prendre la place de Kelos.', btn: 'Choisir' });
    if (ch) u.push({ id: 'choix', emo: '✨', txt: ch.type === 'serment' ? 'Un Serment t\'attend : choisis ta récompense de niveau.' : 'Un choix de Voie t\'attend.', btn: 'Choisir' });
    if (window.Butin && a.butin) {
      const v = BU().emplacementsVides(profil, porteursEquipe());
      if (v.length) u.push({ id: 'equiper', emo: '🎒', txt: [...new Set(v.map(x => porteurNom(x.qui)))].join(', ') + ' : ' + v.length + ' emplacement' + (v.length > 1 ? 's' : '') + ' vide' + (v.length > 1 ? 's' : '') + ', et des objets attendent dans ton sac.', btn: 'Équiper le meilleur' });
    }
    const eveil = Object.keys(profil.cartes).filter(id => P.peutEveiller(profil, id)), amel = nbAmeliorables();
    if (amel) u.push({ id: 'cartes', emo: '⬆', txt: amel + ' carte' + (amel > 1 ? 's' : '') + ' peu' + (amel > 1 ? 'vent' : 't') + ' monter de niveau.', btn: 'Voir' });
    else if (eveil.length) u.push({ id: 'cartes', emo: '🌟', txt: eveil.length + ' carte' + (eveil.length > 1 ? 's' : '') + ' au maximum peu' + (eveil.length > 1 ? 'vent' : 't') + ' s\'éveiller (+6 % de puissance par étoile).', btn: 'Voir' });
    if (A.debloquee(profil, 'titan') && !A.titanFait(profil, d) && !(A.etatTitan(profil, d).degats > 0)) u.push({ id: 'titan', emo: '🗿', txt: 'Le Titan de la semaine n\'a pas encore reçu tes coups (des coffres à 50 % et 100 %).', btn: 'Y aller' });
    const m = a.materiaux || {}, tot = Object.values(m).reduce((x, y) => x + y, 0);
    if (window.Butin && profil.activites && profil.activites.butin) { const ni = BU().inutiles(profil, porteursEquipe()).length; if (ni >= 5) u.push({ id: 'bazar', emo: '🏺', txt: ni + ' objets de ton butin ne servent à personne : vends-les au Bazar.', btn: 'Bazar' }); }
    if (!opts.accueil && (tot >= 300 || profil.drachmes >= 600)) u.push({ id: 'surplus', emo: '📦', txt: 'Tes réserves débordent (' + profil.drachmes + ' 🪙, ' + tot + ' matériaux). Éveille tes cartes, ou envoie un colis.', btn: 'Atelier' });
    return u.slice(0, 3);
  }
  // Raccourcis de l'accueil : l'Enclos et l'Antre d'Échidna à portée de pouce
  const forgePrete = () => ((profil.histoire && profil.histoire.sceaux) || []).includes(P.CHIMERE.sceau) && (profil.liens || []).length >= 5 && (profil.sangTitan || 0) >= P.CHIMERE.sang && profil.drachmes >= P.CHIMERE.drachmes;
  function raccourcisHtml() {
    if (profil.joursJoues < 4) return '';
    const n = (profil.liens || []).length, R = P.renfortLien(profil);
    return `<div class="raccourcis">` + (n ? `<button id="rcEnclos">${Ico('enclos', 22)} L'Enclos <span class="small">${n} créature${n > 1 ? 's' : ''}${R ? ' · renfort ' + echapper(R.surnom) : ' · sans renfort'}</span></button>` : '') +
      (((profil.histoire && profil.histoire.sceaux) || []).includes(P.CHIMERE.sceau) ? `<button id="rcAntre" class="${forgePrete() && !profil.chimere ? 'pret' : ''}">${Ico('chimere', 22)} Chimère <span class="small">${profil.chimere ? echapper(profil.chimere.nom) : forgePrete() ? 'prête à forger !' : '🩸 ' + (profil.sangTitan || 0) + '/' + P.CHIMERE.sang}</span></button>` : '') +
      `<button id="rcEntr">${Ico('cible', 22)} Entraînement <span class="small">leçons de combat</span></button></div>`;
  }
  function utileHtml() {
    const u = utilesMaintenant({ accueil: true }); if (!u.length) return '';
    return '<div class="utile"><div class="t">' + Ico('oeil', 15) + 'Utile maintenant</div>' + u.map(x => `<div class="ligneU"><span class="e">${x.emo}</span><span class="tx">${x.txt}</span><button data-utile="${x.id}">${x.btn}</button></div>`).join('') + '</div>';
  }
  function brancherUtile() {
    document.querySelectorAll('[data-utile]').forEach(b => b.onclick = () => {
      SON.jouer('clic');
      const id = b.dataset.utile;
      if (id === 'choix') ouvrirChoix();
      else if (id === 'equiper') { equiperMeilleur(); accueil(); }
      else if (id === 'cartes') { ongletCol = 'errant'; ouvrirCollection(false); }
      else if (id === 'titan') { ouvrirTresors(); ouvrirTitan(); }
      else if (id === 'surplus') { ouvrirTresors(); ouvrirForge(); }
      else if (id === 'chimere') ouvrirAntre({}, accueil);
      else if (id === 'renfort') ouvrirEnclos(accueil);
      else if (id === 'comparer') ouvrirComparateur(accueil);
      else if (id === 'bazar') { ongletBazar = 'vendre'; ouvrirBazar(accueil); }
    });
  }

  // ---------- La trame : quête du chapitre, ouverture de chapitre, « Ce que tu sais » ----------
  const Q = () => window.Quete;
  // L'épreuve que montre l'accueil (celle du jour, ou la dernière si elle est faite)
  function epreuveAccueil() {
    const rattraper = peutEncore(), fait = profil.derniereDate === aujourdhui() && !rattraper;
    const jour = fait ? Math.max(1, profil.joursJoues) : profil.joursJoues + 1;
    return E.epreuve(jour, aujourdhui(), profil.histoire);
  }
  const chantEp = ep => ep.chant || 'I';
  const jcEp = ep => ep.jc || ep.jour;
  // Le prochain Gardien du chapitre : dans combien de jours, et lequel
  function prochainCap(ep) {
    if (!ep.chapitre) return null;
    const fin = ep.chapitre.fin, jc = jcEp(ep);
    for (let k = 0; jc + k <= fin && k <= 10; k++) {
      const e2 = k ? E.epreuve(ep.jour + k, aujourdhui(), profil.histoire) : ep;
      const g = (e2.rencontres || []).flatMap(r => r.ennemis).map(id => D.ENNEMIS[id]).find(x => x && x.gardien);
      if (g) return { dans: k, g, final: !!e2.final };
    }
    return null;
  }
  function queteHtml(ep, voyage) {
    if (!Q() || !ep.chapitre) return '';
    const ch = Q().CHAPITRES[ep.chapitre.num]; if (!ch) return '';
    const cap = prochainCap(ep), fait = profil.derniereDate === aujourdhui();
    const capTxt = !cap ? '' : cap.dans === 0 ? `${cap.g.emoji} Aujourd'hui : ${cap.final ? 'la finale du Chant' : 'le Gardien du chapitre'}, ${cap.g.nom}`
      : `${cap.g.emoji} ${cap.final ? 'Finale du Chant' : 'Gardien du chapitre'} dans ${cap.dans} jour${cap.dans > 1 ? 's' : ''} : ${cap.g.nom}`;
    const n = indicesConnus().length;
    return `<div class="quete"><div class="t">${Ico('fil', 15)}Ta quête <span>· Chant ${chantEp(ep)}, chapitre ${ep.chapitre.num}</span></div>
      <div class="obj">${ch.objectif}</div>${voyage || ''}${capTxt && !(fait && cap && cap.dans === 0) ? `<div class="cap">${capTxt}</div>` : ''}
      <div class="liens"><button class="lien" id="voirSais">📖 Ce que tu sais (${n})</button><button class="lien" id="voirChap">↺ Le chapitre</button></div></div>`;
  }
  // Les indices des jours déjà tissés, du plus récent au plus ancien
  function indicesConnus() {
    if (!Q()) return [];
    const vus = new Set();
    profil.rangs.filter(r => !r.echo).forEach(r => vus.add(r.chant === 'II' || r.chant === 'III' ? r.jc : r.jour <= 30 ? r.jour : null));
    return [...vus].filter(jc => jc && Q().INDICES[jc]).sort((a, b) => b - a).map(jc => ({ jc, texte: Q().INDICES[jc] }));
  }
  function ouvrirSais() {
    const liste = indicesConnus(), chants = [...new Set(liste.map(x => Q().chantDu(x.jc)))];
    const chapDe = jc => (jc > 60 ? C3.chapitreDu(jc) : jc > 30 ? C2.chapitreDu(jc) : C.chapitreDu(jc));
    let html = '<p class="small">Ce que tu as appris, jour après jour. Les plus récents en premier.</p>', chapPrec = null;
    chants.forEach(c => {
      html += `<div class="sousTitre">Chant ${c}</div><p class="small"><i>${Q().CHANTS[c]}</i></p>`;
      liste.filter(x => Q().chantDu(x.jc) === c).forEach(x => { const ch = chapDe(x.jc);
        if (ch && ch.num !== chapPrec) { chapPrec = ch.num; html += `<div class="chroChap">Chapitre ${ch.num} : ${ch.titre}</div>`; }
        html += `<div class="indice"><span class="j">Jour ${x.jc > 60 ? x.jc - 60 : x.jc > 30 ? x.jc - 30 : x.jc}</span> ${x.texte}</div>`; });
    });
    if (!liste.length) html += '<p>Ta première épreuve t\'apprendra quelque chose.</p>';
    ouvrirModale('📖 Ce que tu sais', html);
  }
  // Fin du chapitre précédent : ce que l'Errant a tenu (ou pas), pour relier les chapitres
  const ORDRE_CHAP = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function bilanChapitre(num) {
    const ch = [].concat(C.CHAPITRES, C2 ? C2.CHAPITRES : [], C3 ? C3.CHAPITRES : []).find(c => c.num === num); if (!ch) return null;
    const jcR = r => (r.chant === 'II' || r.chant === 'III' ? r.jc : r.jour);
    const jours = {};
    profil.rangs.filter(r => !r.echo && jcR(r) >= ch.debut && jcR(r) <= ch.fin).forEach(r => { const k = jcR(r); jours[k] = jours[k] || r.victoire; });
    const n = Object.keys(jours).length, g = Object.values(jours).filter(Boolean).length;
    return n ? { ch, n, g, tenu: g >= Math.ceil(n * 2 / 3) } : null;
  }
  function finChapitrePrecedent(num) {
    const i = ORDRE_CHAP.indexOf(num); if (i < 1 || !window.Recit) return '';
    const b = bilanChapitre(ORDRE_CHAP[i - 1]); if (!b) return '';
    const f = Recit.FINS_CHAPITRE[b.ch.num]; if (!f) return '';
    return `<div class="finChap"><div class="chroChap">Fin du chapitre ${b.ch.num} : ${b.ch.titre} · ${b.g} jour${b.g > 1 ? 's' : ''} tenu${b.g > 1 ? 's' : ''} sur ${b.n}</div><div class="sceneModale">${repliqueHtml(b.tenu ? f.tenu : f.fragile)}</div></div>`;
  }
  // Page d'ouverture d'un chapitre (montrée une fois, et à la demande)
  function pageChapitre(ep) {
    const ch = Q() && ep.chapitre && Q().CHAPITRES[ep.chapitre.num]; if (!ch) return false;
    const debutChant = ep.chapitre.num === 'I' || ep.chapitre.num === 'V' || ep.chapitre.num === 'IX';
    ouvrirModale('Chapitre ' + ep.chapitre.num + ' : ' + ep.chapitre.titre, finChapitrePrecedent(ep.chapitre.num) + (debutChant ? `<p class="small"><i>${Q().CHANTS[chantEp(ep)]}</i></p>` : '') +
      `<div class="sceneModale">${ch.ouverture.map(repliqueHtml).join('')}</div><div class="quete"><div class="t">🧵 Ta quête</div><div class="obj">${ch.objectif}</div></div>`);
    return true;
  }
  function ouvrirChapitre() {
    if (!Q() || profil.joursJoues < 1) return false;   // au tout début, l'introduction suffit
    const ep = epreuveAccueil(); if (!ep.chapitre) return false;
    profil.vus.chapitres = profil.vus.chapitres || [];
    if (profil.vus.chapitres.includes(ep.chapitre.num)) return false;
    profil.vus.chapitres.push(ep.chapitre.num); sauver();
    if (window.Interlude) {
      const ch = Q().CHAPITRES[ep.chapitre.num], i = ORDRE_CHAP.indexOf(ep.chapitre.num), b = i > 0 && bilanChapitre(ORDRE_CHAP[i - 1]);
      const f = b && window.Recit && Recit.FINS_CHAPITRE[b.ch.num];
      Interlude.jouer(Interlude.chapitre({ num: ep.chapitre.num, titre: ep.chapitre.titre, chant: chantEp(ep), fin: f ? (b.tenu ? f.tenu : f.fragile) : null, bilan: b ? `Fin du chapitre ${b.ch.num} · ${b.g} jour${b.g > 1 ? 's' : ''} tenu${b.g > 1 ? 's' : ''} sur ${b.n}` : '', ouverture: ch ? ch.ouverture : [], objectif: ch && ch.objectif }));
      return true;
    }
    return pageChapitre(ep);
  }
  // « Demain… » : l'épreuve suivante, pour relier les jours
  function demainHtml(jour) {
    try {
      const d = new Date(); d.setDate(d.getDate() + 1);
      const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const ep = E.epreuve(jour + 1, date, profil.histoire);
      return `<div class="parchemin demain"><b>Demain, jour ${jour + 1} : ${ep.titre.replace(/^Le Prologue : /, '')}</b><br><i>${ep.presage}</i></div>`;
    } catch (e) { return ''; }
  }

  // Une journée légère : l'épreuve est le seul rendez-vous. On ne montre que ce qui attend vraiment (une récompense, un message),
  // pas la liste des activités : l'Agora est un bonus, pas une liste de corvées.
  function listeAujourdhui() {
    const d = aujourdhui(), el = $('aujourdhui'); if (!el) return;
    const items = [];
    const fait = profil.derniereDate === d && !peutEncore();
    if (!fait) items.push({ id: 'epreuve', emo: '⚔️', nom: peutEncore() ? 'Rattrapage' : 'Épreuve' });
    if (profil.joursJoues >= 1 && P.offrandeDisponible(profil, d)) items.push({ id: 'offrande', emo: '🏺', nom: 'Offrande' });
    if (typeof A !== 'undefined' && profil.activites && A.debloquee(profil, 'expedition') && A.expeditionPrete(profil, d)) items.push({ id: 'expedition', emo: '🗺️', nom: 'Expédition de retour', info: '🎁' });
    if (typeof A !== 'undefined' && profil.activites && autresDefi && autresDefi.length) {
      const df = A.etatDefi(profil, d, autresDefi);
      if (df.ok && !df.pris) items.push({ id: 'defi', emo: df.emoji, nom: 'Défi réussi : récompense à réclamer', info: '🎁' });
    }
    const nMsg = typeof corbeau !== 'undefined' && S.conf() ? corbeau.liste.filter(m => m.de !== moiCorbeau() && m.t > luCorbeau() && m.type !== 'reaction').length : 0;
    if (nMsg) items.push({ id: 'corbeau', emo: '🐦‍⬛', nom: nMsg + ' message' + (nMsg > 1 ? 's' : ''), info: nMsg });
    el.innerHTML = items.length ? `<span class="titreAuj">${fait ? 'À récupérer' : 'Aujourd\'hui'}</span>` + items.map(x => `<button class="puceAuj" data-auj="${x.id}" title="${x.nom}"><span>${x.emo}</span>${x.info ? '<i class="info">' + x.info + '</i>' : ''}</button>`).join('')
      : `<span class="titreAuj">✓ Journée faite · le reste est en bonus</span>`;
    el.querySelectorAll('[data-auj]').forEach(b => b.onclick = () => {
      const id = b.dataset.auj; SON.jouer('clic');
      if (id === 'epreuve') { if (!b.classList.contains('fait')) $('btnJouer').click(); return; }
      if (id === 'corbeau') return ouvrirCorbeau();
      ouvrirTresors();
      if (id === 'offrande') { if (P.offrandeDisponible(profil, d)) ouvrirAmphore(); return; }
      if (id === 'defi') { toast(b.title); document.querySelector('[data-onglet=tresors]').click(); return; }
      const t = document.querySelector('[data-act=' + id + ']'); if (t) t.click();
    });
  }
  // Une fois : présentation du butin (qui remplace le barda) avec les trois coffres de bienvenue
  function annoncerButin(essai) {
    const a = profil.activites, b = a && a.butin;
    if (!b || a.butinVu || !$('accueil').classList.contains('actif')) return;
    if ($('modale').classList.contains('visible')) { if ((essai || 0) < 5) setTimeout(() => annoncerButin((essai || 0) + 1), 2500); return; }
    a.butinVu = true; sauver();
    ouvrirModale('🎁 Nouveau : le butin', `<p>Chaque personnage porte désormais <b>trois objets</b> : son talisman (forgé), une <b>arme</b> et une <b>parure</b>, trouvées dans des coffres.</p>
      <p class="small">Un coffre à chaque épreuve gagnée (plus d'étoiles, meilleures chances), à chaque victoire dans l'Arène, à 50 % et 100 % du Titan. Cinq raretés : commun, peu commun, rare, épique, légendaire (un objet unique par héros). Au moins un épique tous les ${BU().GARANTIE_EPIQUE} coffres. Ce qui ne sert pas se vend.</p>
      <p>Pour commencer, trois coffres :</p>` + b.sac.slice(0, 3).map(o => objetHtml(o)).join('') + '<p class="small">Tout se range dans Cartes, onglet 🎒 Équipement.</p>');
    brancherSac($('lexiqueCorps'), () => $('modale').classList.remove('visible'));
  }
  // Le fil du voyage : les jours autour d'aujourd'hui, et le prochain Gardien
  function gardienDuJour(j) {
    try { const ep = E.epreuve(j, aujourdhui(), profil.histoire), r = ep.rencontres[ep.rencontres.length - 1];
      const id = r.ennemis.map(x => x.id || x).find(id => D.ENNEMIS[id] && D.ENNEMIS[id].gardien); return id ? D.ENNEMIS[id] : null; } catch (e) { return null; }
  }
  function prochainGardien() {
    const j0 = profil.joursJoues + 1;
    for (let j = j0; j <= j0 + 25; j++) { const g = gardienDuJour(j); if (g) return g; }
    return null;
  }
  function voyageHtml(jour, fait, sansTexte) {
    if (profil.joursJoues < 2) return '';
    const cases = [];
    for (let j = Math.max(1, jour - 3); j <= jour + 5; j++) {
      const rg = profil.rangs.find(r => r.jour === j && !r.echo), g = gardienDuJour(j);
      const cls = j === jour ? (fait ? 'auj fait' : 'auj') : rg ? (rg.victoire ? 'fait' : 'rate') : '';
      cases.push(`<div class="vc ${cls} ${g ? 'g' : ''}" title="Jour ${j}${g ? ' · ' + g.nom : ''}"><span>${g ? g.emoji : rg ? (rg.victoire ? '✓' : '✕') : '·'}</span><small>${j}</small></div>`);
    }
    let prochain = null;
    for (let j = fait ? jour + 1 : jour; j <= jour + 20 && !prochain; j++) { const g = gardienDuJour(j); if (g) prochain = { g, j }; }
    const dans = prochain ? prochain.j - jour : 0;
    const txt = prochain ? (prochain.j === jour && !fait ? `👑 Aujourd'hui : ${prochain.g.emoji} ${prochain.g.nom}` : `👑 Prochain Gardien : ${prochain.g.emoji} ${prochain.g.nom}, dans ${dans} jour${dans > 1 ? 's' : ''}`) : '';
    return `<div class="voyage"><div class="vl">${cases.join('<i></i>')}</div>${txt && !sansTexte ? `<div class="small vt">${txt}</div>` : ''}</div>`;
  }
  function accueil() {
    ecran('accueil');
    partie = null;
    setTimeout(listeAujourdhui, 0);
    setTimeout(evenementsDuRecit, 400);
    setTimeout(chargerAutresAccueil, 3000);
    setTimeout(annoncerButin, 900);
    const rattraper = peutEncore();
    const fait = profil.derniereDate === aujourdhui() && !rattraper;
    const jour = fait ? Math.max(1, profil.joursJoues) : profil.joursJoues + 1;
    const ep = E.epreuve(jour, aujourdhui(), profil.histoire);
    $('mode').textContent = '';
    $('titreEpreuve').textContent = 'Jour ' + jour + ' · ' + ep.titre;
    $('dateJour').textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    $('presage').textContent = ep.presage;
    const enj = window.Recit && Recit.enjeu(jcEp(ep));
    $('enjeuJour').innerHTML = enj ? '<b>' + Ico('cible', 15) + ' Enjeu :</b> ' + enj : '';
    $('enjeuJour').style.display = enj ? 'block' : 'none';
    $('nouveau').textContent = '✨ ' + (ep.nouveau || '');
    $('nouveau').style.display = fait || !ep.nouveau ? 'none' : 'block';
    $('chapitreAccueil').textContent = nomChapitre(ep);
    majAmbChapitre(ep); SON.ambiance(ambChapitre);
    $('vignette').innerHTML = vignetteSvg(ep, fait);
    $('btnJouer').style.display = fait ? 'none' : 'block';
    $('btnJouer').textContent = rattraper ? 'Rattraper un jour : jour ' + jour : 'Commencer l\'épreuve';
    // Du retard : on peut jouer en express (l'histoire du jour, puis la dernière rencontre seulement)
    $('btnExpress').style.display = !fait && enRetard() && ep.rencontres.length > 1 ? 'block' : 'none';
    $('btnExpress').innerHTML = Ico('eclair') + ' Express<span class="small">l\'histoire du jour et sa dernière rencontre · 2 ★ au plus</span>';
    $('btnEcho').style.display = 'none'; // l'Entraînement est désormais dans les raccourcis
    const dernier = profil.rangs[profil.rangs.length - 1];
    const resteJour = MAX_PAR_JOUR - jouesAujourdhui();
    $('etatJour').textContent = rattraper && (profil.rattrapage || 0) > 0 ? '🧵 Tu as manqué ' + (profil.rattrapage > 1 ? 'des jours' : 'un jour') + ' : tu peux rattraper ' + profil.rattrapage + ' épreuve' + (profil.rattrapage > 1 ? 's' : '') + ' en plus aujourd\'hui ou plus tard.'
      : rattraper ? '🧵 Tu as ' + retardAutre() + ' jour' + (retardAutre() > 1 ? 's' : '') + ' de retard sur l\'autre joueur : tu peux jouer jusqu\'à ' + MAX_PAR_JOUR + ' épreuves par jour pour le rattraper (encore ' + Math.min(resteJour, retardAutre()) + ' aujourd\'hui).'
      : fait && dernier ? 'Épreuve du jour terminée : ' + (dernier.victoire ? 'victoire ' + '★'.repeat(dernier.etoiles) : 'défaite') + '. Nouvelle épreuve demain.' : '';
    $('reglageClotho').value = profil.clotho;
    // Précédemment
    const hier = profil.rangs[profil.rangs.length - (fait ? 2 : 1)];
    $('precedemment').innerHTML = hier ? `<details><summary>Le récit jusqu'ici</summary><b>Jour ${hier.jour}</b> : ${hier.recit || hier.resume}</details>` : '';
    $('precedemment').style.display = hier ? 'block' : 'none';
    // Aperçu : les rencontres du jour (les ennemis jamais vus restent des silhouettes)
    const vu = id => profil.codex[id] && profil.codex[id].vu;
    $('utileAccueil').innerHTML = utileHtml(); brancherUtile();
    $('voyageAccueil').innerHTML = ''; // la frise du voyage vit désormais dans l'encart « Ta quête »
    $('raccourcis').innerHTML = raccourcisHtml();
    if ($('rcEnclos')) $('rcEnclos').onclick = () => { SON.jouer('page'); ouvrirEnclos(accueil); };
    if ($('rcAntre')) $('rcAntre').onclick = () => { SON.jouer('page'); ouvrirAntre({}, accueil); };
    if ($('rcEntr')) $('rcEntr').onclick = () => { SON.jouer('page'); ouvrirEntrainement(); };
    $('queteAccueil').innerHTML = queteHtml(ep, voyageHtml(jour, fait, true)) || voyageHtml(jour, fait);
    if ($('voirSais')) $('voirSais').onclick = () => { SON.jouer('page'); ouvrirSais(); };
    if ($('voirChap')) $('voirChap').onclick = () => { SON.jouer('page'); pageChapitre(ep); };
    $('demainAccueil').innerHTML = fait && !rattraper ? demainHtml(jour) : '';
    $('apercuJour').innerHTML = fait ? '' : '<div class="titre">Ce qui t\'attend</div><div class="ligs">' + ep.rencontres.map((r, k) => {
      const g = r.ennemis.some(id => D.ENNEMIS[id].gardien);
      return `<div class="lig${g ? ' g' : ''}"><small>${g ? '👑 Gardien' : 'Rencontre ' + (k + 1)}</small><span>${r.ennemis.map(id => vu(id) ? D.ENNEMIS[id].emoji : '❔').join('')}</span></div>`;
    }).join('') + '</div>';
  }

  // ---------- Vignette illustrée de l'épreuve (SVG, selon le chapitre) ----------
  const PAYSAGES = {
    I: { ciel: ['#f4b26a', '#8a3f2c'], loin: '#7a3a24', pres: '#3a1e14', astre: '#ffe1a0', deco: 'foret' },
    II: { ciel: ['#b9c9d6', '#45566c'], loin: '#5f6f7e', pres: '#2c3640', astre: '#f4f1e4', deco: 'ruines' },
    III: { ciel: ['#c39be0', '#33204e'], loin: '#5a3c74', pres: '#22162e', astre: '#ffd27a', deco: 'fils' },
    IV: { ciel: ['#33426a', '#0c1222'], loin: '#1e2a44', pres: '#0d1424', astre: '#f2f0dc', deco: 'etang' },
    V: { ciel: ['#9a8a80', '#3a302c'], loin: '#5a4c46', pres: '#2a221e', astre: '#ffb070', deco: 'ruines' },
    VI: { ciel: ['#e0763a', '#3a1408'], loin: '#6a2a14', pres: '#2a0e06', astre: '#ffd27a', deco: 'ruines' },
    VII: { ciel: ['#d24a1c', '#200806'], loin: '#5a1a0c', pres: '#1a0604', astre: '#ffb040', deco: 'fils' },
    VIII: { ciel: ['#3a2a44', '#08040c'], loin: '#22162a', pres: '#0a060e', astre: '#c890ff', deco: 'etang' },
    IX: { ciel: ['#f0a868', '#4a6a8a'], loin: '#3a5a72', pres: '#1a3044', astre: '#ffe1a0', deco: 'etang' },
    X: { ciel: ['#c8d890', '#3a5a3a'], loin: '#3a5a3a', pres: '#1a2a18', astre: '#fff0b0', deco: 'foret' },
    XI: { ciel: ['#6a7a8a', '#1a2430'], loin: '#3a4650', pres: '#121a22', astre: '#e8eef2', deco: 'etang' },
    XII: { ciel: ['#e8784a', '#2a1440'], loin: '#3a2448', pres: '#140a1e', astre: '#fff6d0', deco: 'fils' }
  };
  // Décors : peintures du domaine public (Wikimedia Commons), une par chapitre
  const DECORS = { I: 'foret', II: 'ruines', III: 'fils', IV: 'etang', V: 'cendres', VI: 'forge', VII: 'lave', VIII: 'tartare', IX: 'port', X: 'circe', XI: 'ecueils', XII: 'phare' };
  function decorDe(ep, jour) {
    if (ep && ep.chapitre && DECORS[ep.chapitre.num]) return 'art/decor/' + DECORS[ep.chapitre.num] + '.jpg';
    return 'art/decor/' + ['foret', 'ruines', 'fils', 'etang'][((jour || 1) - 1) % 4] + '.jpg';
  }
  function vignetteSvg(ep, fait) {
    const P_ = PAYSAGES[ep.chapitre ? ep.chapitre.num : 'IV'] || PAYSAGES.IV;
    const fond = decorDe(ep, ep.jour);
    const h = (a, b) => { let x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
    let deco = '';
    if (P_.deco === 'foret') {
      for (let i = 0; i < 9; i++) { const x = 20 + i * 40 + h(i, 1) * 14, t = 46 + h(i, 2) * 30; deco += `<rect x="${x - 2}" y="${150 - t * 0.35}" width="4" height="${t * 0.4}" fill="#2a140c"/><circle cx="${x}" cy="${150 - t * 0.55}" r="${t * 0.32}" fill="${['#b2481e', '#d0782a', '#8a2f16'][i % 3]}" opacity=".9"/>`; }
      for (let i = 0; i < 8; i++) deco += `<circle class="feuille" style="animation-delay:${(h(i, 3) * 6).toFixed(1)}s" cx="${h(i, 4) * 360}" cy="-6" r="2.4" fill="#e08a3a"/>`;
    } else if (P_.deco === 'ruines') {
      [[40, 70], [86, 46], [250, 76], [300, 30], [336, 58]].forEach(([x, t], i) => { deco += `<rect x="${x}" y="${150 - t}" width="14" height="${t}" fill="#e9e4d4" opacity=".85"/><rect x="${x - 3}" y="${150 - t}" width="20" height="5" fill="#d8d2c0"/>${i % 2 ? '' : `<path d="M${x} ${150 - t} l7 -6 l7 6z" fill="#cfc8b4"/>`}`; });
      deco += '<path d="M120 150 q40 -60 80 0" stroke="#e9e4d4" stroke-width="9" fill="none" opacity=".7"/>';
    } else if (P_.deco === 'fils') {
      for (let i = 0; i < 7; i++) deco += `<line class="filtombe" style="animation-delay:${(h(i, 5) * 5).toFixed(1)}s" x1="${30 + i * 50}" y1="-40" x2="${36 + i * 50}" y2="0" stroke="#f2c96a" stroke-width="1.6"/>`;
      for (let i = 0; i < 5; i++) deco += `<circle cx="${60 + i * 60}" cy="${132 - h(i, 6) * 10}" r="${18 + h(i, 7) * 12}" fill="#4a3060" opacity=".5"/>`;
    } else {
      deco += '<ellipse cx="180" cy="168" rx="190" ry="22" fill="#0a1830"/>';
      for (let i = 0; i < 6; i++) deco += `<rect class="reflet" style="animation-delay:${i * 0.5}s" x="${150 + h(i, 8) * 70}" y="${160 + i * 3}" width="${16 + h(i, 9) * 20}" height="1.5" fill="#e8e6d0" opacity=".5"/>`;
      for (let i = 0; i < 12; i++) { const x = h(i, 10) * 360; deco += `<path d="M${x} 170 q2 -18 ${(h(i, 11) - 0.5) * 8} -30" stroke="#22381e" stroke-width="2" fill="none"/>`; }
    }
    const etoiles = Array.from({ length: 14 }, (_, i) => `<circle class="scint" style="animation-delay:${(h(i, 12) * 3).toFixed(1)}s" cx="${h(i, 13) * 360}" cy="${h(i, 14) * 70}" r="${0.8 + h(i, 15)}" fill="#fff6d8"/>`).join('');
    // L'équipe à gauche, les ennemis du jour à droite (silhouettes pour ceux jamais vus)
    const equipe = ['errant'].concat(ep.equipe && ep.equipe.phaena === undefined ? [] : ['phaena'], [profil.creature || 'griffon'])
      .map(id => (D.HEROS.concat(D.CREATURES).find(x => x.id === id) || {}).emoji).filter(Boolean);
    const ids = [...new Set(ep.rencontres.flatMap(r => r.ennemis))];
    const gardien = ids.find(id => D.ENNEMIS[id].gardien);
    const vus = id => profil.codex[id] && profil.codex[id].vu;
    // Un emoji dans le SVG : image 3D si disponible, sinon texte
    const emo = (e, x, y, t, attrs) => { const s = window.Emojis && window.Emojis.src(e);
      return s ? `<image href="${s}" x="${x - t / 2}" y="${y - t * 0.88}" width="${t}" height="${t}" ${attrs || ''}/>` : `<text x="${x}" y="${y}" font-size="${t}" text-anchor="middle" ${attrs || ''}>${e}</text>`; };
    const ennemi = (id, x, y, t, k) => emo(D.ENNEMIS[id].emoji, x, y, t, `class="flotte" style="animation-delay:${k * 0.4}s" ${vus(id) ? '' : 'filter="url(#ombre)" opacity=".85"'}`);
    const foes = gardien ? ennemi(gardien, 262, 150, 74, 0) + ids.filter(i => i !== gardien).slice(0, 2).map((id, k) => ennemi(id, 205 + k * 105, 168, 28, k + 1)).join('')
      : ids.slice(0, 3).map((id, k) => ennemi(id, 214 + k * 44, 150 + (k % 2) * 12, 38, k)).join('');
    return `<svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P_.ciel[1]}"/><stop offset="1" stop-color="${P_.ciel[0]}"/></linearGradient>
        <filter id="ombre"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 1 0"/></filter>
        <radialGradient id="halo"><stop offset="0" stop-color="${P_.astre}" stop-opacity=".9"/><stop offset="1" stop-color="${P_.astre}" stop-opacity="0"/></radialGradient></defs>
      <rect width="360" height="190" fill="url(#ciel)"/>
      <image href="${fond}" width="360" height="190" preserveAspectRatio="xMidYMid slice"/>
      <linearGradient id="sol" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>
      <rect width="360" height="190" fill="url(#sol)"/>
      <path d="M0 168 Q90 156 180 166 T360 162 V190 H0Z" fill="${P_.pres}" opacity=".55"/>
      ${foes}
      ${equipe.map((e, k) => emo(e, 64 + k * 42, 170 - (k % 2) * 5, 36)).join('')}
      ${fait ? '<rect width="360" height="190" fill="#000" opacity=".35"/><text x="180" y="104" font-size="20" text-anchor="middle" fill="#f6ead2" font-family="Georgia">Épreuve accomplie</text>' : ''}
    </svg>`;
  }

  // ======================================================================
  // ---------- Agora : activités du jour (Oracle, Forge, Arène, Expéditions, Titan) ----------
  // ======================================================================
  const INTROS = {
    oracle: "Chaque jour, la Pythie pose une énigme sur les mythes grecs. La même pour tous les tisserands : comparez vos réponses ! Une bonne réponse rapporte 20 drachmes et un éclat d'oracle, utile à la Forge. Cinq bonnes réponses d'affilée : un éclat de plus.",
    forge: "Héphaïstos forge des talismans avec tes matériaux (airain, bois d'olivier, laine sacrée, éclats d'oracle, perles). Chaque héros en porte un (l'Errant, Phaéna et ta créature) : il renforce son porteur, dans les épreuves comme dans l'Arène et contre le Titan. Chaque talisman a trois niveaux.",
    arene: "Une fois par jour, affronte l'ombre d'un autre tisserand (son équipe, ses cartes et ses talismans, pilotés par l'ordinateur) ou l'un des deux champions du jour, des personnages du récit. Une victoire rapporte 30 trophées et 25 drachmes, une défaite en coûte 10. Les trophées font monter de ligue.",
    expedition: "Envoie tes créatures explorer les lieux déjà traversés : jusqu'à trois en même temps, pour 2, 4 ou 8 heures. Plus l'expédition est longue, plus le butin est riche. Si l'affinité de la créature est celle du lieu, elle trouve davantage. Chaque jour, un lieu est à l'honneur (⭐) : butin doublé, et une perle au retour d'une longue expédition. Reviens les récolter dans la journée !",
    labyrinthe: "Sous l'Agora, un labyrinthe rejoue les échos de tes combats passés. Descends de salle en salle : tes PV se gardent, et après chaque salle tu choisis un bienfait. Tu peux recommencer autant que tu veux ; seule ta meilleure profondeur du jour est récompensée, et comparée à celle des autres tisserands.",
    astragales: "Hermès adore les osselets. Mise 10 drachmes, lance quatre astragales, et fais mieux que lui. Dix parties par jour, pas plus : « Je ne veux pas te ruiner, mortel. Pas tout de suite. »",
    marchand: "Chaque lundi, Hermès déballe quatre articles : matériaux, cartes, Fils de réserve, et parfois un fragment de tapisserie. Chacun ne s'achète qu'une fois dans la semaine. Les drachmes que tu gagnes trouvent enfin preneur.",
    titan: "Chaque semaine, un Titan se réveille. Tous les tisserands le combattent ensemble : un assaut par jour, de " + A.ACTIONS_TITAN + " actions, et vos dégâts s'additionnent. À 25, 50, 75 et 100 % de l'objectif, chacun réclame sa récompense. Le Titan change le lundi."
  };
  const matHtml = (m, filtre) => Object.keys(A.MATERIAUX).filter(k => !filtre || m[k]).map(k => `<span class="puce">${A.MATERIAUX[k].emoji} ${filtre ? '+' : ''}${m[k] || 0}${filtre ? ' ' + A.MATERIAUX[k].nom.toLowerCase() : ''}</span>`).join('');
  function ouvrirModale(titre, html) { $('titreModale').textContent = titre; $('onglets').innerHTML = ''; $('lexiqueCorps').innerHTML = html; $('lexiqueCorps').scrollTop = 0; $('modale').classList.add('visible'); }
  // Les trois Moires se partagent le monde : Clotho file (épreuves, liens), Lachésis mesure (Oracle, Arène, Titan, hauts faits), Atropos coupe
  const VOIX_ACT = { oracle: 'lachesis', arene: 'lachesis', titan: 'lachesis', expedition: 'clotho', forge: 'clotho', marchand: 'hermes', labyrinthe: 'lachesis', astragales: 'hermes' };
  const parole = (qui, texte) => { const pe = C.PERSOS[qui] || C.PERSOS.clotho; return `<div class="parchemin"><b>${pe.emoji} ${pe.nom} :</b> ${texte}</div>`; };
  function introAct(id) {
    if (profil.vus['act_' + id]) return `<details class="explic"><summary>Comment ça marche ?</summary><p>${INTROS[id]}</p></details>`;
    profil.vus['act_' + id] = true; sauver();
    return parole(VOIX_ACT[id] || 'clotho', INTROS[id]);
  }
  function feteHtml() {
    const d = aujourdhui(), f = A.feteDuJour(d);
    if (f) return `<div class="fete">${f.emoji} <b>${f.nom}</b> : ${f.desc}</div>`;
    const p = A.prochaineFete(d);
    return p ? `<div class="fete prochaine">${p.fete.emoji} ${p.fete.nom} dans ${p.dans} jour${p.dans > 1 ? 's' : ''}</div>` : '';
  }
  const fragHtml = f => f ? `<div class="niveauPlus">📜 Fragment de tapisserie trouvé (${A.SERIES.find(x => x.id === f.serie).nom}, ${f.n}/4) : <i>${f.texte}</i></div>` : '';
  // Les autres joueurs (pour l'Arène et le Titan), lus dans le classement
  let cacheAutres = null;
  async function autresJoueurs(forcer) {
    if (cacheAutres && !forcer && cacheAutres.date === aujourdhui() && Date.now() - cacheAutres.t < 60000) return cacheAutres.liste;
    if (!S.conf()) return [];
    const r = await S.classement();
    if (r.erreur || !r.liste) return cacheAutres ? cacheAutres.liste : [];
    const moi = (S.conf() && S.conf().joueur) || '';
    const liste = r.liste.filter(j => j.joueur !== undefined ? j.joueur !== moi : j.nom !== profil.pseudo)
      .map(j => ({ nom: j.nom, joueur: j.joueur, niveau: j.niveau, jour: j.jour, titan: j.act && j.act.titan, titanPrec: j.act && j.act.titanPrec, trophees: j.act && j.act.trophees, labyrinthe: j.act && j.act.labyrinthe, fiche: j.fiche ? Object.assign({}, j.fiche, { niveau: j.niveau, activites: j.act }) : null }));
    cacheAutres = { date: aujourdhui(), t: Date.now(), liste };
    return liste;
  }

  function etatTuile(id) {
    const d = aujourdhui(), a = profil.activites;
    if (!A.debloquee(profil, id)) return { txt: 'Après le jour ' + A.DEBLOCAGE[id], ferme: true };
    if (id === 'oracle') return A.oracleFait(profil, d) ? { txt: a.oracle.juste ? '✅ Bonne réponse' : '❌ Raté, à demain' } : { txt: 'Une énigme t\'attend', pret: true };
    if (id === 'forge') { const n = A.TALISMANS.filter(t => A.peutForger(profil, t.id)).length, portes = A.portesDe(a), portes_ = Object.values(portes).map(x => A.talisman(x)).filter(Boolean);
      return n ? { txt: '⬆ ' + n + ' forge' + (n > 1 ? 's' : '') + ' possible' + (n > 1 ? 's' : ''), pret: true } : { txt: portes_.length ? portes_.map(t => t.emoji).join(' ') + ' porté' + (portes_.length > 1 ? 's' : '') : Object.values(a.materiaux).reduce((x, y) => x + y, 0) + ' matériaux' }; }
    if (id === 'arene') { const l = A.ligue(a.arene.trophees); return A.areneFaite(profil, d) ? { txt: '✅ ' + l.emoji + ' ' + a.arene.trophees + ' trophées' } : { txt: 'Un duel t\'attend · ' + l.emoji + ' ' + a.arene.trophees, pret: true }; }
    if (id === 'expedition') { const ex = A.migrerExpeditions(profil), now = Date.now(), pretes = ex.filter(e => e.fin <= now).length;
      if (pretes) return { txt: '🎁 ' + pretes + ' de retour !', pret: true };
      const libres = Math.min(A.PLACES_EXPEDITION, A.explorateursEnclos(profil).length) - ex.length;
      if (libres > 0) return { txt: (ex.length ? ex.length + ' en route · ' : '') + libres + ' place' + (libres > 1 ? 's' : '') + ' libre' + (libres > 1 ? 's' : ''), pret: true };
      const proche = Math.min(...ex.map(e => e.fin)); return { txt: '⏳ retour dans ' + dureeTexte(proche - now) }; }
    if (id === 'labyrinthe') { const l = A.etatLabyrinthe(profil, d); return l.descentes ? { txt: '🌀 Meilleur du jour : salle ' + l.best } : { txt: 'Une descente t\'attend', pret: true }; }
    if (id === 'astragales') { const x = A.etatAstragales(profil, d); return x.parties < A.PARTIES_MAX ? { txt: (A.PARTIES_MAX - x.parties) + ' parties · ' + (x.bilan >= 0 ? '+' : '') + x.bilan + ' 🪙' } : { txt: '✅ ' + (x.bilan >= 0 ? '+' : '') + x.bilan + ' 🪙 aujourd\'hui' }; }
    if (id === 'marchand') { const m = A.etatMarchand(profil, d), x = A.etatAstragales(profil, d), r = A.PARTIES_MAX - x.parties; return !m.vu ? { txt: '🆕 Nouvel étalage cette semaine', pret: true } : { txt: (r > 0 ? '🎲 ' + r + ' parties · ' : '') + m.achats.length + ' achat' + (m.achats.length > 1 ? 's' : '') }; }
    if (id === 'titan') { const T = A.titanDeLaSemaine(d); return A.titanFait(profil, d) ? { txt: '✅ ' + T.emoji + ' assaut du jour fait' } : { txt: T.emoji + ' ' + T.nom.split(',')[0] + ' t\'attend', pret: true }; }
    return { txt: '' };
  }
  function agoraHtml() {
    return feteHtml() + '<div class="agora">' + ['oracle', 'arene', 'expedition', 'titan', 'forge', 'marchand'].map(id => {
      const e = etatTuile(id), n = A.NOMS[id];
      return `<button class="activite${e.ferme ? ' fermee' : ''}${e.pret ? ' prete' : ''}" data-act="${id}"><span class="ico">${e.ferme ? '🔒' : n.emoji}</span><b>${n.court}</b><span class="etat">${e.txt}</span></button>`;
    }).join('') + '</div>' + bazarBoutonHtml() + surplusAgoraHtml();
  }
  // Les réserves qui débordent : un conseil de l'Agora (il n'encombre plus l'accueil)
  function surplusAgoraHtml() {
    const m = (profil.activites && profil.activites.materiaux) || {}, tot = Object.values(m).reduce((x, y) => x + y, 0);
    return tot >= 300 || profil.drachmes >= 600 ? `<div class="surplusA"><span>📦 Tes réserves débordent (${profil.drachmes} 🪙, ${tot} matériaux) : éveille tes cartes, ou envoie un colis.</span><button data-act="forge">Atelier</button></div>` : '';
  }
  function brancherAgora(racine) {
    if (racine.querySelector('#btnBazar')) racine.querySelector('#btnBazar').onclick = () => { SON.jouer('page'); ouvrirBazar(); };
    racine.querySelectorAll('.activite').forEach(b => b.onclick = () => {
      const id = b.dataset.act;
      if (!A.debloquee(profil, id)) return ouvrirModale(A.NOMS[id].emoji + ' ' + A.NOMS[id].nom, `<p>${INTROS[id]}</p><p class="small">🔒 S'ouvre quand tu auras terminé le jour ${A.DEBLOCAGE[id]}.</p>`);
      SON.jouer('page');
      ({ oracle: ouvrirOracle, forge: ouvrirForge, arene: ouvrirArene, expedition: () => ouvrirExpedition(), titan: ouvrirTitan, marchand: ouvrirMarchand, labyrinthe: ouvrirLabyrinthe, astragales: () => ouvrirAstragales() })[id]();
    });
  }
  const rafraichirAgora = () => { if ($('tresors').classList.contains('actif')) ouvrirTresors(); majBandeau(); listeAujourdhui(); };

  // ----- Défi commun de la semaine -----
  function defiHtml(e) {
    const pct = Math.min(100, Math.round(100 * e.valeur / e.cible));
    // Replié sur une ligne, sauf quand une récompense attend
    if (!(e.ok && !e.pris)) return `<details class="defi"><summary>${e.emoji} <span>Défi : ${e.valeur}${e.unite}/${e.cible}${e.unite}</span><span class="mini"><i style="width:${pct}%"></i></span>${e.pris ? '✅' : '▾'}</summary>
      <div><b>${e.nom}</b></div><div class="small">${e.texte}</div><div class="small">${e.detail.length > 1 ? e.detail.map(x => x.nom + ' ' + x.valeur).join(' · ') + '<br>' : ''}🎁 ${A.GAINS_DEFI.libelle}${e.pris ? ' · ✅ réclamé' : ''}</div></details>`;
    return `<div class="defi ${e.ok ? 'reussi' : ''}"><div class="t">${e.emoji} <b>Défi de la semaine : ${e.nom}</b></div><div class="small">${e.texte}</div>
      <div class="barreTitan"><i style="width:${pct}%"></i></div>
      <div class="small">${e.valeur}${e.unite} / ${e.cible}${e.unite}${e.detail.length > 1 ? ' · ' + e.detail.map(x => x.nom + ' ' + x.valeur).join(' · ') : ''}</div>
      <div class="small">🎁 ${A.GAINS_DEFI.libelle}${e.pris ? ' · ✅ réclamé' : ''}</div>${e.ok && !e.pris ? '<button class="principal" id="defiGo">Réclamer</button>' : ''}</div>`;
  }
  // Palier du Titan annoncé par le Corbeau pour une semaine donnée (« a perdu 50 % », « est tombé »)
  function pctAnnonce(sem) {
    let pct = 0;
    corbeau.liste.forEach(m => {
      if (m.type !== 'msg' || !/^🗿/.test(m.texte || '') || A.semaine(jourDe(m.t)) !== sem) return;
      const x = /est tombé/.test(m.texte) ? 100 : +((/a perdu (\d+) %/.exec(m.texte) || [])[1] || 0);
      pct = Math.max(pct, x);
    });
    return pct;
  }
  function precHtml(r) {
    if (r.rien) return '';
    return `<div class="defi reussi"><div class="t">🎁 <b>À réclamer de la semaine dernière</b></div>` +
      r.paliers.map(p => `<div class="palier prochain"><span class="ic">${r.titan.emoji}</span><span>${r.titan.nom.split(',')[0]} · ${p.pct} % : ${p.libelle}</span><button data-prec="${p.pct}">Réclamer</button></div>`).join('') +
      (r.defi.ok && !r.defi.pris ? `<div class="palier prochain"><span class="ic">${r.defi.emoji}</span><span>Défi « ${r.defi.nom} » réussi : ${A.GAINS_DEFI.libelle}</span><button id="defiPrecGo">Réclamer</button></div>` : '') + '</div>';
  }
  // Ajoute à chaque autre tisserand ses annonces du Corbeau (jour et étoiles), pour compter le défi même avec un ancien script
  function avecAnnonces(autres) {
    return autres.map(x => Object.assign({}, x, { annonces: corbeau.liste.filter(m => m.type === 'annonce' && m.de === x.joueur).map(m => A.lireAnnonce(m.texte, jourDe(m.t))).filter(Boolean) }));
  }
  async function afficherDefi() {
    if (typeof A === 'undefined' || !profil.activites) return;
    const d = aujourdhui(), sp = A.semainePrec(d);
    const poser = autres => { const z = $('defiSemaine'); if (!z) return;
      const pa = pctAnnonce(sp), r = A.recompensesPrec(profil, d, autres, pa), e = A.etatDefi(profil, d, autres);
      z.innerHTML = precHtml(r) + defiHtml(e);
      if ($('defiGo')) $('defiGo').onclick = () => { if (A.reclamerDefi(profil, d, autres)) { SON.jouer('amphore'); sauver(); toast('🎁 Défi réussi ensemble : ' + A.GAINS_DEFI.libelle); poser(autres); majBandeau(); } };
      z.querySelectorAll('[data-prec]').forEach(b => b.onclick = () => { const p = A.reclamerPalierPrec(profil, d, autres, pa, +b.dataset.prec); if (p) { SON.jouer('amphore'); sauver(); toast('🎁 ' + p.libelle); poser(autres); majBandeau(); if (p.coffre) montrerCoffres([p.coffre]); } });
      if ($('defiPrecGo')) $('defiPrecGo').onclick = () => { if (A.reclamerDefiPrec(profil, d, autres, pa)) { SON.jouer('amphore'); sauver(); toast('🎁 ' + A.GAINS_DEFI.libelle); poser(autres); majBandeau(); } };
    };
    poser([]);
    const [autres] = await Promise.all([autresJoueurs(), relever().catch(() => false)]);
    autresDefi = avecAnnonces(autres);
    poser(autresDefi); listeAujourdhui();
    annoncerDefi(d);
    // Réserves qui débordent : suggérer un colis
    const tot = Object.values(profil.activites.materiaux || {}).reduce((a, b) => a + b, 0), z = $('defiSemaine');
    if (autres.length && tot >= 150 && z) z.insertAdjacentHTML('beforeend', `<div class="small" style="margin:4px 0 8px">📦 Tes réserves débordent (${tot} matériaux) : ${echapper(autres[0].nom)} en manque peut-être. Envoie-lui un colis depuis la Forge, rubrique Atelier.</div>`);
  }
  // Quand le défi de la semaine est atteint, le Corbeau prévient tout le monde (une fois par semaine)
  function annoncerDefi(d) {
    if (!S.conf() || !autresDefi || !autresDefi.length) return;
    const e = A.etatDefi(profil, d, autresDefi), sem = A.semaine(d);
    if (!e.ok || profil.activites.defi.annonce) return;
    const deja = corbeau.liste.some(m => m.type === 'msg' && /^🎯 Défi/.test(m.texte || '') && A.semaine(jourDe(m.t)) === sem);
    profil.activites.defi.annonce = true; sauver();
    if (!deja) S.poster({ texte: '🎯 Défi « ' + e.nom + ' » réussi à vous deux ! Venez réclamer votre récompense dans l\'Agora.' });
  }
  // Charge les autres tisserands en arrière-plan pour la liste « Aujourd'hui » (défi, Titan à deux)
  let chargeAujourdhui = false;
  async function chargerAutresAccueil() {
    if (chargeAujourdhui || autresDefi || !S.conf() || typeof A === 'undefined' || !profil.activites) return;
    chargeAujourdhui = true;
    const [autres] = await Promise.all([autresJoueurs(), relever().catch(() => false)]);
    autresDefi = avecAnnonces(autres); noterAvanceAutre(autres); listeAujourdhui(); annoncerDefi(aujourdhui());
  }
  let autresDefi = null;
  // ---------- Rattraper l'autre joueur : jusqu'à MAX_PAR_JOUR épreuves par jour tant qu'on est derrière lui ----------
  const MAX_PAR_JOUR = 5;
  const jouesAujourdhui = () => (profil.jourJoue && profil.jourJoue.date === aujourdhui() ? profil.jourJoue.n : profil.derniereDate === aujourdhui() ? 1 : 0);
  // Jours de retard sur le joueur le plus avancé (dernière valeur connue, gardée dans le profil pour marcher hors ligne)
  const retardAutre = () => Math.max(0, (profil.avanceAutre || 0) - profil.joursJoues);
  // Une épreuve de plus est possible aujourd'hui : rattrapage des jours manqués, ou retard sur l'autre joueur
  const peutEncore = () => profil.derniereDate === aujourdhui() && ((profil.rattrapage || 0) > 0 || (retardAutre() > 0 && jouesAujourdhui() < MAX_PAR_JOUR));
  const enRetard = () => (profil.rattrapage || 0) > 0 || retardAutre() > 0;
  function noterAvanceAutre(autres) {
    const max = Math.max(0, ...(autres || []).map(x => x.jour || 0));
    if (max && max !== profil.avanceAutre) { const avant = peutEncore(); profil.avanceAutre = max; sauver(); if (peutEncore() !== avant && $('accueil').classList.contains('actif')) accueil(); }
  }

  // ----- Oracle -----
  function ouvrirOracle() {
    const d = aujourdhui(), q = A.oracleDuJour(d), o = profil.activites.oracle;
    const corps = (fait) => `${introAct('oracle')}<div class="oracleQ">🔮 ${q.question}</div>
      <div class="oracleR">${q.reponses.map((r, i) => `<button data-i="${i}" class="${fait ? (i === q.bonne ? 'bonne' : i === o.choix ? 'fausse' : '') : ''}" ${fait ? 'disabled' : ''}>${r}</button>`).join('')}</div>
      <div id="oracleRes">${fait ? resultat() : ''}</div>`;
    const resultat = () => `<p class="${o.juste ? 'vert' : 'rouge'}"><b>${o.juste ? '✅ La Pythie sourit.' : '❌ La Pythie secoue la tête.'}</b> ${q.explication}</p>
      <p class="small">${o.juste ? 'Série de bonnes réponses : ' + o.serie + (o.serie % 5 === 4 ? ' (encore une pour un éclat bonus)' : '') : 'Reviens demain pour une nouvelle énigme.'}</p>`;
    ouvrirModale('🔮 L\'Oracle de Delphes', corps(A.oracleFait(profil, d)));
    $('lexiqueCorps').querySelectorAll('.oracleR button').forEach(b => b.onclick = () => {
      const r = A.repondreOracle(profil, d, +b.dataset.i); if (!r) return;
      SON.jouer(r.juste ? 'victoire' : 'rate'); sauver();
      $('lexiqueCorps').innerHTML = corps(true);
      let presage = '';
      if (r.juste) {
        // La Pythie souffle la faiblesse du gardien de ta prochaine épreuve, et ta première attaque sera critique
        const jour = profil.joursJoues + 1;
        try {
          const ep = E.epreuve(jour, d, profil.histoire), ids = ep.rencontres.flatMap(x => x.ennemis), g = D.ENNEMIS[ids.find(id => D.ENNEMIS[id] && D.ENNEMIS[id].gardien) || ids[ids.length - 1]];
          profil.activites.oracle.presage = jour; sauver();
          presage = parole('lachesis', `La Pythie a vu ton jour ${jour} : ${g.emoji} ${g.nom} t'y attend. Il craint ${listeAff(faiblesses(g.affinite))}. Et tes premiers coups porteront juste : toute ton équipe commencera avec un coup critique.`);
        } catch (e) { /* pas de présage */ }
      }
      $('oracleRes').insertAdjacentHTML('beforeend', `<div class="bourse"><span>🪙 +${r.gains.drachmes} drachmes</span>${matHtml(r.gains.materiaux, true)}</div>${presage}${fragHtml(r.gains.fragment)}`);
      rafraichirAgora();
    });
  }

  // ----- Forge -----
  function ouvrirForge() {
    const a = profil.activites;
    const cout = c => Object.keys(c).map(k => { const ok = k === 'drachmes' ? profil.drachmes >= c[k] : (a.materiaux[k] || 0) >= c[k];
      return `<span class="puce${ok ? '' : ' manque'}">${k === 'drachmes' ? '🪙' : A.MATERIAUX[k].emoji} ${c[k]}</span>`; }).join('');
    const portes = A.portesDe(a);
    const html = `${introAct('forge')}<div class="sousTitre">Tes matériaux</div><div>${matHtml(a.materiaux)}<span class="puce">🪙 ${profil.drachmes}</span></div>
      <p class="small">On en trouve à l'Oracle, en expédition, dans l'Arène et sur le Titan.</p>` +
      porteursHtml(a) +
      A.TALISMANS.map(t => { const n = a.talismans[t.id] || 0, c = A.coutForge(profil, t.id), porteur = Object.keys(portes).find(x => portes[x] === t.id);
        return `<div class="talisman${porteur ? ' equipe' : ''}"><div class="ico">${t.emoji}</div><div class="txt"><b>${t.nom}</b> ${n ? '<span class="small">niv. ' + n + '/3</span>' : ''}
          <div class="small">${n ? t.effet(n) : 'Pas encore forgé'}${c ? ' · ' + (n ? 'niv. ' + (n + 1) + ' : ' : '') + t.effet(n + 1) : ''}</div>
          ${c ? `<div>${cout(c)}</div>` : '<div class="small">✨ Niveau maximal</div>'}
          <div class="boutons">${c ? `<button data-forge="${t.id}" ${A.peutForger(profil, t.id) ? '' : 'disabled'}>${n ? 'Améliorer' : 'Forger'}</button>` : ''}
          ${n ? `<select class="porterSel" data-t="${t.id}"><option value="">Porté par personne</option>${A.porteursDe(profil).map(x => `<option value="${x}"${portes[x] === t.id ? ' selected' : ''}>${porteurNom(x)}${portes[x] && portes[x] !== t.id ? ' (a déjà : ' + A.talisman(portes[x]).nom + ')' : ''}</option>`).join('')}</select>` : ''}</div></div></div>`; }).join('') + atelierHtml(cout);
    // garder la position de lecture quand la Forge se redessine (après forger, affûter, changer un porteur...)
    const dejaOuverte = $('modale').classList.contains('visible') && $('titreModale').textContent.includes('Forge'), y = dejaOuverte ? $('lexiqueCorps').scrollTop : 0;
    ouvrirModale('⚒️ La Forge d\'Héphaïstos', html);
    if (y) $('lexiqueCorps').scrollTop = y;
    brancherAtelier();
    $('lexiqueCorps').querySelectorAll('[data-forge]').forEach(b => b.onclick = () => { const n = A.forger(profil, b.dataset.forge); if (n) { SON.jouer('evolue'); sauver(); ouvrirForge(); rafraichirAgora(); } });
    $('lexiqueCorps').querySelectorAll('select.porterSel[data-t]').forEach(sel => sel.onchange = () => {
      const id = sel.dataset.t, x = sel.value, avant = Object.keys(portes).find(k => portes[k] === id);
      if (x) A.porter(profil, x, id); else if (avant) A.porter(profil, avant, null);
      SON.jouer('clic'); sauver(); ouvrirForge(); rafraichirAgora(); });
  }
  const emojiColis = k => (k === 'drachmes' ? '🪙' : A.MATERIAUX[k].emoji);
  // ----- L'Atelier (dans la Forge) : transmutations, affûtage, colis -----
  function atelierHtml(cout) {
    const d = aujourdhui(), reste = A.affutagesRestants(profil, d);
    const cartes = Object.keys(profil.cartes).filter(id => profil.cartes[id].niveau < P.NIVEAU_MAX_CARTE && P.carteInfo(id))
      .sort((x, y) => (profil.cartes[y].niveau - profil.cartes[x].niveau)).map(id => ({ id, c: P.carteInfo(id).carte, n: profil.cartes[id] }));
    return `<div class="sousTitre">🔥 L'Atelier</div><p class="small">Quand tes talismans sont forgés, tes matériaux servent encore ici.</p>
      ${A.TRANSMUTATIONS.map(t => `<div class="palier"><span class="ic">${Object.keys(t.en).map(k => A.MATERIAUX[k].emoji).join('')}</span><span><b>${t.nom}</b><br>${cout(t.de)} → ${Object.keys(t.en).map(k => '+' + t.en[k] + ' ' + A.MATERIAUX[k].emoji).join(' ')}</span><button data-transmu="${t.id}">Faire</button></div>`).join('')}
      <div class="palier"><span class="ic">🗡️</span><span><b>Affûter une carte</b> : +${A.AFFUTAGE.doublons} doublons (${reste}/${A.AFFUTAGE.parJour} aujourd'hui)<br>${cout(A.AFFUTAGE.cout)}<br>
        <select id="affuteSel" class="porterSel choixAtelier">${cartes.map(x => `<option value="${x.id}">${x.c.nom} · niv. ${x.n.niveau} · ${x.n.doublons || 0}/${(P.coutAmelioration(profil, x.id) || {}).doublons || '?'} doublons</option>`).join('')}</select></span>
        <button id="affuteGo" ${reste > 0 && cartes.length ? '' : 'disabled'}>Affûter</button></div>
      <div id="colisZone"></div>`;
  }
  function brancherAtelier() {
    const L = $('lexiqueCorps'), d = aujourdhui();
    L.querySelectorAll('[data-transmu]').forEach(b => b.onclick = () => { if (A.transmuter(profil, b.dataset.transmu)) { SON.jouer('evolue'); sauver(); ouvrirForge(); } else toast('Pas assez de matériaux.'); });
    if ($('affuteGo')) $('affuteGo').onclick = () => { const id = $('affuteSel').value;
      if (A.affuter(profil, d, id)) { SON.jouer('evolue'); sauver(); const cc = profil.cartes[id], ca = P.coutAmelioration(profil, id);
        toast('🗡️ ' + P.carteInfo(id).carte.nom + ' : +' + A.AFFUTAGE.doublons + ' doublons (' + cc.doublons + '/' + (ca ? ca.doublons : '?') + ')' + (P.peutAmeliorer(profil, id) ? '. Elle peut monter au niveau ' + (cc.niveau + 1) + ' : touche-la dans Cartes, puis « Améliorer ».' : '.')); ouvrirForge(); }
      else toast('Pas assez de matériaux, ou plus d\'affûtage aujourd\'hui.'); };
    autresJoueurs().then(autres => {
      const z = $('colisZone'); if (!z) return;
      const dest = autres.filter(x => x.joueur !== undefined);
      if (!dest.length) return;
      z.innerHTML = `<div class="palier"><span class="ic">📦</span><span><b>Envoyer un colis</b> par le Corbeau<br>
        <select id="colisPour" class="porterSel choixAtelier">${dest.map(x => `<option value="${x.joueur}">${echapper(x.nom)}</option>`).join('')}</select>
        <span class="colisMats">${Object.keys(A.MATERIAUX).map(k => `<label>${A.MATERIAUX[k].emoji} <input type="number" min="0" max="${profil.activites.materiaux[k] || 0}" value="0" data-mat="${k}" inputmode="numeric"></label>`).join('')}<label>🪙 <input type="number" min="0" max="${Math.min(A.COLIS_DRACHMES_MAX, profil.drachmes || 0)}" value="0" data-mat="drachmes" inputmode="numeric"></label></span></span>
        <button id="colisGo">Envoyer</button></div>`;
      $('colisGo').onclick = async () => {
        const c = {}; z.querySelectorAll('[data-mat]').forEach(i => { const n = Math.floor(+i.value || 0); if (n > 0) c[i.dataset.mat] = n; });
        const pret = A.preparerColis(profil, c); if (!pret) return toast('Choisis des matériaux (ou des drachmes) que tu possèdes.');
        $('colisGo').disabled = true;
        const texte = '📦 Un colis pour toi : ' + Object.keys(pret).map(k => pret[k] + ' ' + emojiColis(k)).join(', ');
        const m = await S.poster({ colis: pret, pour: $('colisPour').value, texte, cid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
        if (!m || !m.colis) { A.annulerColis(profil, pret); toast('⚠️ Colis non envoyé (réseau, ou script à mettre à jour).'); }
        else {
          // Un script trop ancien (avant la version 19) ne transporte pas les drachmes : on les rend
          if (pret.drachmes && !m.colis.drachmes) { profil.drachmes += pret.drachmes; toast('⚠️ Les drachmes ne sont pas parties : le script doit passer en version 19.'); }
          SON.jouer('clic'); toast('📦 Le Corbeau emporte ton colis.');
        }
        sauver(); ouvrirForge();
      };
    });
  }

  // Les porteurs de talisman : l'Errant, Phaéna, Kelos et chaque créature liée
  function porteurModele(x) {
    const h = D.HEROS.find(h => h.id === x);
    if (h) return x === 'griffon' ? Object.assign({}, h, { nom: 'Kelos' }) : h;
    const l = (profil.liens || []).find(l => l.uid === x), m = l && D.CREATURES.find(c => c.id === l.espece);
    return m ? Object.assign({}, m, { nom: l.surnom || m.nom }) : { emoji: '❔', nom: '?' };
  }
  const porteurEmoji = x => porteurModele(x).emoji;
  const porteurNom = x => porteurModele(x).nom;
  const dansEquipe = x => x === 'errant' || (x === 'phaena' ? (profil.compagnons || []).includes('phaena') : x === (profil.lienActif || (profil.creature === 'griffon' ? 'griffon' : null)));
  function porteursHtml(a) {
    const portes = A.portesDe(a), avec = A.porteursDe(profil).filter(x => portes[x]);
    return '<div class="sousTitre">Talismans portés</div>' + (avec.length ? '<div class="porteurs">' + avec.map(x => { const t = A.talisman(portes[x]);
      return `<div class="porteur${dansEquipe(x) ? ' actif' : ''}"><span class="e">${porteurEmoji(x)}</span><b>${porteurNom(x)}</b><span class="small">${t.emoji} ${t.nom} niv. ${a.talismans[t.id]}</span>${dansEquipe(x) ? '<span class="small">⚔️ dans l\'équipe</span>' : '<span class="small">au repos</span>'}</div>`; }).join('') + '</div>' : '<p class="small">Aucun pour l\'instant.</p>') +
      '<p class="small">Chaque personnage peut porter un talisman : l\'Errant, Phaéna, Kelos et chaque créature de l\'Enclos. Le talisman suit son porteur et ne sert que quand il combat. Choisis le porteur sous chaque talisman.</p>';
  }

  // ----- Expéditions (jusqu'à 3 en même temps, 2, 4 ou 8 heures) -----
  const dureeTexte = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; };
  function ouvrirExpedition(choix) {
    const d = aujourdhui(), now = Date.now(), ex = A.migrerExpeditions(profil), tous = A.explorateursEnclos(profil), lieux = A.lieuxOuverts(profil);
    if (!tous.length) return ouvrirModale('🗺️ Les Expéditions', `${introAct('expedition')}<p>Il te faut une créature : Kelos, ou une créature de l'Enclos.</p>`);
    const libres = tous.filter(x => !ex.some(e => e.creature === x.uid));
    choix = choix || {};
    const vogue = A.lieuDuJour(profil, d);
    const c = libres.find(x => x.uid === choix.c) || libres[0], l = lieux.find(x => x.id === choix.l) || vogue || lieux[0], du = A.DUREES.find(x => x.id === choix.d) || A.DUREES[1];
    const enRoute = ex.map(e => { const lieu = A.LIEUX.find(x => x.id === e.lieu) || A.LIEUX[0], cr = D.HEROS.concat(D.CREATURES).find(x => x.id === e.espece) || {}, pret = e.fin <= now;
      const pct = e.fin > e.depart ? Math.min(100, Math.round(100 * (now - e.depart) / (e.fin - e.depart))) : 100;
      return `<div class="talisman"><div class="ico">${cr.emoji || '🐾'}</div><div class="txt"><b>${e.nom || cr.nom}</b> · ${lieu.emoji} ${lieu.nom}${e.vogue ? ' ⭐' : ''}
        <div class="barreTitan"><i style="width:${pct}%"></i></div>
        <div class="boutons">${pret ? `<button class="principal" data-recolte="${e.id}">🎁 Récolter</button>` : `<span class="small">⏳ retour dans ${dureeTexte(e.fin - now)}</span>`}</div></div></div>`; }).join('');
    const places = A.PLACES_EXPEDITION - ex.length;
    const formulaire = places > 0 && libres.length ? `<div class="sousTitre">Nouvelle expédition (${places} place${places > 1 ? 's' : ''} libre${places > 1 ? 's' : ''})</div>
      <div class="choixLigne">${libres.map(x => `<button data-c="${x.uid}" class="${x.uid === c.uid ? 'on' : ''}">${x.modele.emoji} ${x.nom}<span class="small">${aff(x.modele.affinite).icone}</span></button>`).join('')}</div>
      ${lieux.map(x => `<button class="lieu${x.id === l.id ? ' on' : ''}" data-l="${x.id}"><span class="ico">${x.emoji}</span><span><b>${x.nom}</b>${x.id === vogue.id ? ' <span class="vogue">⭐ Lieu du jour : butin double</span>' : ''}<span class="small">${[...new Set(x.butin)].map(m => A.MATERIAUX[m].emoji).join(' ')} · affinité ${aff(x.affinite).icone} ${aff(x.affinite).nom}${c.modele.affinite === x.affinite ? ' · 🌟 bonus' : ''}</span></span></button>`).join('')}
      <div class="choixLigne">${A.DUREES.map(x => `<button data-d="${x.id}" class="${x.id === du.id ? 'on' : ''}">${x.nom} · ${x.heures} h<span class="small"> ${x.n}+ matériaux</span></button>`).join('')}</div>
      <button class="principal" id="expePartir" style="width:100%;margin-top:8px">Envoyer ${c.nom} (${du.heures} h)</button>`
      : (places > 0 ? '<p class="small">Toutes tes créatures sont déjà en route.</p>' : '<p class="small">Les trois places sont prises : récolte une expédition pour en libérer une.</p>');
    ouvrirModale('🗺️ Les Expéditions', `${introAct('expedition')}${ex.length ? '<div class="sousTitre">En route</div>' + enRoute : ''}${formulaire}<div id="expeRes"></div>`);
    const L = $('lexiqueCorps');
    L.querySelectorAll('[data-c]').forEach(b => b.onclick = () => ouvrirExpedition({ c: b.dataset.c, l: l.id, d: du.id }));
    L.querySelectorAll('[data-l]').forEach(b => b.onclick = () => ouvrirExpedition({ c: c.uid, l: b.dataset.l, d: du.id }));
    L.querySelectorAll('[data-d]').forEach(b => b.onclick = () => ouvrirExpedition({ c: c.uid, l: l.id, d: b.dataset.d }));
    if ($('expePartir')) $('expePartir').onclick = () => { if (A.partirExpedition(profil, Date.now(), c.uid, l.id, du.id)) { SON.jouer('action'); sauver(); ouvrirExpedition(); rafraichirAgora(); } };
    L.querySelectorAll('[data-recolte]').forEach(b => b.onclick = () => {
      const r = A.recolterExpedition(profil, d, Date.now(), b.dataset.recolte); if (!r) return;
      sauver(); SON.jouer('amphore'); ouvrirExpedition(); rafraichirAgora();
      $('expeRes').innerHTML = `<div class="ficheEp gagne"><div class="ficheMotif">${r.creature.emoji || '🐾'}</div><div><b>${r.creature.nom} · ${r.lieu.emoji} ${r.lieu.nom}</b><div class="small">${r.recit}</div></div></div>
        ${r.vogue ? '<p class="small">⭐ C\'était le lieu du jour : butin doublé' + (r.duree.id === 'long' ? ', et une perle de Thétis en prime.' : '.') + '</p>' : ''}${r.affine ? '<p class="small">🌟 Le lieu convenait à son affinité : butin plus généreux.</p>' : ''}${r.fete ? '<p class="small">🍇 Les Dionysies : des matériaux en plus !</p>' : ''}${fragHtml(r.fragment)}
        <div class="bourse"><span>🪙 +${r.drachmes} drachmes</span>${matHtml(r.materiaux, true)}</div>`;
      $('expeRes').scrollIntoView({ block: 'nearest' });
    });
  }

  // ----- Le Labyrinthe des Échos -----
  function ouvrirLabyrinthe() {
    const d = aujourdhui(), l = A.etatLabyrinthe(profil, d);
    const paliers = [3, 5, 6, 10].map(p => { const g = A.gainsProfondeur(p); return `<div class="palier ${l.best >= p ? 'fait' : ''}"><span class="ic">${l.best >= p ? '✅' : '🌀'}</span><span>Salle ${p} : 🪙 ${g.drachmes} ${Object.keys(g.materiaux).map(k => A.MATERIAUX[k].emoji + ' ' + g.materiaux[k]).join(' ')}</span></div>`; }).join('');
    ouvrirModale('🌀 Le Labyrinthe des Échos', `${introAct('labyrinthe')}
      <div class="bourse"><span>Aujourd'hui : <b>${l.best}</b> salle${l.best > 1 ? 's' : ''} · ${l.descentes} descente${l.descentes > 1 ? 's' : ''}</span><span>Record : ${l.record || 0}</span></div>
      <div class="sousTitre">Récompenses du jour (cumulées, une fois)</div>${paliers}
      <p class="small">Tes PV se gardent d'une salle à l'autre. Après chaque salle, choisis un bienfait. Tous les 5 salles, une gardienne d'écho.</p>
      <div id="labyAutres"></div>
      <label class="option"><input type="checkbox" id="huile" ${(profil.activites.materiaux.olivier || 0) >= A.HUILE.cout.olivier ? '' : 'disabled'}> 🫒 Oindre l'équipe (${A.HUILE.cout.olivier} ${A.MATERIAUX.olivier.emoji}) : commencer avec un bienfait</label>
      <button class="principal" id="labyGo" style="width:100%">Descendre</button>`);
    $('labyGo').onclick = () => { const huile = $('huile') && $('huile').checked && A.payer(profil, A.HUILE.cout); $('modale').classList.remove('visible'); lancerLabyrinthe(huile); };
    autresJoueurs().then(autres => {
      const x = autres.filter(j => j.labyrinthe && j.labyrinthe.date === d);
      if ($('labyAutres') && x.length) $('labyAutres').innerHTML = '<div class="sousTitre">Les autres tisserands aujourd\'hui</div>' + x.map(j => `<div class="small">🌀 ${j.nom} : salle ${j.labyrinthe.best}</div>`).join('');
    });
  }
  function lancerLabyrinthe(huile) {
    const graine = Math.floor(Math.random() * 1e9);
    lancerActivite('labyrinthe', { titre: 'Labyrinthe · Salle 1', ennemis: A.salleLabyrinthe(profil, 1, graine).ennemis });
    partie.salle = 1; partie.grLaby = graine; partie.bienfaits = [];
    if (!huile) return;
    sauver();
    // l'équipe ointe choisit un bienfait parmi ceux qui comptent dès le départ
    const choix = A.BIENFAITS.filter(b => b.appliquer); const h = M.creerHasard(graine + 17), deux = [];
    while (deux.length < 2 && deux.length < choix.length) { const b = choix[Math.floor(h() * choix.length)]; if (!deux.includes(b)) deux.push(b); }
    ouvrirModale('🫒 L\'équipe est ointe', '<p>Choisis un bienfait pour toute la descente :</p>' + deux.map(b => `<button class="lieu" data-huile="${b.id}"><span class="ico">${b.emoji}</span><span><b>${b.nom}</b><span class="small">${b.desc}</span></span></button>`).join(''));
    $('modaleOk').style.display = 'none';
    $('lexiqueCorps').querySelectorAll('[data-huile]').forEach(x => x.onclick = () => {
      const bf = A.BIENFAITS.find(b => b.id === x.dataset.huile); $('modaleOk').style.display = ''; $('modale').classList.remove('visible');
      partie.bienfaits.push(bf.id); partie.allies.forEach(u => bf.appliquer(u)); SON.jouer('evolue');
    });
  }
  function salleSuivante() {
    const etat = partie.etat, choix = A.deuxBienfaits(partie.salle, partie.grLaby);
    partie.reprise = {};
    etat.unites.filter(u => u.camp === 'allie').forEach(u => { partie.reprise[u.id] = { pv: u.ko ? 0 : Math.min(u.pvMax, u.pv + Math.round(u.pvMax * 0.1)), energie: u.energie }; });
    ouvrirModale('🌀 Salle ' + partie.salle + ' franchie !', `<p>Choisis un bienfait pour la suite de la descente :</p>` + choix.map(b => `<button class="lieu" data-bienfait="${b.id}"><span class="ico">${b.emoji}</span><span><b>${b.nom}</b><span class="small">${b.desc}</span></span></button>`).join('') +
      `<button id="labyStop" style="width:100%;margin-top:8px">Remonter avec ${partie.salle} salle${partie.salle > 1 ? 's' : ''}</button>`);
    $('modaleOk').style.display = 'none';
    const fermer = () => { $('modaleOk').style.display = ''; $('modale').classList.remove('visible'); };
    $('labyStop').onclick = () => { fermer(); partie.etat.fini = 'remonte'; terminerActivite(); };
    $('lexiqueCorps').querySelectorAll('[data-bienfait]').forEach(b => b.onclick = () => {
      const bf = A.BIENFAITS.find(x => x.id === b.dataset.bienfait); fermer(); SON.jouer('evolue');
      partie.bienfaits.push(bf.id);
      if (bf.appliquer) partie.allies.forEach(u => bf.appliquer(u));
      partie.allies.forEach(u => { const r = partie.reprise[u.id]; if (!r) return;
        if (bf.soin && r.pv > 0) r.pv = Math.min(u.pvMax, r.pv + Math.round(u.pvMax * bf.soin));
        if (bf.soinMax && r.pv > 0) r.pv = Math.min(u.pvMax, r.pv + Math.round(u.pvMax * bf.soinMax));
        if (bf.ranime && r.pv <= 0) r.pv = Math.round(u.pvMax * bf.ranime); });
      partie.salle++; partie.graine += 7919;
      const s = A.salleLabyrinthe(profil, partie.salle, partie.grLaby);
      partie.ennemis = s.ennemis; partie.ep.titre = 'Labyrinthe · ' + s.nom; partie.ep.rencontres = [{ nom: s.nom, ennemis: s.ennemis.map(e => e.id) }];
      partie.totalEnnemis = s.ennemis.length;
      presenterEnnemis();
    });
  }

  // ----- Les Astragales d'Hermès -----
  function ouvrirAstragales(dernier) {
    const d = aujourdhui(), x = A.etatAstragales(profil, d), encours = x.encours;
    const os = (c, relancables) => c.map((v, i) => relancables ? `<button class="osselet choisir" data-os="${i}">${v}</button>` : `<span class="osselet">${v}</span>`).join('');
    const res = dernier ? `<div class="astra"><div><span class="small">Toi${dernier.relances.length ? ' (' + dernier.relances.length + ' relancé' + (dernier.relances.length > 1 ? 's' : '') + ')' : ''}</span><div>${os(dernier.toi)}</div><b>${dernier.vt.nom}</b></div><div><span class="small">Hermès</span><div>${os(dernier.lui)}</div><b>${dernier.vh.nom}</b></div></div>
      <p class="${dernier.issue === 'gagne' ? 'vert' : dernier.issue === 'perdu' ? 'rouge' : ''}"><b>${dernier.issue === 'gagne' ? '🎉 Gagné : +' + dernier.gain + ' drachmes' : dernier.issue === 'perdu' ? 'Perdu : ' + dernier.gain + ' drachmes' : 'Égalité : ta mise t\'est rendue'}</b></p>` : '';
    const jeu = encours ? `<div class="astra"><div style="grid-column:1/3"><span class="small">Ton lancer : ${A.valeurCoup(encours.toi).nom}. Touche jusqu'à 2 osselets à relancer, ou garde-les.</span><div>${os(encours.toi, true)}</div></div></div>
      <div style="display:flex;gap:8px"><button class="principal" id="astraFin" style="flex:1">Garder</button><button id="astraRel" style="flex:1" disabled>Relancer la sélection</button></div>`
      : x.parties >= A.PARTIES_MAX ? '<p>Hermès range ses osselets : « Assez pour aujourd\'hui, mortel. Reviens demain. »</p>'
      : `<button class="principal" id="astraGo" style="width:100%" ${profil.drachmes >= A.MISE ? '' : 'disabled'}>Lancer (mise ${A.MISE} 🪙)</button>`;
    ouvrirModale('🎲 Les Astragales d\'Hermès', `${introAct('astragales')}
      <div class="bourse"><span>Parties : ${x.parties}/${A.PARTIES_MAX}</span><span>Bilan du jour : ${x.bilan >= 0 ? '+' : ''}${x.bilan} 🪙</span></div>
      ${res}${jeu}
      <p class="small">Quatre osselets (faces 1, 3, 4, 6). Tu peux relancer 2 osselets une fois, puis Hermès lance les siens. Le plus gros total gagne. Le Coup de Vénus (quatre faces différentes) bat tout et rapporte le triple ; quatre faces identiques valent 50 plus la face ; le Chien (quatre 1) perd tout.</p>`);
    const choix = [];
    document.querySelectorAll('[data-os]').forEach(b => b.onclick = () => {
      const i = +b.dataset.os, k = choix.indexOf(i);
      if (k >= 0) choix.splice(k, 1); else if (choix.length < 2) choix.push(i); else return;
      b.classList.toggle('on', choix.includes(i)); $('astraRel').disabled = !choix.length; SON.jouer('clic');
    });
    const finir = rel => { const r = A.finirAstragales(profil, d, rel); if (!r) return; SON.jouer(r.issue === 'gagne' ? 'victoire' : r.issue === 'perdu' ? 'rate' : 'clic'); sauver(); majBandeau(); ouvrirAstragales(r);
      document.querySelectorAll('.osselet').forEach((o, i) => { o.style.animationDelay = (i * 60) + 'ms'; }); };
    if ($('astraFin')) $('astraFin').onclick = () => finir([]);
    if ($('astraRel')) $('astraRel').onclick = () => finir(choix);
    if ($('astraGo')) $('astraGo').onclick = () => { if (A.lancerAstragales(profil, d)) { SON.jouer('clic'); sauver(); majBandeau(); ouvrirAstragales(); document.querySelectorAll('.osselet').forEach((o, i) => { o.style.animationDelay = (i * 60) + 'ms'; }); } };
  }

  // ----- Arène -----
  async function ouvrirArene() {
    const d = aujourdhui(), ar = profil.activites.arene, l = A.ligue(ar.trophees);
    const entete = `${introAct('arene')}<div class="bourse"><span>${l.emoji} ${l.nom}</span><span><b>${ar.trophees}</b> 🏆</span></div>`;
    const journalHtml = (ar.journal || []).length ? '<div class="sousTitre">Derniers duels</div>' + ar.journal.slice(0, 5).map(j => `<div class="small">${j.victoire ? '✅' : '❌'} ${quandLe(j.date)} contre ${A.CHAMPIONS.some(c => c.nom === j.adversaire) ? j.adversaire : 'l\'ombre de ' + j.adversaire}</div>`).join('') : '';
    if (A.areneFaite(profil, d)) return ouvrirModale('🏟️ L\'Arène des ombres', entete + '<p>Tu as déjà combattu aujourd\'hui. Reviens demain !</p>' + journalHtml);
    ouvrirModale('🏟️ L\'Arène des ombres', entete + '<p class="small">Recherche des ombres...</p>');
    const autres = (await autresJoueurs()).filter(j => j.fiche);
    const adv = autres.map(j => ({ nom: j.nom, fiche: j.fiche, niveau: j.niveau, trophees: j.trophees || 0 }));
    if (!adv.length) adv.push({ nom: profil.pseudo || 'toi', fiche: profil, niveau: profil.niveau, trophees: ar.trophees, soi: true });
    const champs = A.championsDuJour(profil, d).map(c => ({ champion: c, nom: c.nom }));
    const tous = adv.concat(champs);
    ouvrirModale('🏟️ L\'Arène des ombres', entete + '<div class="sousTitre">Choisis ton adversaire</div>' + tous.map((x, k) => {
      if (x.champion) { const c = x.champion, eq = A.equipeChampion(profil, c);
        return `<button class="lieu" data-k="${k}"><span class="ico">${eq.map(u => u.emoji).join('')}</span><span><b>${c.emoji} ${c.nom}</b><span class="small">champion du jour · ${eq.length > 1 ? eq.length + ' adversaires' : 'en duel'}</span></span></button>`; }
      const eq = A.equipeOmbre(x.fiche);
      return `<button class="lieu" data-k="${k}"><span class="ico">${eq.map(u => u.emoji).join('')}</span><span><b>${x.soi ? 'Ta propre ombre' : 'L\'ombre de ' + x.nom}</b><span class="small">niveau ${x.niveau} · ${A.ligue(x.trophees).emoji} ${x.trophees} trophées${x.fiche.activites ? Object.values(A.portesDe(x.fiche.activites)).map(id => ' ' + (A.talisman(id) || {}).emoji).join('') : ''}</span></span></button>`;
    }).join('') + (autres.length ? '' : '<p class="small">Quand un autre tisserand partagera ta sauvegarde commune, tu affronteras son ombre.</p>') + '<p class="small">Les champions changent chaque jour. Un seul duel par jour, contre qui tu veux.</p>' + journalHtml);
    $('lexiqueCorps').querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const x = tous[+b.dataset.k]; $('modale').classList.remove('visible');
      if (x.champion) { toast(x.champion.mot); return lancerActivite('arene', { titre: 'Arène · ' + x.champion.nom, adversaire: x.champion.nom, champion: true, ennemis: A.equipeChampion(profil, x.champion) }); }
      lancerActivite('arene', { titre: 'Arène · ombre de ' + (x.soi ? 'toi-même' : x.nom), adversaire: x.soi ? 'toi-même' : x.nom, ennemis: A.equipeOmbre(x.fiche, x.soi ? 'ombre' : x.nom) });
    });
  }

  // ----- Titan -----
  function ensembleHtml(e) {
    if (!e.actif) return '';
    return `<div class="sousTitre">🤝 Tous ensemble</div><div class="palier ${e.pris ? 'fait' : e.ok ? 'prochain' : ''}"><span class="ic">${e.pris ? '✅' : e.ok ? '🎁' : '🤝'}</span>
      <span>Chacun au moins ${A.ENSEMBLE.assauts} assauts cette semaine : ${A.ENSEMBLE.libelle}.<br><span class="small">${e.tous.map(x => x.nom + ' ' + Math.min(x.essais, A.ENSEMBLE.assauts) + '/' + A.ENSEMBLE.assauts).join(' · ')}</span></span>
      ${e.ok && !e.pris ? '<button id="ensembleGo">Réclamer</button>' : ''}</div>`;
  }
  async function ouvrirTitan() {
    const d = aujourdhui(), T = A.titanDeLaSemaine(d);
    const rendre = autres => {
      const t = A.totalTitan(profil, d, autres), pct = Math.min(100, Math.round(100 * t.total / t.objectif)), et = A.etatTitan(profil, d);
      const fin = new Date(A.semaine(d) + 'T12:00:00'); fin.setDate(fin.getDate() + 6);
      const html = `${introAct('titan')}<div class="ficheEp ${pct >= 100 ? 'gagne' : ''}"><div class="ficheMotif">${T.emoji}</div><div><b>${T.nom}</b><div class="small">${T.desc}</div><div class="small">Jusqu'au dimanche ${fin.getDate()}/${fin.getMonth() + 1}</div></div></div>
        <div class="sousTitre">Dégâts de la semaine : ${t.total} / ${t.objectif}</div><div class="barreTitan"><i style="width:${pct}%"></i>${A.PALIERS.map(p => `<span style="left:${p.pct}%"></span>`).join('')}</div>
        <div class="small">Toi : ${et.degats}${t.contributions.map(c => ' · ' + c.nom + ' : ' + c.degats).join('')}</div>
        <div class="sousTitre">Récompenses</div>` + A.PALIERS.map(p => { const atteint = t.total >= t.objectif * p.pct / 100, pris = et.paliers.includes(p.pct);
          return `<div class="palier ${pris ? 'fait' : atteint ? 'prochain' : ''}"><span class="ic">${pris ? '✅' : atteint ? '🎁' : '🔒'}</span><span>${p.pct} % : ${p.libelle}</span>${atteint && !pris ? `<button data-p="${p.pct}">Réclamer</button>` : ''}</div>`; }).join('') +
        ensembleHtml(A.ensembleTitan(profil, d, autres)) +
        (t.total >= t.objectif ? '<p>🏆 ' + T.nom.split(',')[0] + ' est vaincu pour cette semaine ! Réclame tes récompenses ; un nouveau Titan se lèvera lundi.</p>'
          : A.titanFait(profil, d) ? '<p>✅ Ton assaut du jour est fait. Reviens demain !</p>' : `<label class="option"><input type="checkbox" id="aiguiser" ${A.payer && (profil.activites.materiaux.airain || 0) >= A.AIGUISER.cout.airain ? '' : 'disabled'}> 🗡️ Aiguiser les armes (${A.AIGUISER.cout.airain} ${A.MATERIAUX.airain.emoji}) : +${Math.round(A.AIGUISER.bonus * 100)} % de dégâts pour cet assaut</label><button class="principal" id="titanGo" style="width:100%">Lancer l'assaut (${A.ACTIONS_TITAN} actions)</button>`);
      ouvrirModale('🗿 Le Titan de la semaine', html);
      $('lexiqueCorps').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const pr = A.reclamerPalier(profil, d, +b.dataset.p); if (pr) { SON.jouer('amphore'); sauver(); rendre(autres); if (pr.fragment) $('lexiqueCorps').insertAdjacentHTML('afterbegin', fragHtml(pr.fragment)); if (pr.coffre) $('lexiqueCorps').insertAdjacentHTML('afterbegin', coffreLigne(pr.coffre)); $('lexiqueCorps').querySelectorAll('.coffreL').forEach(c => c.onclick = () => montrerCoffres([pr.coffre])); rafraichirAgora(); } });
      if ($('ensembleGo')) $('ensembleGo').onclick = () => { if (A.reclamerEnsemble(profil, d, autres)) { SON.jouer('amphore'); sauver(); rendre(autres); rafraichirAgora(); } };
      if ($('titanGo')) $('titanGo').onclick = () => { $('modale').classList.remove('visible');
        const aiguise = $('aiguiser') && $('aiguiser').checked && A.payer(profil, A.AIGUISER.cout);
        lancerActivite('titan', { titre: 'Titan · ' + T.nom + (aiguise ? ' 🗡️' : ''), ennemis: [A.uniteTitan(d, profil.niveau, t.objectif - t.total, t.objectif)] });
        if (aiguise) { partie.allies.forEach(u => { u.attaque = Math.round(u.attaque * (1 + A.AIGUISER.bonus)); }); sauver(); toast('🗡️ Armes aiguisées : +' + Math.round(A.AIGUISER.bonus * 100) + ' % de dégâts.'); } };
    };
    rendre([]);
    const autres = await autresJoueurs();
    if ($('modale').classList.contains('visible') && $('titreModale').textContent.includes('Titan')) rendre(autres);
  }

  // ----- Combat d'activité (Arène, Titan) -----
  // ----- Entraînement : courtes leçons guidées, sans enjeu (et l'Écho, qui rejoue la dernière épreuve) -----
  const LECONS = [
    { id: 'reaction', emoji: '☯️', nom: 'Les réactions', ennemis: ['satyre', 'satyre'], but: 'Déclencher une réaction',
      texte: "Frappe un ennemi avec une affinité : il garde une marque. Puis frappe-le avec une affinité qui forme une paire : le bouton de la carte devient violet. La roue ☯️ liste tes combos.",
      ok: () => Object.values(St().reactions).reduce((a, b) => a + b, 0) > 0 },
    { id: 'garde', emoji: '🛡️', nom: 'Parer un combo', ennemis: ['salamandre', 'stymphalide'], but: 'Effacer une marque avec la Garde',
      texte: "Ces deux-là se coordonnent : l'un marque un héros, l'autre le fait réagir. Quand une annonce devient violette 💥, mets le héros visé en garde : la garde efface sa marque.",
      ok: () => !!partie.marqueEffacee },
    { id: 'interrompre', emoji: '✋', nom: 'Interrompre un grand coup', ennemis: ['salamandre', 'satyre'], but: 'Interrompre un grand coup ⚠️',
      texte: "Quand un ennemi annonce ⚠️ un grand coup, étourdis-le avant qu'il joue : son coup est annulé.", aide: () => { const c = cartesQui(c => c.etourdit, 2); return c.length ? 'Tes cartes qui étourdissent : ' + c.join(', ') + '. Équipe-les avant.' : "Il te faut une carte qui étourdit : regarde dans Cartes."; },
      ok: () => St().interruptions > 0 },
    { id: 'provocation', emoji: '🛡️', nom: 'Les rôles ennemis', ennemis: ['automate', 'pourceau'], but: 'Gagner le combat',
      texte: "L'automate a 🛡️ la provocation : tant qu'il tient, tes coups simples le visent. Abats-le d'abord. Touche longtemps une carte ennemie pour lire sa fiche.",
      ok: () => partie.etat.fini === 'victoire' }
  ];
  const RECOMPENSE_LECON = 40;
  function ouvrirEntrainement() {
    const faites = profil.lecons || {};
    const h = `<p class="small">Des combats courts pour apprendre une règle, sans risque. La première réussite de chaque leçon rapporte ${RECOMPENSE_LECON} 🪙.</p>` +
      LECONS.map(l => `<div class="palier ${faites[l.id] ? 'fait' : ''}"><span class="ic">${faites[l.id] ? '✅' : l.emoji}</span><span><b>${l.nom}</b><br><span class="small">${l.but}</span></span><button data-lecon="${l.id}">${faites[l.id] ? 'Refaire' : 'Essayer'}</button></div>`).join('') +
      (profil.joursJoues >= 1 ? `<div class="sousTitre">Écho</div><div class="palier"><span class="ic">🔁</span><span><b>Rejouer la dernière épreuve</b><br><span class="small">Sans récompense, pour tester une autre équipe.</span></span><button id="lancerEcho">Rejouer</button></div>` : '');
    ouvrirModale('🎯 Entraînement', h);
    $('lexiqueCorps').querySelectorAll('[data-lecon]').forEach(b => b.onclick = () => { $('modale').classList.remove('visible'); lancerLecon(LECONS.find(l => l.id === b.dataset.lecon)); });
    if ($('lancerEcho')) $('lancerEcho').onclick = () => { $('modale').classList.remove('visible'); demarrer(true); };
  }
  function lancerLecon(l) {
    const ennemis = P.ennemisPourJoueur({ nom: l.nom, ennemis: l.ennemis }, profil, Math.max(1, profil.joursJoues))
      .map(e => Object.assign(e, { pvMax: Math.round(e.pvMax * 1.5), attaque: Math.round(e.attaque * 0.5) })); // solides mais peu dangereux : le temps d'essayer
    lancerActivite('lecon', { titre: 'Entraînement · ' + l.nom, ennemis });
    partie.lecon = l.id;
    setTimeout(() => ouvrirModale(l.emoji + ' ' + l.nom, `<p>${l.texte}</p>${l.aide ? '<p class="small">' + l.aide() + '</p>' : ''}<p><b>Objectif :</b> ${l.but}.</p>`), 300);
  }
  function lancerActivite(mode, o) {
    const allies = A.equipeHorsChant(profil);
    partie = { mode, lies: [], echo: true, jour: profil.joursJoues, adversaire: o.adversaire,
      ep: { titre: o.titre, rencontres: [{ nom: o.titre, ennemis: o.ennemis.map(e => e.id) }], gloire: false, equipe: {}, choix: null },
      rencontre: 0, reprise: null, gloire: 0, graine: Math.floor(Math.random() * 1e9), affUsage: {}, coupMax: null, kos: 0, vaincus: 0,
      totalEnnemis: o.ennemis.length, dernierEnnemi: null, pvAff: {}, allies, ennemis: o.ennemis, actions: 0 };
    $('mode').textContent = { arene: 'Arène', titan: 'Titan', labyrinthe: 'Labyrinthe', lecon: 'Entraînement' }[mode] || '';
    presenterEnnemis();
  }
  function terminerActivite() {
    const etat = partie.etat, d = aujourdhui();
    let titre, resume, parole, gains;
    if (partie.mode === 'lecon') {
      const l = LECONS.find(x => x.id === partie.lecon), reussi = l.ok();
      profil.lecons = profil.lecons || {};
      const premiere = reussi && !profil.lecons[l.id];
      if (reussi) profil.lecons[l.id] = true;
      gains = { drachmes: premiere ? RECOMPENSE_LECON : 0, materiaux: {} };
      profil.drachmes += gains.drachmes;
      titre = reussi ? '✅ Leçon réussie' : 'Leçon à refaire';
      resume = l.nom + ' : ' + (reussi ? 'objectif atteint (' + l.but.toLowerCase() + ').' : 'objectif manqué (' + l.but.toLowerCase() + ').');
      parole = reussi ? 'Voilà. Maintenant, tu le feras sans y penser.' : 'Recommence : ' + l.texte;
    } else if (partie.mode === 'labyrinthe') {
      const prof = etat.fini === 'remonte' ? partie.salle : partie.salle - 1;
      const r = A.finLabyrinthe(profil, d, prof);
      gains = r.gains || { drachmes: 0, materiaux: {} };
      titre = etat.fini === 'remonte' ? 'Tu remontes du Labyrinthe' : 'Le Labyrinthe t\'a recraché';
      resume = prof + ' salle' + (prof > 1 ? 's' : '') + ' franchie' + (prof > 1 ? 's' : '') + '. ' + (r.nouveau ? 'Nouveau meilleur du jour !' : 'Ton meilleur du jour reste la salle ' + r.best + ' : pas de nouvelle récompense.');
      parole = prof >= 10 ? 'Dix salles. Même Thésée aurait demandé une pelote de plus.' : 'Les échos ne s\'épuisent jamais. Toi, si. Repose-toi, puis recommence.';
    } else if (partie.mode === 'arene') {
      const v = etat.fini === 'victoire';
      gains = A.resultatArene(profil, d, partie.adversaire, v);
      const champ = A.CHAMPIONS.some(c => c.nom === partie.adversaire);
      titre = v ? 'Victoire dans l\'Arène' : champ ? 'Le champion l\'emporte' : 'L\'ombre l\'emporte';
      resume = (champ ? (v ? 'Tu as vaincu ' + partie.adversaire + '. ' : partie.adversaire + ' t\'a vaincu. ') : (v ? 'Tu as vaincu l\'ombre de ' : 'L\'ombre de ' + partie.adversaire + ' t\'a vaincu. ') + (v ? partie.adversaire + '. ' : '')) + 'Trophées : ' + (gains.trophees > 0 ? '+' : '') + gains.trophees + ' (total ' + profil.activites.arene.trophees + ', ' + A.ligue(profil.activites.arene.trophees).nom + ').';
      parole = v ? 'Une ombre n\'est qu\'un souvenir. Toi, tu avances.' : 'Même les ombres apprennent. Demain, tu l\'auras.';
    } else {
      const t = etat.unites.find(u => u.titan), degats = Math.max(0, (t.pvDepart || t.pvMax) - t.pv);
      A.enregistrerTitan(profil, d, degats);
      // Un palier vient de tomber ? Le corbeau prévient les autres tisserands
      if (degats > 0 && S.conf()) autresJoueurs().then(autres => {
        if (!autres.length) return;
        const tt = A.totalTitan(profil, d, autres), pct = A.palierFranchi(tt.total - degats, tt.total, tt.objectif);
        const T = A.titanDeLaSemaine(d), nom = T.nom.split(',')[0];
        if (pct) S.poster({ texte: pct >= 100 ? '🗿 ' + nom + ' est tombé ! Venez réclamer vos récompenses 🎉' : '🗿 ' + nom + ' a perdu ' + pct + ' % de sa vie ! Le prochain palier t\'attend 💪' });
      });
      gains = { drachmes: 10 + Math.round(degats / 50), materiaux: t.pv <= 0 ? { perle: 1 } : {} };
      profil.drachmes += gains.drachmes; A.ajouterMateriaux(profil, gains.materiaux);
      titre = t.pv <= 0 ? 'Le Titan est tombé !' : 'Assaut terminé';
      resume = 'Tu as infligé ' + degats + ' dégâts à ' + t.nom + '.' + (etat.fini === 'defaite' ? ' Ton équipe a dû se replier.' : '');
      parole = t.pv <= 0 ? 'Les tisserands unis ont fait plier un Titan.' : 'Chaque coup compte : vos dégâts s\'additionnent jusqu\'à dimanche.';
    }
    sauver(); cacheAutres = null;
    ecran('fin');
    document.querySelector('#fin .tapis').style.display = 'none';
    $('finTitre').textContent = titre;
    $('finConseil').textContent = '';
    $('finEtoiles').textContent = partie.mode === 'lecon' ? '🎯' : partie.mode === 'arene' ? (etat.fini === 'victoire' ? '🏆' : '✕') : partie.mode === 'labyrinthe' ? '🌀' : A.titanDeLaSemaine(d).emoji;
    $('finGains').innerHTML = `<div class="bourse"><span>${resume}</span></div><div class="bourse"><span>🪙 +${gains.drachmes} drachmes</span>${matHtml(gains.materiaux || {}, true)}</div>`
      + (gains.coffres || []).map(coffreLigne).join('');
    $('finGains').querySelectorAll('.coffreL').forEach(c => c.onclick = () => montrerCoffres(gains.coffres));
    $('finQui').textContent = 'Clotho :'; $('finClotho').textContent = parole;
    $('btnRetour').disabled = false;
    SON.jouer(etat.fini === 'victoire' || partie.mode === 'titan' || (partie.mode === 'lecon' && gains.drachmes > 0) || (partie.mode === 'labyrinthe' && gains.drachmes > 0) ? 'victoire' : 'defaite');
  }

  // ----- Annonce des nouveautés (une fois, à partir du 19 novembre 2026) -----
  // « Quoi de neuf » : une carte courte, une seule fois, à la première ouverture après une mise à jour importante
  const QUOI_DE_NEUF = { cle: '1.59', titre: 'Quoi de neuf', points: [
    ['🏺', 'Le Bazar', 'dans l\'Agora (ou l\'onglet Équipement) : vends d\'un geste le butin qui ne sert à personne, et achète à l\'étal du jour.'],
    ['🐉', 'Chimère et Kelos', 'choisis les cartes de ta Chimère, nourris-la, libère-la quand Kelos la dépasse. Kelos grandit à chaque épreuve (🪶 rangs d\'orage) et frappe fort les Gardiens.'],
    ['🪄', 'Préparation plus simple', 'Équipe suggérée en un geste, comparateur de créatures, 4 cartes par personnage, et des copies de secours de ta partie sur le téléphone (Réglages).']
  ] };
  function annoncerQuoiDeNeuf() {
    if (!profil.joursJoues || profil.vus.quoiNeuf === QUOI_DE_NEUF.cle) return false;
    profil.vus.quoiNeuf = QUOI_DE_NEUF.cle; sauver();
    ouvrirModale('✨ ' + QUOI_DE_NEUF.titre, QUOI_DE_NEUF.points.map(([e, t, d]) => `<div class="talisman"><div class="ico">${e}</div><div class="txt"><b>${t}</b><div class="small">${d}</div></div></div>`).join('') +
      '<button class="principal" id="qdnOk" style="width:100%;margin-top:8px">Compris</button>');
    $('qdnOk').onclick = () => $('modale').classList.remove('visible');
    return true;
  }
  function annoncerNouveautes() {
    if (annoncerQuoiDeNeuf()) return;
    // seulement pour les parties commencées avant l'arrivée de l'Agora (les nouveaux joueurs la découvrent au fil des jours)
    const premier = (profil.rangs || [])[0];
    if (profil.vus.agora1 || aujourdhui() < '2026-11-19' || !premier || !(premier.date < '2026-11-19')) { profil.vus.agora1 = true; return; }
    profil.vus.agora1 = true; sauver();
    ouvrirModale('🏛️ Nouveau : l\'Agora', `<p>L'onglet <b>Trésors</b> devient l'<b>Agora</b> 🏛️ : en plus de l'épreuve du jour, cinq activités t'y attendent, à découvrir une par une.</p>` +
      ['oracle', 'arene', 'forge', 'expedition', 'titan'].map(id => `<div class="talisman"><div class="ico">${A.NOMS[id].emoji}</div><div class="txt"><b>${A.NOMS[id].nom}</b>
        <div class="small">${{ oracle: 'Une énigme mythologique par jour.', arene: 'Affronte l\'ombre d\'un autre tisserand.', forge: 'Forge des talismans, un pour chaque héros.', expedition: 'Envoie une créature explorer, elle revient le lendemain.', titan: 'Un Titan par semaine, à vaincre tous ensemble.' }[id]}</div>
        <div class="small">${A.debloquee(profil, id) ? '✅ Déjà ouvert' : '🔒 Après le jour ' + A.DEBLOCAGE[id]}</div></div></div>`).join('') +
      '<button class="principal" id="voirAgora" style="width:100%">Aller à l\'Agora</button>');
    $('voirAgora').onclick = () => { $('modale').classList.remove('visible'); ouvrirTresors(); };
  }

  // ======================================================================
  // ---------- Le Corbeau d'Hermès : messagerie entre joueurs ----------
  // ======================================================================
  const PRESAGES = ['Bien joué ! 👏', 'Tu as trouvé l\'énigme ? 🔮', 'On tape le Titan ? 🗿', 'Je t\'attends dans l\'Arène ⚔️', 'Bonne nuit 🌙', 'Courage pour l\'épreuve ! 🔥'];
  const REACTIONS = ['👏', '⚔️', '🔥', '😮'];
  let corbeau = { liste: [], ok: null, minuterie: null };
  try { corbeau.liste = JSON.parse(localStorage.getItem('fdm_msgs') || '[]'); } catch (e) { corbeau.liste = []; }
  const moiCorbeau = () => (S.conf() && S.conf().joueur) || '';
  const luCorbeau = () => +(localStorage.getItem('fdm_lu') || 0);
  function majPastilleCorbeau() {
    if (!$('btnCorbeau')) return;
    $('btnCorbeau').hidden = !S.conf();
    const n = corbeau.liste.filter(m => m.de !== moiCorbeau() && m.t > luCorbeau() && m.type !== 'reaction').length;
    $('pastilleCorbeau').textContent = n ? (n > 9 ? '9+' : n) : '';
    $('pastilleCorbeau').style.display = n ? '' : 'none';
    if ($('accueil').classList.contains('actif')) listeAujourdhui();
  }
  async function relever() {
    if (!S.conf()) { majPastilleCorbeau(); return false; }
    const derniers = corbeau.liste.length ? corbeau.liste[corbeau.liste.length - 1].t : 0;
    const neufs = await S.messages(derniers);
    if (neufs === null) { corbeau.ok = corbeau.ok === null ? false : corbeau.ok; majPastilleCorbeau(); return false; }
    corbeau.ok = true;
    const ids = new Set(corbeau.liste.map(m => m.id));
    neufs.forEach(m => { if (!ids.has(m.id)) corbeau.liste.push(m); });
    corbeau.liste = corbeau.liste.slice(-200);
    try { localStorage.setItem('fdm_msgs', JSON.stringify(corbeau.liste)); } catch (e) { /* plein */ }
    majPastilleCorbeau();
    return neufs.length > 0;
  }
  const echapper = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function heure(t) { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function jourDe(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function filCorbeau() {
    const moi = moiCorbeau(), reactions = {};
    // une seule réaction par personne et par message (la plus récente), même si d'anciens doublons traînent
    corbeau.liste.filter(m => m.type === 'reaction').forEach(r => { const l = reactions[r.cible] = reactions[r.cible] || []; const k = l.findIndex(x => x.de === r.de); if (k >= 0) l.splice(k, 1); l.push(r); });
    // les messages identiques envoyés deux fois de suite par la même personne (moins de 2 minutes) ne s'affichent qu'une fois
    const vus = {};
    const liste = corbeau.liste.filter(m => m.type !== 'reaction').filter(m => { const k = m.de + '|' + m.type + '|' + m.texte, avant = vus[k]; vus[k] = m.t; return !(avant && m.t - avant < 120000); });
    let jourCourant = '', h = '';
    liste.forEach(m => {
      const j = jourDe(m.t);
      if (j !== jourCourant) { jourCourant = j; h += `<div class="jourMsg">${quandLe(j)}</div>`; }
      const reac = (reactions[m.id] || []).map(r => `<span title="${echapper(r.nom)}">${echapper(r.texte)}</span>`).join('');
      if (m.type === 'annonce') {
        h += `<div class="annonceMsg"><div>🧵 <b>${echapper(m.nom)}</b> ${echapper(m.texte)}</div><div class="small">${heure(m.t)}</div>
          <div class="reacs">${reac}${m.de !== moi ? REACTIONS.map(e => { const mienne = (reactions[m.id] || []).some(r => r.de === moi && r.texte === e); return `<button class="reagir${mienne ? ' on' : ''}" data-cible="${m.id}" data-e="${e}" ${mienne ? 'disabled' : ''}>${e}</button>`; }).join('') : ''}</div></div>`;
      } else {
        const mien = m.de === moi;
        const colis = m.colis ? (mien ? `<div class="small">📦 Colis envoyé</div>` : m.pour === moi ? (A.colisRecu(profil, m.id) ? '<div class="small">✅ Colis reçu</div>' : `<button class="principal recevoir" data-colis="${m.id}">📦 Recevoir le colis</button>`) : '') : '';
        h += `<div class="bulle ${mien ? 'mienne' : ''}">${mien ? '' : `<div class="auteur">${echapper(m.nom)}</div>`}<div>${echapper(m.texte)}</div>${colis}
          <div class="meta">${heure(m.t)}${reac ? ' · ' + reac : ''}${mien || (reactions[m.id] || []).some(r => r.de === moi) ? '' : ` <button class="reagir mini" data-cible="${m.id}" data-e="👏">👏</button>`}</div></div>`;
      }
    });
    return h || '<p class="small" style="text-align:center">Aucun message pour l\'instant. Le corbeau attend ton premier mot !</p>';
  }
  function ouvrirCorbeau() {
    ouvrirModale('🐦‍⬛ Le Corbeau d\'Hermès', `<div id="filMsgs" class="filMsgs">${filCorbeau()}</div>
      <div class="presages">${PRESAGES.map(p => `<button data-p="${echapper(p)}">${p}</button>`).join('')}</div>
      <div class="saisieMsg"><textarea id="texteMsg" rows="2" maxlength="500" placeholder="Écris à l'autre tisserand..."></textarea><button id="envoyerMsg" class="principal">Envoyer</button></div>
      <p class="small" id="etatMsg">${corbeau.ok === false ? '⚠️ Le script de sauvegarde doit être mis à jour (version 9) pour la messagerie.' : ''}</p>`);
    const fil = $('filMsgs');
    const rafraichir = () => { const bas = fil.scrollHeight - fil.scrollTop - fil.clientHeight < 40; fil.innerHTML = filCorbeau(); brancher(); if (bas) fil.scrollTop = fil.scrollHeight;
      if (corbeau.liste.length) localStorage.setItem('fdm_lu', String(Math.max(luCorbeau(), corbeau.liste[corbeau.liste.length - 1].t))); majPastilleCorbeau(); };
    let envoiEnCours = false;
    const envoyer = async (msg) => {
      if (envoiEnCours) return false; // un seul envoi à la fois : pas de doublon si on appuie deux fois
      envoiEnCours = true; fil.parentNode.querySelectorAll('.presages button, .reagir').forEach(b => b.disabled = true);
      $('etatMsg').textContent = '🐦‍⬛ Le corbeau s\'envole...';
      msg.cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); // identifiant d'envoi : le script ignore un double
      const m = await S.poster(msg).finally(() => { envoiEnCours = false; if ($('lexiqueCorps')) $('lexiqueCorps').querySelectorAll('.presages button').forEach(b => b.disabled = false); });
      if (!m) { $('etatMsg').textContent = '⚠️ Message non envoyé (réseau, ou script à mettre à jour en version 9).'; return false; }
      $('etatMsg').textContent = ''; SON.jouer('clic');
      await relever(); if (!corbeau.liste.some(x => x.id === m.id)) corbeau.liste.push(m);
      rafraichir(); fil.scrollTop = fil.scrollHeight; return true;
    };
    function brancher() {
      fil.querySelectorAll('.reagir').forEach(b => b.onclick = () => envoyer({ reaction: b.dataset.e, cible: b.dataset.cible }));
      fil.querySelectorAll('[data-colis]').forEach(b => b.onclick = () => {
        const m = corbeau.liste.find(x => x.id === b.dataset.colis), c = A.recevoirColis(profil, m);
        if (c) { SON.jouer('amphore'); sauver(); toast('📦 Reçu : ' + Object.keys(c).map(k => c[k] + ' ' + emojiColis(k)).join(', ')); rafraichir(); majBandeau(); } });
    }
    $('lexiqueCorps').querySelectorAll('.presages button').forEach(b => b.onclick = () => envoyer({ texte: b.dataset.p }));
    // Le champ se vide dès l'envoi (le script met quelques secondes à répondre) ; le texte revient seulement en cas d'échec
    $('envoyerMsg').onclick = async () => {
      const champ = $('texteMsg'), t = champ.value.trim(); if (!t || $('envoyerMsg').disabled) return;
      champ.value = ''; $('envoyerMsg').disabled = true;
      const ok = await envoyer({ texte: t });
      if ($('envoyerMsg')) $('envoyerMsg').disabled = false;
      if (!ok && $('texteMsg') && !$('texteMsg').value) $('texteMsg').value = t;
    };
    $('texteMsg').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('envoyerMsg').onclick(); } };
    brancher(); fil.scrollTop = fil.scrollHeight; rafraichir();
    relever().then(() => { if ($('filMsgs')) rafraichir(); if (corbeau.ok === false && $('etatMsg')) $('etatMsg').textContent = '⚠️ Le script de sauvegarde doit être mis à jour (version 9) pour la messagerie.'; });
    clearInterval(corbeau.minuterie);
    corbeau.minuterie = setInterval(async () => {
      if (!$('modale').classList.contains('visible') || !$('filMsgs')) { clearInterval(corbeau.minuterie); return; }
      if (await relever()) rafraichir();
    }, 10000);
  }
  if ($('btnCorbeau')) $('btnCorbeau').onclick = () => { SON.jouer('page'); ouvrirCorbeau(); };
  setInterval(() => { if (document.visibilityState === 'visible' && !partie) relever(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') relever(); });

  // ---------- L'Enclos de Chiron : les créatures liées (comme le PC du Professeur Chen) ----------
  function ouvrirEnclos(retour) {
    const liens = profil.liens || [];
    const intro = profil.vus.enclos ? '' : `<div class="parchemin"><b>Clotho :</b> Chiron, le sage centaure, garde ici les créatures que tu as liées : jusqu'à ${P.LIENS_MAX}. Tu peux lier plusieurs fois la même espèce. Chaque créature a un trait qui la rend un peu différente des autres. Une seule t'accompagne en épreuve : choisis-la ici ou pendant la Préparation.</div>`;
    if (!profil.vus.enclos) { profil.vus.enclos = true; sauver(); }
    const especes = [...new Set(liens.map(l => l.espece))];
    const cases = liens.slice().sort((a, b) => especes.indexOf(a.espece) - especes.indexOf(b.espece));
    const tuile = l => { const c = D.CREATURES.find(x => x.id === l.espece), t = P.trait(l.trait), actif = profil.lienActif === l.uid;
      return `<button class="caseEnclos${actif ? ' actif' : ''}" data-uid="${l.uid}" style="--a:${aff(c.affinite).couleur}"><span class="ico">${c.emoji}</span><b>${l.surnom}</b><span class="small">${t ? t.nom : ''}</span><span class="small effetTrait">${t ? t.desc : ''}</span><span class="small">🔗 lien ${P.niveauLien(l)}/${P.SEUILS_LIEN.length}${profil.renfort === l.uid ? " · 🐾 renfort" : ""}</span>${(() => { const tid = profil.activites && A.portesDe(profil.activites)[l.uid], ta = tid && A.talisman(tid); return ta ? `<span class="small">${ta.emoji} ${ta.nom}</span>` : ''; })()}${actif ? '<span class="badge">⚔️ En équipe</span>' : ''}</button>`; };
    let vides = ''; for (let i = cases.length; i < P.LIENS_MAX; i++) vides += '<div class="caseEnclos vide">·</div>';
    const html = intro + `<div class="bourse"><span>🐾 ${liens.length} / ${P.LIENS_MAX} créatures</span><span>${profil.creature === 'griffon' ? '🦅 Kelos en équipe' : ''}</span></div>
      ${profil.chimere ? `<div class="chimEnclos"><div class="pt">${portraitChimere(profil.chimere.parties, 84)}</div><div><b>${echapper(profil.chimere.nom)}</b><div class="small">${echapper(profil.chimere.titre || '')}</div>
        <div class="small">${P.PARTIES.map(pt => pt.nom + ' : ' + (D.CREATURES.find(c => c.id === profil.chimere.parties[pt.id]) || {}).emoji).join(' · ')}</div>
        ${profil.creature === P.CHIMERE.id ? '<span class="small">✓ dans l\'équipe</span>' : '<button id="enclosChim">Mettre dans l\'équipe</button>'}</div></div>` : ''}
      ${liens.length || profil.chimere ? '<button id="enclosComparer" style="width:100%;margin-bottom:8px">⚖️ Comparer Kelos, la Chimère et les créatures</button>' : ''}
      <div class="enclos">${cases.map(tuile).join('')}${vides}</div>
      <p class="small">Touche une créature pour la mettre dans l'équipe, la renommer ou la libérer. Quand l'Enclos est plein, une nouvelle liaison renforce seulement les cartes de l'espèce.</p>
      ${profil.creature !== 'griffon' ? '<button id="enclosKelos" style="width:100%">🦅 Reprendre Kelos dans l\'équipe</button>' : ''}
      <button id="enclosAntre" style="width:100%;margin-top:8px">🐉 L'Antre d'Échidna${profil.chimere ? ' · ' + echapper(profil.chimere.nom) : ''} <span class="small">🩸 ${profil.sangTitan || 0}</span></button>
      ${retour ? '<button class="principal" id="enclosRetour" style="width:100%;margin-top:8px">Retour</button>' : ''}`;
    ouvrirModale('🐾 L\'Enclos de Chiron', html);
    $('lexiqueCorps').querySelectorAll('.caseEnclos[data-uid]').forEach(b => b.onclick = () => ficheLien(b.dataset.uid, retour));
    if ($('enclosKelos')) $('enclosKelos').onclick = () => { P.choisirLien(profil, 'griffon'); sauver(); SON.jouer('clic'); ouvrirEnclos(retour); };
    $('enclosAntre').onclick = () => { SON.jouer('page'); ouvrirAntre({}, retour); };
    if ($('enclosComparer')) $('enclosComparer').onclick = () => { SON.jouer('page'); ouvrirComparateur(() => ouvrirEnclos(retour)); };
    if ($('enclosChim')) $('enclosChim').onclick = () => { P.choisirLien(profil, P.CHIMERE.id); sauver(); SON.jouer('action'); ouvrirEnclos(retour); };
    if ($('enclosRetour')) $('enclosRetour').onclick = () => { $('modale').classList.remove('visible'); retour(); };
  }
  // ---------- Comparateur : Kelos, la Chimère et les créatures liées, avec leurs vraies valeurs de combat ----------
  function candidatsCreature() {
    const heros = P.herosDisponibles(profil), CH = P.CHIMERE.id;
    return [{ uid: 'griffon', espece: 'griffon' }].concat(profil.chimere ? [{ uid: CH, espece: CH, surnom: profil.chimere.nom }] : [], (profil.liens || []).filter(l => heros.includes(l.espece)));
  }
  function uniteCandidat(l) {
    const copie = JSON.parse(JSON.stringify(profil));
    if (!P.choisirLien(copie, l.uid)) return null;
    const ep = partie && partie.ep ? partie.ep : { equipe: { errant: 'tout', phaena: 'tout', griffon: 'tout' }, gloire: false };
    const eq = P.equipeDuJoueur(ep, copie, Math.max(4, profil.joursJoues + 1));
    return eq.find(u => u.id === (l.uid === 'griffon' ? 'griffon' : l.espece)) || null;
  }
  const forceTotale = u => u ? u.pvMax / 4 + u.attaque * 2 + u.defense * 3 + u.vitesse / 2 : 0;
  function kelosDevant() {
    if (!profil.chimere) return false;
    return forceTotale(uniteCandidat({ uid: 'griffon', espece: 'griffon' })) > forceTotale(uniteCandidat({ uid: P.CHIMERE.id, espece: P.CHIMERE.id }));
  }
  function infoKelos() {
    const r = P.rangKelos(profil), pl = (profil.kelos && profil.kelos.plumes) || 0, max = r >= P.KELOS.RANG_MAX;
    const prochain = P.PALIERS_KELOS.find(p => p.rang > r);
    return `🪶 Rang d'orage <b>${r}</b>${r ? ' (+' + Math.round(100 * P.bonusKelos(r)) + ' %)' : ''}${max ? ' · au sommet' : ' · prochain rang dans ' + (P.KELOS.PLUMES_RANG * (r + 1) - pl) + ' plume' + (P.KELOS.PLUMES_RANG * (r + 1) - pl > 1 ? 's' : '')}${prochain ? ' · au rang ' + prochain.rang + ' : ' + prochain.nom : ''}`;
  }
  function ouvrirComparateur(retour) {
    const liste = candidatsCreature(), duJour = !!(modePreparation && partie && partie.ep);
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
        nom: l.uid === 'griffon' ? 'Kelos' : l.uid === P.CHIMERE.id ? profil.chimere.nom : l.surnom || u.nom,
        visuel: l.uid === P.CHIMERE.id ? portraitChimere(profil.chimere.parties, 56) : `<span style="font-size:38px">${(modeleCrea(l.espece) || {}).emoji || u.emoji}</span>`,
        actif: l.uid === 'griffon' ? profil.creature === 'griffon' : l.uid === P.CHIMERE.id ? profil.creature === P.CHIMERE.id : profil.lienActif === l.uid };
    }).filter(Boolean);
    const STATS = [['pvMax', '❤️', 'PV'], ['attaque', '⚔️', 'Attaque'], ['defense', '🛡️', 'Défense'], ['vitesse', '💨', 'Vitesse'], ['coup', '💥', 'Meilleur coup']];
    const val = (x, k) => k === 'coup' ? x.coup : x.u[k] || 0;
    const max = {}; STATS.forEach(([k]) => { max[k] = Math.max(1, ...lignes.map(x => val(x, k))); });
    // Recommandation : conseil du jour d'abord (efficacité et combos), puis la somme des stats relatives
    const total = x => STATS.reduce((s, [k]) => s + val(x, k) / max[k], 0);
    const jourGardien = duJour && partie.ep.rencontres.some(r => r.ennemis.some(id => (D.ENNEMIS[id] || {}).gardien));
    lignes.forEach(x => { x.score = (x.a ? x.a.score * 0.6 : 0) + total(x) + (jourGardien && x.u.fleauGardiens ? 1.5 : 0); });
    lignes.sort((x, y) => y.score - x.score);
    const html = `<p class="small">${duJour ? 'Classées pour les ennemis d\'aujourd\'hui : ▲ efficace, ▼ résiste, puis leurs combos avec les cartes de tes héros. ' : ''}Kelos grandit à chaque épreuve (🪶 plumes d\'orage), et le monde avec lui. Une Chimère garde la force qu\'avait Kelos à sa forge : il finit par la rattraper, il est alors temps d\'en forger une nouvelle. Valeurs réelles en combat (niveau, cartes, trait, lien) : ❤️ PV · ⚔️ attaque · 🛡️ défense · 💨 vitesse · 💥 puissance de sa carte d\'attaque la plus forte. La barre dorée marque la meilleure de chaque ligne.</p>` +
      lignes.map((x, i) => `<div class="compCrea${x.actif ? ' actif' : ''}">
        <div class="compTete">${x.visuel}<div style="flex:1"><b>${echapper(x.nom)}</b>${i === 0 ? ' <span class="compReco">👑 conseillé</span>' : ''}${x.actif ? ' <span class="small" style="color:var(--or)">✓ en équipe</span>' : ''}
          <div class="small">${x.affs.map(f => aff(f).icone + ' ' + aff(f).nom).join(' · ') || 'sans affinité'}${x.u.traitNom ? ' · trait ' + x.u.traitNom : ''}</div>
          ${x.a ? `<div class="small">${x.a.eff ? '<b class="up">▲ efficace contre ' + x.a.eff + '</b> ' : ''}${x.a.res ? '<b class="down">▼ résiste ' + x.a.res + '</b> ' : ''}${x.a.combos.map(c => M.REACTIONS[c.r].icone + ' ' + M.REACTIONS[c.r].nom + ' avec ' + c.avec).join(' · ')}</div>` : ''}
          ${x.roles.length ? `<div class="small">${x.roles.join(' · ')}</div>` : ''}
          ${x.l.uid === 'griffon' ? `<div class="small">${infoKelos()}</div>` : x.l.uid === P.CHIMERE.id ? `<div class="small">🪶 Forgée avec la force de Kelos à ce jour-là : rang d'orage ${profil.chimere.forgeRang || 0}, cartes au niveau ${profil.chimere.niveauForge || 1}${profil.chimere.eveilForge ? ', éveil ' + profil.chimere.eveilForge : ''}. Kelos, lui, continue de grandir.</div>` : ''}</div></div>
        <div class="compStats">${STATS.map(([k, ic, nm]) => { const v = val(x, k), best = v === max[k];
          return `<div class="compL" title="${nm}"><span>${ic}</span><div class="compB"><i style="width:${Math.round(100 * v / max[k])}%" class="${best ? 'best' : ''}"></i></div><b>${v}</b></div>`; }).join('')}</div>
        ${x.actif ? '' : `<button class="compChoisir" data-uid="${x.l.uid}">Mettre dans l'équipe</button>`}</div>`).join('') +
      (retour ? '<button class="principal" id="compRetour" style="width:100%;margin-top:8px">Retour</button>' : '');
    ouvrirModale('⚖️ Comparer les créatures', html);
    $('lexiqueCorps').querySelectorAll('.compChoisir').forEach(b => b.onclick = () => { P.choisirLien(profil, b.dataset.uid); sauver(); SON.jouer('clic'); ouvrirComparateur(retour); if (modePreparation && $('collection').classList.contains('actif')) ouvrirCollection(true); $('modale').classList.add('visible'); });
    if ($('compRetour')) $('compRetour').onclick = () => { $('modale').classList.remove('visible'); retour(); };
  }
  // ---------- L'Antre d'Échidna : forger la Chimère à partir de cinq créatures liées ----------
  function ouvrirAntre(choix, retour, partieOuverte) {
    const ok = P.peutForger(profil, choix), C_ = P.CHIMERE, liens = profil.liens || [];
    if (partieOuverte === undefined && liens.length >= 5) { const m = P.PARTIES.find(pt => !choix[pt.id]); partieOuverte = m ? m.id : null; }
    const intro = profil.vus.antre ? '' : parole('clotho', "Échidna, la mère des monstres, sait coudre les bêtes entre elles. Donne-lui cinq créatures liées et du sang de Titan : elle en fera une seule, plus forte que chacune. Celles que tu lui donnes ne reviendront pas.");
    if (!profil.vus.antre) { profil.vus.antre = true; sauver(); }
    const lienDe = uid => liens.find(l => l.uid === uid);
    const fiche = l => { const c = D.CREATURES.find(x => x.id === l.espece); return `${c.emoji} ${echapper(l.surnom)} <span class="small">niv. ${P.niveauLien(l)}</span>`; };
    const slots = P.PARTIES.map(pt => { const l = lienDe(choix[pt.id]);
      const extra = l && pt.id === 'attribut' && P.ATTRIBUTS[l.espece] ? ' · <b>' + P.ATTRIBUTS[l.espece].nom + '</b> (' + P.ATTRIBUTS[l.espece].desc + ')' : '';
      return `<div class="palier ${partieOuverte === pt.id ? 'fait' : ''}"><span class="ic">${l ? D.CREATURES.find(x => x.id === l.espece).emoji : '❔'}</span><span><b>${pt.nom}</b> : ${l ? fiche(l) + (pt.id === 'attribut' ? extra : '<br><span class="small">' + P.apportPartie(l.espece, pt.id) + '</span>') : '<span class="small">' + pt.desc + '</span>'}</span><button data-partie="${pt.id}">${l ? 'Changer' : 'Choisir'}</button></div>`; }).join('');
    const pris = new Set(Object.values(choix));
    const liste = partieOuverte ? `<div class="sousTitre">${P.PARTIES.find(x => x.id === partieOuverte).nom} : quelle créature ?</div><div class="grille">` + liens.map(l => { const c = D.CREATURES.find(x => x.id === l.espece), occupe = pris.has(l.uid) && choix[partieOuverte] !== l.uid;
      return `<div class="tuile ${choix[partieOuverte] === l.uid ? 'equipee' : ''} ${occupe ? 'bloquee' : ''}" data-choix="${l.uid}" style="--r:${aff(c.affinite).couleur}"><div class="art" style="--a:${aff(c.affinite).couleur}"><span>${c.emoji}</span><div class="affb">${aff(c.affinite).icone}</div></div><div class="nom">${echapper(l.surnom)}</div><div class="sous">${P.apportPartie(l.espece, partieOuverte)} · niv. ${P.niveauLien(l)}</div></div>`; }).join('') + '</div>' : '';
    let apercu = '';
    if (P.PARTIES.every(pt => lienDe(choix[pt.id]))) {
      const rec = { nom: 'Chimère', parties: {} }; P.PARTIES.forEach(pt => { rec.parties[pt.id] = lienDe(choix[pt.id]).espece; });
      const m = P.modeleChimere(rec), b = P.bonusSacrifice(P.PARTIES.map(pt => P.niveauLien(lienDe(choix[pt.id])))), nm = P.nomChimere(rec.parties);
      choix._auto = nm.nom;
      apercu = `<div class="sousTitre">Aperçu</div><div class="ficheEp"><div class="ficheMotif portraitM">${portraitChimere(rec.parties, 92)}</div><div><b style="font-size:17px">${nm.nom}</b><div class="small"><i>${nm.titre}</i></div>${aff(m.affinite).icone} <b>${aff(m.affinite).nom}</b> · ${m.pvMax} PV · ${m.attaque} attaque · ${m.defense} défense · ${m.vitesse} vitesse${b ? ' · force des sacrifiés +' + Math.round(b * 100) + ' %' : ''}
        <div class="small">${m.competences.map(c => (c.art || '✦') + ' ' + c.nom).join(' · ')}</div>
        <div class="small">🪶 Elle héritera de la force actuelle de Kelos : cartes au niveau ${P.forgeKelos(profil).niveauForge}, rang d'orage ${P.rangKelos(profil)}.</div></div></div>`;
    }
    const manque = [!ok.sceau && 'le premier Sceau tenu', !ok.sang && (C_.sang - (profil.sangTitan || 0)) + ' sang de Titan', !ok.drachmes && (C_.drachmes - profil.drachmes) + ' drachmes', !ok.parties && 'cinq créatures différentes'].filter(Boolean);
    const pg = prochainGardien();
    const buts = liens.length >= 5 ? `<div class="sousTitre">🧭 Ce que tu cherches</div><div class="butsChim">${P.BUTS_CHIMERE.map(b => `<button class="${choix._but === b.id ? 'on' : ''}" data-but="${b.id}">${b.emoji} ${b.id === 'gardien' && pg ? 'Contre ' + pg.emoji + ' ' + pg.nom.split(',')[0] : b.nom}</button>`).join('')}</div>
      ${choix._but ? `<p class="small conseilJour">💡 Suggestion d'Échidna pour une Chimère <b>${(P.BUTS_CHIMERE.find(b => b.id === choix._but) || {}).nom}</b>${choix._but === 'gardien' && pg ? ' (' + pg.nom.split(',')[0] + ' est ' + aff(pg.affinite).icone + ' ' + aff(pg.affinite).nom + ')' + (Math.max(...liens.map(l => M.multiplicateur(D.CREATURES.find(x => x.id === l.espece).affinite, pg.affinite))) > 1 ? '' : '. Aucune de tes créatures ne le frappe là où il est faible : Échidna mise sur la force brute. Capture une créature ' + faiblesses(pg.affinite).map(x => aff(x).icone + ' ' + aff(x).nom).join(' ou ') + ' pour mieux faire') : ''} : les cinq parties sont choisies ci-dessous. Tu peux en changer une. Je garde ta créature d'équipe et ton renfort quand c'est possible.</p>` : '<p class="small">Choisis un but : Échidna te propose les cinq créatures qui y répondent le mieux parmi les tiennes.</p>'}` : '';
    const html = intro + `<div class="bourse"><span>🩸 ${profil.sangTitan || 0} / ${C_.sang} sang de Titan</span><span>🪙 ${profil.drachmes}</span></div>
      <p class="small">Le sang de Titan tombe aux paliers du Titan de la semaine, et après chaque Gardien vaincu.</p>
      ${profil.chimere ? `<p class="small">Ta Chimère actuelle : 🐉 <b>${echapper(profil.chimere.nom)}</b>. En forger une nouvelle la remplacera.</p>` : ''}
      ${buts}${slots}${liste}${apercu}
      <div class="sousTitre">Son nom <span class="small">(laisse vide pour garder celui d'Échidna)</span></div><div class="saisieMsg"><input id="nomChim" maxlength="20" placeholder="${echapper(choix._auto || 'Donné par Échidna')}" value="${echapper(choix._nom || '')}"></div>
      ${profil.chimere ? `<p class="small conseilJour">🕊️ ${echapper(profil.chimere.nom)} sera libérée à la forge : elle rend ${P.LIBERER.sang} 🩸 et ${P.LIBERER.drachmes} 🪙, et laisse +5 % à la nouvelle.</p>` : (profil.chimeresPassees || []).length ? `<p class="small conseilJour">Héritage des Chimères libérées : +${Math.round(100 * P.heritageChimere(profil))} % de force pour la nouvelle.</p>` : ''}
      <button class="principal" id="forger" style="width:100%;margin-top:10px" ${ok.tout ? '' : 'disabled'}>🐉 Forger (${C_.sang} 🩸 et ${C_.drachmes} 🪙)</button>
      ${manque.length ? `<p class="small">Il manque : ${manque.join(', ')}.</p>` : ''}
      <button class="lien" id="antreRetour" style="margin-top:8px">← L'Enclos</button>`;
    ouvrirModale("🐉 L'Antre d'Échidna", html);
    const nomV = () => { choix._nom = $('nomChim').value; };
    $('lexiqueCorps').querySelectorAll('[data-partie]').forEach(b => b.onclick = () => { nomV(); SON.jouer('clic'); ouvrirAntre(choix, retour, partieOuverte === b.dataset.partie ? null : b.dataset.partie); });
    $('lexiqueCorps').querySelectorAll('[data-choix]').forEach(t => t.onclick = () => {
      if (t.classList.contains('bloquee')) return; nomV();
      choix[partieOuverte] = t.dataset.choix; SON.jouer('clic');
      const suivante = P.PARTIES.find(pt => !choix[pt.id]);
      ouvrirAntre(choix, retour, suivante ? suivante.id : null);
    });
    $('antreRetour').onclick = () => ouvrirEnclos(retour);
    $('lexiqueCorps').querySelectorAll('[data-but]').forEach(b => b.onclick = () => {
      nomV(); SON.jouer('clic');
      const s = P.suggestionChimere(profil, b.dataset.but, pg && pg.affinite, M.multiplicateur); if (!s) return;
      const n = { _nom: choix._nom, _but: b.dataset.but }; Object.assign(n, s.choix);
      ouvrirAntre(n, retour, null);
    });
    let confirmer = false;
    $('forger').onclick = () => {
      nomV();
      if (!confirmer) { confirmer = true; $('forger').textContent = 'Confirmer : ces cinq créatures seront sacrifiées'; $('forger').classList.add('danger'); return; }
      const emojis = P.PARTIES.map(pt => D.CREATURES.find(x => x.id === lienDe(choix[pt.id]).espece).emoji);
      P.PARTIES.forEach(pt => { if (profil.activites && A.portesDe(profil.activites)[choix[pt.id]]) A.porter(profil, choix[pt.id], null); if (profil.renfort === choix[pt.id]) profil.renfort = null; });
      if (profil.chimere && !confirm(profil.chimere.nom + ' sera libérée pour laisser place à la nouvelle Chimère. Continuer ?')) return;
      const ch = P.forgerChimere(profil, choix, (choix._nom || '').trim()); if (!ch) return;
      sauver(); $('modale').classList.remove('visible');
      const apres = () => { toast('🐉 ' + ch.titre + ' rejoint ton équipe, à la place de Kelos.'); clotho('chimere'); if (retour) retour(); else accueil(); };
      if (window.Interlude) Interlude.jouer(Interlude.naissance(emojis, ch.nom, ch.titre, portraitChimere(ch.parties, 150)), apres); else apres();
    };
  }
  function ficheLien(uid, retour) {
    const l = (profil.liens || []).find(x => x.uid === uid); if (!l) return ouvrirEnclos(retour);
    const c = D.CREATURES.find(x => x.id === l.espece), t = P.trait(l.trait), actif = profil.lienActif === uid;
    const meme = profil.liens.filter(x => x.espece === l.espece).length;
    const cartes = (profil.equipement[l.espece] || []).map(id => { const i = P.carteInfo(id), n = profil.cartes[id]; return i ? `<span class="puce">${i.carte.art || '✦'} ${i.carte.nom}${n ? ' <i>niv. ' + n.niveau + '</i>' : ''}</span>` : ''; }).join('');
    ouvrirModale('🐾 ' + l.surnom, `<div class="ficheEp"><div class="ficheMotif">${c.emoji}</div><div><b>${c.nom}</b> · ${aff(c.affinite).icone} ${aff(c.affinite).nom}
        <div class="small">Trait : <b>${t ? t.nom : '?'}</b> (${t ? t.desc : ''})</div>
        <div class="small">${l.date ? 'Liée ' + quandLe(l.date).toLowerCase() + (l.jour ? ' (jour ' + l.jour + ')' : '') : 'Liée avant l\'ouverture de l\'Enclos'}${meme > 1 ? ' · ' + meme + ' de son espèce dans l\'Enclos' : ''}</div></div></div>
      <div class="sousTitre">Ses cartes (communes à son espèce)</div><div>${cartes || '<span class="small">aucune</span>'}</div>
      <div class="sousTitre">Surnom</div><div class="saisieMsg"><input id="surnom" maxlength="20" value="${echapper(l.surnom)}"><button id="renommer">Renommer</button></div>
      <button class="principal" id="lienEquipe" style="width:100%;margin-top:10px" ${actif ? 'disabled' : ''}>${actif ? '⚔️ Déjà dans l\'équipe' : 'Mettre dans l\'équipe'}</button>
      ${(() => { const n = P.niveauLien(l), prochain = P.SEUILS_LIEN[n]; return `<p class="small">🔗 Lien de niveau <b>${n}</b>/${P.SEUILS_LIEN.length}${n > 1 ? ' (+' + 5 * (n - 1) + ' % de PV et d\'attaque)' : ''} · ${l.combats || 0} épreuve(s) gagnée(s) ensemble${prochain !== undefined ? ', niveau suivant à ' + prochain : ''}.</p>`; })()}
      ${(() => { const tal = profil.activites && A.portesDe(profil.activites)[uid] && A.talisman(A.portesDe(profil.activites)[uid]); return `<p class="small">Talisman : ${tal ? tal.emoji + ' ' + tal.nom + ' (' + tal.effet(profil.activites.talismans[tal.id]) + ')' : 'aucun'}. On le choisit à la Forge.</p>`; })()}
      ${(() => { const dn = M.DONS[l.espece]; return dn ? `<p class="small">🐾 <b>En renfort : ${dn.nom}</b>. ${dn.desc} Elle intervient toutes les 3 actions de tes héros, sans prendre de place dans l'équipe.</p>` : ''; })()}
      <button id="lienRenfort" style="width:100%;margin-top:8px" ${actif ? 'disabled' : ''}>${profil.renfort === uid ? '✓ En renfort (retirer)' : '🐾 Prendre en renfort'}</button>
      <button id="lienLiberer" style="width:100%;margin-top:8px">Libérer cette créature</button>
      <button class="lien" id="lienRetour" style="margin-top:8px">← L'Enclos</button>`);
    $('lienRetour').onclick = () => ouvrirEnclos(retour);
    $('renommer').onclick = () => { const v = $('surnom').value.trim(); if (v) { l.surnom = v.slice(0, 20); sauver(); SON.jouer('clic'); ficheLien(uid, retour); } };
    $('lienEquipe').onclick = () => { P.choisirLien(profil, uid); sauver(); SON.jouer('action'); ouvrirEnclos(retour); };
    $('lienRenfort').onclick = () => { profil.renfort = profil.renfort === uid ? null : uid; sauver(); SON.jouer('action'); ficheLien(uid, retour); };
    let confirmer = false;
    $('lienLiberer').onclick = () => {
      if (!confirmer) { confirmer = true; $('lienLiberer').textContent = 'Confirmer : ' + l.surnom + ' retournera à la nature'; $('lienLiberer').classList.add('danger');
        $('lienLiberer').insertAdjacentHTML('beforebegin', parole('atropos', 'Un fil qu\'on dénoue ne se renoue pas. Tu es sûr de toi ? Moi, je le suis toujours.')); return; }
      if (profil.activites && A.portesDe(profil.activites)[uid]) A.porter(profil, uid, null);
      P.libererLien(profil, uid); sauver(); SON.jouer('page'); ouvrirEnclos(retour);
    };
  }

  // ---------- Le Marchand Hermès ----------
  // Hermès rachète les matériaux en trop : utile quand la Forge est finie et que les drachmes manquent
  function rachatHtml(d) {
    const r = A.rachatDuJour(profil, d), mats = profil.activites.materiaux, reste = A.RACHAT_MAX - r.total;
    return `<div class="sousTitre">🪙 Hermès rachète tes matériaux</div><p class="small">Encore ${reste} drachmes possibles aujourd'hui.</p>` +
      Object.keys(A.RACHAT).map(k => `<div class="palier"><span class="ic">${A.MATERIAUX[k].emoji}</span><span>${{ airain: '5 airain', olivier: "5 bois d'olivier", laine: '5 laines sacrées', eclat: "5 éclats d'oracle", perle: '1 perle de Thétis' }[k]} → ${A.RACHAT[k]} 🪙<br><span class="small">tu en as ${mats[k] || 0}</span></span>
        <button data-rachat="${k}" ${(mats[k] || 0) >= A.LOT_RACHAT[k] && reste >= A.RACHAT[k] ? '' : 'disabled'}>Vendre</button></div>`).join('');
  }
  function ouvrirMarchand() {
    const d = aujourdhui(), m = A.etatMarchand(profil, d);
    if (!m.vu) { m.vu = true; sauver(); rafraichirAgora(); }
    const art = A.etalage(profil, d);
    const xa = A.etatAstragales(profil, d), resteOs = A.PARTIES_MAX - xa.parties;
    const osselets = A.debloquee(profil, 'astragales') ? `<div class="palier"><span class="ic">🎲</span><span><b>Les osselets d'Hermès</b> : mise 10 drachmes, fais mieux que lui. ${resteOs > 0 ? resteOs + ' parties aujourd\'hui.' : 'Plus de parties aujourd\'hui.'}</span><button id="allerOs" ${resteOs > 0 ? '' : 'disabled'}>Jouer</button></div>` : '';
    const html = `${introAct('marchand')}<div class="bourse"><span>🪽 Étalage de la semaine</span><span>🪙 ${profil.drachmes}</span></div>${osselets}` + art.map(x => {
      const pris = m.achats.includes(x.id), i = x.carte && P.carteInfo(x.carte);
      return `<div class="talisman"><div class="ico">${x.emoji}</div><div class="txt"><b>${x.nom}</b>${i ? `<div class="small">${i.carte.art || ''} ${i.carte.nom} (niv. ${profil.cartes[x.carte].niveau})</div>` : ''}
        <div class="boutons">${pris ? '<span class="small">✅ Acheté</span>' : x.fil && (profil.filsReserve || 0) >= 3 ? '<span class="small">Tu as déjà 3 Fils de réserve (maximum)</span>' : `<button data-art="${x.id}" ${profil.drachmes >= x.prix ? '' : 'disabled'}>🪙 ${x.prix}</button>`}</div></div></div>`;
    }).join('') + '<p class="small">Hermès revient lundi avec un nouvel étalage.</p><div id="achatRes"></div>' + rachatHtml(d);
    ouvrirModale('🪽 Le Marchand Hermès', html);
    if ($('allerOs')) $('allerOs').onclick = () => ouvrirAstragales();
    $('lexiqueCorps').querySelectorAll('[data-rachat]').forEach(b => b.onclick = () => { const r = A.revendre(profil, d, b.dataset.rachat); if (!r) return;
      SON.jouer('amphore'); sauver(); majBandeau(); const y = $('lexiqueCorps').scrollTop; ouvrirMarchand(); $('lexiqueCorps').scrollTop = y; toast('🪙 +' + r.prix + ' drachmes (' + r.n + ' ' + A.MATERIAUX[r.mat].emoji + ')'); });
    $('lexiqueCorps').querySelectorAll('[data-art]').forEach(b => b.onclick = () => {
      const r = A.acheter(profil, d, b.dataset.art); if (!r) return;
      SON.jouer('amphore'); sauver(); ouvrirMarchand(); rafraichirAgora();
      $('achatRes').innerHTML = parole('hermes', 'Affaire conclue ! ' + r.article.nom + ', et pas un mot à Zeus.') + fragHtml(r.fragment);
    });
  }

  // ---------- Fragments de la Tapisserie ----------
  function ouvrirFragments() {
    const a = profil.activites, trouves = a.fragments || [];
    const html = parole('clotho', 'Des morceaux d\'une très vieille tapisserie traînent dans le monde. On en trouve en expédition, contre les Titans, à l\'Oracle et chez Hermès. Réunis-en quatre, et la page se lira.') +
      A.SERIES.map(s => { const fr = A.FRAGMENTS.filter(f => f.serie === s.id), n = fr.filter(f => trouves.includes(f.id)).length, complete = n === fr.length;
        return `<div class="sousTitre">${s.emoji} ${s.nom} · ${n}/4</div>` + fr.map(f => trouves.includes(f.id) ? `<div class="fragment"><i>${f.texte}</i></div>` : '<div class="fragment manque">· · · fragment manquant · · ·</div>').join('') +
          (complete ? parole(s.qui, s.page) : ''); }).join('');
    ouvrirModale('📜 Fragments de la Tapisserie', html);
  }

  // ---------- Hauts faits, penchant et titre ----------
  function ouvrirHautsFaits() {
    const a = profil.activites, hf = a.hautsFaits || {}, sc = A.scoresPenchant(profil), d = profil.histoire && profil.histoire.dominante;
    const max = Math.max(5, ...Object.values(sc));
    const penchant = `<div class="sousTitre">⚖️ Ton penchant</div>` + Object.keys(A.PENCHANTS).map(k => `<div class="penchant${d === k ? ' dom' : ''}"><span>${A.PENCHANTS[k].emoji} ${A.PENCHANTS[k].nom}</span><div class="barreTitan"><i style="width:${Math.round(100 * sc[k] / max)}%"></i></div><b>${sc[k]}</b></div>`).join('') +
      `<p class="small">${d ? 'Faveur de ' + A.PENCHANTS[d].nom + ' : ' + A.PENCHANTS[d].faveur + '.' : 'Aucun penchant affirmé pour l\'instant.'} Chaque choix du Chant compte 10 points ; chaque assaut sur le Titan et chaque victoire dans l'Arène ajoutent 1 point d'Honneur, chaque expédition 1 point de Ruse, chaque bonne réponse à l'Oracle 1 point de Piété.</p>`;
    const titres = A.titresDisponibles(profil);
    const choixTitre = `<div class="sousTitre">🎖️ Ton titre (affiché dans le classement)</div><div class="choixLigne"><button data-titre="" class="${!profil.titre ? 'on' : ''}">Aucun</button>${titres.map(t => `<button data-titre="${t.id}" class="${profil.titre === t.id ? 'on' : ''}">${t.nom}</button>`).join('')}</div>`;
    const liste = `<div class="sousTitre">🏅 Hauts faits · ${Object.keys(hf).length}/${A.HAUTS_FAITS.length}</div>` + A.HAUTS_FAITS.map(h => `<div class="palier ${hf[h.id] ? 'fait' : ''}"><span class="ic">${hf[h.id] ? '🏅' : '🔒'}</span><span><b>${h.nom}</b> · ${h.desc}${h.titre ? ' <i class="small">(titre : ' + h.titre + ')</i>' : ''}</span></div>`).join('');
    ouvrirModale('🏅 Hauts faits', parole('lachesis', 'Je mesure tout, Errant. Même ce que tu crois sans importance.') + penchant + choixTitre + liste);
    $('lexiqueCorps').querySelectorAll('[data-titre]').forEach(b => b.onclick = () => { profil.titre = b.dataset.titre || null; sauver(); SON.jouer('clic'); ouvrirHautsFaits(); });
  }

  // ---------- Onglet Trésors ----------
  function ouvrirTresors() {
    ecran('tresors');
    $('agora').innerHTML = '<div id="defiSemaine"></div>' + agoraHtml(); brancherAgora($('agora'));
    afficherDefi();
    afficherOffrande();
    const ch = P.choixEnAttente(profil);
    $('choixAttente').style.display = ch ? 'flex' : 'none';
    if (ch) $('choixAttente').innerHTML = `<div class="amph">✨</div><div class="txt"><b>Un choix t'attend</b><span>${ch.type === 'voie' ? 'Choisis la Voie de l\'Errant' : ch.type === 'voie2' ? 'Choisis une Voie secondaire' : 'Prête un Serment (niveau ' + ch.niveau + ')'}</span></div><div class="ouvrir">Choisir</div>`;
    $('filsTresors').textContent = profil.filsReserve ? '🧵 Fils de réserve : ' + profil.filsReserve : '';
    // L'offrande déjà prise descend sous les activités ; disponible, elle reste en haut avec ce qui attend
    const off = $('offrande'), sec = $('tresors');
    if (off.classList.contains('dispo')) sec.insertBefore(off, $('agora')); else sec.appendChild(off);
  }
  // Route de la Tapisserie : tous les paliers du Chant (affichée dans l'onglet Tapisserie)
  function afficherRoute() {
    const LIB = { carte: ['🆕', 'Une carte inédite'], fil: ['🧵', 'Un Fil de réserve'], amphore: ['🏆', 'Une amphore dorée'] };
    const n = profil.rangs.filter(r => !r.echo).length, pal = P.prochainPalier(profil);
    $('routeTresors').innerHTML = `<details class="autres"><summary>Route de la Tapisserie${pal ? ' · prochain cadeau au rang ' + pal.rang + ' (encore ' + (pal.rang - n) + ')' : ''}</summary>` + (profil.joursJoues < 1 ? '<div class="info">Ta première épreuve tissera le premier rang.</div>' : '') +
      Object.keys(P.ROUTE).map(Number).sort((x, y) => x - y).map(r => { const t = LIB[P.ROUTE[r].type || P.ROUTE[r]] || ['🎁', 'Une récompense'];
        const etat = profil.route && profil.route[r] ? 'fait' : pal && pal.rang === r ? 'prochain' : '';
        return `<div class="palier ${etat}"><span class="ic">${etat === 'fait' ? '✅' : t[0]}</span><span>${t[1]}</span><span class="rang">rang ${r}${etat === 'prochain' ? ' · encore ' + (r - n) : ''}</span></div>`; }).join('') + '</details>';
  }

  // ---------- Onglet Tapisserie (et Chronique) ----------
  function ouvrirTapisserie() {
    ecran('tapisserie');
    afficherRoute();
    const r = T.dessiner($('tapisAccueil'), profil.rangs);
    $('tapisCompte').textContent = 'Chant ' + r.chant + ' · ' + r.tisses + ' / 30 rangs';
    // Le motif à tisser : aperçu de la tapisserie achevée, et ce qu'elle représente
    const MOTIF = {
      I: ["🐲 L'Hydre de l'étang", "sous un ciel d'étoiles, au-dessus des eaux noires de l'étang", 'Hydre éveillée'],
      II: ['🦂 Campé, la Geôlière', 'au-dessus de la lave des Forges, sous un ciel de braises', 'Campé'],
      III: ['🐳 Kétos, le monstre des abysses', 'surgissant de la mer au couchant', 'Kétos']
    }[r.chant];
    const DEC = { I: 0, II: 30, III: 60 }[r.chant];
    T.dessiner($('tapisApercu'), Array.from({ length: 30 }, (_, i) => ({ jour: DEC + i + 1, jc: DEC + i + 1, chant: r.chant === 'I' ? undefined : r.chant, victoire: true, etoiles: 3 })), null, { chant: r.chant });
    $('tapisMotifTxt').innerHTML = MOTIF ? `<b>Le motif du Chant ${r.chant}</b> : ${MOTIF[0]}, ${MOTIF[1]}. C'est le Gardien du Sceau de ce chant.<br>Chaque épreuve tisse un rang, de bas en haut : le décor d'abord, puis ${MOTIF[2]} apparaît, rang après rang. En transparence, ce qui reste à tisser.` : '';
    $('tapisLegende').textContent = !r.tisses ? 'Ta tapisserie est vierge. Chaque épreuve y tisse un rang, de bas en haut.'
      : r.splendide ? '✨ Aucun accroc : ta tapisserie est splendide. Touche un rang pour revoir ta journée.' : 'Touche un rang pour revoir ta journée. Chaque victoire parfaite la rend plus belle.';
  }
  $('btnChroniqueModale').onclick = () => { $('titreModale').textContent = '📜 Chronique'; $('onglets').innerHTML = ''; $('lexiqueCorps').innerHTML = chroniqueHtml(); $('modale').classList.add('visible'); };
  $('tapisAccueil').onclick = e => {
    const t = T.rangTouche($('tapisAccueil'), profil.rangs, e);
    if (!t) return;
    const r = t.rang, j = jourDuRecit(t.jour), ch = j && j.choix, opt = ch && ch.options.find(o => o.id === profil.histoire.choix['j' + t.jour]);
    $('titreModale').textContent = 'Jour ' + t.jour + (r ? ' · ' + r.titre : '');
    $('onglets').innerHTML = '';
    $('lexiqueCorps').innerHTML = !r ? `<div class="ligne">Ce rang n'est pas encore tissé.${t.jour > profil.joursJoues + 1 ? ' Il le sera dans ' + (t.jour - profil.joursJoues - 1) + ' jour(s).' : ' C\'est celui de ton épreuve du jour.'}</div>`
      : `<div class="ligne" style="font-size:22px">${r.victoire ? '★'.repeat(r.etoiles) + '☆'.repeat(3 - r.etoiles) + ' Victoire' : '✕ Défaite : ce rang est abîmé'}</div>
        ${r.recit ? `<div class="ligne"><i>${r.recit}</i></div>` : ''}<div class="ligne">${r.resume}</div>${opt ? `<div class="ligne">🔀 Ton choix : ${opt.texte}.</div>` : ''}`;
    $('modale').classList.add('visible');
  };
  // Les Réglages s'ouvrent aussi en pleine partie (histoire, combat) : « Retour » ramène à l'écran quitté
  let ecranAvantReglages = null;
  $('btnReglages').onclick = () => {
    if ($('reglages').classList.contains('actif')) return;
    ecranAvantReglages = partie ? (document.querySelector('.ecran.actif') || {}).id : null;
    document.querySelector('.outilsTest').style.display = partie ? 'none' : '';
    $('btnInviter').closest('.carteReglage').style.display = partie ? 'none' : '';
    const r = SON.reglages(); $('reglageSfx').checked = r.sfx !== false; $('reglageAmb').checked = r.amb !== false;
    $('reglagePseudo').value = profil.pseudo || '';
    $('reglageVoix').checked = VOIX.actif(); $('reglageVoix').disabled = !VOIX.disponible();
    const c = S.conf(); $('joueurActuel').textContent = c && c.joueur ? 'Partie de ' + c.joueur.charAt(0).toUpperCase() + c.joueur.slice(1) : '';
    ecran('reglages');
  };
  $('reglagePseudo').onchange = e => { profil.pseudo = e.target.value.trim().slice(0, 20); sauver(); };
  $('reglageSfx').onchange = e => SON.regler('sfx', e.target.checked);
  if (window.Cine) { $('reglageAnim').value = Cine.reglages().mode; $('reglageAnim').onchange = e => { Cine.regler('mode', e.target.value); SON.jouer('clic'); }; Cine.appliquerClasse(); }
  $('reglageAmb').onchange = e => SON.regler('amb', e.target.checked);
  $('reglageVoix').onchange = e => { VOIX.regler(e.target.checked); if (e.target.checked) VOIX.dire('clotho', 'Je te lirai les paroles de l\'histoire.'); };

  // ---------- Inviter un joueur : une partie séparée, sauvegardée dans le même script Google ----------
  const motsCle = ['olivier', 'lyre', 'amphore', 'trident', 'laurier', 'chouette', 'egide', 'nectar', 'meandre', 'colonne', 'griffon', 'sirene', 'cyprès', 'fuseau', 'navette', 'oracle'];
  const nouvelleCle = () => [0, 1].map(() => motsCle[Math.floor(Math.random() * motsCle.length)].normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join('-') + '-' + (10 + Math.floor(Math.random() * 90));
  $('btnInviter').onclick = () => {
    const c = S.conf();
    $('titreModale').textContent = '👥 Inviter un joueur'; $('onglets').innerHTML = '';
    if (!c || c.joueur) {
      $('lexiqueCorps').innerHTML = '<p>Pour inviter quelqu\'un, la sauvegarde commune doit d\'abord être configurée sur cet appareil avec ton propre script (Réglages, Sauvegarde, Configurer).</p>';
      return $('modale').classList.add('visible');
    }
    $('lexiqueCorps').innerHTML = `<p class="small">Ton invité aura <b>sa propre partie</b>, sauvegardée dans ton script Google mais dans un fichier séparé. Vous jouez chacun à votre rythme, les jours que vous voulez.</p>
      <label class="small">Prénom de l'invité (lettres et chiffres, sans espace)</label><input id="invPrenom" placeholder="julie" maxlength="20">
      <button id="invOk" style="width:100%;margin-top:8px">Préparer l'invitation</button><div id="invEtapes"></div>`;
    $('modale').classList.add('visible');
    $('invOk').onclick = () => {
      const prenom = $('invPrenom').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
      if (!prenom) return;
      const cle = nouvelleCle();
      const jeton = btoa(unescape(encodeURIComponent(JSON.stringify({ u: c.url, j: prenom, c: cle })))).replace(/=+$/, '');
      const lien = location.origin + location.pathname + '#rejoindre=' + jeton;
      $('invEtapes').innerHTML = `<p><b>1.</b> Dans ton script Google : <i>Paramètres du projet</i>, <i>Propriétés du script</i>, <i>Ajouter</i> :<br>nom <b>CLE_${prenom.toUpperCase()}</b>, valeur <b>${cle}</b></p>
        <p class="small">(La toute première fois seulement : remplace aussi le code du script par la dernière version de <i>sauvegarde/Code.gs</i>, puis <i>Déployer</i>, <i>Gérer les déploiements</i>, modifier, <i>Nouvelle version</i>.)</p>
        <p><b>2.</b> Envoie ce lien à ${prenom.charAt(0).toUpperCase() + prenom.slice(1)}. Il lui suffit de l'ouvrir sur chacun de ses appareils :</p>
        <div class="lienInvit">${lien}</div>
        <button id="invPartager" style="width:100%;margin-top:6px">📤 Partager le lien</button>
        <p class="small">Ce lien donne accès à sa partie seulement, jamais à la tienne.</p>`;
      $('invPartager').onclick = async () => {
        try { if (navigator.share) await navigator.share({ title: 'Le Fil des Moires', text: 'Rejoins Le Fil des Moires avec ta propre partie :', url: lien }); else { await navigator.clipboard.writeText(lien); $('invPartager').textContent = '✅ Lien copié'; } } catch (e) { /* partage annulé */ }
      };
    };
  };

  // Ouverture d'un lien d'invitation (#rejoindre=...) : configure la sauvegarde de l'invité sur cet appareil
  function rejoindre() {
    const m = location.hash.match(/rejoindre=([A-Za-z0-9+/=_-]+)/);
    if (!m) return false;
    history.replaceState(null, '', location.pathname);
    let inv; try { inv = JSON.parse(decodeURIComponent(escape(atob(m[1])))); } catch (e) { return false; }
    if (!inv || !inv.u || !inv.j || !inv.c) return false;
    const actuel = S.conf();
    if (actuel && actuel.joueur === inv.j && actuel.url === inv.u) return false; // déjà configuré
    const Prenom = inv.j.charAt(0).toUpperCase() + inv.j.slice(1);
    $('titreModale').textContent = '🧵 Bienvenue, ' + Prenom; $('onglets').innerHTML = '';
    const remplace = profil.joursJoues > 0 && !(actuel && actuel.joueur === inv.j);
    $('lexiqueCorps').innerHTML = `<p>Tu rejoins <b>Le Fil des Moires</b> avec ta propre partie. Elle sera sauvegardée en ligne : ouvre le même lien sur ton téléphone et ton ordinateur pour retrouver ta progression partout.</p>
      ${remplace ? '<p class="small">⚠️ Une autre partie est enregistrée sur cet appareil : elle sera remplacée par la tienne.</p>' : ''}
      <button class="principal" id="rejOk" style="width:100%">Commencer ma partie</button><p class="small" id="rejMsg"></p>`;
    $('modale').classList.add('visible');
    $('rejOk').onclick = async () => {
      $('rejMsg').textContent = 'Connexion à la sauvegarde...';
      const r = await S.tester(inv.u, inv.c, inv.j);
      if (r !== 'ok') { $('rejMsg').textContent = ({
        ancien: '❌ Le script de sauvegarde n\'est pas à jour : la personne qui t\'a invité doit y coller le dernier Code.gs puis, dans Gérer les déploiements, modifier le déploiement existant en « Nouvelle version ».',
        joueur: '❌ Le script ne connaît pas encore « CLE_' + inv.j.toUpperCase() + ' » : la personne qui t\'a invité doit l\'ajouter dans les Propriétés du script.',
        cle: '❌ La clé « CLE_' + inv.j.toUpperCase() + ' » du script ne correspond pas à « ' + inv.c + ' » : vérifie la valeur dans les Propriétés du script.' })[r] || '❌ Pas de connexion : réessaie dans un moment.'; return; }
      S.configurer({ url: inv.u, cle: inv.c, joueur: inv.j });
      if (remplace || (actuel && actuel.joueur !== inv.j)) { profil = migrer(profilVide()); profil.raz = Date.now(); stock.ecrire('profil', profil); }
      if (!profil.pseudo) profil.pseudo = Prenom;
      $('modale').classList.remove('visible');
      await synchroniser(); accueil();
    };
    return true;
  }
  $('versionJeu').innerHTML = 'Version 1.60.0 · illustrations Fluent Emoji (MIT)<br>Décors : peintures du domaine public (Chichkine, Friedrich, Böcklin, von Klenze), Wikimedia Commons';
  $('reglagesOk').onclick = () => { if (partie && ecranAvantReglages) ecran(ecranAvantReglages); else accueil(); };
  $('reglageClotho').onchange = e => { profil.clotho = e.target.value; sauver(); };

  function demarrer(echo, express) {
    const jour = echo ? Math.max(1, profil.joursJoues) : profil.joursJoues + 1;
    let ep = E.epreuve(jour, aujourdhui(), profil.histoire);
    // Épreuve express (pour rattraper son retard) : l'histoire du jour, puis seulement la dernière rencontre (2 étoiles au plus)
    if (express && ep.rencontres.length > 1) ep = Object.assign({}, ep, { rencontres: [ep.rencontres[ep.rencontres.length - 1]], express: true });
    const graine = echo ? Math.floor(Math.random() * 1e9) : M.graineDuJour(aujourdhui() + '|' + jour);
    const totalEnnemis = ep.rencontres.reduce((n, r) => n + r.ennemis.length, 0);
    partie = { lies: [], echo, jour, ep, rencontre: 0, reprise: null, gloire: ep.gloire ? Math.max(0, Math.min(100, P.gloireDepart(profil) + (ep.gloireBonus || 0))) : 0, graine, affUsage: {}, coupMax: null, kos: 0, vaincus: 0, totalEnnemis, dernierEnnemi: null, pvAff: {} };
    partie.express = !!ep.express;
    partie.stats = { degats: {}, reactions: {}, interruptions: 0 };
    $('mode').textContent = echo ? 'Écho' : 'Jour ' + jour + (ep.express ? ' ⚡' : '');
    majAmbChapitre(ep);
    if (jour === 4 && !echo) clotho('discret');
    const suite = () => { if (jour > 3) ouvrirCollection(true); else presenterEnnemis(); };
    const nouveaux = echo ? [] : Object.keys(ep.equipe).filter(id => !profil.compagnons.includes(id));
    const enchainer = () => { const id = nouveaux.shift(); if (id) presenterCompagnon(id, enchainer); else suite(); };
    const lancerScene = () => { if (!echo && ep.scene && ep.scene.length) montrerScene(ep, () => ensuite(enchainer, 0)); else ensuite(enchainer, 0); };
    // Les grandes révélations s'ouvrent sur un interlude animé (une seule fois)
    const rev = !echo && window.Interlude && REVELATIONS[jcEp(ep)], cleRev = 'rev' + jcEp(ep);
    if (rev && !profil.vus[cleRev]) { profil.vus[cleRev] = true; sauver(); Interlude.jouer(Interlude.revelation(rev.id, rev.lignes, rev.titre), lancerScene); }
    else lancerScene();
  }
  // Révélations : un court interlude animé avant la scène du jour
  const REVELATIONS = {
    20: { id: 'atropos', titre: 'Les ciseaux dans le ciel', lignes: [['narrateur', "Au crépuscule, le ciel s'est ouvert."], ['narrateur', "Deux lames immenses se sont refermées, et des fils d'or sont tombés comme une pluie."]] },
    22: { id: 'kronar', titre: "Ce qui dort sous l'étang", lignes: [['narrateur', "Cette nuit, l'étang a débordé. Sous l'eau noire, quelque chose de très vieux respire."], ['narrateur', "Sept étoiles enchaînent une bête plus ancienne que les dieux. L'une d'elles se fissure."]] },
    31: { id: 'fuseau', titre: 'Le quatrième fuseau', lignes: [['narrateur', "Sur le Grand Métier, il y a quatre fuseaux. Trois tournent depuis toujours."], ['narrateur', "Le quatrième n'avait jamais tourné. Une nuit, Clotho l'a fait tourner. Une fois. Une seule."]] },
    46: { id: 'statue', titre: 'La statue sans visage', lignes: [['narrateur', "Au centre du labyrinthe, une statue de bronze, un glaive à la main."], ['narrateur', "Quelqu'un a effacé son visage au burin. Il y a très longtemps."]] },
    55: { id: 'atropos', titre: 'Atropos', lignes: [['narrateur', "Devant les Portes du Tartare, une femme voilée attend, des ciseaux à la main."], ['atropos', "Enfin. Je te vois, Errant."]] },
    86: { id: 'atropos', titre: 'Au sommet du phare', lignes: [['narrateur', "Au sommet du phare, les ciseaux d'or sont ouverts."], ['narrateur', "Entre les deux lames, un fil très fin, presque transparent. Celui de Phaéna."]] }
  };

  // ---------- Récit : scènes, choix, Chronique ----------
  function nomChapitre(ep) {
    if (ep.chapitre) return 'Chant ' + ep.chant + ' · Chapitre ' + ep.chapitre.num + ' : ' + ep.chapitre.titre;
    return ep.interlude ? 'Entre deux Chants' : '';
  }
  function repliqueHtml(l) {
    const p = C.PERSOS[l[0]] || C.PERSOS.narrateur;
    const classe = l[0] === 'narrateur' ? 'recit' : l[0] === 'kelos' ? 'muet' : '';
    return `<div class="replique ${classe}"><div class="por">${p.emoji}</div><div class="bul">${p.nom && !classe ? '<b>' + p.nom + '</b>' : ''}${l[1]}</div></div>`;
  }
  // Affiche les répliques une à une. Le bouton révèle tout d'un coup, puis continue.
  function montrerScene(ep, suite) {
    $('sceneChap').textContent = nomChapitre(ep);
    $('sceneTitre').textContent = 'Jour ' + ep.jour + ' · ' + ep.titre.replace(/^Le Prologue : /, '');
    const enjS = window.Recit && Recit.enjeu(jcEp(ep));
    // Avant la scène : ce qu'a coûté la défaite d'hier, et un rappel de où l'on va
    const jcS = jcEp(ep), RC = window.Recit;
    const hier = profil.rangs.filter(r => !r.echo && (r.chant === 'II' || r.chant === 'III' ? r.jc : r.jour) === jcS - 1 && (r.chant || 'I') === chantEp(ep)).pop();
    const scene = [].concat(RC && hier && !hier.victoire && RC.REVERS[jcS - 1] ? [RC.REVERS[jcS - 1]] : [], RC && RC.AVANT[jcS] || [], ep.scene);
    ep = Object.assign({}, ep, { scene });
    $('sceneLignes').innerHTML = ep.scene.map(repliqueHtml).join('') + (enjS ? `<div class="replique enjeuL"><div class="enjeu"><b>🎯 Aujourd'hui :</b> ${enjS}</div></div>` : '');
    $('sceneChoix').innerHTML = '';
    const lignes = [...$('sceneLignes').children];
    let i = 0, minuteur = null, coupe = false;
    const fin = () => { $('sceneOk').textContent = 'Au combat !'; };
    // Avec les voix : chaque réplique s'affiche puis est lue, la suivante attend la fin de la lecture
    const suivante = () => {
      if (coupe || i >= lignes.length) return;
      const k = i++; lignes[k].classList.add('vue');
      // le temps de lire : environ 45 ms par lettre (entre 1,6 et 4,5 s) sans les voix
      const lg = ((ep.scene[k] || [0, enjS || ''])[1] || '').length;
      const apres = () => { if (i === lignes.length) fin(); else minuteur = setTimeout(suivante, T_(VOIX.actif() ? 350 : Math.max(1600, Math.min(4500, 45 * lg)))); };
      // si la voix échoue ou s'arrête trop tôt, on laisse quand même le temps de lire
      const ligne = ep.scene[k] || ['narrateur', enjS || ''];
      const t0 = Date.now(), lecture = T_(Math.min(1300, 25 * ligne[1].length));
      if (VOIX.actif() && ep.scene[k]) VOIX.dire(ligne[0], ligne[1]).then(() => { if (!coupe) setTimeout(apres, Math.max(0, lecture - (Date.now() - t0))); }); else apres();
    };
    $('sceneOk').textContent = 'Passer'; $('sceneOk').style.display = 'block';
    $('sceneOk').onclick = () => {
      if (i < lignes.length) { coupe = true; VOIX.stop(); clearTimeout(minuteur); while (i < lignes.length) lignes[i++].classList.add('vue'); fin(); return; }
      coupe = true; VOIX.stop(); suite();
    };
    ecran('scene');
    minuteur = setTimeout(suivante, T_(250));
  }
  // Choix de fin d'épreuve : enregistré dans profil.histoire, avec son effet
  function montrerChoix(ep, suite) {
    const ch = ep.choix, cle = ep.cle || 'j' + ep.jour;
    $('sceneChap').textContent = nomChapitre(ep);
    $('sceneTitre').textContent = 'Un choix';
    const f = partie.ep.fin && partie.ep.fin[partie.etat.fini === 'victoire' ? 'victoire' : 'defaite'];
    $('sceneLignes').innerHTML = f ? repliqueHtml(f) : '';
    [...$('sceneLignes').children].forEach(e => e.classList.add('vue'));
    $('sceneChoix').innerHTML = `<div class="question">${ch.question}</div>` + ch.options.map((o, k) => `<button class="option" data-k="${k}">${o.texte}</button>`).join('');
    $('sceneOk').style.display = 'none';
    $('sceneChoix').querySelectorAll('.option').forEach(b => b.onclick = () => {
      const o = ch.options[+b.dataset.k];
      const niveaux = P.appliquerChoix(profil, cle, o);
      // Le « Précédemment » et la Chronique racontent la conséquence du choix
      const rang = profil.rangs.filter(r => !r.echo && r.jour === ep.jour).pop();
      if (rang) rang.recit = o.resultat.replace(/\s*\([^)]*\)/g, '');
      sauver();
      $('sceneChoix').innerHTML = '';
      $('sceneLignes').insertAdjacentHTML('beforeend', repliqueHtml(['narrateur', o.resultat]));
      VOIX.dire('narrateur', o.resultat);
      setTimeout(() => $('sceneLignes').lastElementChild.classList.add('vue'), 30);
      $('sceneOk').textContent = 'Continuer'; $('sceneOk').style.display = 'block';
      $('sceneOk').onclick = () => { VOIX.stop(); if (niveaux) clotho('niveau'); suite(); };
    });
    ecran('scene');
  }
  const jourDuRecit = jj => (jj > 60 && C3 ? C3.JOURS[jj] : jj > C.DERNIER_JOUR && C2 ? C2.JOURS[jj] : C.JOURS[jj]);
  function chroniqueHtml() {
    const h = profil.histoire;
    const rangs = profil.rangs.filter(r => !r.echo);
    const ligneJour = r => {
      const jj = r.jc || r.jour, j = r.chant === 'III' ? C3.JOURS[jj] : r.chant === 'II' ? C2.JOURS[jj] : (jj <= C.DERNIER_JOUR ? C.JOURS[jj] : null), ch = j && j.choix, pris = h.choix['j' + jj];
      const opt = ch && ch.options.find(o => o.id === pris);
      return `<div class="chroJour"><div class="t">Jour ${r.jour} · ${r.titre} ${r.victoire ? '★'.repeat(r.etoiles) : '✕'}</div>${r.recit || r.resume}${opt ? `<div class="c">🔀 Ton choix : ${opt.texte}.</div>` : ''}</div>`;
    };
    const trois = rangs.filter(r => r.chant === 'III'), deux = rangs.filter(r => r.chant === 'II'), un = rangs.filter(r => !r.chant || r.chant === 'I').filter(r => r.jour <= C.DERNIER_JOUR), finale = rangs.filter(r => (!r.chant || r.chant === 'I') && r.jour > C.DERNIER_JOUR);
    let html = '';
    if (C3 && (trois.length || h.sceaux.includes('campe'))) {
      html += `<div class="bourse" style="margin-top:8px"><span>📜 Chronique du Chant III</span><span>${h.sceaux.includes('ketos') ? '✨ Sceau du Couchant : tenu' : '🌑 Sceau du Couchant : menacé'}</span></div>`;
      C3.CHAPITRES.forEach(c => {
        const liste = trois.filter(r => r.jc >= c.debut && r.jc <= c.fin);
        html += `<div class="chroChap">Chapitre ${c.num} : ${c.titre}</div>` + (liste.length ? liste.map(ligneJour).join('') : '<div class="chroVide">Pas encore tissé.</div>');
      });
    }
    if (deux.length || h.sceaux.includes('maia')) {
      html += `<div class="bourse" style="margin-top:8px"><span>📜 Chronique du Chant II</span><span>${h.sceaux.includes('campe') ? '✨ Sceau des Monts : tenu' : '🌑 Sceau des Monts : menacé'}</span></div>`;
      C2.CHAPITRES.forEach(c => {
        const liste = deux.filter(r => r.jc >= c.debut && r.jc <= c.fin);
        html += `<div class="chroChap">Chapitre ${c.num} : ${c.titre}</div>` + (liste.length ? liste.map(ligneJour).join('') : '<div class="chroVide">Pas encore tissé.</div>');
      });
    }
    html += `<div class="bourse" style="margin-top:8px"><span>📜 Chronique du Chant I</span><span>${h.sceaux.includes('maia') ? '✨ Sceau de Maïa : tenu' : '🌑 Sceau de Maïa : menacé'}</span></div>`;
    C.CHAPITRES.forEach(c => {
      const liste = un.filter(r => r.jour >= c.debut && r.jour <= c.fin);
      html += `<div class="chroChap">Chapitre ${c.num} : ${c.titre}</div>` + (liste.length ? liste.map(ligneJour).join('') : '<div class="chroVide">Pas encore tissé.</div>');
    });
    if (finale.length) html += '<div class="chroChap">La finale, rejouée</div>' + finale.map(ligneJour).join('');
    return html;
  }

  // ---------- Présentation des ennemis ----------
  function ficheEnnemi(e) {
    return `<div class="fiche"><div class="e">${e.emoji}</div><div>
      <h4>${e.nom}${e.gardien ? ' · Gardien' : ''}</h4>
      <span class="tag">${aff(e.affinite).icone} ${aff(e.affinite).nom}</span><span class="tag">❤️ ${e.pvMax} PV</span><span class="tag">💨 vitesse ${e.vitesse}</span>
      <p><i>${e.desc || ''}</i></p>
      <p>✅ <b>Faible contre</b> : ${listeAff(faiblesses(e.affinite))}<br>⛔ <b>Résiste à</b> : ${listeAff(forces(e.affinite))}</p>
      <p class="special">★ ${e.special || ''}</p>
      <p>Attaques : ${e.competences.map(c => aff(c.affinite).icone + ' ' + c.nom).join(', ')}</p>
    </div></div>`;
  }
  function presenterEnnemis() {
    if (partie) partie.cineVus = {};
    document.querySelectorAll('.cine').forEach(x => x.remove()); Minut.reprendre(); // jamais de combat suspendu par une cinématique d'avant
    const r = partie.ep.rencontres[partie.rencontre];
    // Un Gardien se lève : courte transition animée avant de le présenter
    const g = !partie.mode && !partie.echo && window.Interlude && r.ennemis.map(id => D.ENNEMIS[id]).find(x => x && x.gardien);
    partie.gardiensVus = partie.gardiensVus || {};
    if (g && !partie.gardiensVus[partie.rencontre]) {
      partie.gardiensVus[partie.rencontre] = true;
      const pg = D.PAROLES_GARDIENS && D.PAROLES_GARDIENS[g.id];
      const texte = (window.Recit && Recit.etape(jcEp(partie.ep), r.nom)) || (pg && pg[0].replace(/^\*|\*$/g, '')) || '';
      return Interlude.jouer(Interlude.gardien({ emoji: g.emoji, nom: g.nom, decor: partie.ep.chapitre && Interlude.DECOR_CHAP[partie.ep.chapitre.num] }, texte), presenterEnnemis);
    }
    $('introTitre').textContent = r.nom + ' · ce qui t\'attend';
    const et = !partie.mode && window.Recit ? Recit.etape(jcEp(partie.ep), r.nom) : null, nR = partie.ep.rencontres.length;
    $('introEtape').innerHTML = et ? `<div class="etapeRec"><span class="n">${nR > 1 ? 'Étape ' + (partie.rencontre + 1) + ' sur ' + nR + ' · ' : ''}${r.nom}</span>${et}</div>` : '';
    $('introListe').innerHTML = (partie.mode ? partie.ennemis : P.ennemisPourJoueur(r, profil, partie.jour)).map(ficheEnnemi).join('');
    ecran('intro');
    if (partie.rencontre === 0 && !(partie.mode === 'labyrinthe' && partie.salle > 1)) avertirTalismans();
  }
  // Un talisman porté par un personnage qui ne combat pas, alors qu'un combattant n'en a pas : on le signale (une fois par jour)
  function avertirTalismans() {
    if (typeof A === 'undefined' || !profil.activites || profil.activites.avisTalisman === aujourdhui()) return;
    const portes = A.portesDe(profil.activites), equipe = partie.mode ? partie.allies : P.equipeDuJoueur(partie.ep, profil, partie.jour);
    const cles = equipe.map(u => u.id === 'errant' || u.id === 'phaena' ? u.id : u.lienUid || u.id);
    const nus = equipe.filter((u, i) => !portes[cles[i]] && !u.chimere), oisifs = Object.keys(portes).filter(k => !cles.includes(k));
    if (!nus.length || !oisifs.length) return;
    profil.activites.avisTalisman = aujourdhui();
    const t = A.talisman(portes[oisifs[0]]);
    toast('💡 ' + t.emoji + ' ' + t.nom + ' est porté par ' + porteurNom(oisifs[0]) + ', qui ne combat pas. ' + nus[0].nom + ' pourrait le porter (Forge).');
  }
  $('btnCombat').onclick = () => {
    ecran('combat'); lancerRencontre(); };

  function lienDuJour() {
    const b = P.lienBonus(profil);
    if (partie.ep.lienBonus) D.CREATURES.forEach(c => { b[c.id] = (b[c.id] || 0) + partie.ep.lienBonus; });
    return b;
  }
  function lancerRencontre() {
    const r = partie.ep.rencontres[partie.rencontre];
    const copie = x => JSON.parse(JSON.stringify(x));
    const fondCombat = partie.mode === 'arene' ? 'art/decor/agora.jpg' : partie.mode === 'titan' ? 'art/decor/fils.jpg' : partie.mode === 'labyrinthe' ? 'art/decor/ruines.jpg' : decorDe(partie.ep, partie.jour);
    $('combat').style.setProperty('--decor', `url('${fondCombat}')`);
    partie.etat = M.creerCombat({ graine: partie.graine + partie.rencontre * 101,
      allies: partie.mode ? copie(partie.allies) : A.appliquerTalisman(P.equipeDuJoueur(partie.ep, profil, partie.jour), profil.activites).concat(partie.ep.invite ? [P.invite(partie.ep.invite, profil)] : []),
      chaleur: !partie.mode && !!partie.ep.chaleur, maree: !partie.mode && !!partie.ep.maree,
      ennemis: partie.mode ? copie(partie.ennemis) : P.ennemisPourJoueur(r, profil, partie.jour), reprise: partie.reprise, gloire: partie.gloire,
      gloireActive: partie.mode ? false : partie.ep.gloire, secondSouffle: partie.mode ? false : P.secondSouffle(profil), lienBonus: partie.mode ? {} : lienDuJour(),
      renfort: partie.mode === 'lecon' ? null : P.renfortDuJoueur(profil) });
    // Soutien de Clotho : après une défaite contre ce Gardien, l'équipe revient un peu plus forte
    const rev = !partie.mode && !partie.echo && profil.revanche ? Math.max(0, ...partie.etat.unites.filter(u => u.camp === 'ennemi' && u.gardien).map(u => profil.revanche[u.id] || 0)) : 0;
    if (rev > 0) {
      const k = 1 + rev * REVANCHE_BONUS;
      partie.etat.unites.filter(u => u.camp === 'allie').forEach(u => { const p = u.pv / u.pvMax; u.pvMax = Math.round(u.pvMax * k); u.pv = Math.round(u.pvMax * p); u.attaque = Math.round(u.attaque * k); });
      setTimeout(() => toast('🧵 Soutien de Clotho : +' + Math.round(100 * rev * REVANCHE_BONUS) + ' % de PV et d\'attaque pour cette revanche'), 800);
    }
    // Coupe d'Hébé : une seule relève par épreuve, même sur plusieurs rencontres
    if (partie.hebeBue) partie.etat.unites.forEach(u => { if (u.camp === 'allie' && u.releve) u.releveUse = true; });
    const o = profil.activites && profil.activites.oracle;
    if (!partie.mode && !partie.echo && partie.rencontre === 0 && o && o.presage === partie.jour) {
      partie.etat.unites.filter(u => u.camp === 'allie').forEach(u => { u.etats.critique = true; });
      delete o.presage;
    }
    if (partie.mode) partie.etat.unites.filter(u => u.camp === 'ennemi').forEach(u => { u.liable = false; });
    else partie.etat.unites.filter(u => u.camp === 'ennemi').forEach(u => { u.liable = P.liable(u.id); P.noterCodex(profil, u.id, 'vu'); });
    partie.pvAff = {};
    const etC = !partie.mode && window.Recit ? Recit.etape(jcEp(partie.ep), r.nom) : null;
    $('nomRencontre').innerHTML = echapper(r.nom) + (etC ? `<span class="etapeCombat">${echapper(etC)}</span>` : '');
    if (etC && !partie.echo) journal('📜 ' + etC);
    $('journal').innerHTML = '';
    $('blocGloire').style.display = partie.ep.gloire ? 'flex' : 'none';
    $('btnIndice').style.display = guidage() === 'discrete' ? 'inline-block' : 'none';
    afficher();
    if (partie.rencontre === 0) clotho('debut');
    clotho('intention');
    if (partie.etat.unites.some(u => u.gardien)) clotho('gardien');
    if (partie.ep.gloire) clotho('gloireIntro');
    ensuite(boucle, 400);
  }

  // ---------- Boucle de combat ----------
  let toursJoueur = 0;
  function boucle() {
    const etat = partie.etat;
    if (etat.fini) return finRencontre();
    const d = M.debutTour(etat);
    const duree = animer(d.evenements);
    ensuite(() => {
      afficher(d.acteur);
      if (etat.fini || M.verifierFin(etat)) return ensuite(finRencontre, 500);
      if (d.passe) { if (d.acteur) journal(d.acteur.nom + ' ne peut pas agir.'); return ensuite(boucle, 600); }
      if (M.vivants(etat, 'ennemi').some(e => e.intention && e.intention.grand)) clotho('annonce');
      if (d.acteur.camp === 'ennemi') {
        ensuite(() => {
          const ev = M.tourEnnemi(etat, d.acteur);
          const t = animer(ev);
          Minut.dans(() => { afficher(); ensuite(boucle, 300); }, t);
        }, 650);
      } else {
        if (partie.mode === 'titan') {
          if (partie.actions >= A.ACTIONS_TITAN) { etat.fini = 'limite'; return ensuite(finRencontre, 300); }
          partie.actions++; $('nomRencontre').textContent = 'Assaut · action ' + partie.actions + ' / ' + A.ACTIONS_TITAN;
        }
        toursJoueur++;
        SON.jouer('tour');
        if (toursJoueur === 1) clotho('energie');
        if (toursJoueur === 3) clotho('poids');
        if (d.acteur.competences.some(c => c.type === 'garde')) clotho('garde');
        const lier = d.acteur.competences.find(c => c.type === 'lier');
        if (lier) clotho('lierCarte');
        if (lier && M.ciblesPossibles(etat, d.acteur, lier).length) clotho('lier');
        occupe = false;
        montrerActions(d.acteur);
      }
    }, duree);
  }

  function finRencontre() {
    if (partie.mode === 'labyrinthe' && partie.etat.fini === 'victoire') return salleSuivante();
    if (partie.mode) return terminerActivite();
    const etat = partie.etat;
    if (etat.unites.some(u => u.camp === 'allie' && u.releve && u.releveUse)) partie.hebeBue = true;
    if (etat.fini === 'victoire' && partie.rencontre < partie.ep.rencontres.length - 1) {
      partie.reprise = {};
      etat.unites.filter(u => u.camp === 'allie').forEach(u => {
        const pv = u.ko ? Math.round(u.pvMax * 0.25) : Math.min(u.pvMax, u.pv + Math.round(u.pvMax * D.SOIN_ENTRE));
        partie.reprise[u.id] = { pv, energie: u.energie };
      });
      partie.gloire = etat.gloire;
      partie.rencontre++;
      banniere('Victoire !', 'L\'équipe reprend son souffle', '+30 % PV');
      return ensuite(() => { cacherBanniere(); presenterEnnemis(); }, 1500);
    }
    if (window.Cine && Cine.actif()) return Cine.fin(etat.fini === 'victoire', terminerEpreuve);
    terminerEpreuve();
  }

  // ---------- Fin d'épreuve et tissage ----------
  function terminerEpreuve() {
    const etat = partie.etat;
    const victoire = etat.fini === 'victoire';
    const etoiles = partie.express ? Math.min(2, M.etoiles(etat)) : M.etoiles(etat);
    const couleur = Object.keys(partie.affUsage).sort((a, b) => partie.affUsage[b] - partie.affUsage[a])[0] || 'airain';
    const cible = partie.dernierEnnemi || etat.unites.find(u => u.camp === 'ennemi');
    const morceaux = [];
    morceaux.push(victoire ? 'Victoire sur ' + (etat.unites.find(u => u.gardien) || cible).nom : 'Défaite face à ' + cible.nom);
    if (partie.coupMax) morceaux.push('coup le plus fort : ' + partie.coupMax.nom + ' (' + partie.coupMax.degats + ')');
    morceaux.push(partie.kos ? partie.kos + ' chute' + (partie.kos > 1 ? 's' : '') + ' dans l\'équipe' : 'aucun héros tombé');
    const rang = { jour: partie.jour, date: aujourdhui(), titre: partie.ep.titre.replace(/^Le Prologue : /, ''), victoire, etoiles,
      couleur, motif: (etat.unites.find(u => u.gardien) || cible).emoji, resume: morceaux.join(', ') + '.', echo: partie.echo || undefined, express: partie.express || undefined };
    if (partie.ep.chant === 'II' || partie.ep.chant === 'III') { rang.chant = partie.ep.chant; rang.jc = partie.ep.jc; }
    // Équipe de l'épreuve, pour la carte de joueur du classement
    rang.equipe = etat.unites.filter(u => u.camp === 'allie').map(u => ({ id: u.id, ko: !!u.ko,
      cartes: (u.competences || []).filter(c => c.type !== 'garde' && c.type !== 'lier' && !c.prouesse).map(c => c.id) }));
    const parole = partie.ep.fin && partie.ep.fin[victoire ? 'victoire' : 'defaite'];
    if (parole) rang.recit = parole[1];
    const rangs = profil.rangs.concat([rang]);
    let g = null, niveaux = 0, butin = {}, dons = null, niveauAvant = profil.niveau;
    if (!partie.echo) {
      // Rattrapage : chaque jour manqué donne droit à une épreuve de plus (5 au maximum en réserve)
      const avant = profil.derniereDate, auj = aujourdhui();
      if (avant === auj) { if ((profil.rattrapage || 0) > 0) profil.rattrapage--; rang.rattrapage = true; } // sinon : épreuve en plus grâce au retard sur l'autre joueur
      else if (avant) profil.rattrapage = Math.min(5, (profil.rattrapage || 0) + Math.max(0, P.ecartJours(avant, auj) - 1));
      profil.jourJoue = { date: auj, n: jouesAujourdhui() + 1 };
      profil.rangs = rangs; profil.joursJoues = partie.jour; profil.derniereDate = auj;
      g = P.gains(victoire, etoiles);
      g = P.bonusDuJour(g, partie.ep);
      if (victoire) {
        const msgLien = pl => '🔗 ' + (pl.lien.surnom || pl.lien.espece) + ' : lien de niveau ' + pl.niveau + ' (+' + 5 * (pl.niveau - 1) + ' % de PV et d\'attaque)' + (pl.carte ? '. Nouvelle carte : ' + pl.carte.art + ' ' + pl.carte.nom + ' !' : '');
        const pl = P.progresserLien(profil); if (pl) setTimeout(() => toast(msgLien(pl)), 2500);
        const lr = P.renfortLien(profil), pr = lr && P.progresserLien(profil, lr); if (pr) setTimeout(() => toast(msgLien(pr)), pl ? 5200 : 2500);
      }
      const sceau = partie.ep.sceau || 'maia';
      if (victoire && partie.ep.final && !profil.histoire.sceaux.includes(sceau)) {
        profil.histoire.sceaux.push(sceau); partie.sceauTenu = sceau;
        if (sceau === 'maia' && !profil.histoire.debutChant2) profil.histoire.debutChant2 = partie.jour + 1;
        if (sceau === 'campe' && !profil.histoire.debutChant3) profil.histoire.debutChant3 = partie.jour + 1;
        if (partie.ep.epilogue) partie.epilogue = partie.ep.epilogue;
      }
      niveaux = P.ajouterXp(profil, g.xp);
      profil.drachmes += g.drachmes;
      if (victoire) { butin = P.butin(profil, partie.graine + 17, etoiles); dons = P.genererDon(profil, partie.graine + 29); }
      // Un coffre de butin par épreuve gagnée (dès que la Forge est ouverte)
      partie.coffre = victoire && window.Butin && A.debloquee(profil, 'forge') ? BU().ouvrirCoffre(profil, 'epreuve|' + partie.jour + '|' + partie.graine, { etoiles, chant: partie.ep.chant === 'III' ? 3 : partie.ep.chant === 'II' ? 2 : 1 }).objet : null;
      partie.route = P.reclamerRoute(profil, partie.graine + 41);
      partie.liens = partie.lies.map((id, k) => { P.noterCodex(profil, id, 'lie'); return P.lierCreature(profil, id, partie.graine + 53 + k, aujourdhui()); }).filter(Boolean);
      partie.aPresenter = partie.liens.filter(l => l.nouvelle).map(l => l.id);
      sauver();
    }
    ecran('fin');
    if (partie.sceauTenu && window.Interlude) {
      const NOMS_SCEAUX = { maia: 'Le Sceau de Maïa', campe: 'Le Sceau des Monts', ketos: 'Le Sceau du Couchant' };
      const fv = partie.ep.fin && partie.ep.fin.victoire, seq = Interlude.sceau(NOMS_SCEAUX[partie.sceauTenu] || 'Le Sceau', profil.histoire.sceaux.length, fv ? fv[1] : '', fv ? fv[0] : 'clotho');
      if (partie.sceauTenu === 'ketos') seq.push(...Interlude.revelation('filPremier', [['narrateur', "Dans la gorge de Kétos, un fil d'or, enroulé sur lui-même depuis des siècles."], ['narrateur', "Le fil du premier Errant."]], 'Au fond des abysses'));
      partie.sceauTenu = null;
      setTimeout(() => Interlude.jouer(seq), 600);
    }
    document.querySelector('#fin .tapis').style.display = '';
    $('finTitre').textContent = victoire ? 'Le fil tient' : 'Le fil a cédé';
    $('finEtoiles').textContent = victoire ? '★'.repeat(etoiles) + '☆'.repeat(3 - etoiles) : '✕';
    // Pourquoi pas 3 étoiles ? On le dit clairement
    const tombes = etat.unites.filter(u => u.camp === 'allie' && u.ko).map(u => u.nom);
    if (!victoire && !partie.echo) noterRevanche(etat);
    if (victoire && !partie.echo) etat.unites.filter(u => u.gardien).forEach(u => { if (profil.revanche) delete profil.revanche[u.id]; });
    if (!partie.echo && partie.jour > 3) {
      const pk = P.gagnerPlumes(profil, { victoire, gardien: etat.unites.some(u => u.gardien), kelosEnEquipe: etat.unites.some(u => u.id === 'griffon' && u.camp === 'allie') });
      if (pk.apres > pk.avant) setTimeout(() => toast('🪶 Kelos grandit : rang d\'orage ' + pk.apres + ' (+' + Math.round(100 * P.bonusKelos(pk.apres)) + ' % de PV et d\'attaque)' + (pk.palier ? '. Nouveau don : ' + pk.palier.nom + ', ' + pk.palier.desc + ' !' : '')), 6000);
    }
    if (victoire && !partie.echo && etat.unites.some(u => u.gardien)) { profil.sangTitan = (profil.sangTitan || 0) + 1; setTimeout(() => toast('🩸 +1 sang de Titan (pour la Chimère)'), 3500); }
    $('finConseil').textContent = !victoire ? '' : etoiles === 3 ? 'Toute l\'équipe est restée debout : 3 étoiles.'
      : (tombes.length === 1 ? tombes[0] + ' est tombé(e)' : tombes.join(', ') + ' sont tombés') + ' : 3 étoiles si toute l\'équipe reste debout jusqu\'au bout. Pense à la Garde et aux soins.';
    $('finXp').textContent = partie.echo ? 'Écho : rang non tissé' : '';
    afficherGains(g, niveaux, niveauAvant, butin);
    $('finBilan').innerHTML = (victoire ? '' : indiceDefaite(etat)) + bilanHtml(etat);
    // Une défaite a un prix dans le récit : le « Précédemment » de demain le raconte
    const rv = !victoire && !partie.echo && window.Recit && Recit.REVERS[jcEp(partie.ep)];
    if (rv) { rang.recit = rv[1]; sauver(); }
    $('finResume').textContent = rang.resume;
    const pers = parole && (C.PERSOS[parole[0]] || C.PERSOS.narrateur);
    $('finQui').textContent = pers ? (pers.emoji + ' ' + (pers.nom || '')).trim() + ' :' : 'Clotho :';
    $('finClotho').textContent = parole ? parole[1] : D.CLOTHO[victoire ? 'victoire' : 'defaite'];
    if (partie.epilogue) { const pe = C.PERSOS[partie.epilogue[0]]; $('finClotho').insertAdjacentHTML('afterend', `<div class="parchemin epilogue"><b>${pe.emoji} ${pe.nom} :</b> ${partie.epilogue[1]}</div>`); setTimeout(() => VOIX.dire(partie.epilogue[0], partie.epilogue[1]), T_(7000)); }
    else document.querySelectorAll('#ecranFin .epilogue, .epilogue').forEach(x => x.remove());
    document.querySelectorAll('#fin .demain').forEach(x => x.remove());
    if (!partie.echo) $('finClotho').parentNode.insertAdjacentHTML('afterend', demainHtml(partie.jour));
    if (parole && !partie.echo) setTimeout(() => VOIX.dire(parole[0], parole[1]), T_(1800));
    $('btnRetour').disabled = true;
    SON.jouer(victoire ? 'victoire' : 'defaite');
    setTimeout(() => SON.tissage(T_(2400)), 900);
    T.tisser($('tapisFin'), rangs, T_(2400), () => {
      if (!partie.echo) clotho('tapisserie');
      if (dons) proposerDon(dons); else $('btnRetour').disabled = false;
    });
  }

  // ---------- Après une défaite : un indice précis, et un soutien pour la revanche ----------
  const REVANCHE_MAX = 2, REVANCHE_BONUS = 0.08;
  function adversairePrincipal(etat) {
    const en = etat.unites.filter(u => u.camp === 'ennemi');
    return en.find(u => u.gardien && !u.ko) || en.find(u => u.gardien) || en.filter(u => !u.ko).sort((a, b) => b.pvMax - a.pvMax)[0] || partie.dernierEnnemi || en[0];
  }
  function noterRevanche(etat) {
    const g = etat.unites.find(u => u.camp === 'ennemi' && u.gardien); if (!g) return;
    profil.revanche = profil.revanche || {};
    profil.revanche[g.id] = Math.min(REVANCHE_MAX, (profil.revanche[g.id] || 0) + 1);
    sauver();
  }
  // Cartes possédées (équipées d'abord) qui répondent à un besoin
  function cartesQui(filtre, max) {
    const eq = new Set(Object.values(profil.equipement || {}).flat());
    return Object.keys(profil.cartes).map(id => ({ id, i: P.carteInfo(id) })).filter(x => x.i && filtre(x.i.carte))
      .sort((a, b) => eq.has(b.id) - eq.has(a.id)).slice(0, max || 3).map(x => aff(x.i.carte.affinite).icone + ' ' + x.i.carte.nom);
  }
  function indiceDefaite(etat) {
    const u = adversairePrincipal(etat); if (!u) return '';
    const l = [];
    const f = u.affinite !== 'airain' ? faiblesses(u.affinite) : [], r = u.affinite !== 'airain' ? forces(u.affinite) : [];
    if (f.length) { const c = cartesQui(c => c.type === 'attaque' && f.includes(c.affinite)); l.push(`${u.emoji} <b>${u.nom}</b> craint ${f.map(x => aff(x).icone + ' ' + aff(x).nom).join(' et ')}${c.length ? ' : ' + c.join(', ') : ''}.`); }
    if (r.length) l.push(`Évite ${r.map(x => aff(x).icone + ' ' + aff(x).nom).join(' et ')} contre lui, il y résiste.`);
    if (u.competences.some(c => c.grand || c.chaque)) { const c = cartesQui(c => c.etourdit, 2); l.push(`Ses grands coups ⚠️ s'interrompent en l'étourdissant${c.length ? ' : ' + c.join(', ') : ''}.`); }
    if (etat.unites.some(x => x.camp === 'ennemi' && x.role === 'protecteur')) l.push('Abats d\'abord celui qui a 🛡️ la provocation : tant qu\'il tient, tes coups simples le visent.');
    if (u.phase2) l.push('À mi-vie, il change de comportement : garde de l\'énergie et des soins pour ce moment.');
    if (!l.length) l.push('Utilise la Garde sur le héros visé par une annonce violette 💥, et soigne avant que les PV ne tombent sous le tiers.');
    const n = u.gardien && profil.revanche ? profil.revanche[u.id] || 0 : 0;
    if (n) l.push(`🧵 Soutien de Clotho pour la revanche : +${Math.round(100 * n * REVANCHE_BONUS)} % de PV et d'attaque contre ${u.nom} (jusqu'à la victoire).`);
    return `<div class="parchemin indice"><b>💡 Indice de Clotho</b>${l.map(x => `<div>${x}</div>`).join('')}</div>`;
  }

  // ---------- Cartes : tuiles illustrées et barres de doublons ----------
  function nomCarte(id) { const i = P.carteInfo(id); return i ? aff(i.carte.affinite).icone + ' ' + i.carte.nom : id; }
  // Barre de doublons façon Clash Royale. ajout : doublons qui viennent d'arriver (affichés en surbrillance)
  function barreDoublons(id, ajout) {
    const possede = profil.cartes[id];
    if (!possede) return '';
    const cout = P.coutAmelioration(profil, id);
    if (!cout) return '<div class="barreD max"><i style="width:100%"></i><span>Niveau max</span></div>';
    const total = possede.doublons, avant = Math.max(0, total - (ajout || 0));
    const pAvant = Math.min(100, Math.round(100 * avant / cout.doublons)), pApres = Math.min(100, Math.round(100 * total / cout.doublons));
    const prete = total >= cout.doublons;
    return `<div class="barreD ${prete ? 'prete' : ''}" data-avant="${pAvant}" data-apres="${pApres}"><i class="ajout" style="width:${ajout ? pAvant : pApres}%"></i><i style="width:${ajout ? pAvant : pApres}%"></i><span>${prete ? '⬆ ' : ''}${total} / ${cout.doublons}</span></div>`;
  }
  function animerBarres(racine) {
    setTimeout(() => (racine || document).querySelectorAll('.barreD[data-apres]').forEach(b => {
      b.querySelectorAll('i').forEach(i => { i.style.width = b.dataset.apres + '%'; });
    }), 350);
  }
  // Tuile de carte : illustration sur fond d'affinité, rareté en bordure, coût, niveau, héros, barre de doublons
  let derniereEquipee = null; // la carte qui vient d'être équipée arrive avec un petit rebond
  function tuileCarte(id, opts) {
    opts = opts || {};
    const info = P.carteInfo(id); const c = P.carteEvoluee(profil, info.carte), h = info.heros;
    const r = P.rarete(id), possede = profil.cartes[id];
    const a = aff(c.affinite);
    if (!possede && !opts.reveler) {
      if (c.voie) { const v = D.VOIES[c.voie]; return `<div class="tuile inconnue" style="--r:${P.COULEURS_RARETE[r]}" data-id="${id}"><div class="art" style="--a:#3a2a1e"><span>${v.icone}</span></div><div class="nom">${c.nom}</div><div class="sous">${v.nom}</div></div>`; }
      return `<div class="tuile inconnue" style="--r:${P.COULEURS_RARETE[r]}" data-id="${id}"><div class="art" style="--a:#3a2a1e"><span>❔</span></div><div class="nom">À découvrir</div><div class="sous">${P.NOMS_RARETE[r]}</div></div>`;
    }
    const niveau = possede ? possede.niveau : 1;
    const equipee = (profil.equipement[h.id] || []).includes(id);
    const arrive = derniereEquipee === id && equipee ? ' arrive' : '';
    return `<div class="tuile ${opts.grande ? 'grande' : ''} ${c.evoluee ? 'evoluee' : ''} ${equipee && opts.montrerEquipe ? 'equipee' : ''}${arrive}" style="--r:${P.COULEURS_RARETE[r]}" data-id="${id}">
      ${c.cout ? `<div class="cout">🔹${c.cout}</div>` : ''}
      <div class="art" style="--a:${a.couleur}"><span>${c.art || a.icone}</span><div class="affb" title="${a.nom}">${a.icone}</div><div class="nv">${c.evoluee ? "✦ " : ""}Nv ${niveau}${possede && possede.eveil ? " " + "🌟".repeat(possede.eveil) : ""}</div></div>
      <div class="nom">${c.nom}</div>
      <div class="sous">${h.emoji} ${h.nom}</div>
      ${possede ? barreDoublons(id, opts.ajout) : ''}
      ${equipee && opts.montrerEquipe ? '<div class="coche">✓</div>' : ''}</div>`;
  }
  function nbAmeliorables() { return Object.keys(profil.cartes).filter(id => P.peutAmeliorer(profil, id) || P.peutEvoluer(profil, id)).length; }

  // ---------- Offrande du jour ----------
  function afficherOffrande() {
    const dispo = P.offrandeDisponible(profil, aujourdhui()) && profil.joursJoues >= 1;
    const serie = profil.serie ? profil.serie.jours : 0;
    const prochaine = P.qualiteSerie(dispo ? serie + 1 : serie);
    const q = P.QUALITES[prochaine];
    const fils = profil.filsReserve ? ' · 🧵×' + profil.filsReserve : '';
    $('offrande').className = 'offrande' + (dispo ? ' dispo' : '');
    $('offrande').innerHTML = profil.joursJoues < 1 ? '' : dispo
      ? `<div class="amph">${q.icone}</div><div class="txt"><b>Offrande du jour</b><span>${q.nom} · série ${serie} jour${serie > 1 ? 's' : ''}${fils}</span></div><div class="ouvrir">Ouvrir</div>`
      : `<div class="amph eteinte">🏺</div><div class="txt"><b>Offrande ouverte</b><span>Reviens demain · série ${serie} jour${serie > 1 ? 's' : ''}${fils}</span></div><button class="lien" id="btnTaux">Taux</button>`;
    $('offrande').style.display = profil.joursJoues < 1 ? 'none' : 'flex';
    $('offrande').onclick = e => { if (e.target.id === 'btnTaux') return montrerTaux(); if (dispo) ouvrirAmphore(); };
  }
  function montrerTaux() {
    $('titreModale').textContent = '🏺 Offrande du jour';
    $('onglets').innerHTML = '';
    $('lexiqueCorps').innerHTML = `<p class="small">Une amphore gratuite par jour. Plus ta série est longue, plus elle est belle. Un jour manqué ne remet pas la série à zéro : elle recule d'un palier. Tous les 7 jours, tu gagnes un 🧵 Fil de réserve qui protège ta série d'un jour d'absence (2 au maximum).</p>` +
      Object.keys(P.QUALITES).map(k => { const q = P.QUALITES[k]; const seuil = { argile: '1 à 2 jours', bronze: '3 à 6 jours', argent: '7 à 13 jours', doree: '14 jours et plus' }[k];
        return `<div class="ligne">${q.icone} <b>${q.nom}</b> (série de ${seuil}) : ${q.objets} objets · ${q.drachmes[0]} à ${q.drachmes[1]} 🪙 · doublons de tes cartes équipées · ${Math.round(q.inedite * 100)} % de chance par objet d'une carte inédite</div>`; }).join('');
    $('modale').classList.add('visible');
  }
  function ouvrirAmphore() {
    const r = P.ouvrirOffrande(profil, aujourdhui(), M.graineDuJour(aujourdhui() + '|offrande'));
    if (!r) return;
    sauver();
    const q = P.QUALITES[r.qualite];
    const notes = [r.protege ? '🧵 Ton Fil de réserve a protégé ta série.' : '', r.recul ? 'Un jour manqué : ta série a reculé d\'un palier, sans repartir à zéro.' : '', r.filGagne ? '🧵 7 jours de suite : tu gagnes un Fil de réserve !' : ''].filter(Boolean).join('<br>');
    const ids = {}; r.objets.filter(o => o.type === 'doublons').forEach(o => { ids[o.id] = (ids[o.id] || 0) + o.nombre; });
    const cartes = r.objets.filter(o => o.type === 'carte').map(o => tuileCarte(o.id, { grande: false }).replace('<div class="art"', '<div class="neuf">NOUVELLE</div><div class="art"')).join('');
    const doublons = Object.keys(ids).map(id => tuileCarte(id, { ajout: ids[id] }).replace('</div></div>', `</div><div class="gain">+${ids[id]}</div></div>`)).join('');
    const bourse = r.objets.filter(o => o.type === 'drachmes').reduce((n, o) => n + o.nombre, 0);
    $('donCorps').innerHTML = `<div class="titreDon">${q.nom}</div><div class="amphGrande secoue">${q.icone}</div><div class="consigne">Touche l'amphore pour l'ouvrir</div>`;
    $('donVoile').classList.add('visible');
    document.querySelector('.amphGrande').onclick = () => {
      SON.jouer('amphore');
      $('donCorps').innerHTML = `<div class="titreDon">${q.nom}</div><div class="consigne">Série : ${r.serie} jour${r.serie > 1 ? 's' : ''}</div>
        <div class="bourse" style="justify-content:center"><span>🪙 +${bourse} drachmes</span></div>
        <div class="grille">${cartes}${doublons}</div>${notes ? `<div class="consigne">${notes}</div>` : ''}
        <button class="principal" id="donFin">Continuer</button>`;
      animerBarres($('donCorps'));
      particules(document.querySelector('.donCorps'), '✨', 10);
      $('donFin').onclick = () => { $('donVoile').classList.remove('visible'); ouvrirTresors(); };
    };
  }

  // ---------- Gains de fin d'épreuve ----------
  function afficherGains(g, niveaux, niveauAvant, butin) {
    if (!g) { $('finGains').innerHTML = partie && partie.echo ? '<div class="bourse"><span>Mode Écho : ce rang n\'est pas tissé dans ta Tapisserie (il apparaît en fantôme).</span></div>' : ''; return; }
    const pct = Math.round(100 * profil.xp / P.xpPourNiveau(profil.niveau));
    const ids = Object.keys(butin);
    $('finGains').innerHTML = `<div class="bourse"><span>Niveau <b>${profil.niveau}</b></span><div class="xpbarre"><i id="xpFin" style="width:0%"></i></div><span>+${g.xp} XP</span></div>
      <div class="bourse"><span>🪙 +${g.drachmes} drachmes (total <b>${profil.drachmes}</b>)</span></div>
      ${partie && partie.coffre ? coffreLigne(partie.coffre) : ''}
      ${ids.length ? `<div class="sousTitre">🃏 Des doublons pour tes cartes</div><div class="grille">${ids.map(id => tuileCarte(id, { ajout: butin[id] }).replace('</div></div>', `</div><div class="gain">+${butin[id]}</div></div>`)).join('')}</div>` : ''}
      ${(partie.liens || []).map(l => { const c = D.CREATURES.find(x => x.id === l.id), t = l.lien && P.trait(l.lien.trait);
        return `<div class="niveauPlus">🧵 ${c.emoji} ${l.plein ? c.nom + ' : ton Enclos est plein (' + P.LIENS_MAX + '/' + P.LIENS_MAX + '). Son fil renforce ses cartes (+1 exemplaire de chaque).'
          : (l.nouvelle ? c.nom + ' est liée à toi : nouvelle créature !' : l.lien.surnom + ' rejoint ton Enclos.') + (t ? ' Trait : ' + t.nom + ' (' + t.desc + ').' : '')}</div>`; }).join('')}
      ${partie.route ? `<div class="niveauPlus">🧵 Route de la Tapisserie, rang ${partie.route.rang} : ${partie.route.type === 'carte' ? 'nouvelle carte ' + nomCarte(partie.route.id) : partie.route.type === 'fil' ? 'un Fil de réserve' : partie.route.type === 'amphore' ? 'une amphore dorée, déjà ouverte pour toi' : '100 drachmes'}</div>` : ''}
      ${niveaux ? `<div class="niveauPlus">✨ Niveau ${niveauAvant} → ${profil.niveau} : +4 % PV et attaque par niveau</div>` : ''}`;
    $('finGains').querySelectorAll('.coffreL').forEach(b => b.onclick = () => montrerCoffres([partie.coffre]));
    setTimeout(() => { const x = $('xpFin'); if (x) x.style.width = pct + '%'; }, 100);
    animerBarres($('finGains'));
    if (niveaux) { clotho('niveau'); setTimeout(() => SON.jouer('niveau'), 600); }
  }

  // ---------- Don des Moires (plein écran) ----------
  function proposerDon(options) {
    let choix = null;
    const tuileDon = (o, i) => {
      if (o.type === 'drachmes') return `<div class="optDon" data-i="${i}"><div class="tuile bourseT" style="--r:#e0b04f"><div class="art" style="--a:#a8742a"><span>🪙</span></div><div class="nom">${o.nombre} drachmes</div><div class="sous">Pour toute l'équipe</div></div>
        <div class="txtDon"><b>Une bourse</b>Pour payer les améliorations de tes cartes.</div></div>`;
      const info = P.carteInfo(o.id);
      const qui = `<span class="pour">Pour ${info.heros.emoji} ${info.heros.nom}</span>`;
      if (o.type === 'carte') return `<div class="optDon" data-i="${i}">${tuileCarte(o.id, { reveler: true }).replace('<div class="art"', '<div class="neuf">NOUVELLE</div><div class="art"')}
        <div class="txtDon"><b>Nouvelle carte</b>${qui}${info.carte.desc}</div></div>`;
      const cout = P.coutAmelioration(profil, o.id);
      const apres = profil.cartes[o.id].doublons + o.nombre;
      const fera = cout && apres >= cout.doublons ? '<span class="prete">Assez pour monter de niveau !</span>' : '';
      return `<div class="optDon" data-i="${i}">${tuileCarte(o.id).replace('</div></div>', `</div><div class="gain">+${o.nombre}</div></div>`)}
        <div class="txtDon"><b>+${o.nombre} exemplaires</b>${qui}${info.carte.desc}${fera}</div></div>`;
    };
    $('donCorps').innerHTML = `<div class="titreDon">🎁 Le Don des Moires</div>
      <div class="consigne">Touche <b>une</b> récompense, puis confirme.</div>
      <div class="optionsDon">${options.map(tuileDon).join('')}</div>
      <button class="principal" id="donOk" disabled>Choisis un don</button>
      <button class="lien" id="donPasser">Passer et prendre 25 🪙</button>`;
    $('donVoile').classList.add('visible');
    $('donCorps').querySelectorAll('.optDon').forEach(el => el.onclick = () => {
      $('donCorps').querySelectorAll('.optDon').forEach(x => x.classList.toggle('choisi', x === el));
      choix = +el.dataset.i;
      $('donOk').disabled = false; $('donOk').textContent = 'Prendre ce don';
    });
    const conclure = i => {
      const o = i >= 0 ? options[i] : null;
      P.appliquerDon(profil, o);
      sauver();
      let h = '';
      if (!o) h = '<div class="titreDon">Tu passes : +25 🪙</div>';
      else if (o.type === 'drachmes') h = `<div class="titreDon">+${o.nombre} 🪙</div><div class="consigne">Total : ${profil.drachmes} drachmes.</div>`;
      else if (o.type === 'carte') h = `<div class="titreDon">Nouvelle carte !</div><div class="grille un">${tuileCarte(o.id, { grande: true })}</div><div class="consigne">${(profil.equipement[P.carteInfo(o.id).heros.id] || []).includes(o.id) ? 'Elle est déjà équipée.' : 'Équipe-la depuis la Collection.'}</div>`;
      else {
        const prete = P.peutAmeliorer(profil, o.id) || (P.coutAmelioration(profil, o.id) && profil.cartes[o.id].doublons >= P.coutAmelioration(profil, o.id).doublons);
        h = `<div class="titreDon">+${o.nombre} exemplaires</div><div class="grille un">${tuileCarte(o.id, { grande: true, ajout: o.nombre })}</div><div class="consigne">${prete ? '⬆ Cette carte peut monter de niveau dans la Collection.' : 'La barre se remplit : encore quelques exemplaires pour monter de niveau.'}</div>`;
      }
      $('donCorps').innerHTML = h + '<button class="principal" id="donFin">Continuer</button>';
      animerBarres($('donCorps'));
      $('donFin').onclick = () => { $('donVoile').classList.remove('visible'); $('btnRetour').disabled = false; clotho('collection'); };
    };
    $('donOk').onclick = () => { if (choix != null) conclure(choix); };
    $('donPasser').onclick = () => conclure(-1);
    clotho('don');
  }

  // ---------- Collection et Préparation (grille) ----------
  let modePreparation = false;

  // ====================== BUTIN : arme et parure de chaque personnage ======================
  const BU = () => window.Butin;
  const rareteDe = o => BU().RARETES[o.rarete];
  function objetHtml(o, opts) {
    opts = opts || {};
    const r = rareteDe(o), qui = BU().porteur(profil, o.uid), eff = BU().texteEffet(o);
    return `<div class="objetB${opts.clic === false ? '' : ' clic'}" data-objet="${o.uid}" style="--r:${r.couleur}"><span class="e">${o.emoji}</span>
      <span class="t"><b>${o.nom}</b>${o.neuf ? ' <span class="neufB">nouveau</span>' : ''}<br><span class="rar">${r.nom} · ${BU().TYPES[o.type].nom}${o.heros ? ' · ' + porteurNom(o.heros) + ' seulement' : ''}${BU().texteTirage(o) ? ' · ' + BU().texteTirage(o) : ''}</span><br>
      <span class="small">${BU().texteStats(o)}${eff ? '<br>✨ ' + eff : ''}</span>${qui && opts.porteur !== false ? `<br><span class="small">✓ Porté par ${porteurEmoji(qui)} ${porteurNom(qui)}</span>` : ''}</span></div>`;
  }
  // Les personnages qui peuvent porter : l'Errant, Phaéna, Kelos et les créatures liées
  const porteursButin = () => A.porteursDe(profil);
  function ficheObjet(uid, retour) {
    const o = BU().etat(profil).sac.find(x => x.uid === uid); if (!o) return retour && retour();
    const qui = BU().porteur(profil, uid), prix = rareteDe(o).prix;
    const bouton = x => { const act = BU().objetPorte(profil, x, o.type);
      const diff = BU().puissance(o) - (act ? BU().puissance(act) : 0);
      return `<button class="porterB${x === qui ? ' on' : ''}" data-pour="${x}" ${x === qui ? 'disabled' : ''}><span>${porteurEmoji(x)} ${porteurNom(x)}</span><span class="small">${x === qui ? '✓ le porte' : act ? (diff > 0 ? '▲ mieux que ' : diff < 0 ? '▼ moins bien que ' : '= comme ') + act.nom : 'emplacement libre'}</span></button>`; };
    const tous = porteursButin().filter(x => BU().peutPorter(o, x)), equipe = tous.filter(dansEquipe), autres = tous.filter(x => !dansEquipe(x));
    const choix = equipe.map(bouton).join('') + (autres.length ? `<details class="cachees"><summary>Hors de l'équipe (${autres.length})</summary><div class="porteursB">${autres.map(bouton).join('')}</div></details>` : '');
    ouvrirModale(rareteDe(o).nom, objetHtml(o, { clic: false }) + `<div class="sousTitre">Le donner à</div><div class="porteursB">${choix}</div>
      <div class="boutons">${qui ? '<button id="objRetirer">Retirer</button>' : ''}<button id="objVendre">Vendre (+${prix} 🪙)</button>${retour ? '<button id="objRetour">Retour</button>' : ''}</div>`);
    delete o.neuf;
    const L = $('lexiqueCorps');
    L.querySelectorAll('[data-pour]').forEach(b => b.onclick = () => { if (BU().porter(profil, b.dataset.pour, uid)) { SON.jouer('clic'); sauver(); toast(o.emoji + ' ' + o.nom + ' : porté par ' + porteurNom(b.dataset.pour) + '.'); (retour || (() => ficheObjet(uid)))(); } });
    if ($('objRetirer')) $('objRetirer').onclick = () => { BU().retirer(profil, qui, o.type); sauver(); (retour || (() => ficheObjet(uid)))(); };
    $('objVendre').onclick = () => {
      if (o.rarete >= 3 && !confirm(o.nom + ' est ' + rareteDe(o).nom.toLowerCase() + '. Le vendre pour ' + prix + ' drachmes ?')) return;
      const p = BU().vendre(profil, uid); SON.jouer('amphore'); sauver(); toast('🪙 ' + o.nom + ' vendu : +' + p + ' drachmes.'); majBandeau();
      if (retour) retour(); else $('modale').classList.remove('visible'); };
    if ($('objRetour')) $('objRetour').onclick = retour;
  }
  // Les trois emplacements d'un personnage : talisman (forgé), arme et parure (trouvées)
  function emplacementsHtml(x) {
    const a = profil.activites, t = A.portesDe(a)[x] && A.talisman(A.portesDe(a)[x]);
    const case_ = (type, o, vide) => `<button class="slotB" data-slot="${type}" data-qui="${x}" style="--r:${o ? rareteDe(o).couleur : '#4a382b'}"><span class="e">${o ? o.emoji : vide}</span><span class="small">${o ? o.nom : BU().TYPES[type].nom + ' : vide'}</span></button>`;
    return `<div class="slotsB"><button class="slotB" data-slot="talisman" data-qui="${x}" style="--r:${t ? '#e0b04f' : '#4a382b'}"><span class="e">${t ? t.emoji : '🪬'}</span><span class="small">${t ? t.nom + ' ' + a.talismans[t.id] : 'Talisman : vide'}</span></button>` +
      case_('arme', BU().objetPorte(profil, x, 'arme'), '🗡️') + case_('parure', BU().objetPorte(profil, x, 'parure'), '📿') + '</div>';
  }
  function brancherEmplacements(racine, retour) {
    racine.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => choisirPour(b.dataset.qui, b.dataset.slot, retour));
  }
  function choisirPour(x, type, retour) {
    const a = profil.activites;
    if (type === 'talisman') {
      const forges = A.TALISMANS.filter(t => a.talismans[t.id]), portes = A.portesDe(a);
      ouvrirModale(porteurEmoji(x) + ' ' + porteurNom(x) + ' · talisman', (forges.length ? forges.map(t => { const p = Object.keys(portes).find(k => portes[k] === t.id);
        return `<div class="objetB clic" data-tal="${t.id}" style="--r:#e0b04f"><span class="e">${t.emoji}</span><span class="t"><b>${t.nom}</b> niv. ${a.talismans[t.id]}<br><span class="small">${t.effet(a.talismans[t.id])}${p ? '<br>✓ Porté par ' + porteurNom(p) : ''}</span></span></div>`; }).join('') : '<p>Aucun talisman forgé. La Forge en fabrique.</p>') +
        `<div class="boutons">${portes[x] ? '<button id="talRien">Ne rien porter</button>' : ''}<button id="choixRetour">Retour</button></div>`);
      $('lexiqueCorps').querySelectorAll('[data-tal]').forEach(b => b.onclick = () => { A.porter(profil, x, b.dataset.tal); SON.jouer('clic'); sauver(); retour(); });
      if ($('talRien')) $('talRien').onclick = () => { A.porter(profil, x, null); sauver(); retour(); };
    } else {
      const objets = BU().etat(profil).sac.filter(o => o.type === type && BU().peutPorter(o, x)).sort((p, q) => BU().puissance(q) - BU().puissance(p));
      ouvrirModale(porteurEmoji(x) + ' ' + porteurNom(x) + ' · ' + BU().TYPES[type].nom.toLowerCase(), (objets.length ? objets.map(o => objetHtml(o)).join('') : `<p>Aucune ${BU().TYPES[type].nom.toLowerCase()} dans ton sac. On en trouve dans les coffres : épreuves gagnées, victoires dans l'Arène, Titan.</p>`) +
        `<div class="boutons">${BU().objetPorte(profil, x, type) ? '<button id="objRien">Ne rien porter</button>' : ''}<button id="choixRetour">Retour</button></div>`);
      $('lexiqueCorps').querySelectorAll('[data-objet]').forEach(b => b.onclick = () => { BU().porter(profil, x, b.dataset.objet); SON.jouer('clic'); sauver(); retour(); });
      if ($('objRien')) $('objRien').onclick = () => { BU().retirer(profil, x, type); sauver(); retour(); };
    }
    $('choixRetour').onclick = retour;
  }
  // ---------- Le Bazar : vendre le butin qui ne sert pas, acheter de quoi s'équiper ----------
  let ongletBazar = 'vendre';
  function gainPour(o) { // à qui cet objet servirait, et de combien (en points de puissance)
    let best = null;
    porteursEquipe().forEach(x => { if (!BU().peutPorter(o, x)) return; const a = BU().objetPorte(profil, x, o.type), g = BU().puissance(o) - (a ? BU().puissance(a) : 0);
      if (g > 0 && (!best || g > best.g)) best = { x, g, vide: !a }; });
    return best;
  }
  function ouvrirBazar(retour) {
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
    if (!(window.Butin && profil.activites && A.debloquee(profil, 'forge'))) return '';
    const n = BU().inutiles(profil, porteursEquipe()).length;
    return `<button class="bazarBtn" id="btnBazar"><span class="e">🏺</span><span><b>Le Bazar</b><br><span class="small">acheter et vendre l'équipement${n ? ' · ' + n + ' objet' + (n > 1 ? 's' : '') + ' inutile' + (n > 1 ? 's' : '') + ' à vendre' : ''}</span></span>${n ? `<span class="pastilleN">${n}</span>` : ''}</button>`;
  }
  // Le sac : tous les objets, du plus précieux au plus modeste ; vente groupée
  function sacHtml() {
    const b = BU().etat(profil), sac = b.sac.slice().sort((p, q) => q.rarete - p.rarete || BU().puissance(q) - BU().puissance(p));
    const portes = new Set(Object.values(b.portes).flatMap(x => Object.values(x)));
    const nb = r => sac.filter(o => o.rarete <= r && o.rarete < 4 && !portes.has(o.uid)).length;
    return `<div class="sousTitre">🎒 Ton sac · ${sac.length}/${BU().SAC_MAX}</div>
      <p class="small">Touche un objet pour le donner à un personnage ou le vendre. Sac plein : le plus modeste des objets non portés est vendu d'office.</p>
      ${nb(1) ? `<div class="boutons"><button data-vendre="0" ${nb(0) ? '' : 'disabled'}>Vendre les communs (${nb(0)})</button><button data-vendre="1">Vendre communs et peu communs (${nb(1)})</button></div>` : ''}
      ${sac.length ? sac.map(o => objetHtml(o)).join('') : '<p class="small">Vide pour l\'instant. Chaque épreuve gagnée donne un coffre.</p>'}`;
  }
  function brancherSac(racine, retour) {
    racine.querySelectorAll('.objetB[data-objet]').forEach(b => b.onclick = () => ficheObjet(b.dataset.objet, retour));
    racine.querySelectorAll('[data-vendre]').forEach(b => b.onclick = () => { const r = BU().vendreJusqua(profil, +b.dataset.vendre);
      if (r.n) { SON.jouer('amphore'); sauver(); toast('🪙 ' + r.n + ' objet' + (r.n > 1 ? 's' : '') + ' vendu' + (r.n > 1 ? 's' : '') + ' : +' + r.total + ' drachmes.'); majBandeau(); } retour(); });
  }
  // Coffres ouverts : on les montre dans une fenêtre, chaque objet se touche pour le donner ou le vendre
  function montrerCoffres(objets, titre) {
    objets = (objets || []).filter(Boolean); if (!objets.length) return;
    const voir = () => { ouvrirModale(titre || '🎁 Coffre', objets.filter(o => BU().etat(profil).sac.some(x => x.uid === o.uid)).map(o => objetHtml(o)).join('') +
      '<p class="small">Touche un objet pour le donner à un personnage ou le vendre. Tout se retrouve dans Cartes, onglet 🎒 Équipement.</p>');
      brancherSac($('lexiqueCorps'), voir); };
    const meilleur = Math.max(...objets.map(o => o.rarete));
    SON.jouer(meilleur >= 3 ? 'evolue' : 'amphore');
    voir();
  }
  const coffreLigne = o => o ? `<div class="niveauPlus coffreL" data-objet="${o.uid}" style="--r:${rareteDe(o).couleur}">🎁 Coffre : ${o.emoji} <b style="color:${rareteDe(o).couleur}">${o.nom}</b> (${rareteDe(o).nom.toLowerCase()}) · <u>voir</u></div>` : '';

  let ongletCol = 'errant';
  // Conseil du jour : quelle créature (ou Kelos) convient aux ennemis d'aujourd'hui, et avec quels combos
  const modeleCrea = esp => esp === P.CHIMERE.id ? Object.assign(P.modeleChimere(profil.chimere), { emoji: '🐉', portrait: portraitChimere(profil.chimere.parties, 60) }) : D.HEROS.concat(D.CREATURES).find(x => x.id === esp);
  function analyseCreatures(liste) {
    const ennemis = [...new Set(partie.ep.rencontres.flatMap(r => r.ennemis))].map(id => D.ENNEMIS[id]).filter(Boolean);
    const cartesHeros = ['errant', 'phaena'].flatMap(h => (profil.equipement[h] || []).map(id => P.carteInfo(id)).filter(x => x && x.carte.type === 'attaque' && x.carte.affinite).map(x => x.carte));
    const res = {};
    liste.forEach(l => {
      const m = modeleCrea(l.espece); if (!m) return;
      const eq = l.espece === P.CHIMERE.id ? null : profil.equipement[l.espece];
      const att = m.competences.filter(c => c.type === 'attaque' && c.affinite && profil.cartes[c.id] && (!eq || eq.includes(c.id)));
      const affs = [...new Set(att.map(c => c.affinite))];
      let eff = 0, rs = 0;
      ennemis.forEach(e => { if (!affs.length) return; const best = Math.max(...affs.map(a => M.multiplicateur(a, e.affinite))); if (best > 1) eff++; else if (best < 1) rs++; });
      const combos = [];
      att.forEach(c => cartesHeros.forEach(hc => { const r = M.reactionEntre(hc.affinite, c.affinite); if (r && !combos.some(x => x.r === r)) combos.push({ r, avec: hc.nom, carte: c.nom }); }));
      res[l.uid] = { eff, res: rs, combos, score: 2 * eff - 2 * rs + combos.length, nom: l.uid === 'griffon' ? 'Kelos' : l.surnom || m.nom };
      if (l.uid === P.CHIMERE.id) res[l.uid].nom = profil.chimere.nom;
    });
    return res;
  }
  // ---------- Équipe suggérée pour l'épreuve : cartes des héros, créature, renfort et cartes de la Chimère ----------
  const SOIGNEURS = ['dryade', 'nereide', 'biche'];
  function ennemisDuJour() { return [...new Set(partie.ep.rencontres.flatMap(r => r.ennemis))].map(id => D.ENNEMIS[id]).filter(Boolean); }
  // Les meilleures cartes d'un héros contre les ennemis du jour, dans ses emplacements
  function cartesSuggerees(h, ennemis, dejaPrises) {
    const k = P.slots(profil, h), mod = D.HEROS.concat(D.CREATURES).find(x => x.id === h); if (!mod) return null;
    const dispo = mod.competences.filter(c => profil.cartes[c.id] && !c.prouesse && c.type !== 'garde' && c.type !== 'lier');
    if (dispo.length <= k) return dispo.map(c => c.id);
    const affHeros = dejaPrises.map(id => (P.carteInfo(id) || {}).carte).filter(c => c && c.affinite);
    const note = c => {
      let v = P.valeurCarteChimere(profil, c, null).v;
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
    const sauve = profil.equipement; profil.equipement = Object.assign({}, sauve, plan.equipement);
    const faibles = [...new Set(ennemis.flatMap(e => faiblesses(e.affinite)))];
    const chimBest = profil.chimere ? P.meilleuresCartesChimere(profil, faibles) : null;
    const sauveCh = profil.chimere && profil.chimere.cartes; if (chimBest) profil.chimere.cartes = chimBest.cartes;
    const an = analyseCreatures(liste);
    const lignes = liste.map(l => ({ l, u: uniteCandidat(l), a: an[l.uid] })).filter(x => x.u);
    const maxF = Math.max(1, ...lignes.map(x => forceTotale(x.u)));
    const jourGardien = ennemis.some(e => e.gardien);
    lignes.forEach(x => { x.score = (x.a ? x.a.score * 0.6 : 0) + 4 * forceTotale(x.u) / maxF + (jourGardien && x.u.fleauGardiens ? 1.5 : 0); });
    lignes.sort((a, b) => b.score - a.score);
    profil.equipement = sauve; if (profil.chimere) profil.chimere.cartes = sauveCh;
    plan.creature = lignes[0] ? lignes[0].l : liste[0];
    if (plan.creature.uid === CH && chimBest) plan.chimereCartes = chimBest.cartes;
    // Le renfort : une autre créature liée, de préférence un soigneur si personne ne soigne, sinon la plus efficace et la plus liée
    const soigne = plan.creature.uid !== CH && SOIGNEURS.includes(plan.creature.espece);
    const rens = (profil.liens || []).filter(l => l.uid !== plan.creature.uid).map(l => ({ l, v: 2 * P.niveauLien(l) + (an[l.uid] ? an[l.uid].score : 0) + (!soigne && SOIGNEURS.includes(l.espece) ? 6 : 0) })).sort((a, b) => b.v - a.v);
    plan.renfort = rens[0] ? rens[0].l : null;
    plan.nomCrea = x => x.uid === 'griffon' ? 'Kelos' : x.uid === CH ? profil.chimere.nom : x.surnom || x.espece;
    return plan;
  }
  function ouvrirEquipeSuggeree() {
    const plan = equipeSuggeree(), CH = P.CHIMERE.id;
    const hCrea = plan.creature.uid === 'griffon' ? 'griffon' : plan.creature.uid === CH ? null : plan.creature.espece;
    const blocs = ['errant', 'phaena'].concat(hCrea ? [hCrea] : []).map(h => {
      const nouv = plan.equipement[h] || [], avant = profil.equipement[h] || [];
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
      P.choisirLien(profil, plan.creature.uid);
      Object.keys(plan.equipement).forEach(h => { profil.equipement[h] = plan.equipement[h].slice(); });
      if (plan.chimereCartes) profil.chimere.cartes = Object.assign({}, plan.chimereCartes);
      profil.renfort = plan.renfort ? plan.renfort.uid : null;
      sauver(); SON.jouer('niveau'); $('modale').classList.remove('visible'); ouvrirCollection(true); toast('🪄 Équipe prête pour l\'épreuve');
    };
    $('suggNon').onclick = () => $('modale').classList.remove('visible');
  }
  function conseilHtml(an, liste) {
    const best = liste.map(l => ({ l, a: an[l.uid] })).filter(x => x.a).sort((x, y) => y.a.score - x.a.score)[0];
    if (!best || best.a.score <= 0) return '';
    const a = best.a, R = a.combos[0] && M.REACTIONS[a.combos[0].r];
    const ennemis = [...new Set(partie.ep.rencontres.flatMap(r => r.ennemis))].map(id => D.ENNEMIS[id]).filter(Boolean);
    return `<div class="conseilJour">Conseil du jour : contre ${ennemis.slice(0, 3).map(e => e.emoji).join(' ')}, <b>${a.nom}</b>${a.eff ? ' est efficace' : ''}${a.eff && R ? ' et' : ''}${R ? ` forme ${R.icone} ${R.nom} avec ${a.combos[0].avec}` : ''}.</div>`;
  }
  const autresOuverts = {};
  function ouvrirCollection(preparation) {
    modePreparation = !!preparation;
    if (Object.values(profil.cartes).some(c => c.niveau >= P.NIVEAU_MAX_CARTE)) clotho('evolution');
    $('colTitre').textContent = preparation ? '⚔️ Préparation : ta créature et 4 cartes par héros' : '📜 Collection';
    $('drachmesCol').textContent = profil.drachmes;
    $('btnColOk').textContent = 'Partir';
    $('btnColOk').style.display = preparation ? 'block' : 'none';
    if (preparation) {
      const ens = [...new Set(partie.ep.rencontres.flatMap(r => r.ennemis))].map(id => D.ENNEMIS[id]).filter(Boolean);
      $('colMenace').innerHTML = '<div class="pastilles">' + ens.map(e => `<span class="pastille" title="${e.nom}, faible contre ${listeAff(faiblesses(e.affinite))}">${e.emoji} ${e.nom} ${aff(e.affinite).icone}<span class="f">faible : ${faiblesses(e.affinite).map(f => aff(f).icone).join('')}</span></span>`).join('') + '</div><span class="aide">Touche une carte pour voir ce qu\'elle fait, puis l\'équiper ou la retirer.</span>';
    } else $('colMenace').innerHTML = '<span class="aide">Touche une carte pour voir son détail, l\'améliorer ou l\'équiper. ✓ = équipée.</span>';
    const heros = P.herosDisponibles(profil);
    const CH = P.CHIMERE.id;
    const creaturesDispo = [{ uid: 'griffon', espece: 'griffon' }].concat(profil.chimere ? [{ uid: CH, espece: CH, surnom: profil.chimere.nom }] : [], (profil.liens || []).filter(l => heros.includes(l.espece)));
    const estActif = l => l.uid === 'griffon' ? profil.creature === 'griffon' : l.uid === CH ? profil.creature === CH : profil.lienActif === l.uid;
    if (preparation && creaturesDispo.length > 1) clotho('choixCrea');
    const an = preparation ? analyseCreatures(creaturesDispo) : {};
    const badge = l => { const a = an[l.uid]; return a ? `<div class="conseilB">${a.eff ? '<b class="up">▲' + a.eff + '</b>' : ''}${a.res ? '<b class="down">▼' + a.res + '</b>' : ''}${a.combos.map(x => M.REACTIONS[x.r].icone).join('')}</div>` : ''; };
    const lienR = P.renfortLien(profil);
    const blocRenfort = preparation && (profil.liens || []).length ? `<h3>Renfort <span class="small">agit seul toutes les 4 actions de tes héros</span></h3><div class="rangee">` +
      (profil.liens || []).filter(l => l.uid !== profil.lienActif).map(l => { const c = D.CREATURES.find(x => x.id === l.espece), dn = M.DONS[l.espece], on = lienR && lienR.uid === l.uid;
        return `<div class="tuile choixRenfort ${on ? 'equipee' : ''}" data-renfort="${l.uid}" style="--r:${aff(c.affinite).couleur}"><div class="art" style="--a:${aff(c.affinite).couleur}"><span>${c.emoji}</span><div class="affb">${aff(c.affinite).icone}</div></div><div class="nom">${l.surnom}</div><div class="sous">${dn ? dn.nom : ''} · niv. ${P.niveauLien(l)}</div>${badge(l)}${on ? '<div class="coche">✓</div>' : ''}</div>`; }).join('') +
      `<div class="tuile choixRenfort ${lienR ? '' : 'equipee'}" data-renfort=""><div class="art"><span>∅</span></div><div class="nom">Aucun</div></div></div>` : '';
    const boutonSugg = preparation ? `<div class="outils"><button class="secondaire" id="equipeSugg">${Ico('baguette')} Équipe suggérée</button>` +
      (creaturesDispo.length > 1 ? `<button class="calme" id="voirComparer">${Ico('balance')} Comparer</button>` : '') + ((profil.liens || []).length ? `<button class="calme" id="voirEnclos">${Ico('enclos')} Enclos</button>` : '') + '</div>' : '';
    const blocCreature = (preparation && creaturesDispo.length > 1) ? `<h3>Créature de l'équipe</h3>` + conseilHtml(an, creaturesDispo) + `<div class="rangee">${creaturesDispo.map(l => { const c = modeleCrea(l.espece), t = l.uid === CH ? null : P.trait(l.trait);
      return `<div class="tuile choixCrea ${estActif(l) ? 'equipee' : ''}" data-lien="${l.uid}" style="--r:${aff(c.affinite).couleur}"><div class="art" style="--a:${aff(c.affinite).couleur}"><span>${c.portrait || c.emoji}</span><div class="affb">${aff(c.affinite).icone}</div></div><div class="nom">${l.surnom || c.nom}</div><div class="sous">${c.titre ? c.titre.replace(c.nom, '').trim() : t ? t.nom + ' · ' + t.desc : aff(c.affinite).nom}</div>${badge(l)}${estActif(l) ? '<div class="coche">✓</div>' : ''}</div>`; }).join('')}</div>` + blocRenfort : '';
    const boutonEnclos = !preparation && (profil.liens || []).length ? `<button class="enclosBtn" id="voirEnclos">🐾 L'Enclos de Chiron · ${profil.liens.length}/${P.LIENS_MAX} créatures</button>` : '';
    const herosL = D.HEROS.filter(h => heros.includes(h.id)), crea = D.CREATURES.filter(c => profil.creatures.includes(c.id));
    const avecButin = !!(window.Butin && profil.activites && A.debloquee(profil, 'forge'));
    // Un onglet par héros, un pour les créatures, un pour l'équipement (butin)
    const tabs = herosL.map(h => ({ id: h.id, txt: h.emoji + ' ' + (h.id === 'griffon' ? 'Kelos' : h.nom.replace("L'", '')) }))
      .concat(profil.chimere ? [{ id: 'chimere', txt: '🐉 ' + echapper(profil.chimere.nom) }] : [], crea.length ? [{ id: 'creatures', txt: '🐾 Créatures' }] : [], avecButin && !preparation ? [{ id: 'equipement', txt: '🎒 Équipement' }] : []);
    if (!tabs.some(t => t.id === ongletCol)) ongletCol = tabs[0].id;
    const groupe = h => {
      const ids = h.competences.filter(c => c.type !== 'garde' && (!c.secret || profil.cartes[c.id])).map(c => c.id);
      const eq = profil.equipement[h.id] || [], connues = ids.filter(id => profil.cartes[id]), cachees = ids.filter(id => !profil.cartes[id]);
      const pret = connues.filter(id => P.peutAmeliorer(profil, id)).length;
      return `<h3>${h.emoji} ${h.nom} <span class="small">${eq.length}/${P.slots(profil, h.id)} équipées${pret ? ' · ⬆ ' + pret + ' à améliorer' : ''}</span></h3>` +
        (avecButin && h.id !== 'creatures' && D.HEROS.some(x => x.id === h.id) && (h.id === 'errant' || (profil.compagnons || []).includes(h.id)) ? emplacementsHtml(h.id) : '') +
        (() => { // Ton jeu (les 4 équipées) d'abord, les autres cartes repliées dessous
          const jeu = connues.filter(id => eq.includes(id)), autres = connues.filter(id => !eq.includes(id)), pa = autres.filter(id => P.peutAmeliorer(profil, id)).length;
          return '<div class="sousT">Ton jeu</div><div class="grille">' + jeu.map(id => tuileCarte(id, { montrerEquipe: true })).join('') + (jeu.length ? '' : '<div class="small">Aucune carte équipée : choisis-en dans les autres cartes.</div>') + '</div>' +
            (autres.length ? `<details class="autres" data-h="${h.id}" ${autresOuverts[h.id] ? 'open' : ''}><summary>Autres cartes (${autres.length})${pa ? ' · ⬆ ' + pa + ' à améliorer' : ''}</summary><div class="grille">${autres.map(id => tuileCarte(id, { montrerEquipe: true })).join('')}</div></details>` : '');
        })() +
        (cachees.length ? `<details class="cachees"><summary>🔒 ${cachees.length} carte${cachees.length > 1 ? 's' : ''} encore à découvrir</summary><div class="grille">${cachees.map(id => tuileCarte(id)).join('')}</div></details>` : '');
    };
    const corps = ongletCol === 'equipement' ? bazarBoutonHtml() + '<div class="boutons"><button class="principal" id="equiperTout">🎒 Équiper le meilleur pour l\'équipe</button></div>' + A.porteursDe(profil).slice().sort((x, y) => dansEquipe(y) - dansEquipe(x)).map(x => `<h3>${porteurEmoji(x)} ${porteurNom(x)}${dansEquipe(x) ? ' <span class="small">⚔️ dans l\'équipe</span>' : ''}</h3>` + emplacementsHtml(x)).join('') + sacHtml()
      : ongletCol === 'chimere' ? chimereCollectionHtml()
      : ongletCol === 'creatures' ? boutonEnclos + crea.map(groupe).join('')
      : (ongletCol === 'griffon' ? kelosOrageHtml() : '') + groupe(herosL.find(h => h.id === ongletCol));
    $('colListe').innerHTML = boutonSugg + blocCreature + `<div class="ongletsCol">${tabs.map(t => `<button data-oc="${t.id}" class="${t.id === ongletCol ? 'on' : ''}">${t.txt}</button>`).join('')}</div>` + corps;
    const rouvrir = () => { $('modale').classList.remove('visible'); ouvrirCollection(preparation); };
    $('colListe').querySelectorAll('details.autres').forEach(d => d.ontoggle = () => { autresOuverts[d.dataset.h] = d.open; });
    $('colListe').querySelectorAll('[data-oc]').forEach(b => b.onclick = () => { ongletCol = b.dataset.oc; SON.jouer('clic'); ouvrirCollection(preparation); $('colListe').scrollIntoView(); });
    if (avecButin) { brancherEmplacements($('colListe'), rouvrir); brancherSac($('colListe'), rouvrir); }
    if ($('btnBazar')) $('btnBazar').onclick = () => { SON.jouer('page'); ouvrirBazar(() => ouvrirCollection(preparation)); };
    if ($('equiperTout')) $('equiperTout').onclick = () => { equiperMeilleur(); ouvrirCollection(preparation); };
    $('colListe').querySelectorAll('.choixCrea').forEach(t => t.onclick = () => { P.choisirLien(profil, t.dataset.lien); sauver(); ouvrirCollection(true); });
    $('colListe').querySelectorAll('.choixRenfort').forEach(t => t.onclick = () => { profil.renfort = t.dataset.renfort || null; sauver(); SON.jouer('clic'); clotho('renfort'); ouvrirCollection(true); });
    if ($('voirEnclos')) $('voirEnclos').onclick = () => ouvrirEnclos(() => ouvrirCollection(preparation));
    if ($('voirComparer')) $('voirComparer').onclick = () => ouvrirComparateur();
    if ($('colComparer')) $('colComparer').onclick = () => ouvrirComparateur();
    if ($('equipeSugg')) $('equipeSugg').onclick = () => ouvrirEquipeSuggeree();
    if ($('colConseilChim')) $('colConseilChim').onclick = () => ouvrirConseilChimere();
    if ($('colNourrir')) $('colNourrir').onclick = () => { if (P.nourrirChimere(profil)) { SON.jouer('evolue'); sauver(); majBandeau(); toast('🍖 ' + profil.chimere.nom + ' se renforce (' + profil.chimere.nourrie + '/' + P.NOURRIR.max + ')'); ouvrirCollection(modePreparation); } };
    if ($('colLiberer')) $('colLiberer').onclick = () => {
      const ch = profil.chimere; if (!ch) return;
      if (!confirm('Libérer ' + ch.nom + ' ? Elle rend ' + P.LIBERER.sang + ' sang de Titan et ' + P.LIBERER.drachmes + ' drachmes, et laisse +5 % de force à ta prochaine Chimère. Kelos reprend sa place dans l\'équipe.')) return;
      const r = P.libererChimere(profil); SON.jouer('page'); sauver(); majBandeau(); toast('🕊️ ' + ch.nom + ' retourne au fil des Moires : +' + r.sang + ' 🩸, +' + r.drachmes + ' 🪙'); ongletCol = 'griffon'; ouvrirCollection(modePreparation);
    };
    $('colListe').querySelectorAll('.chimChanger').forEach(b => b.onclick = e => { e.stopPropagation(); changerCarteChimere(b.dataset.slot); });
    if ($('colChimEq')) $('colChimEq').onclick = () => { P.choisirLien(profil, P.CHIMERE.id); sauver(); SON.jouer('clic'); ouvrirCollection(preparation); };
    $('colListe').querySelectorAll('.tuile:not(.choixCrea):not(.choixRenfort)').forEach(t => t.onclick = () => {
      const id = t.dataset.id;
      if (t.dataset.chim != null) return ficheCarteChimere(id);
      if (!profil.cartes[id]) return;
      ouvrirFiche(id);
    });
    ecran('collection');
  }
  // ---------- La Chimère dans la Collection : son portrait, sa force et ses cartes (fixes, mais améliorables) ----------
  function kelosOrageHtml() {
    const r = P.rangKelos(profil);
    return `<div class="kelosOrage"><div><b>🦅 Kelos grandit avec ton voyage</b></div><div class="small">${infoKelos()}</div>
      <div class="small">👑 <b>Fléau des Gardiens</b> : +${Math.round(100 * (P.FLEAU_GARDIENS + 0.01 * r))} % de dégâts contre les Gardiens (+1 % par rang d'orage). Les jours de Gardien, c'est lui qu'il te faut.</div>
      <div class="small">+1 plume par épreuve (même au nid), +1 s'il combat et gagne, +3 par Gardien vaincu. Chaque rang : +${Math.round(100 * P.KELOS.PAR_RANG * 10) / 10} % de PV et d'attaque.</div>
      <div class="paliersK">${P.PALIERS_KELOS.map(p => `<span class="${r >= p.rang ? 'on' : ''}" title="${p.desc}">${r >= p.rang ? '✓' : '🔒'} ${p.rang} · ${p.nom} <i>${p.desc}</i></span>`).join('')}</div></div>`;
  }
  function chimereCollectionHtml() {
    const ch = profil.chimere, u = P.chimereDuJoueur(profil); if (!u) return '';
    const modele = P.modeleChimere(ch), parts = ['Tête', 'Pattes', 'Queue', 'Queue'];
    const espN = id => (D.CREATURES.find(c => c.id === id) || {}).nom || id;
    const cartes = modele.competences.map((c, i) => {
      const lab = c.id === 'fureur_chimere' ? 'Hybride' : modele.competences.length === 4 ? parts[i] : '';
      const tuile = c.id === 'fureur_chimere' || !P.carteInfo(c.id)
        ? `<div class="tuile" data-id="${c.id}" data-chim="" style="--r:#a77ad8"><div class="cout">🔹${c.cout}</div><div class="art" style="--a:${aff(c.affinite).couleur}"><span>${c.art}</span><div class="affb">${aff(c.affinite).icone}</div><div class="nv">Chimère</div></div><div class="nom">${c.nom}</div><div class="sous">propre à ${echapper(ch.nom)}</div></div>`
        : tuileCarte(c.id, { reveler: true }).replace('<div class="tuile ', '<div data-chim="" class="tuile ');
      const slot = c.id !== 'fureur_chimere' && modele.competences.length === 4 ? P.SLOTS_CHIMERE[i] : null;
      const nOpt = slot ? P.optionsCarteChimere(profil, slot.id).length : 0;
      return `<div class="chimCarte"><div class="small">${lab}</div>${tuile}${slot && nOpt > 1 ? `<button class="chimChanger" data-slot="${slot.id}">🔄 Changer</button>` : c.id === 'fureur_chimere' ? '<div class="small" style="text-align:center">monte avec les 3 autres</div>' : ''}</div>`;
    }).join('');
    const dansEq = profil.creature === P.CHIMERE.id;
    return `<div class="chimCol"><div class="pt">${portraitChimere(ch.parties, 150)}</div>
      <div><b style="font-size:18px">${echapper(ch.nom)}</b><div class="small"><i>${echapper(ch.titre || '')}</i></div>
      <div class="small">${aff(u.affinite).icone} ${aff(u.affinite).nom} · ❤️ ${u.pvMax} · ⚔️ ${u.attaque} · 🛡️ ${u.defense} · 💨 ${u.vitesse}</div>
      <div class="small">${P.PARTIES.map(pt => pt.nom + ' : ' + espN(ch.parties[pt.id])).join(' · ')}${u.traitNom ? ' · trait ' + u.traitNom : ''}</div>
      ${dansEq ? '<div class="small" style="color:var(--or)">✓ dans l\'équipe, à la place de Kelos</div>' : '<button class="principal" id="colChimEq">Mettre dans l\'équipe</button>'}</div></div>
      <div class="outils" style="margin-top:8px"><button class="secondaire" id="colNourrir" ${P.peutNourrir(profil) ? '' : 'disabled'}>🍖 Nourrir · ${ch.nourrie || 0}/${P.NOURRIR.max}<br><span class="small">${P.NOURRIR.sang} 🩸 + ${P.NOURRIR.drachmes} 🪙 : +2,5 % PV et attaque</span></button>
        <button class="calme" id="colLiberer">🕊️ Libérer<br><span class="small">rend ${P.LIBERER.sang} 🩸 + ${P.LIBERER.drachmes} 🪙</span></button></div>
      <button class="principal" id="colConseilChim" style="width:100%;margin-top:8px">✨ Me proposer les meilleures cartes</button>
      <button id="colComparer" style="width:100%;margin-top:8px">⚖️ Comparer avec Kelos et les créatures</button>
      <div class="small" style="margin-top:6px">🪶 Héritage de la forge : ses cartes partent du niveau ${ch.niveauForge || 1} qu'avaient celles de Kelos${ch.eveilForge ? ' (éveil ' + ch.eveilForge + ')' : ''}, et sa force du rang d'orage ${ch.forgeRang || 0}. Quand Kelos l'aura dépassée, une nouvelle forge reprendra sa force du moment.</div>
      ${(profil.chimeresPassees || []).length ? `<h3>Tes Chimères libérées <span class="small">chacune laisse +5 % à la suivante (3 au plus)</span></h3><div class="rangee">${profil.chimeresPassees.map(c => `<div class="tuile"><div class="art">${portraitChimere(c.parties, 60)}</div><div class="nom">${echapper(c.nom)}</div><div class="sous">jour ${c.jour}</div></div>`).join('')}</div>` : ''}
      <h3>🐉 Ses cartes <span class="small">une par partie, choisie parmi celles de l'espèce : 🔄 pour en changer, touche-les pour les améliorer</span></h3>
      <div class="grille">${cartes}</div>`;
  }
  // Conseil : le meilleur jeu de cartes pour la Chimère (avec un petit bonus contre le prochain Gardien)
  function conseilCartesChimere() { const g = prochainGardien(); return P.meilleuresCartesChimere(profil, g ? faiblesses(g.affinite) : null); }
  function ouvrirConseilChimere() {
    const ch = profil.chimere, best = conseilCartesChimere(); if (!best) return;
    const actu = P.modeleChimere(ch).competences.slice(0, 3), g = prochainGardien();
    const memes = P.SLOTS_CHIMERE.every((sl, i) => actu[i] && actu[i].id === best.cartes[sl.id]);
    const ligne = (sl, i) => { const c = best.jeu[i], v = best.vals[i], a = actu[i];
      return `<div class="optChim${a && a.id === c.id ? '' : ' on'}"><span class="ico">${c.art}</span><span><span class="small">${sl.nom}</span> <b>${c.nom}</b> <span class="small">Nv ${v.niv}</span><br>
        <span class="small">${aff(c.affinite).icone} ${aff(c.affinite).nom} · 🔹 ${c.cout || 0}${c.zone ? ' · zone' : ''}${c.coups ? ' · ' + c.coups + ' coups' : ''}${c.poids === 'leger' ? ' · léger' : ''}</span>
        ${a && a.id !== c.id ? `<br><span class="small">à la place de ${a.art} ${a.nom}</span>` : '<br><span class="small">✓ déjà en place</span>'}</span></div>`; };
    ouvrirModale('✨ Les meilleures cartes de ' + echapper(ch.nom),
      `<p class="small">Échidna a essayé toutes les combinaisons : puissance au niveau que tu possèdes, coups multiples, zone, vitesse, coût en Énergie, et la variété des affinités${g ? `, avec un bonus pour ce qui frappe fort ${g.emoji} ${g.nom}, ton prochain Gardien` : ''}.</p>` +
      P.SLOTS_CHIMERE.map(ligne).join('') +
      (memes ? '<p class="small" style="color:var(--or)">✓ Ta Chimère porte déjà le meilleur jeu.</p><button class="principal" id="cslFermer" style="width:100%">Fermer</button>'
        : '<button class="principal" id="cslAppliquer" style="width:100%;margin-top:8px">Prendre ces cartes</button><button id="cslFermer" style="width:100%;margin-top:6px">Garder les miennes</button>'));
    if ($('cslAppliquer')) $('cslAppliquer').onclick = () => { profil.chimere.cartes = Object.assign({}, best.cartes); sauver(); SON.jouer('niveau'); $('modale').classList.remove('visible'); ouvrirCollection(modePreparation); toast('✨ ' + ch.nom + ' porte ses nouvelles cartes'); };
    $('cslFermer').onclick = () => $('modale').classList.remove('visible');
  }
  // Choisir la carte d'une partie de la Chimère parmi celles de l'espèce
  function changerCarteChimere(slotId) {
    const ch = profil.chimere, slot = P.SLOTS_CHIMERE.find(x => x.id === slotId), esp = D.CREATURES.find(c => c.id === ch.parties[slotId]) || {};
    const actuelle = (P.modeleChimere(ch).competences[P.SLOTS_CHIMERE.indexOf(slot)] || {}).id;
    const opts = P.optionsCarteChimere(profil, slotId), conseil = (conseilCartesChimere() || { cartes: {} }).cartes[slotId];
    const ligne = c => { const n = profil.cartes[c.id], niv = n ? n.niveau : 1, pw = c.puissance ? Math.round(c.puissance * (1 + 0.1 * (niv - 1))) : 0;
      return `<button class="optChim${c.id === actuelle ? ' on' : ''}" data-id="${c.id}"><span class="ico">${c.art}</span><span><b>${c.nom}</b>${c.id === conseil ? ' <span class="compReco">⭐ conseillée</span>' : ''} <span class="small">Nv ${niv}${n ? '' : ' (pas encore possédée)'}</span><br>
        <span class="small">${aff(c.affinite).icone} ${aff(c.affinite).nom} · 🔹 ${c.cout}${pw ? ' · 💥 ' + pw : ''}${c.zone ? ' · zone' : ''}</span><br><span class="small">${c.desc || ''}</span></span>${c.id === actuelle ? '<b class="small">✓</b>' : ''}</button>`; };
    ouvrirModale('🔄 ' + slot.nom + ' de ' + echapper(ch.nom), `<p class="small">Cartes de l'espèce ${esp.emoji || ''} ${esp.nom || ''} que peut porter sa ${slot.nom.toLowerCase()}. Une carte que tu n'as pas encore combat au niveau 1 : elle s'améliore avec les exemplaires de l'espèce.</p>` + opts.map(ligne).join('') + '<button class="principal" id="optRetour" style="width:100%;margin-top:8px">Retour</button>');
    $('lexiqueCorps').querySelectorAll('.optChim').forEach(b => b.onclick = () => { if (P.choisirCarteChimere(profil, slotId, b.dataset.id)) { sauver(); SON.jouer('clic'); } $('modale').classList.remove('visible'); ouvrirCollection(modePreparation); });
    $('optRetour').onclick = () => $('modale').classList.remove('visible');
  }
  function ficheCarteChimere(id) {
    if (P.carteInfo(id) && profil.cartes[id]) return ouvrirFiche(id, { chimere: true });
    const c = P.modeleChimere(profil.chimere).competences.find(x => x.id === id); if (!c) return;
    ouvrirModale(c.art + ' ' + c.nom, `<div class="ligne">${aff(c.affinite).icone} <b>${aff(c.affinite).nom}</b> · 🔹 ${c.cout} Énergie · puissance ${c.puissance || '-'}</div><div class="ligne">${c.desc || ''}</div>
      <div class="ligne small">${c.id === 'fureur_chimere' ? "La carte propre à ta Chimère : elle n'existe chez aucune autre créature. Son affinité vient de la queue." : "Cette carte vient d'une créature sacrifiée. Retrouve des exemplaires de son espèce pour l'améliorer."}</div>`);
  }
  // Fiche détaillée d'une carte
  // Fiche d'une carte : la marque qu'elle pose, et les cartes que tu possèdes qui la font réagir
  function comboFiche(c) {
    if (c.type !== 'attaque' || !c.affinite || c.affinite === 'airain' || !M.MARQUES[c.affinite]) return '';
    const mes = Object.keys(profil.cartes).map(id => { const i = P.carteInfo(id); return i && i.carte ? { c: P.carteEvoluee(profil, i.carte), h: i.heros } : null; })
      .filter(x => x && x.c.type === 'attaque' && x.c.affinite && x.c.affinite !== c.affinite);
    const lignes = Object.values(M.REACTIONS).filter(R => R.paire.includes(c.affinite)).map(R => {
      const autre = R.paire.find(a => a !== c.affinite), avec = mes.filter(x => x.c.affinite === autre);
      return `${R.icone} <b>${R.nom}</b> avec ${aff(autre).icone} ${avec.length ? avec.map(x => x.c.nom + ' (' + x.h.nom + ')').join(', ') : '<i>' + aff(autre).nom + ' : aucune de tes cartes</i>'}`;
    });
    return `<div class="ligne">☯️ Marque la cible <b>${M.MARQUES[c.affinite].icone} ${M.MARQUES[c.affinite].nom}</b>. Combos :<br>${lignes.join('<br>')}</div>`;
  }
  function ouvrirFiche(id, opts) {
    opts = opts || {};
    const info = P.carteInfo(id); const c = P.carteEvoluee(profil, info.carte), h = info.heros;
    const possede = profil.cartes[id], cout = P.coutAmelioration(profil, id);
    const evo = D.EVOLUTIONS[id];
    const a = aff(c.affinite);
    const fort = (M.FORT_CONTRE[c.affinite] || []).map(x => aff(x).icone + ' ' + aff(x).nom).join(', ');
    const p = n => c.puissance ? Math.round(c.puissance * P.multiplicateurCarte(n) * (1 + P.EVEIL_BONUS * (possede.eveil || 0))) : null;
    const equipee = (profil.equipement[h.id] || []).includes(id);
    $('titreModale').textContent = c.nom;
    $('onglets').innerHTML = '';
    $('lexiqueCorps').innerHTML = `<div class="grille un">${tuileCarte(id, { grande: true })}</div>
      <div class="ligne"><b>${P.NOMS_RARETE[P.rarete(id)]}</b> · carte de ${h.emoji} ${h.nom} · niveau ${possede.niveau}/${P.NIVEAU_MAX_CARTE}</div>
      <div class="ligne">${a.icone} <b>${a.nom}</b>${fort ? ' · fort contre ' + fort : ' · neutre'}</div>
      <div class="ligne">${c.desc}</div>
      ${comboFiche(c)}
      <div class="ligne">${c.cout ? '🔹 ' + c.cout + ' Énergie' : 'Gratuite'} · poids ${M.NOM_POIDS[c.poids || 'normal']}${p(possede.niveau) ? ` · Puissance <b>${p(possede.niveau)}</b>${cout ? ' → ' + p(possede.niveau + 1) + ' au niveau suivant' : ''}` : ''}</div>
      ${cout ? `<div class="ligne">Pour le niveau ${possede.niveau + 1} : 🃏 ${possede.doublons}/${cout.doublons} exemplaires et 🪙 ${cout.drachmes} (tu as ${profil.drachmes})</div>` : '<div class="ligne">Niveau maximum atteint.</div>'}
      ${evo && !c.evoluee ? `<div class="ligne evoLigne">✦ <b>Évolution au niveau 5</b> : ${evo.art} ${evo.nom}. ${evo.desc}${possede.niveau >= P.NIVEAU_MAX_CARTE ? ` Coût : 🪙 ${D.COUT_EVOLUTION} (tu as ${profil.drachmes}).` : ''}</div>` : ''}
      ${c.evoluee ? '<div class="ligne evoLigne">✦ <b>Carte évoluée.</b></div>' : ''}
      ${possede.niveau >= P.NIVEAU_MAX_CARTE ? (() => { const ce = P.coutEveil(profil, id), e = possede.eveil || 0, m = profil.activites ? profil.activites.materiaux : {};
        return `<div class="ligne evoLigne">🌟 <b>Éveil ${'✦'.repeat(e)}${'✧'.repeat(P.EVEIL_MAX - e)}</b> : +${Math.round(P.EVEIL_BONUS * 100)} % de puissance par étoile.${ce ? ` Prochaine étoile : 🃏 ${possede.doublons}/${ce.doublons} exemplaires${P.drachmesEveil(profil, id) ? ` (ceux qui manquent : 🪙 ${P.drachmesEveil(profil, id)})` : ''}, ${Object.keys(ce.materiaux).map(k => (A.MATERIAUX[k].emoji) + ' ' + (m[k] || 0) + '/' + ce.materiaux[k]).join(', ')}.` : ' Éveil complet.'}</div>`; })() : ''}
      <div style="display:flex;gap:8px;margin-top:10px">
        ${cout ? `<button class="${P.peutAmeliorer(profil, id) ? 'principal' : ''}" id="ficheAm" style="flex:1" ${P.peutAmeliorer(profil, id) ? '' : 'disabled'}>⬆ Améliorer (🪙${cout.drachmes})</button>` : ''}
        ${!cout && evo && !c.evoluee ? `<button class="${P.peutEvoluer(profil, id) ? 'principal' : ''}" id="ficheEvo" style="flex:1" ${P.peutEvoluer(profil, id) ? '' : 'disabled'}>✦ Faire évoluer (🪙${D.COUT_EVOLUTION})</button>` : ''}
        ${!cout && (c.evoluee || !evo) && P.coutEveil(profil, id) ? `<button class="${P.peutEveiller(profil, id) ? 'principal' : ''}" id="ficheEveil" style="flex:1" ${P.peutEveiller(profil, id) ? '' : 'disabled'}>🌟 Éveiller${P.drachmesEveil(profil, id) ? ' (🪙' + P.drachmesEveil(profil, id) + ')' : ''}</button>` : ''}
        ${c.prouesse || opts.chimere ? '' : `<button id="ficheEq" style="flex:1">${equipee ? 'Retirer' : 'Équiper'}</button>`}
      </div><div class="small" id="ficheMsg"></div>`;
    $('modale').classList.add('visible');
    if ($('ficheAm')) $('ficheAm').onclick = () => { if (P.ameliorer(profil, id)) { sauver(); ouvrirFiche(id, opts); ouvrirCollection(modePreparation); $('modale').classList.add('visible'); rejouer(document.querySelector('#lexiqueCorps .tuile'), 'monte'); SON.jouer('niveau'); } };
    if ($('ficheEvo')) $('ficheEvo').onclick = () => { if (P.evoluer(profil, id)) { sauver(); ouvrirCollection(modePreparation); ouvrirFiche(id, opts); rejouer(document.querySelector('#lexiqueCorps .tuile'), 'evolue'); SON.jouer('evolue'); particules(document.querySelector('#lexiqueCorps .tuile'), '✦', 14); } };
    if ($('ficheEveil')) $('ficheEveil').onclick = () => { if (P.eveiller(profil, id)) { sauver(); ouvrirCollection(modePreparation); ouvrirFiche(id, opts); rejouer(document.querySelector('#lexiqueCorps .tuile'), 'evolue'); SON.jouer('evolue'); particules(document.querySelector('#lexiqueCorps .tuile'), '🌟', 14); } };
    if ($('ficheEq')) $('ficheEq').onclick = () => { derniereEquipee = id; setTimeout(() => { derniereEquipee = null; }, 600); if (!P.basculerEquipement(profil, h.id, id)) { $('ficheMsg').textContent = P.slots(profil, h.id) + ' cartes déjà équipées pour ce héros : retire-en une d\'abord.'; return; } sauver(); ouvrirCollection(modePreparation); ouvrirFiche(id, opts); };
  }

  // ---------- Choix : Voie, Voie secondaire, Serment ----------
  function ouvrirChoix() {
    const ch = P.choixEnAttente(profil);
    if (!ch) return ouvrirTresors();
    let options, titre, intro;
    if (ch.type === 'serment') {
      titre = 'Serment du niveau ' + ch.niveau;
      intro = 'Lachésis te tend deux fils. Tu n\'en garderas qu\'un, pour toujours. Le Serment profite à toute l\'équipe.';
      options = D.SERMENTS[ch.niveau].map(x => ({ id: x.id, icone: x.icone, nom: x.nom, desc: x.desc }));
    } else {
      const sec = ch.type === 'voie2';
      titre = sec ? 'Voie secondaire de l\'Errant' : 'La Voie de l\'Errant';
      intro = sec ? 'Ton fil s\'est épaissi. Choisis une seconde Voie : tu gagnes ses deux cartes (sans son passif), à placer parmi ses 4.' : 'Ton fil vierge prend une couleur. Choisis la Voie de l\'Errant : elle lui donne un passif et deux cartes exclusives. Ce choix est définitif.';
      options = Object.keys(D.VOIES).filter(v => !sec || v !== profil.voie).map(v => { const x = D.VOIES[v];
        return { id: v, icone: x.icone, nom: x.nom, desc: (sec ? '' : '<span class="passif">Passif : ' + x.passif + '</span>') + '<i>' + x.lore + '</i>', cartes: x.cartes }; });
    }
    let choix = null;
    $('choixCorps').innerHTML = `<div class="titreDon">${titre}</div><div class="consigne">${intro}</div>
      <div class="optionsDon">${options.map((o, i) => `<div class="optDon optChoix" data-i="${i}"><div class="grosIcone">${o.icone}</div><div class="txtDon"><b>${o.nom}</b>${o.desc}${o.cartes ? '<div class="grille mini">' + o.cartes.map(id => tuileCarte(id, { reveler: true })).join('') + '</div>' : ''}</div></div>`).join('')}</div>
      <div class="consigne avert">⚠️ Choix définitif</div>
      <button class="principal" id="choixOk" disabled>Choisis une option</button>
      <button class="lien" id="choixPlusTard">Plus tard</button>`;
    ecran('choix');
    $('choixCorps').querySelectorAll('.optChoix').forEach(el => el.onclick = () => {
      $('choixCorps').querySelectorAll('.optChoix').forEach(x => x.classList.toggle('choisi', x === el));
      choix = options[+el.dataset.i]; $('choixOk').disabled = false; $('choixOk').textContent = 'Je choisis : ' + choix.nom;
    });
    $('choixPlusTard').onclick = accueil;
    $('choixOk').onclick = () => {
      if (!choix) return;
      if (ch.type === 'serment') P.choisirSerment(profil, ch.niveau, choix.id);
      else P.choisirVoie(profil, choix.id, ch.type === 'voie2');
      sauver();
      $('choixCorps').innerHTML = `<div class="compHalo"><div class="compEmoji">${choix.icone}</div></div><div class="compNom">${choix.nom}</div>
        <div class="consigne">${choix.cartes ? 'Deux nouvelles cartes rejoignent la Collection de l\'Errant. Pense à les équiper.' : 'Le Serment est prêté. Il agit dès la prochaine épreuve.'}</div>
        ${choix.cartes ? '<div class="grille">' + choix.cartes.map(id => tuileCarte(id)).join('') + '</div>' : ''}
        <button class="principal" id="choixFin">Continuer</button>`;
      particules(document.querySelector('.compHalo'), '✨', 12);
      $('choixFin').onclick = () => (P.choixEnAttente(profil) ? ouvrirChoix() : ouvrirTresors());
    };
  }
  $('choixAttente').onclick = ouvrirChoix;

  // ---------- Codex ----------
  function ouvrirCodex() {
    clotho('codex');
    const ids = Object.keys(D.ENNEMIS);
    const vus = ids.filter(id => profil.codex[id] && profil.codex[id].vu).length;
    const lies = profil.creatures.length, liables = D.CREATURES.length;
    const nFrag = (profil.activites.fragments || []).length, nHf = Object.keys(profil.activites.hautsFaits || {}).length;
    $('codexCorps').innerHTML = `<div class="boutonsCodex"><button id="btnHautsFaits">🏅 Hauts faits ${nHf}/${A.HAUTS_FAITS.length}</button><button id="btnFragments">📜 Fragments ${nFrag}/${A.FRAGMENTS.length}</button></div>
      <div class="bourse"><span>📖 Codex · ${vus}/${ids.length} vus · 🧵 ${lies}/${liables} liées</span></div>
      <div class="menace">Les créatures marquées 🧵 peuvent être liées. Les Gardiens 👑 ne se lient pas (pour l'instant...), ni les mortels 🥷.</div>
      ${(() => {
        const vu = id => profil.codex[id] && profil.codex[id].vu;
        const tuileVue = id => { const e = D.ENNEMIS[id], c = profil.codex[id];
        const statut = c.lie ? '🧵 Liée' : e.gardien ? '👑 Gardien' : e.mortel ? '🥷 Mortel' : P.liable(id) ? '🧵 Liable' : '';
        return `<div class="tuile" data-ennemi="${id}" style="--r:${aff(e.affinite).couleur}"><div class="art" style="--a:${aff(e.affinite).couleur}"><span>${e.emoji}</span><div class="affb">${aff(e.affinite).icone}</div><div class="nv">⚔️ ${c.vaincus}</div></div><div class="nom">${e.nom}</div><div class="sous">${statut}</div>${c.lie ? '<div class="coche">🧵</div>' : ''}</div>`; };
        const groupes = [['Créatures', id => !D.ENNEMIS[id].gardien && !D.ENNEMIS[id].mortel], ['Gardiens', id => D.ENNEMIS[id].gardien], ['Mortels', id => D.ENNEMIS[id].mortel && !D.ENNEMIS[id].gardien]];
        const inconnus = ids.filter(id => !vu(id));
        return groupes.map(([nom, f]) => { const l = ids.filter(id => vu(id) && f(id)); return l.length ? `<h3 class="sectionT">${nom} <span class="small">${l.length}</span></h3><div class="grille">${l.map(tuileVue).join('')}</div>` : ''; }).join('') +
          (inconnus.length ? `<details class="autres"><summary>${inconnus.length} créature${inconnus.length > 1 ? 's' : ''} encore à croiser</summary><div class="grille">${inconnus.map(id => `<div class="tuile inconnue" style="--r:#4a382b"><div class="art" style="--a:#2a1f18"><span style="filter:brightness(0) opacity(.6)">${D.ENNEMIS[id].emoji}</span></div><div class="nom">???</div><div class="sous">Pas encore croisé</div></div>`).join('')}</div></details>` : '');
      })()}`;
    $('btnHautsFaits').onclick = () => { SON.jouer('page'); ouvrirHautsFaits(); };
    $('btnFragments').onclick = () => { SON.jouer('page'); ouvrirFragments(); };
    $('codexCorps').querySelectorAll('[data-ennemi]').forEach(t => t.onclick = () => {
      const id = t.dataset.ennemi, c = profil.codex[id];
      $('titreModale').textContent = D.ENNEMIS[id].nom; $('onglets').innerHTML = '';
      $('lexiqueCorps').innerHTML = ficheEnnemi(D.ENNEMIS[id]) + `<div class="ligne">Vaincus : ${c.vaincus}${P.liable(id) ? ' · chance de lien bonus : +' + Math.round(100 * (P.lienBonus(profil)[id] || 0)) + ' %' : ''}${c.lie ? ' · 🧵 liée à toi' : ''}</div>`;
      $('modale').classList.add('visible');
    });
    ecran('codex');
  }

  // ---------- Arrivée d'un compagnon ----------
  function presenterCompagnon(id, suite, creature) {
    const h = D.HEROS.concat(D.CREATURES).find(x => x.id === id);
    const cartes = h.competences.filter(c => c.type !== 'garde' && profil.cartes[c.id] && !c.prouesse);
    $('compCorps').innerHTML = `<div class="compHalo"><div class="compEmoji">${h.emoji}</div></div>
      <div class="compNom">${h.nom}</div><div class="compTitre">${h.titre || h.role}</div>
      <div class="compTags"><span class="tag">${aff(h.affinite).icone} ${aff(h.affinite).nom}</span><span class="tag">${h.role}</span><span class="tag">❤️ ${h.pvMax} PV</span><span class="tag">💨 ${h.vitesse}</span></div>
      <p class="compBio">${h.bio}</p><p class="compApport">${h.apport || ''}</p>
      <div class="sousTitre">Ses cartes</div><div class="grille">${cartes.map(c => tuileCarte(c.id)).join('')}</div>
      ${creature ? '<p class="compApport">Choisis-la dans la Préparation pour l\'emmener à la place de Kelos.</p>' : ''}
      <button class="principal" id="compOk">Accueillir ${h.nom}</button>`;
    ecran('compagnon');
    const halo = document.querySelector('.compHalo');
    for (let i = 0; i < 14; i++) particules(halo, '✨', 1);
    $('compOk').onclick = () => { if (!creature) profil.compagnons.push(id); sauver(); if (creature) clotho('lie'); suite(); };
  }
  $('btnColOk').onclick = () => { if (modePreparation) presenterEnnemis(); else accueil(); };


  // ---------- Conseils ----------
  function conseiller(etat, acteur) {
    const comps = M.competencesDisponibles(etat, acteur).filter(c => c.possible);
    const allies = M.vivants(etat, 'allie'), ennemis = M.vivants(etat, 'ennemi');
    const pro = comps.find(c => c.prouesse); if (pro) return { comp: pro };
    const blesse = allies.slice().sort((a, b) => a.pv / a.pvMax - b.pv / b.pvMax)[0];
    const soin = comps.find(c => c.type === 'soin');
    if (soin && blesse.pv / blesse.pvMax < 0.45) return { comp: soin, cible: blesse };
    const hydre = ennemis.find(e => e.mecanique === 'hydre');
    if (hydre && hydre.tetes >= 2 && !hydre.etats.cauterise) { const t = comps.find(c => c.affinite === 'flamme'); if (t) return { comp: t, cible: hydre }; }
    let best = null;
    comps.filter(c => c.type === 'attaque' && !c.zone).forEach(c => ennemis.forEach(e => {
      const est = M.estimer(acteur, e, c);
      let s = (est.min + est.max) / 2 / (c.poids === 'lourd' ? 1.3 : c.poids === 'leger' ? 0.75 : 1);
      if (e.pv <= est.min) s += 30; // achever
      if (!best || s > best.s) best = { comp: c, cible: e, s };
    }));
    return best;
  }
  function montrerConseil() {
    const a = M.acteurSuivant(partie.etat);
    const c = conseiller(partie.etat, a);
    if (!c) return;
    document.querySelectorAll('.btnAction').forEach(b => b.classList.toggle('conseil', b.dataset.id === c.comp.id));
    partie.conseil = c;
  }
  $('btnIndice').onclick = montrerConseil;

  // ---------- Actions du joueur ----------
  function montrerActions(acteur) {
    $('tourDe').textContent = 'À ' + acteur.nom + ' · Énergie 🔹' + acteur.energie + '/' + acteur.energieMax;
    $('btnAnnuler').style.display = 'none';
    $('desc').textContent = 'Choisis une compétence, puis une cible.';
    $('actions').innerHTML = ''; $('actionsUtil').innerHTML = '';
    document.querySelectorAll('.btnProuesse').forEach(x => x.remove());
    partie.conseil = null;
    // Trois places : les 4 cartes équipées, une rangée d'actions de base (Garde, Lier), et la Prouesse sur la jauge de Gloire
    M.competencesDisponibles(partie.etat, acteur).forEach(c => {
      if (c.prouesse && !c.possible) return;
      const b = document.createElement('button');
      b.dataset.id = c.id; b.classList.add('btnAction');
      if (c.prouesse) {
        b.className = 'btnAction btnProuesse'; b.innerHTML = '🏆 ' + c.nom;
        b.onclick = () => choisir(acteur, c, b);
        $('blocGloire').appendChild(b); clotho('prouesseDispo'); return;
      }
      const base = c.type === 'garde' || c.type === 'lier';
      b.innerHTML = base ? `${c.art || aff(c.affinite).icone} ${c.nom}<small>${c.cout ? '🔹' + c.cout : 'Gratuit'}</small>`
        : `${aff(c.affinite).icone} ${c.nom}${c.niveau > 1 ? ' <span style="color:#b07be0">Nv ' + c.niveau + '</span>' : ''}<small>${resume(c)}</small>`;
      if (!c.possible) {
        b.classList.add('manque');
        const manqueEnergie = (c.cout || 0) > acteur.energie;
        b.onclick = () => { $('desc').innerHTML = manqueEnergie
          ? `🔹 Pas assez d'Énergie : ${c.nom} en coûte ${c.cout}, ${acteur.nom} n'en a que ${acteur.energie}. L'Énergie remonte de 1 à chaque tour (5 au maximum) : joue une carte gratuite ou la Garde en attendant.`
          : c.type === 'lier' ? '🧵 Lier : aucune créature n\'est assez affaiblie (moins de 35 % de PV, hors Gardien).' : 'Pas de cible possible pour le moment.'; };
      } else b.onclick = () => choisir(acteur, c, b);
      // Combo : cette carte ferait réagir un ennemi déjà marqué
      if (!base && c.type === 'attaque') {
        const r = M.ciblesPossibles(partie.etat, acteur, c).map(u => M.reactionEntre(u.etats.marque, c.affinite)).find(Boolean);
        if (r) { b.classList.add('combo'); b.insertAdjacentHTML('beforeend', `<span class="comboTag">${M.REACTIONS[r].icone} ${M.REACTIONS[r].nom}</span>`); clotho('combo'); }
      }
      (base ? $('actionsUtil') : $('actions')).appendChild(b);
    });
    // Plus de 4 boutons (prouesses de Gloire) : trois colonnes plus serrées, pour que tout tienne sans défiler
    $('actions').classList.toggle('serre', $('actions').children.length > 4);
    if (guidage() === 'bavarde') montrerConseil();
  }

  function choisir(acteur, comp, bouton) {
    if (occupe) return;
    document.querySelectorAll('.btnAction').forEach(b => b.classList.remove('choisi'));
    bouton.classList.add('choisi');
    $('btnAnnuler').style.display = 'inline';
    nettoyerCibles();
    renderFile({ uid: acteur.uid, poids: comp.poids || 'normal' });
    clotho('fantome');
    if (comp.zone) {
      $('desc').textContent = (comp.desc || '') + ' Touche à nouveau pour lancer.';
      M.vivants(partie.etat, comp.type === 'attaque' ? 'ennemi' : 'allie').forEach(u => apercu(acteur, u, comp));
      bouton.onclick = () => executer(acteur, comp, null);
      return;
    }
    $('desc').textContent = (comp.desc || '') + ' Touche une cible.';
    M.ciblesPossibles(partie.etat, acteur, comp).forEach(u => {
      const el = carteEl(u.uid);
      el.classList.add('ciblable');
      if (partie.conseil && partie.conseil.comp.id === comp.id && partie.conseil.cible && partie.conseil.cible.uid === u.uid) el.classList.add('conseil');
      el.onclick = () => executer(acteur, comp, u.uid);
      apercu(acteur, u, comp);
    });
  }
  function apercu(acteur, u, comp) {
    const el = carteEl(u.uid); if (!el) return;
    const div = document.createElement('div');
    div.className = 'apercu';
    if (comp.type === 'attaque') {
      const est = M.estimer(acteur, u, comp);
      div.textContent = '≈ ' + est.min + '-' + est.max + (est.mult > 1 ? ' ▲' : est.mult < 1 ? ' ▼' : '');
      if (est.mult > 1) div.classList.add('fort'); if (est.mult < 1) div.classList.add('faible');
      if (est.reaction) { const R = M.REACTIONS[est.reaction]; div.textContent += ' ' + R.icone; div.classList.add('reac'); el.classList.add('reagira'); }
      const moy = Math.min(u.pv, Math.round((est.min + est.max) / 2));
      const barre = el.querySelector('.barre');
      const perte = document.createElement('i'); perte.className = 'perte';
      perte.style.left = Math.round(100 * (u.pv - moy) / u.pvMax) + '%'; perte.style.width = Math.round(100 * moy / u.pvMax) + '%';
      barre.appendChild(perte);
    } else if (comp.type === 'soin') div.textContent = '+≈ ' + comp.puissance + ' PV';
    else if (comp.type === 'garde') div.textContent = '🛡️ protéger';
    else if (comp.type === 'presage') div.textContent = '⏩ jouera ensuite';
    else if (comp.type === 'lier') div.textContent = '🧵 lien ≈ ' + Math.round(100 * M.chanceLien(partie.etat, u)) + ' %';
    el.appendChild(div);
  }
  function nettoyerCibles() {
    document.querySelectorAll('.unite').forEach(el => { el.classList.remove('ciblable', 'conseil', 'reagira'); el.onclick = null; });
    document.querySelectorAll('.apercu, .barre i.perte').forEach(e => e.remove());
  }
  $('btnRoue').onclick = () => { SON.jouer('page'); ouvrirModale('☯️ Affinités et réactions', roueHtml()); };
  $('btnAnnuler').onclick = () => { const a = M.acteurSuivant(partie.etat); afficher(a); montrerActions(a); };
  function executer(acteur, comp, cibleUid) {
    if (occupe) return;
    occupe = true;
    $('actions').innerHTML = ''; $('actionsUtil').innerHTML = ''; document.querySelectorAll('.btnProuesse').forEach(x => x.remove());
    $('desc').textContent = ''; $('btnAnnuler').style.display = 'none';
    nettoyerCibles();
    const ev = M.agir(partie.etat, acteur.uid, comp.id, cibleUid);
    const t = animer(ev);
    Minut.dans(() => {
      // Leçon : dès que l'objectif est atteint, on s'arrête là
      const l = partie.mode === 'lecon' && LECONS.find(x => x.id === partie.lecon);
      if (l && l.id !== 'provocation' && !partie.etat.fini && l.ok()) { partie.etat.fini = 'victoire'; banniere('Objectif atteint !', l.but, '🎯'); return ensuite(() => { cacherBanniere(); terminerActivite(); }, 1400); }
      afficher(); ensuite(boucle, 300);
    }, t);
  }

  // ---------- Affichage ----------
  // Annonce ennemie compacte : une seule ligne (le détail est dans la fiche, appui long)
  function infoIntention(e) {
    if (!e.intention || e.ko) return null;
    const c = e.competences.find(c => c.id === e.intention.competence);
    const etat = partie.etat;
    let cible = e.intention.cible ? M.unite(etat, e.intention.cible) : null;
    if (cible && cible.ko) cible = null;
    const ref = cible || M.vivants(etat, 'allie')[0];
    const est = ref ? M.estimer(e, ref, c) : null;
    const tetes = e.mecanique === 'hydre' && e.tetes > 1 && !c.zone ? ' ×' + e.tetes : '';
    const combo = cible && M.comboSur ? M.comboSur(etat, e, cible, c) : null;
    return { c, cible, est, tetes, combo, zone: !!c.zone, grand: !!e.intention.grand };
  }
  function intention(e) {
    const i = infoIntention(e); if (!i) return '';
    if (i.combo) clotho('comboEnnemi');
    const R = i.combo && M.REACTIONS[i.combo.reaction];
    const icone = i.grand ? '⚠️' : R ? '💥' + R.icone : '🎯';
    const qui = i.zone ? '👥' : i.cible ? i.cible.emoji : '?';
    const deg = i.est ? '≈' + Math.round((i.est.min + i.est.max) / 2) + i.tetes : '';
    return `<div class="intention ${i.grand ? 'grand' : ''} ${i.combo ? 'combo' : ''}"><span class="ic">${icone}</span> ${qui} <b>${deg}</b>${i.grand ? `<span class="inom">${i.c.nom}</span>` : ''}</div>`;
  }
  // Tous les états d'une unité, avec leur explication (pour la ligne d'icônes et la fiche)
  function listeEtats(u) {
    const l = [], E = u.etats;
    const mq = E.marque && M.MARQUES[E.marque];
    if (mq) l.push({ i: mq.icone, n: E.marqueTours, t: mq.nom, d: "Marque : un coup d'une autre affinité peut déclencher une réaction. La garde l'efface.", marque: E.marque });
    if (u.gardePar) l.push({ i: '🛡️', t: 'Protégé', d: 'Le prochain coup est amorti par la garde.' });
    if (E.bouclier) l.push({ i: '🔰', t: 'Bouclier', d: 'Absorbe des dégâts.' });
    if (E.etourdi) l.push({ i: '💫', t: 'Étourdi', d: 'Passe son prochain tour.' });
    if (E.brulure) l.push({ i: '🔥', n: E.brulure.tours, t: 'Brûlure', d: 'Perd des PV au début de chaque tour.' });
    if (E.poison) l.push({ i: '☠️', n: E.poison.tours, t: 'Poison', d: 'Perd des PV au début de chaque tour, cumulable.' });
    if (E.affaibli) l.push({ i: '🥀', n: E.affaibli, t: 'Affaibli', d: "-25 % d'attaque." });
    if (E.brisegarde) l.push({ i: '💢', n: E.brisegarde, t: 'Garde brisée', d: '-40 % de défense.' });
    if (E.regen) l.push({ i: '💚', n: E.regen.tours, t: 'Régénération', d: 'Regagne des PV à chaque tour.' });
    if (E.critique) l.push({ i: '👁️', t: 'Coup critique prêt', d: 'Le prochain coup sera critique.' });
    if (E.aveugle) l.push({ i: '🙈', t: 'Aveuglé', d: 'Peut rater ses coups.' });
    if (E.cauterise) l.push({ i: '♨️', n: E.cauterise, t: 'Cautérisé', d: 'Insensible aux brûlures.' });
    return l;
  }
  // ---------- Le portrait de la Chimère : ses cinq parties assemblées ----------
  // Corps au centre, tête en haut à gauche, pattes en bas, queue à droite, et l'attribut qui l'habille (ailes, cornes, bois...)
  function portraitChimere(parties, taille, cls) {
    return window.PortraitChimere ? PortraitChimere.dessiner(parties, taille, cls) : '🐉';
  }
  window.__pc = portraitChimere; // pour les tests visuels
  function carte(u, acteur) {
    const pct = Math.round(100 * u.pv / u.pvMax);
    const avant = partie.pvAff[u.uid] != null ? partie.pvAff[u.uid] : pct;
    const L = listeEtats(u), MAXI = 4;
    let etats = L.slice(0, MAXI).map(x => x.marque ? `<span class="marqueU" style="--c:${aff(x.marque).couleur}">${x.i}</span>` : `<span>${x.i}${x.n ? `<sub>${x.n}</sub>` : ''}</span>`).join('');
    if (L.length > MAXI) etats += `<span class="plus">+${L.length - MAXI}</span>`;
    if (u.mecanique === 'hydre') etats += `<span>🐍<sub>${u.tetes}</sub></span>`;
    const mq = u.etats.marque && M.MARQUES[u.etats.marque];
    const pips = u.camp === 'allie' ? `<div class="pips">${Array.from({ length: u.energieMax }, (_, i) => `<b class="${i < u.energie ? 'on' : ''}"></b>`).join('')}</div>` : '';
    const role = u.role === 'protecteur' ? '<span class="coin g" title="Provocation">🛡️</span>' : u.role === 'saboteur' ? '<span class="coin g" title="Voleur d\'énergie">🫳</span>' : '';
    const faible = u.camp === 'ennemi' && u.affinite !== 'airain' ? faiblesses(u.affinite) : [];
    const fr = faible.length ? `<span class="coin d" title="Faible contre">${faible.map(x => aff(x).icone).join('')}</span>` : '';
    return `<div class="unite ${u.ko ? 'ko' : ''} ${acteur && acteur.uid === u.uid ? 'actif' : ''} ${u.gardien ? 'gardien' : ''} ${u.enPhase2 ? 'phase2' : ''} ${mq ? 'marquee' : ''}" style="--affc:${aff(u.affinite).couleur};${mq ? '--mc:' + aff(u.etats.marque).couleur : ''}" data-uid="${u.uid}" data-pct="${pct}">
      ${u.camp === 'ennemi' ? intention(u) : ''}${role}${fr}
      <div class="e">${u.chimere && u.parties ? portraitChimere(u.parties, 44) : u.emoji}<span class="affU">${aff(u.affinite).icone}</span>${u.talismanPorte ? `<span class="talPorte">${u.talismanPorte}</span>` : ''}</div><div class="nom">${u.nom}${u.enPhase2 ? ' <span class="ph2">II</span>' : ''}</div>
      <div class="barre ${pct < 30 ? 'bas' : ''}"><i class="ghost" style="width:${Math.max(avant, pct)}%"></i><i class="vrai" style="width:${avant}%"></i><span class="pvtxt">${u.pv}</span></div>
      ${pips}<div class="etats">${etats}</div></div>`;
  }
  // Fiche d'une unité en combat (appui long ou toucher hors ciblage)
  function ficheUnite(u) {
    const A = aff(u.affinite), etat = partie.etat;
    let h = `<p>${A.icone} <b>${A.nom}</b> · ${u.pv} / ${u.pvMax} PV${u.camp === 'allie' ? ` · énergie ${u.energie}/${u.energieMax}` : ''}</p>`;
    if (u.traitNom) h += `<p><b>${u.traitNom}</b> : ${u.traitDesc}</p>`;
    if (u.affinite !== 'airain') {
      const f = faiblesses(u.affinite), r = forces(u.affinite);
      if (f.length) h += `<p>Faible contre : ${f.map(x => aff(x).icone + ' ' + aff(x).nom).join(', ')}</p>`;
      if (r.length) h += `<p>Résiste à : ${r.map(x => aff(x).icone + ' ' + aff(x).nom).join(', ')}</p>`;
    }
    if (u.role === 'protecteur') h += '<p>🛡️ <b>Provocation</b> : tes coups simples doivent le viser tant qu\'il tient debout.</p>';
    if (u.role === 'saboteur') h += '<p>🫳 <b>Voleur d\'énergie</b> : ses coups te volent de l\'énergie.</p>';
    if (u.gardien && u.phase2 && !u.enPhase2) h += '<p>👑 Gardien : il changera de comportement à mi-vie.</p>';
    const i = infoIntention(u);
    if (i) {
      h += `<p>${i.grand ? '⚠️' : '🎯'} Prochain coup : <b>${i.c.nom}</b> sur ${i.zone ? "toute l'équipe" : i.cible ? i.cible.emoji + ' ' + i.cible.nom : '?'}${i.est ? ', environ ' + Math.round((i.est.min + i.est.max) / 2) + ' dégâts' + i.tetes : ''}.${i.grand ? ' Coup puissant : un étourdissement peut l\'interrompre.' : ''}</p>`;
      if (i.combo) { const R = M.REACTIONS[i.combo.reaction]; h += `<p>💥 Combo : ${R.icone} <b>${R.nom}</b>${i.combo.avec ? ' avec ' + M.unite(etat, i.combo.avec).nom : ''}. Parade : mets la cible en garde, étourdis ou abats l'ennemi.</p>`; }
    }
    const L = listeEtats(u);
    if (L.length) h += '<div class="ficheEtats">' + L.map(x => `<div><span>${x.i}</span> <b>${x.t}</b>${x.n ? ' (' + x.n + ' tours)' : ''} : ${x.d}</div>`).join('') + '</div>';
    ouvrirModale(u.emoji + ' ' + u.nom, h);
  }
  // Appui long sur une unité : sa fiche. Un toucher simple hors ciblage aussi.
  let appuiFiche = null, ficheOuverte = false;
  $('combat').addEventListener('pointerdown', ev => {
    const el = ev.target.closest('.unite'); if (!el || !partie || !partie.etat) return;
    ficheOuverte = false;
    appuiFiche = setTimeout(() => { const u = M.unite(partie.etat, el.dataset.uid); if (u) { ficheOuverte = true; ficheUnite(u); } }, 450);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => $('combat').addEventListener(t, () => clearTimeout(appuiFiche)));
  $('combat').addEventListener('click', ev => {
    const el = ev.target.closest('.unite'); if (!el || !partie || !partie.etat) return;
    if (ficheOuverte) { ev.stopPropagation(); ev.preventDefault(); ficheOuverte = false; return; }
    if (!el.classList.contains('ciblable')) { const u = M.unite(partie.etat, el.dataset.uid); if (u) ficheUnite(u); }
  }, true);
  function renderFile(fantome) {
    const etat = partie.etat;
    let liste;
    if (fantome) {
      const acteur = M.unite(etat, fantome.uid);
      liste = [{ uid: acteur.uid }].concat(M.prevision(etat, 7, fantome));
    } else liste = M.prevision(etat, 8);
    $('file').innerHTML = '<span class="lbl">File</span>' + liste.map((p, i) => {
      const u = M.unite(etat, p.uid);
      const grand = u.camp === 'ennemi' && u.intention && u.intention.grand && !liste.slice(0, i).some(q => q.uid === p.uid);
      return `<div class="jeton ${u.camp} ${i === 0 ? 'premier' : ''} ${p.fantome ? 'fantome' : ''}">${u.emoji}${grand ? '<span class="alerte">⚠️</span>' : ''}</div>`;
    }).join('');
  }
  // Bulle de parole au-dessus d'un Gardien (entrée en scène, quand il faiblit)
  function bulleGardien(uid, texte) {
    const el = carteEl(uid); if (!el || !texte) return;
    const z = calqueFx(), r = el.getBoundingClientRect(), d = document.createElement('div');
    const narr = /^\*.*\*$/.test(texte);
    d.className = 'bulleG' + (narr ? ' narr' : '');
    d.innerHTML = narr ? '<i>' + texte.slice(1, -1) + '</i>' : '« ' + texte + ' »';
    d.style.left = Math.min(window.innerWidth - 120, Math.max(120, r.left + r.width / 2)) + 'px'; d.style.top = (r.bottom + 6) + 'px';
    z.appendChild(d); setTimeout(() => d.remove(), T_(3600));
  }
  function parolesGardiens() {
    if (partie.mode || !D.PAROLES_GARDIENS) return;
    partie.dits = partie.dits || {};
    partie.etat.unites.filter(u => u.camp === 'ennemi' && u.gardien && !u.ko && D.PAROLES_GARDIENS[u.id]).forEach(u => {
      const p = D.PAROLES_GARDIENS[u.id];
      if (!partie.dits[u.uid + 'e']) { partie.dits[u.uid + 'e'] = true; setTimeout(() => bulleGardien(u.uid, p[0]), T_(600)); }
      else if (u.pv / u.pvMax <= 0.2 && !partie.dits[u.uid + 'b']) { partie.dits[u.uid + 'b'] = true; bulleGardien(u.uid, p[2]); }
    });
  }
  // Le renfort : une petite tuile à côté de l'équipe, avec le compte à rebours de son intervention
  function renfortHtml(etat) {
    if (!etat.renfort) return '';
    const r = M.unite(etat, etat.renfort.uid); if (!r) return '';
    const reste = etat.renfort.tous - (etat.renfort.compte % etat.renfort.tous);
    return `<div class="unite renfortU" data-uid="${r.uid}" style="--affc:${aff(r.affinite).couleur}" title="Renfort"><div class="e">${r.emoji}</div><div class="nom">${r.nom}</div>
      <div class="rebours">${Array.from({ length: etat.renfort.tous }, (_, i) => `<b class="${i < etat.renfort.tous - reste ? 'on' : ''}"></b>`).join('')}</div><div class="small">${reste === 1 ? 'prochaine action' : 'dans ' + reste}</div></div>`;
  }
  function afficher(acteur) {
    const etat = partie.etat;
    acteur = acteur || M.acteurSuivant(etat);
    $('ennemis').innerHTML = etat.unites.filter(u => u.camp === 'ennemi').map(u => carte(u, acteur)).join('');
    $('allies').innerHTML = etat.unites.filter(u => u.camp === 'allie').map(u => carte(u, acteur)).join('') + renfortHtml(etat);
    // PV fantômes : la barre réelle descend vite, la trace claire suit plus lentement
    requestAnimationFrame(() => document.querySelectorAll('.unite:not(.renfortU)').forEach(el => {
      const pct = el.dataset.pct;
      el.querySelector('i.vrai').style.width = pct + '%';
      el.querySelector('i.ghost').style.width = pct + '%';
      partie.pvAff[el.dataset.uid] = +pct;
    }));
    renderFile();
    parolesGardiens();
    $('gloire').style.width = etat.gloire + '%';
    $('gloireTxt').textContent = etat.gloire;
    $('filProgres').style.width = Math.round(100 * partie.vaincus / partie.totalEnnemis) + '%';
    $('tourDe').textContent = acteur ? 'Tour de ' + acteur.nom : '';
    $('actions').innerHTML = ''; $('desc').textContent = ''; $('btnAnnuler').style.display = 'none';
    if (acteur && acteur.camp === 'ennemi') $('desc').textContent = 'L\'ennemi agit...';
  }

  function carteEl(uid) { return document.querySelector(`.unite[data-uid="${uid}"]`); }
  function flotter(elem, texte, classe) {
    if (!elem) return;
    const f = document.createElement('div');
    f.className = 'flottant ' + (classe || '');
    f.textContent = texte;
    f.style.animationDuration = T_(1100) + 'ms';
    elem.appendChild(f);
    setTimeout(() => f.remove(), T_(1100));
  }
  function particules(elem, icone, n) {
    if (!elem) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'particule'; p.textContent = icone;
      const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 40;
      p.style.setProperty('--dx', Math.round(Math.cos(a) * r) + 'px');
      p.style.setProperty('--dy', Math.round(Math.sin(a) * r) + 'px');
      p.style.animationDuration = T_(800) + 'ms';
      elem.appendChild(p);
      setTimeout(() => p.remove(), T_(800));
    }
  }
  function rejouer(elem, classe) { if (!elem) return; elem.classList.remove(classe); void elem.offsetWidth; elem.classList.add(classe); }
  function journal(t) { const j = $('journal'); j.insertAdjacentHTML('afterbegin', '<div>' + t + '</div>'); while (j.children.length > 6) j.lastChild.remove(); }
  $('journal').onclick = () => $('journal').classList.toggle('ouvert');
  function banniere(qui, quoi, eff) { const b = $('banniere'); b.className = ''; b.innerHTML = `<div class="qui">${qui}</div><div class="quoi">${quoi}</div><div class="eff">${eff || ''}</div>`; b.classList.add('visible'); }
  function ajouterEffet(t, fort) { const b = $('banniere'); const e = b.querySelector('.eff'); if (e && !e.textContent.includes(t)) e.textContent += (e.textContent ? ' · ' : '') + t; if (fort) b.classList.add('fort'); }
  function cacherBanniere() { $('banniere').classList.remove('visible', 'fort'); }

  // ---------- Effets de combat : projectiles, impacts, critiques (le « punch ») ----------
  // Corps à corps (airain, roc) : une entaille sur la cible. À distance : un projectile qui vole de la carte qui attaque à sa cible.
  const CORPS_A_CORPS = ['airain', 'roc'];
  const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  function calqueFx() { let z = document.getElementById('fx'); if (!z) { z = document.createElement('div'); z.id = 'fx'; document.body.appendChild(z); } return z; }
  function projectile(srcEl, cibleEl, affinite, fort) {
    if (!srcEl || !cibleEl || CORPS_A_CORPS.includes(affinite)) return;
    const a = aff(affinite), p0 = centre(srcEl), p1 = centre(cibleEl), z = calqueFx();
    const b = document.createElement('div'); b.className = 'projectile'; b.textContent = a.icone;
    b.style.setProperty('--c', a.couleur); if (fort) b.classList.add('fort');
    z.appendChild(b);
    const d = T_(230);
    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI;
    if (b.animate) b.animate([
      { transform: `translate(${p0.x}px, ${p0.y}px) translate(-50%, -50%) rotate(${angle}deg) scale(.5)`, opacity: .4 },
      { transform: `translate(${(p0.x + p1.x) / 2}px, ${(p0.y + p1.y) / 2 - 18}px) translate(-50%, -50%) rotate(${angle}deg) scale(1.15)`, opacity: 1 },
      { transform: `translate(${p1.x}px, ${p1.y}px) translate(-50%, -50%) rotate(${angle}deg) scale(1.4)`, opacity: 1 }
    ], { duration: d, easing: 'ease-in' });
    // traînée
    for (let i = 1; i <= 4; i++) setTimeout(() => {
      const t = document.createElement('div'); t.className = 'trainee'; t.style.setProperty('--c', a.couleur);
      const k = i / 5; t.style.left = (p0.x + (p1.x - p0.x) * k) + 'px'; t.style.top = (p0.y + (p1.y - p0.y) * k - 18 * Math.sin(Math.PI * k)) + 'px';
      z.appendChild(t); setTimeout(() => t.remove(), T_(380));
    }, d * i / 5);
    setTimeout(() => b.remove(), d + 20);
  }
  function impact(cibleEl, affinite, fort, critique) {
    if (!cibleEl) return;
    const a = aff(affinite), p = centre(cibleEl), z = calqueFx();
    const onde = document.createElement('div'); onde.className = 'ondeChoc' + (fort ? ' fort' : '');
    onde.style.setProperty('--c', a.couleur); onde.style.left = p.x + 'px'; onde.style.top = p.y + 'px';
    z.appendChild(onde); setTimeout(() => onde.remove(), T_(520));
    if (CORPS_A_CORPS.includes(affinite)) {
      const e = document.createElement('div'); e.className = 'entaille'; e.style.setProperty('--c', a.couleur);
      e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; z.appendChild(e); setTimeout(() => e.remove(), T_(380));
    }
    rejouer(cibleEl, 'flash');
    if (critique) {
      const s = document.createElement('div'); s.className = 'tamponCrit'; s.textContent = 'CRITIQUE !';
      s.style.left = p.x + 'px'; s.style.top = (p.y - 34) + 'px'; z.appendChild(s); setTimeout(() => s.remove(), T_(900));
      rejouer($('combat'), 'eclairEcran');
    }
    if (affinite === 'foudre' && fort) rejouer($('combat'), 'eclairEcran');
    if (fort) rejouer($('combat'), 'zoomCoup');
  }
  // Bilan de l'épreuve : dégâts de chacun, réactions, interruptions, et un conseil
  function bilanHtml(etat) {
    const st = St(), deg = Object.entries(st.degats).sort((a, b) => b[1] - a[1]), reac = Object.entries(st.reactions);
    if (!deg.length) return '';
    const total = deg.reduce((n, x) => n + x[1], 0) || 1;
    let conseil = '';
    if (!reac.length) {
      // Une paire que l'équipe peut faire réagir, d'après les affinités de ses attaques
      const affs = new Set(etat.unites.filter(u => u.camp === 'allie').flatMap(u => u.competences.filter(c => c.type === 'attaque').map(c => c.affinite)));
      const r = Object.keys(M.REACTIONS).find(k => M.REACTIONS[k].paire.every(a => affs.has(a)));
      conseil = r ? `💡 Aucune réaction aujourd'hui. Ton équipe peut faire ${M.REACTIONS[r].icone} ${M.REACTIONS[r].nom} : un coup ${aff(M.REACTIONS[r].paire[0]).icone} ${aff(M.REACTIONS[r].paire[0]).nom} marque la cible, puis un coup ${aff(M.REACTIONS[r].paire[1]).icone} ${aff(M.REACTIONS[r].paire[1]).nom} la fait réagir.`
        : '💡 Aucune réaction aujourd\'hui : une créature d\'une autre affinité en ouvrirait.';
    }
    return `<div class="bilan"><div class="t">Bilan du combat</div>
      ${deg.map(([n, d]) => `<div class="ligneB"><span>${n}</span><span class="b"><i style="width:${Math.round(100 * d / total)}%"></i></span><b>${d}</b></div>`).join('')}
      ${reac.length ? '<div class="small">Réactions : ' + reac.map(([k, n]) => M.REACTIONS[k].icone + ' ' + M.REACTIONS[k].nom + (n > 1 ? ' ×' + n : '')).join(', ') + '</div>' : ''}
      ${st.interruptions ? `<div class="small">✋ Grandes attaques interrompues : ${st.interruptions}</div>` : ''}
      ${conseil ? `<div class="small">${conseil}</div>` : ''}</div>`;
  }
  // La roue des affinités, consultable pendant le combat
  // Les combos possibles avec les cartes de l'équipe : pour chaque réaction, quelles cartes marquent et lesquelles déclenchent
  function combosEquipe(unites) {
    const cartes = unites.flatMap(u => u.competences.filter(c => c.type === 'attaque' && c.affinite && c.affinite !== 'airain' && !c.prouesse).map(c => ({ c, u })));
    return Object.keys(M.REACTIONS).map(k => {
      const R = M.REACTIONS[k], a = cartes.filter(x => x.c.affinite === R.paire[0]), b = cartes.filter(x => x.c.affinite === R.paire[1]);
      return a.length && b.length ? { k, R, a, b } : null;
    }).filter(Boolean);
  }
  function combosHtml(unites) {
    const l = combosEquipe(unites); if (!l.length) return '<p class="small">Ton équipe n\'a pas encore deux affinités qui réagissent ensemble : une créature d\'une autre affinité en ouvrira.</p>';
    const nom = x => `${aff(x.c.affinite).icone} ${x.c.nom} <span class="small">(${x.u.nom})</span>`;
    return l.map(x => `<div class="ligneReac"><span class="ic">${x.R.icone}</span><span><b>${x.R.nom}</b><br><span class="small">${x.a.map(nom).join(', ')}<br>puis ${x.b.map(nom).join(', ')}</span><br><span class="small">(ou dans l'autre sens)</span></span></div>`).join('');
  }
  function roueHtml() {
    const A_ = M.AFFINITES, tri = (l, titre) => `<div class="triangle"><div class="small">${titre}</div>${l.map((a, i) => `<span class="aff" style="--c:${A_[a].couleur}">${A_[a].icone} ${A_[a].nom}</span>${i < l.length - 1 ? ' <b>›</b> ' : ' <b>›</b> ' + A_[l[0]].icone}`).join('')}</div>`;
    return `<p class="small">Une flèche se lit « bat » : un coup efficace fait ×1,5 ; à l'envers, il ne fait que ×0,67. L'Airain est neutre.</p>
      ${tri(['flamme', 'sylve', 'onde'], 'Le cycle de la nature')}${tri(['foudre', 'vent', 'roc'], 'Le cycle du ciel')}
      <div class="triangle"><div class="small">Lumière et Ombre se blessent l'une l'autre (×1,5), sans se résister.</div><span class="aff" style="--c:${A_.lumiere.couleur}">${A_.lumiere.icone} Lumière</span> <b>⇄</b> <span class="aff" style="--c:${A_.ombre.couleur}">${A_.ombre.icone} Ombre</span></div>
      ${partie && partie.etat ? '<div class="sousTitre">Tes combos aujourd\'hui</div>' + combosHtml(partie.etat.unites.filter(u => u.camp === 'allie')) : ''}
      <div class="sousTitre">Réactions</div><p class="small">Un coup d'affinité laisse une marque (💧 Trempé, 🔥 Embrasé…) pendant 2 tours de la cible. Un coup d'une autre affinité qui forme une paire déclenche une réaction. Les ennemis peuvent en faire autant sur tes héros.</p>
      ${Object.values(M.REACTIONS).map(R => `<div class="ligneReac"><span class="ic">${R.icone}</span><span><b>${R.nom}</b> <span class="small">${aff(R.paire[0]).icone} + ${aff(R.paire[1]).icone}</span><br><span class="small">${R.texte}</span></span></div>`).join('')}
      <div class="sousTitre">États</div><p class="small">☠️ Poison : dégâts chaque tour, sans défense. 🥀 Affaibli : -25 % d'attaque. 💢 Garde brisée : -40 % de défense. 💚 Régénération : PV chaque tour. 🛡️ Provocation : tant qu'il est debout, tes coups simples doivent le viser. 🫳 Voleur d'énergie. ✋ Étourdir un ennemi qui prépare une grande attaque (⚠️) l'interrompt. À mi-vie, un Gardien passe en deuxième phase.</p>`;
  }
  const St = () => partie.stats || (partie.stats = { degats: {}, reactions: {}, interruptions: 0 });
  // Réaction : anneau aux deux couleurs, rayons, grand symbole, teinte de l'écran
  function reactionFx(cibleEl, id, e) {
    if (!cibleEl) return;
    animReaction(cibleEl, id, e);
    const R = M.REACTIONS[id], c1 = aff(R.paire[0]).couleur, c2 = aff(R.paire[1]).couleur, p = centre(cibleEl), z = calqueFx();
    const anneau = document.createElement('div'); anneau.className = 'reacAnneau';
    anneau.style.setProperty('--c1', c1); anneau.style.setProperty('--c2', c2); anneau.style.left = p.x + 'px'; anneau.style.top = p.y + 'px';
    for (let i = 0; i < 12; i++) { const r = document.createElement('i'); r.style.transform = `rotate(${i * 30}deg)`; anneau.appendChild(r); }
    z.appendChild(anneau); setTimeout(() => anneau.remove(), T_(900));
    const sym = document.createElement('div'); sym.className = 'reacSymbole'; sym.textContent = R.icone; sym.style.left = p.x + 'px'; sym.style.top = p.y + 'px';
    z.appendChild(sym); setTimeout(() => sym.remove(), T_(1000));
    const voile = document.createElement('div'); voile.className = 'reacVoile'; voile.style.setProperty('--c1', c1); voile.style.setProperty('--c2', c2);
    z.appendChild(voile); setTimeout(() => voile.remove(), T_(700));
    particules(cibleEl, aff(R.paire[0]).icone, 6); particules(cibleEl, aff(R.paire[1]).icone, 6);
    rejouer(cibleEl, 'flash'); rejouer($('app'), 'tremble');
  }
  // Une animation propre à chaque réaction
  function animReaction(cibleEl, id, e) {
    const z = calqueFx(), p = centre(cibleEl), etat = partie.etat, cible = e && M.unite(etat, e.cible);
    const autres = cible ? M.vivants(etat, cible.camp).filter(u => u.uid !== cible.uid).map(u => carteEl(u.uid)).filter(Boolean) : [];
    const tous = cible ? M.vivants(etat, cible.camp).map(u => carteEl(u.uid)).filter(Boolean) : [cibleEl];
    const el = (cls, x, y, html, ms) => { const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; if (html) d.innerHTML = html; z.appendChild(d); setTimeout(() => d.remove(), T_(ms || 1000)); return d; };
    // Éclair en zigzag d'un point à un autre (SVG)
    const eclair = (a, b, couleur) => {
      const W = window.innerWidth, H = window.innerHeight, n = 7; let pts = [];
      for (let i = 0; i <= n; i++) { const k = i / n; pts.push([a.x + (b.x - a.x) * k + (i && i < n ? (Math.random() - 0.5) * 34 : 0), a.y + (b.y - a.y) * k + (i && i < n ? (Math.random() - 0.5) * 34 : 0)]); }
      const d = document.createElement('div'); d.className = 'fxSvg';
      d.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><polyline points="${pts.map(q => q.join(',')).join(' ')}" fill="none" stroke="${couleur}" stroke-width="4" stroke-linejoin="round" filter="drop-shadow(0 0 6px ${couleur})"/><polyline points="${pts.map(q => q.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="1.5"/></svg>`;
      z.appendChild(d); setTimeout(() => d.remove(), T_(450));
    };
    const pluie = (cible, icone, n, cls) => { const r = cible.getBoundingClientRect(); for (let i = 0; i < n; i++) { const f = el(cls || 'fxMonte', r.left + Math.random() * r.width, r.top + r.height * (0.4 + Math.random() * 0.6), icone, 1100); f.style.animationDelay = T_(i * 60) + 'ms'; } };
    switch (id) {
      case 'electrocution':
        autres.forEach((o, i) => setTimeout(() => eclair(p, centre(o), '#f1c40f'), T_(i * 120)));
        for (let i = 0; i < 3; i++) setTimeout(() => eclair({ x: p.x, y: 0 }, p, '#7fd1ff'), T_(i * 90));
        rejouer($('combat'), 'eclairEcran'); break;
      case 'brasier': tous.forEach(o => pluie(o, '🔥', 6)); break;
      case 'incendie': { const r = cibleEl.getBoundingClientRect(); el('fxColonne', p.x, r.bottom, '', 1000).style.setProperty('--c', '#ff6a2a'); pluie(cibleEl, '🔥', 10); break; }
      case 'vapeur': for (let i = 0; i < 7; i++) { const n = el('fxNuage', p.x + (Math.random() - 0.5) * 60, p.y + (Math.random() - 0.5) * 40, '', 1200); n.style.animationDelay = T_(i * 50) + 'ms'; } break;
      case 'eboulement': for (let i = 0; i < 6; i++) { const r = el('fxChute', p.x + (Math.random() - 0.5) * 70, p.y, '🪨', 900); r.style.animationDelay = T_(i * 70) + 'ms'; } setTimeout(() => rejouer($('app'), 'tremble'), T_(450)); break;
      case 'petrification': cibleEl.classList.add('petrifie'); setTimeout(() => cibleEl.classList.remove('petrifie'), T_(1300)); break;
      case 'floraison': { const allies = M.vivants(etat, M.unite(etat, e.source).camp).map(u => carteEl(u.uid)).filter(Boolean); allies.forEach(o => { pluie(o, '🌸', 5, 'fxTombe'); auraSoin(o, '#ff9fd0'); }); break; }
      case 'eclipse': { const d = el('fxEclipse', p.x, p.y, '', 1200); break; }
      case 'tempete': el('fxTourbillon', p.x, p.y, '🌀', 1000); autres.forEach((o, i) => setTimeout(() => { eclair(p, centre(o), '#9be7ff'); rejouer(o, 'touche'); }, T_(150 + i * 120))); break;
      case 'fracture': el('fxFissure', p.x, p.y, '<svg width="120" height="120" viewBox="-60 -60 120 120"><path d="M0 0 L-18 -30 L-8 -38 L-30 -58 M0 0 L26 -12 L34 4 L56 0 M0 0 L-6 24 L10 36 L2 58 M0 0 L-34 10 L-52 26" stroke="#fff" stroke-width="3" fill="none" filter="drop-shadow(0 0 5px #ffd34d)"/></svg>', 1000); break;
    }
  }
  function poussiere(el) { if (el) particules(el, '💨', 6); }
  function auraSoin(el, couleur) {
    if (!el) return; const p = centre(el), z = calqueFx();
    const o = document.createElement('div'); o.className = 'ondeChoc soin'; o.style.setProperty('--c', couleur || '#7fdc7f');
    o.style.left = p.x + 'px'; o.style.top = p.y + 'px'; z.appendChild(o); setTimeout(() => o.remove(), T_(600));
  }

  // Joue les événements un par un. Renvoie la durée totale (ms, vitesse incluse).
  // Impact marquant : un dixième de seconde d'arrêt sur image et un éclat de couleur autour de la cible
  function arretSurImage(cibleEl, couleur) {
    const cb = $('combat'); cb.classList.add('gel'); setTimeout(() => cb.classList.remove('gel'), 90);
    const r = cibleEl ? cibleEl.getBoundingClientRect() : null, e = document.createElement('div');
    e.className = 'eclatEcran'; e.style.setProperty('--c', couleur);
    if (r) { e.style.setProperty('--x', (r.left + r.width / 2) + 'px'); e.style.setProperty('--y', (r.top + r.height / 2) + 'px'); }
    document.body.appendChild(e); setTimeout(() => e.remove(), 300);
  }
  function animer(evenements) {
    const etat = partie.etat;
    const N = uid => M.unite(etat, uid).nom;
    let t = 0;
    const plus = (ms, f) => { Minut.dans(f, t); t += T_(ms); };
    // Une cinématique qui attend le toucher : elle suspend tout le reste du combat jusqu'à ce qu'on touche l'écran
    const cine = o => plus(350, () => { Minut.suspendre(); Cine.coup(Object.assign(o, { attendre: true, surFin: () => Minut.reprendre() })); });
    evenements.forEach(e => {
      switch (e.type) {
        case 'action': {
          const src = M.unite(etat, e.source);
          const comp = src.competences.find(c => c.id === e.competence);
          // Les moments rares ont leur mini-cinématique : prouesse, Fureur de la Chimère, grande attaque ennemie
          const rare = src.camp === 'allie' ? (comp.prouesse || comp.id === 'fureur_chimere' ? 'prouesse' : '') : comp.chaque ? 'gardien' : '';
          partie.cineVus = partie.cineVus || {};
          // une grande attaque ennemie n'a sa cinématique qu'une fois par combat (toujours pour un Gardien)
          const dejaVu = rare === 'gardien' && !src.gardien && partie.cineVus['g' + comp.id]; if (rare === 'gardien') partie.cineVus['g' + comp.id] = true;
          const avecCine = rare && !dejaVu && window.Cine && Cine.actif();
          if (avecCine) cine({ titre: comp.nom, sous: src.nom + (rare === 'gardien' ? ' lâche sa grande attaque' : ''), emoji: src.emoji, camp: src.camp, couleur: aff(comp.affinite).couleur, accent: rare });
          plus(avecCine ? 300 : 600, () => {
            if (!avecCine) banniere(src.emoji + ' ' + src.nom, aff(comp.affinite).icone + ' ' + comp.nom, ''); // la cinématique l'a déjà dit
            SON.jouer('action');
            rejouer(carteEl(e.source), src.camp === 'allie' ? 'elan-haut' : 'elan-bas');
            const ce = carteEl(e.source); if (ce) { ce.style.setProperty('--aura', aff(comp.affinite).couleur); rejouer(ce, 'aura'); }
            journal(src.nom + ' : ' + comp.nom);
            partie.actionCourante = comp.nom;
          });
          break;
        }
        case 'degats': {
          const fort = e.critique || e.mult > 1;
          // le projectile part, puis l'impact (avec un court arrêt sur image pour un critique)
          if (!CORPS_A_CORPS.includes(e.affinite) && !e.reaction) plus(230, () => projectile(carteEl(e.source), carteEl(e.cible), e.affinite, fort));
          plus(fort ? (e.critique ? 820 : 700) : 450, () => {
            const c = carteEl(e.cible);
            const src = M.unite(etat, e.source);
            rejouer(c, 'touche');
            impact(c, e.affinite, fort, e.critique);
            if (window.Cine && Cine.actif() && (e.critique || e.degats >= 60 || (fort && e.degats >= 40))) arretSurImage(c, aff(e.affinite).couleur);
            SON.coup(e.affinite, fort, e.critique);
            particules(c, aff(e.affinite).icone, fort ? 9 : 5);
            if (e.degats >= 40 || fort) rejouer($('app'), 'tremble');
            flotter(c, '-' + e.degats + (e.critique ? ' !' : ''), (e.mult > 1 ? 'fort' : e.mult < 1 ? 'faible' : '') + (e.critique ? ' crit' : '') + (e.degats >= 60 ? ' gros' : '') + (e.reaction ? ' reac' : ''));
            if (src.camp === 'allie') St().degats[src.nom] = (St().degats[src.nom] || 0) + e.degats;
            if (e.reaction) ajouterEffet(M.REACTIONS[e.reaction].icone + ' ' + M.REACTIONS[e.reaction].nom, true);
            if (e.mult > 1) { ajouterEffet('Efficace x1,5', true); if (src.camp === 'allie') clotho('efficace'); }
            if (e.mult < 1) { ajouterEffet('Peu efficace x0,67'); if (src.camp === 'allie') clotho('peuEfficace'); }
            if (e.critique) ajouterEffet('Critique !', true);
            if (src.camp === 'allie') {
              partie.affUsage[e.affinite] = (partie.affUsage[e.affinite] || 0) + e.degats;
              if (!partie.coupMax || e.degats > partie.coupMax.degats) partie.coupMax = { nom: partie.actionCourante || '?', degats: e.degats };
              partie.dernierEnnemi = M.unite(etat, e.cible);
            } else partie.dernierEnnemi = src;
            // la barre de PV descend tout de suite
            if (c) { const u = M.unite(etat, e.cible); c.querySelector('i.vrai').style.width = Math.round(100 * u.pv / u.pvMax) + '%'; }
            journal(N(e.cible) + ' perd ' + e.degats + ' PV' + (e.mult > 1 ? ' (efficace)' : e.mult < 1 ? ' (peu efficace)' : ''));
          });
          break;
        }
        case 'marque': plus(160, () => { const m = M.MARQUES[e.affinite]; const c = carteEl(e.cible); flotter(c, m.icone + ' ' + m.nom, 'info marque'); if (c) { c.classList.add('marquee'); c.style.setProperty('--mc', aff(e.affinite).couleur); } if (M.unite(etat, e.cible).camp === 'ennemi') clotho('marque'); }); break;
        case 'reaction': {
          const srcR = M.unite(etat, e.source); partie.cineVus = partie.cineVus || {};
          if (window.Cine && Cine.actif() && srcR.camp === 'allie' && !partie.cineVus[e.reaction]) {
            partie.cineVus[e.reaction] = true; const R0 = M.REACTIONS[e.reaction];
            cine({ titre: R0.icone + ' ' + R0.nom, sous: R0.texte, emoji: srcR.emoji, camp: 'allie', couleur: aff(R0.paire[1]).couleur, accent: 'combo' }); e.dejaMontre = true;
          }
        }
        plus(e.dejaMontre ? 600 : 1050, () => {
          const R = M.REACTIONS[e.reaction], c = carteEl(e.cible), src = M.unite(etat, e.source);
          reactionFx(c, e.reaction, e);
          SON.coup(R.paire[1], true, true);
          if (!e.dejaMontre) { banniere('Réaction ' + aff(R.paire[0]).icone + ' + ' + aff(R.paire[1]).icone, R.icone + ' ' + R.nom + ' !', R.texte); $('banniere').classList.add('fort', 'reaction'); } // pas deux fois le même texte
          journal(R.icone + ' ' + R.nom + ' sur ' + N(e.cible) + ' !');
          if (src.camp === 'allie') { St().reactions[e.reaction] = (St().reactions[e.reaction] || 0) + 1; clotho('reaction'); }
          if (c) c.classList.remove('marquee');
        }); break;
        case 'poison': plus(500, () => { const c = carteEl(e.cible); rejouer(c, 'touche'); particules(c, '☠️', 3); flotter(c, '-' + e.degats, 'poison'); journal(N(e.cible) + ' souffre du poison (-' + e.degats + ')'); }); break;
        case 'renfort': plus(700, () => {
          const r = M.unite(etat, e.source), c = carteEl(e.source); SON.jouer('action'); rejouer(c, 'elan-haut'); particules(c, '✨', 6);
          banniere(r.emoji + ' ' + r.nom + ' en renfort', e.don || ''); journal('🐾 ' + r.nom + ' intervient : ' + (e.don || '') + '.'); clotho('renfort');
        }); break;
        case 'energie': plus(300, () => { flotter(carteEl(e.cible), '⚡ +' + e.gain, 'soin'); journal(N(e.source) + ' donne de l\'énergie à ' + N(e.cible) + '.'); }); break;
        case 'vole': plus(350, () => { flotter(carteEl(e.cible), '⚡ -' + e.n + ' énergie', 'faible'); ajouterEffet('Énergie volée'); journal(N(e.source) + ' vole de l\'énergie à ' + N(e.cible) + '.'); }); break;
        case 'interrompu': plus(950, () => {
          SON.jouer('niveau'); const c = carteEl(e.cible); rejouer(c, 'touche'); particules(c, '✋', 6);
          banniere('✋ Interrompu !', N(e.cible) + ' perd sa grande attaque', M.unite(etat, e.source).camp === 'allie' ? '+25 Gloire' : ''); $('banniere').classList.add('fort');
          journal('✋ ' + N(e.cible) + ' est interrompu !'); if (M.unite(etat, e.source).camp === 'allie') { St().interruptions++; clotho('interrompu'); }
        }); break;
        case 'phase': if (window.Cine && Cine.actif()) { const ug = M.unite(etat, e.cible); cine({ titre: ug.nom, sous: 'Deuxième phase : ' + (e.texte || 'le Gardien se déchaîne'), emoji: ug.emoji, camp: 'ennemi', couleur: '#b98ae0', accent: 'phase' }); e.dejaMontre = true; }
          plus(1500, () => {
          const u = M.unite(etat, e.cible); SON.jouer('tete'); rejouer($('combat'), 'phaseEcran');
          if (!e.dejaMontre) { banniere('⚠️ ' + u.nom + ' : deuxième phase', e.texte || 'Le Gardien se déchaîne.', e.renforts && e.renforts.length ? 'Des renforts arrivent !' : ''); $('banniere').classList.add('fort'); }
          journal('⚠️ ' + u.nom + ' entre dans sa deuxième phase.'); clotho('phase');
          const pg = D.PAROLES_GARDIENS && D.PAROLES_GARDIENS[u.id]; if (pg && !partie.mode) setTimeout(() => bulleGardien(u.uid, pg[1]), T_(1600));
          afficher(M.acteurSuivant(etat)); // montre les renforts
          e.renforts && e.renforts.forEach(uid => rejouer(carteEl(uid), 'arrivee'));
        }); break;
        case 'rate': plus(350, () => { SON.jouer('rate'); flotter(carteEl(e.cible), 'Raté', 'faible'); ajouterEffet('Raté'); }); break;
        case 'soin': plus(450, () => { SON.jouer('soin'); const c = carteEl(e.cible); flotter(c, '+' + e.soin + (e.renfort ? ' 🌿' : ''), 'soin'); particules(c, '✨', 5); auraSoin(c); journal(N(e.cible) + ' récupère ' + e.soin + ' PV'); }); break;
        case 'chaleur': plus(900, () => { SON.coup('flamme', true); banniere('♨️ Chaleur des Forges', 'La chaleur monte (' + e.niveau + ')', 'sauf Onde et Flamme'); document.getElementById('combat').classList.add('chaud'); journal('La chaleur des Forges monte (' + e.niveau + ').'); }); break;
        case 'maree': plus(800, () => { SON.coup('onde', true); banniere(e.haute ? '🌊 Marée haute' : '🏖️ Marée basse', e.haute ? 'L\'Onde frappe 25 % plus fort' : 'La mer se retire', e.haute ? 'des deux côtés' : ''); journal(e.haute ? 'La marée monte : l\'Onde frappe plus fort.' : 'La marée descend.'); }); break;
        case 'chaines': plus(200, () => { flotter(carteEl(e.cible), '⛓️ protégée', 'info'); ajouterEffet('Les Chaînes protègent Campé'); }); break;
        case 'phase2': plus(1100, () => { SON.jouer('tete'); banniere('🦂 Campé enrage', 'Ses chaînes sont brisées', '+25 % d\'attaque, plus de protection'); rejouer(carteEl(e.cible), 'touche'); journal('Les chaînes sont brisées : Campé enrage !'); }); break;
        case 'fissure': plus(450, () => { flotter(carteEl(e.cible), '💧 bronze fendu', 'info'); ajouterEffet('Bronze fendu : +50 % de dégâts (2 coups)', true); journal('L\'Onde fend le bronze de Talos.'); }); break;
        case 'brulure': if (e.chaleur) { plus(160, () => { const c = carteEl(e.cible); rejouer(c, 'touche'); particules(c, '♨️', 2); flotter(c, '-' + e.degats); }); break; }
          plus(550, () => { SON.coup('flamme', false); banniere('🔥 Brûlure', N(e.cible), '-' + e.degats + ' PV'); const c = carteEl(e.cible); rejouer(c, 'touche'); particules(c, '🔥', 4); flotter(c, '-' + e.degats); }); break;
        case 'etat': plus(250, () => {
          const c = carteEl(e.cible);
          if (e.etat === 'etourdi') { flotter(c, '💫 Étourdi', 'info'); ajouterEffet('Étourdi !'); }
          if (e.etat === 'brulure') ajouterEffet('Brûlure');
          if (e.etat === 'poison') { flotter(c, '☠️ Empoisonné', 'info'); ajouterEffet('Poison'); }
          if (e.etat === 'affaibli') { flotter(c, '🥀 Affaibli', 'info'); ajouterEffet('Affaibli : -25 % d\'attaque'); }
          if (e.etat === 'brisegarde') { flotter(c, '💢 Garde brisée', 'info'); ajouterEffet('Défense -40 %'); }
          if (e.etat === 'regen') flotter(c, '💚 Régénération', 'info');
        }); break;
        case 'interception': plus(400, () => { SON.jouer('garde'); auraSoin(carteEl(e.gardien), '#8fc6ff'); rejouer(carteEl(e.gardien), 'touche'); flotter(carteEl(e.gardien), '🛡️ intercepte', 'info'); ajouterEffet(N(e.gardien) + ' intercepte'); journal(N(e.gardien) + ' intercepte le coup !'); }); break;
        case 'marqueEffacee': plus(200, () => { partie.marqueEffacee = true; flotter(carteEl(e.cible), '✨ marque effacée', 'info'); ajouterEffet('La garde efface la marque de ' + N(e.cible)); }); break;
        case 'garde': plus(350, () => { SON.jouer('garde'); auraSoin(carteEl(e.cible), '#8fc6ff'); flotter(carteEl(e.cible), '🛡️ protégé', 'info'); ajouterEffet(N(e.cible) + ' est protégé'); }); break;
        case 'presage': plus(350, () => { flotter(carteEl(e.cible), '⏩ joue ensuite', 'info'); ajouterEffet(N(e.cible) + ' joue juste après'); }); break;
        case 'bouclier': plus(220, () => { SON.jouer('garde'); flotter(carteEl(e.cible), '🔰', 'info'); ajouterEffet('Bouclier levé'); }); break;
        case 'bouclierUse': plus(200, () => { flotter(carteEl(e.cible), '🔰 amorti', 'info'); }); break;
        case 'lie': plus(1300, () => { SON.jouer('lie');
          const u = M.unite(etat, e.cible);
          banniere('🧵 Le nœud tient !', u.emoji + ' ' + u.nom + ' se lie à toi', partie.echo ? 'Écho : le lien ne sera pas gardé' : 'Elle rejoindra ta Collection');
          $('banniere').classList.add('fort');
          particules(carteEl(e.cible), '🧵', 10);
          rejouer(carteEl(e.cible), 'effiloche');
          journal('🧵 ' + u.nom + ' est liée !');
          partie.lies.push(u.id); partie.vaincus++;
          $('filProgres').style.width = Math.round(100 * partie.vaincus / partie.totalEnnemis) + '%';
        }); break;
        case 'lienRate': plus(700, () => { SON.jouer('lienRate'); const u = M.unite(etat, e.cible); banniere('🧵 Le fil glisse...', u.nom + ' résiste', 'Chance : ' + Math.round(100 * e.chance) + ' %'); flotter(carteEl(e.cible), 'Lien raté', 'faible'); journal('Le lien a glissé.'); clotho('lienRate'); }); break;
        case 'releve': plus(900, () => { SON.jouer('niveau'); banniere(e.hebe ? "🏺 Coupe d'Hébé" : '💨 Second Souffle', N(e.cible) + ' se relève !', e.hebe ? '25 % des PV' : '25 % des PV'); particules(carteEl(e.cible), '✨', 8); journal(N(e.cible) + (e.hebe ? " se relève grâce à la Coupe d'Hébé." : ' se relève grâce au Second Souffle.')); }); break;
        case 'aveugle': plus(450, () => { flotter(carteEl(e.cible), '🙈 aveuglé', 'info'); ajouterEffet(N(e.cible) + ' est aveuglé', true); journal(N(e.cible) + ' est aveuglé : sa prochaine attaque risque de rater.'); }); break;
        case 'oeil': plus(350, () => { flotter(carteEl(e.cible), '👁️ prochain coup critique', 'info'); ajouterEffet(N(e.cible) + ' : prochain coup critique'); }); break;
        case 'recul': plus(300, () => { flotter(carteEl(e.cible), '⏪ recule', 'info'); ajouterEffet('Recule dans la File'); }); break;
        case 'ko': plus(800, () => {
          const u = M.unite(etat, e.cible);
          rejouer(carteEl(e.cible), 'effiloche'); SON.jouer('ko'); poussiere(carteEl(e.cible));
          if (u.camp === 'ennemi' && (u.gardien || M.vivants(etat, 'ennemi').length === 0)) rejouer($('combat'), 'ralenti');
          ajouterEffet(N(e.cible) + ' tombe');
          journal(N(e.cible) + ' tombe.');
          if (u.camp === 'allie') { partie.kos++; clotho('ko'); } else { P.noterCodex(profil, u.id, 'vaincu'); partie.vaincus++; $('filProgres').style.width = Math.round(100 * partie.vaincus / partie.totalEnnemis) + '%'; }
        }); break;
        case 'gloirePleine': plus(300, () => { SON.jouer('gloire'); journal('🏆 La Gloire est pleine !'); clotho('gloire'); }); break;
        case 'cauterise': plus(400, () => { flotter(carteEl(e.cible), '♨️ cautérisé', 'info'); ajouterEffet('Plaie cautérisée'); }); break;
        case 'tete': plus(600, () => { SON.jouer('tete'); flotter(carteEl(e.cible), '🐍 +1 tête', 'faible'); ajouterEffet('Une tête repousse ! (' + e.tetes + ')', true); journal('Une tête repousse (' + e.tetes + ').'); clotho('tete'); }); break;
        case 'teteAttaque': plus(250, () => ajouterEffet('Morsure d\'une autre tête')); break;
        case 'etourdi': plus(650, () => { SON.jouer('etourdi'); banniere('💫 Étourdi', N(e.cible) + ' perd son tour', ''); flotter(carteEl(e.cible), '💫', 'info'); }); break;
      }
    });
    plus(evenements.length ? 450 : 0, () => {});
    Minut.dans(cacherBanniere, t);
    return t;
  }

  // ---------- Lexique ----------
  let ongletLexique = 'Combat';
  function ouvrirLexique(onglet) {
    if (onglet) ongletLexique = onglet;
    const onglets = ['Combat', 'Affinités', 'États', 'Cartes', 'Héros', 'Ennemis', 'Épreuve', 'Agora', 'Récit'];
    $('onglets').innerHTML = onglets.map(o => `<button class="${o === ongletLexique ? 'on' : ''}" data-o="${o}">${o}</button>`).join('');
    $('onglets').querySelectorAll('button').forEach(b => b.onclick = () => ouvrirLexique(b.dataset.o));
    let h = '';
    if (ongletLexique === 'Affinités') {
      h = `<div class="cycle">🔥 Flamme ➜ 🌿 Sylve ➜ 🌊 Onde ➜ 🔥</div><div class="cycle">⚡ Foudre ➜ 🌪️ Vent ➜ 🪨 Roc ➜ ⚡</div>
        <div class="cycle">☀️ Lumière ⇄ 🌑 Ombre</div><div class="cycle">🛡️ Airain : neutre</div>
        <p class="small">La flèche veut dire « fort contre » : dégâts x1,5. Dans l'autre sens, c'est peu efficace : x0,67.<br><br>⚡ désigne l'affinité Foudre. L'Énergie, elle, se note 🔹.</p>`;
    } else if (ongletLexique === 'Héros') {
      h = D.HEROS.map(hh => `<div class="ligne"><b>${hh.emoji} ${hh.nom}</b> · ${hh.role} · ${aff(hh.affinite).icone} ${aff(hh.affinite).nom} · ❤️ ${hh.pvMax}<br>` +
        hh.competences.filter(c => !c.secret || profil.cartes[c.id]).map(c => `${aff(c.affinite).icone} <b>${c.nom}</b> (${resume(c).replace(/<\/?b>/g, '')}) : ${c.desc}`).join('<br>') + '</div>').join('');
    } else if (ongletLexique === 'Ennemis') {
      h = Object.values(D.ENNEMIS).filter(e => profil.codex[e.id] && profil.codex[e.id].vu).map(e => `<div class="ligne"><b>${e.emoji} ${e.nom}</b> · ${aff(e.affinite).icone} ${aff(e.affinite).nom} · ❤️ ${e.pvMax}<br>
        Faible contre : ${listeAff(faiblesses(e.affinite))}. Résiste à : ${listeAff(forces(e.affinite))}.<br><span class="small">${e.special}</span></div>`).join('') + '<p class="small">Les ennemis apparaissent ici une fois croisés.</p>';
    } else {
      h = D.LEXIQUE.filter(l => l.cat === ongletLexique).map(l => `<div class="ligne">${l.icone} <b>${l.terme}</b> : ${l.texte}</div>`).join('');
    }
    $('titreModale').textContent = '📖 Lexique';
    $('lexiqueCorps').innerHTML = h;
    $('modale').classList.add('visible');
  }
  $('modaleOk').onclick = () => { $('modale').classList.remove('visible'); reprendre(); };

  // ---------- Panneau de sauvegarde commune ----------
  // ---------- Copies de secours (script 18 ou plus) ----------
  async function ouvrirSecours() {
    if (!S.conf()) { ouvrirModale('🛟 Copies de secours', copiesLocalesHtml() + '<p class="small">Pour des copies aussi sur Drive, configure la sauvegarde commune.</p>'); return brancherCopiesLocales(); }
    ouvrirModale('🛟 Copies de secours', copiesLocalesHtml() + '<p class="small">Recherche des copies sur Drive...</p>'); brancherCopiesLocales();
    const l = await S.secours();
    if (!l) { ouvrirModale('🛟 Copies de secours', copiesLocalesHtml() + '<p>Le script ne fait pas encore de copies sur Drive : il faut la version ' + SCRIPT_ATTENDU + '.</p>'); return brancherCopiesLocales(); }
    ouvrirModale('🛟 Copies de secours', copiesLocalesHtml() + '<h3 class="sectionT">Sur Drive</h3><p class="small">Chaque jour, avant ta première sauvegarde, le script garde une copie de ta partie telle qu\'elle était la veille. Restaurer remplace ta partie actuelle (qui est elle-même mise de côté).</p>' +
      (l.length ? l.map(c => `<div class="palier"><span class="ic">🛟</span><span><b>${quandLe(c.date)}</b><br><span class="small">jour ${c.jours} · niveau ${c.niveau} · ${c.rangs} rangs</span></span><button data-restaurer="${c.date}">Restaurer</button></div>`).join('') : '<p>Pas encore de copie : la première sera faite demain.</p>'));
    $('lexiqueCorps').querySelectorAll('[data-restaurer]').forEach(b => b.onclick = async () => {
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Confirmer ?'; return; }
      b.disabled = true; b.textContent = '...';
      const p = await S.restaurer(b.dataset.restaurer);
      if (!p) { b.textContent = 'Échec'; return; }
      profil = migrer(Object.assign(profilVide(), p)); try { localStorage.setItem('fdm_profil', JSON.stringify(profil)); } catch (e) { /* rien */ }
      restaurationVoulue = true; sauver();
      $('modale').classList.remove('visible'); toast('🛟 Partie restaurée au ' + quandLe(b.dataset.restaurer) + '.'); accueil();
    });
    brancherCopiesLocales();
  }
  function copiesLocalesHtml() {
    const c = stock.lire('copies', []);
    return '<h3 class="sectionT">Sur ce téléphone</h3>' + (c.length ? c.map((x, k) => `<div class="palier"><span class="ic">📱</span><span><b>${quandLe(x.date)}</b><br><span class="small">jour ${x.jours} · niveau ${x.niveau} · ${x.rangs} rangs</span></span><button data-locale="${k}">Restaurer</button></div>`).join('') : '<p class="small">Aucune copie pour l\'instant : elles se font chaque jour, à la première sauvegarde.</p>');
  }
  function brancherCopiesLocales() {
    $('lexiqueCorps').querySelectorAll('[data-locale]').forEach(b => b.onclick = () => {
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Confirmer ?'; return; }
      const x = stock.lire('copies', [])[+b.dataset.locale]; if (!x) return;
      profil = migrer(Object.assign(profilVide(), x.profil)); restaurationVoulue = true; stock.ecrire('profil', profil); sauver();
      $('modale').classList.remove('visible'); toast('📱 Partie restaurée au ' + quandLe(x.date) + '.'); accueil();
    });
  }
  // ---------- Le script est-il à jour ? (seulement pour le joueur principal, qui seul peut le mettre à jour) ----------
  const SCRIPT_ATTENDU = 18;
  async function verifierScript() {
    const c = S.conf(); if (!c || c.joueur) return;
    const v = await S.versionScript(); if (v == null) return;
    const z = $('alerteScript'); if (!z) return;
    if (v >= SCRIPT_ATTENDU) { z.style.display = 'none'; return; }
    z.style.display = '';
    z.innerHTML = `<b>⚠️ Script en version ${v}</b><span class="info">La version ${SCRIPT_ATTENDU} est disponible : copie le nouveau code dans ton script, puis Déployer > Gérer les déploiements > Nouvelle version.</span><a class="lien" href="https://raw.githubusercontent.com/Ritemo/fil-des-moires/main/sauvegarde/Code.gs" target="_blank" rel="noopener">Voir le code</a>`;
    if (profil.vus.avisScript !== aujourdhui()) { profil.vus.avisScript = aujourdhui(); toast('⚠️ Ton script de sauvegarde est en version ' + v + ' : la ' + SCRIPT_ATTENDU + ' est disponible (voir Réglages).'); }
  }
  function ouvrirSync() {
    const c = S.conf() || { url: '', cle: '' };
    $('titreModale').textContent = '☁️ Sauvegarde commune';
    $('onglets').innerHTML = '';
    let code = '';
    try { code = btoa(unescape(encodeURIComponent(JSON.stringify(profil)))); } catch (e) { code = ''; }
    $('lexiqueCorps').innerHTML = `
      <p class="small">Pour jouer la même partie sur ton téléphone et ton ordinateur. Colle ici l'adresse de ton script Google et ta clé secrète (voir le README du dépôt). À faire une fois sur chaque appareil.</p>
      <label class="small">Adresse du script (se termine par /exec)</label>
      <input id="syncUrl" value="${c.url}" placeholder="https://script.google.com/macros/s/.../exec">
      <label class="small">Clé secrète</label>
      <input id="syncCle" value="${c.cle}" placeholder="ta clé">
      <div style="display:flex;gap:6px;margin-top:8px"><button id="syncOk" style="flex:1">Tester et enregistrer</button><button id="syncOff">Désactiver</button></div>
      <p class="small" id="syncMsg"></p>
      <hr style="border-color:var(--bord)">
      <p class="small"><b>Sans script : transfert manuel.</b> Copie ce code sur l'autre appareil, puis colle-le dans le même cadre et touche « Charger ».</p>
      <textarea id="syncCode" rows="3">${code}</textarea>
      <button id="syncCharger" style="width:100%;margin-top:6px">Charger ce code</button>`;
    $('syncOk').onclick = async () => {
      const url = $('syncUrl').value.trim(), cle = $('syncCle').value.trim();
      $('syncMsg').textContent = 'Test en cours...';
      const r = await S.tester(url, cle);
      if (r === 'ok') { S.configurer({ url, cle }); $('syncMsg').textContent = '✅ Connecté. Ta partie est maintenant commune.'; await synchroniser(); if (!S.conf()) return; S.envoyer(profil, true); }
      else $('syncMsg').textContent = r === 'cle' ? '❌ La clé ne correspond pas à celle du script.' : '❌ Adresse injoignable. Vérifie qu\'elle se termine par /exec et que l\'accès est « Tout le monde ».';
    };
    $('syncOff').onclick = () => { S.configurer(null); $('syncMsg').textContent = 'Sauvegarde commune désactivée sur cet appareil.'; };
    $('syncCharger').onclick = () => {
      try {
        const p = JSON.parse(decodeURIComponent(escape(atob($('syncCode').value.trim()))));
        if (!p || !Array.isArray(p.rangs)) throw new Error('format');
        profil = migrer(Object.assign(profilVide(), p)); profil.raz = Date.now(); sauver(); $('syncMsg').textContent = '✅ Partie chargée.'; accueil();
      } catch (e) { $('syncMsg').textContent = '❌ Ce code n\'est pas valide.'; }
    };
    $('modale').classList.add('visible');
  }

  // ---------- Boutons ----------
  // La toute première fois : la cinématique d'introduction avant l'épreuve
  $('btnExpress').onclick = () => demarrer(false, true);
  $('btnJouer').onclick = () => {
    if (!profil.vus.intro && window.Cinematique) return Cinematique.jouer(() => { profil.vus.intro = true; sauver(); demarrer(false); });
    demarrer(false);
  };
  // ---------- Classement des tisserands (tous les joueurs du même script) ----------
  $('btnClassement').onclick = async () => {
    $('titreModale').textContent = '🏆 Les tisserands'; $('onglets').innerHTML = '';
    $('lexiqueCorps').innerHTML = '<p class="small">Chargement...</p>'; $('modale').classList.add('visible');
    const r = await S.classement();
    if (r.erreur) {
      $('lexiqueCorps').innerHTML = '<p>' + ({ local: 'Le classement réunit les joueurs qui sauvegardent sur le même script Google. Configure d\'abord la sauvegarde commune (Réglages, Sauvegarde).',
        script: 'Le script de sauvegarde doit être mis à jour pour afficher le classement : remplace son code par la dernière version de sauvegarde/Code.gs, puis Déployer, Gérer les déploiements, modifier, Nouvelle version.',
        cle: 'La sauvegarde commune refuse la clé de cet appareil.', reseau: 'Pas de connexion : réessaie dans un moment.' })[r.erreur] + '</p>';
      return;
    }
    const moi = profil.pseudo || (S.conf() && S.conf().joueur ? S.conf().joueur.charAt(0).toUpperCase() + S.conf().joueur.slice(1) : 'Joueur principal');
    const liste = r.liste.sort((a, b) => b.etoiles - a.etoiles || b.jour - a.jour);
    const medaille = k => ['🥇', '🥈', '🥉'][k] || (k + 1) + '.';
    $('lexiqueCorps').innerHTML = '<p class="small">Classés par étoiles gagnées. Chacun joue à son rythme : le jour atteint compte moins que la qualité de la tapisserie.</p>' +
      liste.map((j, k) => `<div class="classe ${j.nom === moi ? 'moi' : ''}" data-k="${k}"><div class="rangC">${medaille(k)}</div><canvas width="200" height="250" data-k="${k}"></canvas>
        <div class="infos"><b>${j.nom}</b>${A.nomTitre(j.titre) ? '<i class="titreJ">' + A.nomTitre(j.titre) + '</i>' : ''}Jour ${j.jour} · ★ ${j.etoiles} · ${j.parfaits} parfait${j.parfaits > 1 ? 's' : ''}<br>Niveau ${j.niveau} · 🐾 ${j.creatures} liée${j.creatures > 1 ? 's' : ''}${j.sceaux ? ' · ✨ Sceau de Maïa' : ''}${j.serie > 1 ? ' · série ' + j.serie + ' j' : ''}</div></div>`).join('');
    $('lexiqueCorps').querySelectorAll('canvas').forEach(cv => T.dessiner(cv, liste[+cv.dataset.k].rangs));
    $('lexiqueCorps').insertAdjacentHTML('beforeend', '<p class="small" style="text-align:center">Touche un tisserand pour voir sa carte.</p>');
    $('lexiqueCorps').querySelectorAll('.classe').forEach(el => el.onclick = () => { Son.jouer('page'); ficheJoueur(liste[+el.dataset.k], k => k, medaille(+el.dataset.k)); });
    $('lexiqueCorps').scrollTop = 0;
  };

  // ---------- Carte de joueur (depuis le classement) ----------
  function quandLe(date) {
    if (!date) return '';
    const auj = aujourdhui(), h = new Date(); h.setDate(h.getDate() - 1);
    const hier = h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
    if (date === auj) return 'Aujourd\'hui';
    if (date === hier) return 'Hier';
    const [a, m, j] = date.split('-'); return 'Le ' + j + '/' + m;
  }
  function ficheJoueur(j, _, medaille) {
    const f = j.fiche;
    const etoilesTxt = r => r.victoire ? '★'.repeat(r.etoiles || 0) + '☆'.repeat(3 - (r.etoiles || 0)) : '✕';
    let h = `<button id="retourClassement" class="lien">← Classement</button>
      <div class="ficheJ"><canvas width="200" height="250" id="ficheTapis"></canvas><div>
        <div class="ficheNom">${medaille} ${j.nom}</div>${A.nomTitre(j.titre) ? '<div class="titreJ">« ' + A.nomTitre(j.titre) + ' »</div>' : ''}
        <div class="ficheStats"><span><b>${j.jour}</b>jour</span><span><b>★ ${j.etoiles}</b>étoiles</span><span><b>${j.niveau}</b>niveau</span>
        <span><b>${j.parfaits}</b>parfait${j.parfaits > 1 ? 's' : ''}</span><span><b>🐾 ${j.creatures}</b>liée${j.creatures > 1 ? 's' : ''}</span><span><b>${j.serie || 0}</b>série</span></div>
        ${j.sceaux ? '<div class="small">✨ Sceau de Maïa obtenu</div>' : ''}</div></div>`;
    if (!f) {
      h += '<p class="small">Pour voir sa dernière épreuve et son équipe, le script de sauvegarde doit être mis à jour (dernier Code.gs, puis Gérer les déploiements, modifier, Nouvelle version).</p>';
    } else {
      const r = f.recents[f.recents.length - 1];
      if (r) {
        h += `<h3 class="ficheT">${quandLe(r.date)} · Jour ${r.jour}</h3>
          <div class="ficheEp ${r.victoire ? 'gagne' : 'perdu'}"><div class="ficheMotif">${r.motif || '🧵'}</div><div>
            <b>${r.titre || 'Épreuve'}</b><div class="ficheEt">${etoilesTxt(r)}</div><div class="small">${r.resume || ''}</div></div></div>`;
      } else h += '<p class="small">Pas encore d\'épreuve jouée.</p>';
      // Équipe : celle de la dernière épreuve si elle est connue, sinon l'équipe actuelle
      let equipe = r && r.equipe, actuelle = false;
      if (!equipe) {
        actuelle = true;
        // seulement les compagnons déjà rencontrés : au jour 1, l'Errant est seul
        const ids = ['errant'].concat(f.compagnons.includes('phaena') ? ['phaena'] : [],
          f.creature && f.creature !== 'griffon' && f.creatures.includes(f.creature) ? [f.creature] : f.compagnons.includes('griffon') ? ['griffon'] : []);
        equipe = ids.map(id => ({ id, cartes: (f.equipement[id] || []).filter(c => f.cartes[c]) }));
      }
      h += `<h3 class="ficheT">${actuelle ? 'Son équipe' : 'Son équipe ce jour-là'}</h3>` + equipe.map(m => {
        const modele = D.HEROS.concat(D.CREATURES).find(x => x.id === m.id); if (!modele) return '';
        const cartes = m.cartes.map(id => { const i = P.carteInfo(id); if (!i) return ''; const c = f.cartes[id] || {};
          const ev = c.evoluee && D.EVOLUTIONS[id];
          return `<span class="puce">${(ev && ev.art) || i.carte.art || '✦'} ${ev ? ev.nom || i.carte.nom : i.carte.nom}${c.niveau ? ' <i>niv. ' + c.niveau + '</i>' : ''}${c.evoluee ? ' 🌟' : ''}</span>`; }).join('');
        return `<div class="ficheHeros${m.ko ? ' ko' : ''}"><div class="ficheEmo">${modele.emoji}</div><div><b>${modele.nom}</b>${m.ko ? ' <span class="small">· tombé</span>' : ''}<div>${cartes || '<span class="small">aucune carte équipée</span>'}</div></div></div>`;
      }).join('');
      if (f.recents.length > 1) h += '<h3 class="ficheT">Ses derniers jours</h3><div class="ficheJours">' + f.recents.slice(-7).reverse().map(x =>
        `<div class="${x.victoire ? 'gagne' : 'perdu'}"><span>${x.motif || '🧵'}</span><b>J${x.jour}</b><i>${etoilesTxt(x)}</i></div>`).join('') + '</div>';
    }
    $('titreModale').textContent = '🧵 ' + j.nom;
    $('lexiqueCorps').innerHTML = h; $('lexiqueCorps').scrollTop = 0;
    T.dessiner($('ficheTapis'), j.rangs);
    $('retourClassement').onclick = () => $('btnClassement').onclick();
  }

  // ---------- Rappel du matin : une notification ntfy avec la quête du jour (envoyée par le robot « Rappel ») ----------
  $('btnRappel').onclick = () => {
    $('titreModale').textContent = '🔔 Rappel du matin'; $('onglets').innerHTML = '';
    if (!S.conf()) { $('lexiqueCorps').innerHTML = '<p>Le rappel lit ta progression dans la sauvegarde en ligne : configure d\'abord la sauvegarde commune (Réglages, Sauvegarde), ou rejoins le jeu par un lien d\'invitation.</p>'; return $('modale').classList.add('visible'); }
    const afficher = () => {
      const t = profil.ntfy;
      $('lexiqueCorps').innerHTML = t ? `<p>Chaque matin vers 8 h, tu reçois le titre et le Présage de ta prochaine épreuve (sauf si tu as déjà joué).</p>
        <p><b>1.</b> Installe l'appli gratuite <b>ntfy</b> (Play Store ou App Store).</p>
        <p><b>2.</b> Dans ntfy, touche <b>+</b> et abonne-toi au sujet :</p><div class="lienInvit">${t}</div>
        <a href="ntfy://ntfy.sh/${t}" style="display:block;margin-top:6px"><button style="width:100%">📲 Ouvrir dans l'appli ntfy</button></a>
        <p class="small">Sans l'appli, tu peux aussi ouvrir <a href="https://ntfy.sh/${t}" target="_blank" style="color:var(--or)">ntfy.sh/${t}</a> et autoriser les notifications du navigateur.</p>
        <label class="ligneCoche"><input type="checkbox" id="rappelAutres" ${profil.ntfyAutres === false ? '' : 'checked'}> Me prévenir aussi quand un autre tisserand termine son épreuve</label>
        <label class="ligneCoche"><input type="checkbox" id="rappelMsgs" ${profil.ntfyMessages === false ? '' : 'checked'}> Me prévenir des messages du Corbeau d'Hermès 🐦‍⬛</label>
        <button id="rappelTest" style="width:100%;margin-top:6px">🔔 Envoyer une notification de test</button><p class="small" id="rappelTestMsg"></p>
        <button id="rappelOff" style="width:100%;margin-top:6px">Désactiver le rappel</button>`
        : `<p>Reçois chaque matin le titre et le Présage de ta quête du jour, comme une notification d'appli.</p><button class="principal" id="rappelOn" style="width:100%">Activer le rappel</button>`;
      if ($('rappelOn')) $('rappelOn').onclick = () => { profil.ntfy = 'fdm-' + Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8); sauver(); afficher(); };
      if ($('rappelAutres')) $('rappelAutres').onchange = e => { profil.ntfyAutres = e.target.checked; sauver(); };
      if ($('rappelMsgs')) $('rappelMsgs').onchange = e => { profil.ntfyMessages = e.target.checked; sauver(); };
      if ($('rappelTest')) $('rappelTest').onclick = async () => {
        const m = $('rappelTestMsg'); m.textContent = 'Envoi…';
        try {
          const r = await fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify({ topic: profil.ntfy, title: '🧵 Le Fil des Moires', message: 'Test réussi : tu recevras ici ta quête chaque matin.', click: location.href.split('#')[0], tags: ['crossed_swords'] }) });
          m.textContent = r.ok ? '✅ Envoyée : elle doit arriver sur ton téléphone dans quelques secondes. Sinon, vérifie que tu es bien abonné au sujet ci-dessus dans ntfy.' : '❌ ntfy a refusé l\'envoi (' + r.status + ') : réessaie dans un moment.';
        } catch (e) { m.textContent = '❌ Pas de connexion : réessaie dans un moment.'; }
      };
      if ($('rappelOff')) $('rappelOff').onclick = () => { delete profil.ntfy; sauver(); afficher(); };
    };
    afficher(); $('modale').classList.add('visible');
  };

  const revoirIntro = () => window.Cinematique && Cinematique.jouer(() => { profil.vus.intro = true; sauver(); });
  $('btnIntro').onclick = revoirIntro;
  $('btnTapisInfo').onclick = revoirIntro;
  $('btnEcho').onclick = () => { SON.jouer('page'); ouvrirEntrainement(); };
  $('btnRetour').onclick = () => {
    VOIX.stop();
    if (partie && partie.mode) { partie = null; return ouvrirTresors(); }
    const suivante = () => { const id = partie && partie.aPresenter && partie.aPresenter.shift(); if (id) presenterCompagnon(id, suivante, true); else accueil(); };
    const ch = partie && !partie.echo && partie.ep.choix, cle = partie && (partie.ep.cle || 'j' + partie.ep.jour);
    if (ch && !profil.histoire.choix[cle]) {
      if (partie.etat.fini === 'victoire' || !ch.seulementVictoire) return montrerChoix(partie.ep, suivante);
      profil.histoire.choix[cle] = ch.defaut; sauver();
    }
    suivante();
  };
  $('btnLexique').onclick = () => ouvrirLexique();
  $('btnSync').onclick = ouvrirSync;
  $('btnSecours').onclick = ouvrirSecours;
  $('btnVitesse').textContent = 'Vitesse x' + (vitesse === 1 ? 1 : 2);
  $('btnVitesse').onclick = () => { vitesse = vitesse === 1 ? 0.5 : 1; if (window.Cine) Cine.regler('vitesse', vitesse === 1 ? 1 : 2); $('btnVitesse').textContent = 'Vitesse x' + (vitesse === 1 ? 1 : 2); };
  $('btnReset').onclick = () => { profil = migrer(profilVide()); profil.raz = Date.now(); sauver(); toursJoueur = 0; accueil(); };

  if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.includes('claude')) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* rien */ }
  }
  accueil();
  $('etatSync').textContent = LIBELLES_SYNC[S.conf() ? 'envoi' : 'local'];
  if (recalee) { recalee = false; sauver(); }
  if (!rejoindre()) { synchroniser(); setTimeout(annoncerNouveautes, 1200); }
  majPastilleCorbeau(); setTimeout(relever, 2500); setTimeout(verifierScript, 4000);
  // Accessibilité : les boutons-icônes annoncent leur rôle à la lecture d'écran (leur info-bulle sert de libellé)
  const libeller = racine => racine.querySelectorAll('button[title]:not([aria-label])').forEach(b => b.setAttribute('aria-label', b.title));
  libeller(document); new MutationObserver(() => libeller(document)).observe(document.body, { childList: true, subtree: true });
})();
