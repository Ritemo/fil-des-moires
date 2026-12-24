/* Le Fil des Moires : activités de l'Agora (Oracle, Forge, Expéditions, Arène, Titan).
   Logique pure : fonctionne dans le navigateur (window.Activites) et dans Node (module.exports). */
(function (racine) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const D = node ? require('./data.js') : racine.Donnees;
  const M = node ? require('./engine.js') : racine.Moteur;
  const P = node ? require('./progression.js') : racine.Progression;
  const B = node ? require('./butin.js') : racine.Butin;

  // Jours joués nécessaires pour ouvrir chaque activité (une par jour, pour les découvrir une à une)
  const DEBLOCAGE = { oracle: 3, forge: 4, arene: 4, expedition: 5, titan: 6, marchand: 4, labyrinthe: 7, astragales: 4 };
  const NOMS = {
    oracle: { nom: "L'Oracle de Delphes", emoji: '🔮', court: 'Oracle' },
    forge: { nom: "La Forge d'Héphaïstos", emoji: '⚒️', court: 'Forge' },
    arene: { nom: "L'Arène des ombres", emoji: '🏟️', court: 'Arène' },
    expedition: { nom: 'Les Expéditions', emoji: '🗺️', court: 'Expéditions' },
    titan: { nom: 'Le Titan de la semaine', emoji: '🗿', court: 'Titan' },
    marchand: { nom: 'Le Marchand Hermès', emoji: '🪽', court: 'Hermès' },
    labyrinthe: { nom: 'Le Labyrinthe des Échos', emoji: '🌀', court: 'Labyrinthe' },
    astragales: { nom: "Les Astragales d'Hermès", emoji: '🎲', court: 'Astragales' }
  };
  const MATERIAUX = {
    airain: { nom: 'Airain', emoji: '⚙️' },
    olivier: { nom: "Bois d'olivier", emoji: '🪵' },
    laine: { nom: 'Laine sacrée', emoji: '🧶' },
    eclat: { nom: "Éclat d'oracle", emoji: '🔮' },
    perle: { nom: 'Perle de Thétis', emoji: '💎' }
  };

  function hasardDe(texte) { return M.creerHasard(M.graineDuJour(texte)); }
  function joursDepuis(date) { const [a, m, j] = date.split('-').map(Number); return Math.floor(Date.UTC(a, m - 1, j) / 86400000); }
  function dateDe(n) { const d = new Date(n * 86400000); return d.toISOString().slice(0, 10); }

  function initialiser(profil) {
    const a = profil.activites = profil.activites || {};
    a.materiaux = Object.assign({ airain: 0, olivier: 0, laine: 0, eclat: 0, perle: 0 }, a.materiaux || {});
    a.talismans = a.talismans || {};
    if (a.talisman === undefined) a.talisman = null;
    if (!a.portes) a.portes = a.talisman ? { errant: a.talisman } : {};
    migrerPortes(profil);
    const h = profil.histoire;
    if (h && h.echos && !h.echosV2) { Object.keys(h.echos).forEach(k => { h.echos[k] = Math.min(h.echos[k], 12); }); h.echosV2 = true; majDominante(profil); }
    a.oracle = a.oracle || { serie: 0, justes: 0 };
    a.expedition = a.expedition || null;
    a.arene = a.arene || { trophees: 0, journal: [] };
    a.titan = a.titan || {};
    return a;
  }
  function debloquee(profil, id) { return (profil.joursJoues || 0) >= DEBLOCAGE[id]; }
  function ajouterMateriaux(profil, m) { Object.keys(m).forEach(k => { profil.activites.materiaux[k] = (profil.activites.materiaux[k] || 0) + m[k]; }); }

  // ====================== ATELIER D'HÉPHAÏSTOS ======================
  // Pour que les matériaux servent encore une fois les talismans forgés : transmutations, affûtage de cartes, colis.
  const TRANSMUTATIONS = [
    { id: 'perle', de: { airain: 10 }, en: { perle: 1 }, nom: "Fondre l'airain en perle" },
    { id: 'eclat', de: { olivier: 8 }, en: { eclat: 1 }, nom: "Brûler l'olivier en éclat d'oracle" },
    { id: 'laine', de: { airain: 3, olivier: 3 }, en: { laine: 2 }, nom: 'Tisser de la laine sacrée' }
  ];
  const AFFUTAGE = { cout: { airain: 6, eclat: 2, perle: 1 }, doublons: 2, parJour: 3 };
  const forgeAchevee = profil => TALISMANS.every(t => ((profil.activites.talismans || {})[t.id] || 0) >= 3);
  // Huile d'olive : avant une descente au Labyrinthe, commencer avec un bienfait. Aiguiser : avant un assaut, +15 % de dégâts.
  const HUILE = { cout: { olivier: 10 } }, AIGUISER = { cout: { airain: 12 }, bonus: 0.15 };
  function payer(profil, cout) { if (!assez(profil, cout)) return false; retirer(profil, cout); return true; }
  const assez = (profil, cout) => Object.keys(cout).every(k => (profil.activites.materiaux[k] || 0) >= cout[k]);
  const retirer = (profil, cout) => Object.keys(cout).forEach(k => { profil.activites.materiaux[k] -= cout[k]; });
  function transmuter(profil, id) {
    const t = TRANSMUTATIONS.find(x => x.id === id); if (!t || !assez(profil, t.de)) return null;
    retirer(profil, t.de); ajouterMateriaux(profil, t.en); return t;
  }
  function affutagesRestants(profil, date) { const a = profil.activites; return a.affutage && a.affutage.date === date ? AFFUTAGE.parJour - a.affutage.n : AFFUTAGE.parJour; }
  // Donne 2 doublons à une carte possédée (pas encore au niveau maximal) : on l'améliore ensuite comme d'habitude
  function affuter(profil, date, carteId) {
    const c = profil.cartes && profil.cartes[carteId];
    if (!c || c.niveau >= P.NIVEAU_MAX_CARTE || affutagesRestants(profil, date) <= 0 || !assez(profil, AFFUTAGE.cout)) return false;
    retirer(profil, AFFUTAGE.cout); c.doublons = (c.doublons || 0) + AFFUTAGE.doublons;
    const a = profil.activites; if (!a.affutage || a.affutage.date !== date) a.affutage = { date, n: 0 }; a.affutage.n++;
    return true;
  }
  // Colis : on retire les matériaux tout de suite ; le destinataire les récupère dans le Corbeau
  // Un colis : des matériaux (99 au plus de chaque) et des drachmes (COLIS_DRACHMES_MAX au plus)
  const COLIS_DRACHMES_MAX = 500;
  function preparerColis(profil, colis) {
    const c = {}; Object.keys(colis || {}).forEach(k => { const n = Math.floor(colis[k] || 0); if (n > 0 && MATERIAUX[k]) c[k] = Math.min(99, n); });
    const dr = Math.min(COLIS_DRACHMES_MAX, Math.floor((colis || {}).drachmes || 0));
    if (dr > (profil.drachmes || 0)) return null;
    if ((!Object.keys(c).length && dr <= 0) || !assez(profil, c)) return null;
    retirer(profil, c);
    if (dr > 0) { profil.drachmes -= dr; c.drachmes = dr; }
    return c;
  }
  function annulerColis(profil, colis) {
    const c = Object.assign({}, colis); if (c.drachmes) { profil.drachmes = (profil.drachmes || 0) + c.drachmes; delete c.drachmes; }
    ajouterMateriaux(profil, c);
  }
  function colisRecu(profil, id) { return (profil.activites.colisRecus || []).includes(id); }
  function recevoirColis(profil, message) {
    if (!message || !message.colis || colisRecu(profil, message.id)) return null;
    const a = profil.activites; a.colisRecus = (a.colisRecus || []).concat(message.id).slice(-100);
    const c = {}; Object.keys(message.colis).forEach(k => { if (MATERIAUX[k]) c[k] = Math.min(99, Math.floor(message.colis[k]) || 0); });
    ajouterMateriaux(profil, c);
    const dr = Math.min(COLIS_DRACHMES_MAX, Math.floor(message.colis.drachmes || 0));
    if (dr > 0) { profil.drachmes = (profil.drachmes || 0) + dr; c.drachmes = dr; }
    return c;
  }

  // ====================== LE BUTIN (passage du barda au butin, version 1.35.0) ======================
  // Le barda (objets à usage unique) est remplacé par l'équipement trouvé (butin.js). Ses stocks sont remboursés en matériaux.
  const RECETTES_BARDA = { ambroisie: { perle: 2, laine: 3 }, huile: { olivier: 6, laine: 1 }, pelote: { laine: 6 }, baume: { olivier: 4, eclat: 2 }, filet: { airain: 6, laine: 2 } };
  const COFFRES_BIENVENUE = [0, 1, 2]; // trois coffres : au moins commun, peu commun, rare
  function migrerButin(profil) {
    const a = profil.activites; if (!a) return null;
    const res = { rembourse: null, coffres: [] };
    if (a.barda) {
      const r = {}; Object.keys(a.barda).forEach(id => { const rec = RECETTES_BARDA[id], n = a.barda[id] || 0; if (rec && n > 0) Object.keys(rec).forEach(k => { r[k] = (r[k] || 0) + rec[k] * n; }); });
      if (Object.keys(r).length) { ajouterMateriaux(profil, r); res.rembourse = r; }
      delete a.barda;
    }
    if (!a.butin && (profil.joursJoues || 0) >= DEBLOCAGE.forge) {
      B.etat(profil);
      COFFRES_BIENVENUE.forEach((min, k) => res.coffres.push(B.ouvrirCoffre(profil, 'bienvenue|' + (profil.pseudo || '') + '|' + k, { min }).objet));
    }
    return res.rembourse || res.coffres.length ? res : null;
  }
  const chantDe = profil => { const h = profil.histoire || {}, j = profil.joursJoues || 0; return h.debutChant3 && j >= h.debutChant3 ? 3 : h.debutChant2 && j >= h.debutChant2 ? 2 : 1; };
  const coffre = (profil, graine, opt) => B.ouvrirCoffre(profil, graine, Object.assign({ chant: chantDe(profil) }, opt)).objet;

  // ====================== ORACLE DE DELPHES ======================
  // [question, [3 réponses], indice de la bonne, explication]
  const QUESTIONS = [
    ['Combien les Moires sont-elles ?', ['Deux', 'Trois', 'Neuf'], 1, 'Clotho file, Lachésis mesure et Atropos coupe le fil de chaque vie.'],
    ['Laquelle des Moires coupe le fil de la vie ?', ['Clotho', 'Lachésis', 'Atropos'], 2, "Atropos, « celle qu'on ne peut détourner », tient les ciseaux."],
    ['Quel héros a tué la Méduse ?', ['Persée', 'Thésée', 'Jason'], 0, "Persée l'a décapitée en regardant son reflet dans le bouclier poli d'Athéna."],
    ["Quel monstre vivait au cœur du labyrinthe de Crète ?", ['Le Minotaure', 'La Chimère', 'Le Cyclope'], 0, 'Thésée le vainquit, guidé par le fil que lui avait donné Ariane.'],
    ["Grâce à quoi Thésée est-il ressorti du labyrinthe ?", ['Une torche', "Un fil d'Ariane", 'Une carte de Dédale'], 1, "Ariane lui donna une pelote : il la déroula à l'aller et la suivit au retour."],
    ["Combien de travaux Héraclès a-t-il accomplis ?", ['Sept', 'Dix', 'Douze'], 2, "Douze travaux, imposés par le roi Eurysthée."],
    ["Quel était le premier des travaux d'Héraclès ?", ['Le lion de Némée', "L'Hydre de Lerne", 'Les écuries d\'Augias'], 0, "Sa peau impénétrable devint ensuite le manteau du héros."],
    ["Pourquoi l'Hydre de Lerne était-elle si redoutable ?", ['Elle volait', 'Ses têtes repoussaient', 'Elle était invisible'], 1, "Chaque tête coupée repoussait : Iolaos cautérisa les plaies avec une torche."],
    ["Qui a aidé Héraclès à vaincre l'Hydre ?", ['Iolaos', 'Achille', 'Orphée'], 0, "Son neveu Iolaos brûlait chaque cou tranché pour empêcher la repousse."],
    ['Quel dieu règne sur les mers ?', ['Hadès', 'Poséidon', 'Apollon'], 1, "Poséidon porte le trident et fait trembler la terre."],
    ['Quel est le symbole de Poséidon ?', ['La foudre', 'Le trident', "L'arc d'argent"], 1, 'Son trident lui sert à soulever les tempêtes et faire jaillir les sources.'],
    ['Qui règne sur le royaume des morts ?', ['Hadès', 'Arès', 'Hermès'], 0, 'Hadès, frère de Zeus et de Poséidon, reçut le monde souterrain en partage.'],
    ['Quel chien garde les Enfers ?', ['Orthros', 'Cerbère', 'Argos'], 1, 'Cerbère, le chien à trois têtes, empêche les morts de repartir.'],
    ["Quel passeur fait traverser le Styx aux âmes ?", ['Charon', 'Hermès', 'Éaque'], 0, "On plaçait une obole dans la bouche des défunts pour payer Charon."],
    ["De quelle tête Athéna est-elle née ?", ['De celle de Zeus', "De celle d'Héra", 'De celle de Cronos'], 0, 'Elle jaillit tout armée du crâne de Zeus, fendu par Héphaïstos.'],
    ["Quel arbre Athéna a-t-elle offert aux Athéniens ?", ['Le chêne', "L'olivier", 'Le laurier'], 1, "L'olivier l'emporta sur la source salée de Poséidon : la ville prit son nom."],
    ['Quel oiseau accompagne Athéna ?', ['Le corbeau', 'La chouette', "L'aigle"], 1, 'La chouette, symbole de sagesse, figure sur les pièces athéniennes.'],
    ['Quel dieu forge les armes des dieux ?', ['Héphaïstos', 'Arès', 'Dionysos'], 0, 'Le dieu boiteux travaille sous les volcans, aidé des Cyclopes.'],
    ['Qui est le dieu de la guerre brutale ?', ['Apollon', 'Arès', 'Hermès'], 1, 'Arès aime la mêlée ; Athéna, elle, incarne la stratégie.'],
    ['Quel dieu porte des sandales ailées ?', ['Hermès', 'Éros', 'Hélios'], 0, 'Messager des dieux, Hermès guide aussi les âmes vers les Enfers.'],
    ["Où se trouvait le plus célèbre oracle d'Apollon ?", ['Olympie', 'Delphes', 'Sparte'], 1, "La Pythie y rendait ses oracles, assise sur un trépied."],
    ["Comment s'appelle la prêtresse de l'oracle de Delphes ?", ['La Sibylle', 'La Pythie', 'Cassandre'], 1, "Son nom vient du serpent Python, tué par Apollon à Delphes."],
    ["Quel monstre Apollon a-t-il tué à Delphes ?", ['Python', 'Typhon', 'Ladon'], 0, "Le serpent Python gardait le site avant qu'Apollon n'y fonde son sanctuaire."],
    ["Quel héros est parti chercher la Toison d'or ?", ['Ulysse', 'Jason', 'Bellérophon'], 1, "Jason partit sur l'Argo avec les Argonautes."],
    ["Comment s'appelle le navire de Jason ?", ["L'Argo", "L'Odyssée", 'Le Pégase'], 0, 'Ses compagnons sont restés célèbres sous le nom d\'Argonautes.'],
    ["Quel cheval ailé est né du sang de Méduse ?", ['Pégase', 'Arion', 'Bucéphale'], 0, "Bellérophon le chevaucha pour vaincre la Chimère."],
    ["Quel monstre crachait du feu avec une tête de lion et une queue de serpent ?", ['La Chimère', 'Le Sphinx', 'Scylla'], 0, 'Bellérophon la vainquit du haut de Pégase.'],
    ['Qui a vaincu le Sphinx de Thèbes ?', ['Œdipe', 'Héraclès', 'Créon'], 0, "Œdipe résolut l'énigme : l'homme marche à quatre, deux puis trois pattes."],
    ["Quelle est la réponse à l'énigme du Sphinx ?", ['Le temps', "L'homme", 'Le serpent'], 1, 'Enfant à quatre pattes, adulte sur deux jambes, vieillard avec une canne.'],
    ["Combien d'années Ulysse a-t-il mis à rentrer à Ithaque ?", ['Trois', 'Dix', 'Vingt'], 1, 'Dix ans de guerre à Troie, puis dix ans d\'errance pour rentrer.'],
    ["Comment Ulysse a-t-il échappé au Cyclope Polyphème ?", ['En le crevant à l\'œil', 'En l\'endormant avec une flûte', 'En se changeant en mouton'], 0, "Il l'aveugla, puis sortit de la grotte accroché sous un bélier."],
    ["Quel nom Ulysse a-t-il donné au Cyclope ?", ['Personne', 'Nul', 'Odysseus'], 0, "Quand Polyphème cria « Personne me tue ! », aucun Cyclope ne vint l'aider."],
    ["Comment Ulysse a-t-il résisté au chant des Sirènes ?", ['Il s\'est bouché les oreilles', 'Il s\'est fait attacher au mât', 'Il a chanté plus fort'], 1, "Ses marins avaient de la cire dans les oreilles ; lui voulait entendre."],
    ["Qui attendit Ulysse en tissant le jour et défaisant la nuit ?", ['Pénélope', 'Circé', 'Calypso'], 0, 'Elle promit de choisir un prétendant une fois son ouvrage fini… qu\'elle défaisait chaque nuit.'],
    ["Quelle magicienne changea les compagnons d'Ulysse en cochons ?", ['Médée', 'Circé', 'Hécate'], 1, "Hermès donna à Ulysse une herbe, le moly, pour résister au sortilège."],
    ['Quel est le talon faible d\'Achille ?', ['Le gauche', 'Celui par lequel sa mère le tenait', 'Aucun'], 1, 'Thétis le plongea dans le Styx en le tenant par le talon.'],
    ['Qui a tué Achille ?', ['Hector', 'Pâris', 'Ajax'], 1, "Une flèche de Pâris, guidée par Apollon, l'atteignit au talon."],
    ['Quelle ruse a permis de prendre Troie ?', ['Un tunnel', 'Un cheval de bois', 'Une fausse paix'], 1, "Une idée d'Ulysse : des soldats cachés dans le ventre du cheval."],
    ["Quelle pomme a déclenché la guerre de Troie ?", ["La pomme d'or de la Discorde", 'Une pomme des Hespérides empoisonnée', 'La pomme de Perséphone'], 0, "« À la plus belle » : Pâris la donna à Aphrodite, qui lui promit Hélène."],
    ['Quel titan a volé le feu pour le donner aux hommes ?', ['Atlas', 'Prométhée', 'Cronos'], 1, "Zeus le fit enchaîner : un aigle lui dévorait le foie chaque jour."],
    ['Quel titan porte le ciel sur ses épaules ?', ['Atlas', 'Hypérion', 'Océan'], 0, "C'est sa punition pour avoir combattu les dieux de l'Olympe."],
    ["Qu'a libéré Pandore en ouvrant la jarre ?", ['Les maux du monde', 'Les vents', 'Les étoiles'], 0, "Seule l'Espérance resta au fond de la jarre."],
    ['Quel titan a dévoré ses enfants ?', ['Cronos', 'Japet', 'Cœos'], 0, "Rhéa lui fit avaler une pierre à la place de Zeus, qui fut sauvé."],
    ["Quel musicien est descendu aux Enfers chercher Eurydice ?", ['Orphée', 'Apollon', 'Pan'], 0, "Il ne devait pas se retourner… et se retourna au dernier moment."],
    ['Quel instrument jouait Orphée ?', ['La flûte', 'La lyre', 'Le tambourin'], 1, "Sa lyre charmait les bêtes, les arbres et même Hadès."],
    ['Quel dieu joue de la flûte de roseaux et vit dans les bois ?', ['Pan', 'Dionysos', 'Priape'], 0, "La syrinx porte le nom de la nymphe changée en roseau pour lui échapper."],
    ['Qui est le dieu du vin et de la fête ?', ['Dionysos', 'Hermès', 'Hestia'], 0, "Il est suivi de satyres et de ménades."],
    ['Quelles créatures mi-femmes mi-oiseaux volaient la nourriture de Phinée ?', ['Les Harpies', 'Les Gorgones', 'Les Grées'], 0, "Les Boréades, fils du vent du nord, les chassèrent."],
    ["Quel était le pouvoir du regard de Méduse ?", ['Endormir', 'Changer en pierre', 'Rendre fou'], 1, "Même morte, sa tête pétrifiait encore : Persée l'offrit à Athéna."],
    ["Qui sont les trois Gorgones ?", ['Méduse, Sthéno, Euryale', 'Méduse, Scylla, Charybde', 'Alecto, Mégère, Tisiphone'], 0, "Seule Méduse était mortelle."],
    ["Quel géant de bronze gardait les côtes de Crète ?", ['Talos', 'Argos', 'Antée'], 0, "Médée le vainquit en ôtant le clou qui retenait son unique veine."],
    ['Quel tourbillon redoutable faisait face à Scylla ?', ['Charybde', 'Typhon', 'Céto'], 0, "« Tomber de Charybde en Scylla » : passer d'un danger à un autre."],
    ["Quel monstre géant Zeus a-t-il enfoui sous l'Etna ?", ['Typhon', 'Encelade', 'Python'], 0, "On disait que ses colères faisaient gronder le volcan."],
    ['Qui a sculpté une statue si belle qu\'Aphrodite lui donna vie ?', ['Pygmalion', 'Dédale', 'Narcisse'], 0, "La statue devint Galatée."],
    ["Pourquoi Icare est-il tombé ?", ['Ses ailes ont gelé', "La cire de ses ailes a fondu", 'Un aigle l\'a attaqué'], 1, "Il vola trop près du soleil malgré les conseils de Dédale, son père."],
    ['Qui est tombé amoureux de son propre reflet ?', ['Narcisse', 'Adonis', 'Hyacinthe'], 0, "La nymphe Écho, qui l'aimait, ne put que répéter ses derniers mots."],
    ['Quelle déesse fit pousser les moissons et pleura sa fille ?', ['Déméter', 'Héra', 'Hestia'], 0, "Quand Perséphone est aux Enfers, c'est l'hiver."],
    ["Pourquoi Perséphone doit-elle rester une partie de l'année aux Enfers ?", ['Elle a mangé des grains de grenade', 'Elle a perdu un pari', 'Hadès l\'a enchaînée'], 0, "Qui mange la nourriture des morts doit y revenir."],
    ['Quelle déesse est la reine des dieux ?', ['Héra', 'Athéna', 'Rhéa'], 0, "Épouse de Zeus, protectrice du mariage, souvent jalouse."],
    ['Qui est la déesse de la chasse ?', ['Artémis', 'Aphrodite', 'Iris'], 0, "Sœur jumelle d'Apollon, armée d'un arc d'argent."],
    ['Quelle messagère des dieux voyage sur l\'arc-en-ciel ?', ['Iris', 'Éos', 'Niké'], 0, "Iris porte surtout les messages d'Héra."],
    ['Quelle déesse ailée personnifie la victoire ?', ['Niké', 'Tyché', 'Némésis'], 0, "Une marque de chaussures lui a emprunté son nom."],
    ['Quelle déesse punit la démesure (l\'hubris) ?', ['Némésis', 'Éris', 'Até'], 0, "Dans le jeu aussi, trop d'hubris réveille Némésis !"],
    ["Que gardait le dragon Ladon ?", ['La Toison d\'or', 'Les pommes d\'or des Hespérides', "L'entrée des Enfers"], 1, "Héraclès dut rapporter ces pommes lors de son onzième travail."],
    ['Quelle créature volait de ses ailes de bronze près du lac Stymphale ?', ['Des oiseaux', 'Des chauves-souris', 'Des dragons'], 0, "Héraclès les effraya avec des crotales de bronze avant de les abattre."],
    ['Qui a tissé si bien qu\'elle défia Athéna et fut changée en araignée ?', ['Arachné', 'Philomèle', 'Io'], 0, "Arachné tissait divinement, mais l'orgueil la perdit."],
    ['Sur quel mont vivent les dieux grecs ?', ["L'Olympe", "L'Ida", 'Le Parnasse'], 0, "Le plus haut sommet de Grèce, près de 2 900 mètres."],
    ["Quel peuple de guerrières combattit Héraclès et Achille ?", ['Les Amazones', 'Les Ménades', 'Les Néréides'], 0, "Héraclès dut rapporter la ceinture de leur reine Hippolyte."],
    ["Qui sont les Néréides ?", ['Des nymphes de la mer', 'Des nymphes des arbres', 'Des nymphes des montagnes'], 0, "Les cinquante filles de Nérée ; Thétis, mère d'Achille, en est une."],
    ['Comment appelle-t-on les nymphes des arbres ?', ['Les Dryades', 'Les Naïades', 'Les Oréades'], 0, "Une Dryade meurt quand son arbre est abattu."],
    ['Que boivent les dieux pour rester immortels ?', ["L'ambroisie et le nectar", "L'hydromel", "L'eau du Léthé"], 0, "L'ambroisie se mange, le nectar se boit."],
    ["Que fait oublier l'eau du Léthé ?", ['Sa vie passée', 'La douleur', 'La peur'], 0, "Les âmes y boivent avant de renaître."],
    ["Quel roi changeait en or tout ce qu'il touchait ?", ['Midas', 'Crésus', 'Minos'], 0, "Même sa nourriture devenait or : il dut se laver dans le Pactole."],
    ["Quel supplice subit Sisyphe aux Enfers ?", ['Pousser un rocher sans fin', 'Avoir soif devant l\'eau', 'Remplir un tonneau percé'], 0, "Le rocher redévale la pente juste avant le sommet."],
    ["Qui fut puni de faim et de soif éternelles, l'eau et les fruits se dérobant ?", ['Tantale', 'Ixion', 'Tityos'], 0, "D'où l'expression « supplice de Tantale »."],
    ['Qui conduit les âmes des morts aux Enfers ?', ['Hermès', 'Charon', 'Thanatos'], 0, 'Hermès psychopompe les mène jusqu\'au fleuve, où Charon les fait passer.'],
    ['Que faut-il payer à Charon pour traverser le Styx ?', ['Une obole', 'Une mèche de cheveux', 'Une goutte de sang'], 0, 'On plaçait une pièce dans la bouche des défunts.'],
    ['Combien de têtes a Cerbère, le chien des Enfers ?', ['Trois', 'Deux', 'Sept'], 0, 'Héraclès le ramena enchaîné à la surface pour son douzième travail.'],
    ['Qui a construit le labyrinthe de Crète ?', ['Dédale', 'Icare', 'Minos'], 0, 'Enfermé à son tour, il s\'enfuit avec son fils grâce à des ailes de cire.'],
    ['Quelle magicienne aida Jason à conquérir la Toison d\'or ?', ['Médée', 'Circé', 'Calypso'], 0, 'Fille du roi de Colchide, elle trahit son père par amour.'],
    ['Pour qui la guerre de Troie a-t-elle commencé ?', ['Hélène', 'Briséis', 'Cassandre'], 0, 'Pâris enleva Hélène, épouse du roi de Sparte Ménélas.'],
    ['Quelle Troyenne disait la vérité sans jamais être crue ?', ['Cassandre', 'Hécube', 'Polyxène'], 0, 'Apollon lui avait donné le don de prophétie, puis cette malédiction.'],
    ["Comment Héraclès nettoya-t-il les écuries d'Augias ?", ['En détournant deux fleuves', 'Avec mille esclaves', 'Par le feu'], 0, "L'Alphée et le Pénée lavèrent trente ans de fumier en un jour."],
    ["Où les Cyclopes et les Hécatonchires furent-ils enfermés par Cronos ?", ['Au Tartare', 'Sur l\'Olympe', 'Sous l\'Etna'], 0, 'Zeus les libéra ; en échange, les Cyclopes lui forgèrent la foudre.'],
    ['Quelle déesse est née de l\'écume de la mer ?', ['Aphrodite', 'Athéna', 'Artémis'], 0, 'Elle aborda à Cythère, ou à Chypre selon les récits.'],
    ['Quel arbre est consacré à Apollon ?', ['Le laurier', "L'olivier", 'Le peuplier'], 0, 'La nymphe Daphné fut changée en laurier pour lui échapper.'],
    ['Qui est la déesse du foyer ?', ['Hestia', 'Héra', 'Déméter'], 0, 'Aînée des Olympiens, elle recevait la première part de chaque sacrifice.'],
    ['Quel oiseau est consacré à Héra ?', ['Le paon', 'La colombe', 'Le corbeau'], 0, 'Elle plaça sur sa queue les cent yeux du géant Argos.'],
    ['Quel héros a tué la Chimère ?', ['Bellérophon', 'Persée', 'Thésée'], 0, 'Monté sur Pégase, il la frappa du haut des airs.'],
    ['Quelle Moire mesure la longueur du fil ?', ['Lachésis', 'Clotho', 'Atropos'], 0, 'Son nom vient du « sort » qu\'on tire : elle attribue à chacun sa part.'],
    ["Quel roi athénien se jeta dans la mer, croyant son fils Thésée mort ?", ['Égée', 'Minos', 'Pélée'], 0, "Thésée avait oublié de hisser la voile blanche : la mer Égée porte son nom."],
    ["Quel tribut Athènes devait-elle au Minotaure ?", ['Sept jeunes gens et sept jeunes filles', 'Cent bœufs', 'Un trésor d\'or'], 0, "Thésée se glissa parmi eux pour tuer le monstre."],
    ["Sur quelle île Thésée abandonna-t-il Ariane ?", ['Naxos', 'Délos', 'Chypre'], 0, "Dionysos la trouva là et l\'épousa."],
    ["Quelle princesse Persée sauva-t-il d\'un monstre marin ?", ['Andromède', 'Danaé', 'Hésione'], 0, "Enchaînée à un rocher, elle devait être offerte au monstre de Poséidon."],
    ["Avec quoi Hermès fabriqua-t-il la première lyre ?", ['Une carapace de tortue', 'Une corne de bélier', 'Un bois de cerf'], 0, "Il l\'offrit à Apollon en échange de troupeaux qu\'il lui avait volés."],
    ["En quel animal Zeus se changea-t-il pour enlever Europe ?", ['Un taureau blanc', 'Un aigle', 'Un cygne'], 0, "Il l\'emporta sur son dos jusqu\'en Crète."],
    ["Quel prince fonda la ville de Thèbes ?", ['Cadmos', 'Œdipe', 'Créon'], 0, "Il sema les dents d\'un dragon, d\'où sortirent des guerriers."],
    ["Qu\'a fait Héraclès bébé dans son berceau ?", ['Étranglé deux serpents', 'Dompté un lion', 'Brisé une colonne'], 0, "Héra les avait envoyés pour le tuer."],
    ["Qu\'est-ce qui a causé la mort d\'Héraclès ?", ['Une tunique empoisonnée', 'Une flèche', 'La foudre de Zeus'], 0, "La tunique trempée dans le sang du centaure Nessos le brûla ; il monta sur le bûcher, puis sur l\'Olympe."],
    ["Quel dieu est le frère jumeau de Thanatos, la Mort ?", ['Hypnos, le Sommeil', 'Morphée', 'Éros'], 0, "Morphée, qui façonne les rêves, est l\'un de ses fils."],
    ["Que donna Éole à Ulysse ?", ['Une outre remplie de vents', 'Un navire', 'Une boussole'], 0, "Ses marins l\'ouvrirent par curiosité, et la tempête les ramena en arrière."],
    ["Qui reconnut Ulysse le premier à son retour à Ithaque ?", ['Son vieux chien Argos', 'Son fils Télémaque', 'Sa femme'], 0, "Le chien remua la queue, puis mourut de joie."],
    ["Quel est le nom du fils d\'Ulysse ?", ['Télémaque', 'Patrocle', 'Astyanax'], 0, "Il partit à la recherche de son père avant de l\'aider contre les prétendants."],
    ["Quel héros troyen fut tué par Achille devant les murs de Troie ?", ['Hector', 'Pâris', 'Énée'], 0, "Achille vengeait son ami Patrocle."],
    ["Quel Troyen s\'enfuit en portant son père sur son dos ?", ['Énée', 'Hector', 'Priam'], 0, "Les Romains le disaient leur ancêtre."],
    ["Combien les Muses sont-elles ?", ['Neuf', 'Trois', 'Sept'], 0, "Filles de Zeus et de Mnémosyne, la Mémoire."],
    ["Quelle Muse veille sur l\'histoire ?", ['Clio', 'Calliope', 'Euterpe'], 0, "Calliope veille sur la poésie épique, Euterpe sur la musique."],
    ["Quelle déesse règne sur les carrefours, la lune noire et la magie ?", ['Hécate', 'Séléné', 'Nyx'], 0, "On lui laissait des offrandes aux croisements des chemins."],
    ["Qui sont les premiers parents des Titans ?", ['Gaïa et Ouranos', 'Nyx et Érèbe', 'Zeus et Héra'], 0, "La Terre et le Ciel."],
    ["Quel objet rend Hadès invisible ?", ['Son casque', 'Son manteau', 'Son anneau'], 0, "Les Cyclopes le lui forgèrent, comme la foudre de Zeus et le trident de Poséidon."],
    ["Quel fils d\'Hélios perdit le contrôle du char du Soleil ?", ['Phaéton', 'Icare', 'Hypérion'], 0, "Zeus dut le foudroyer pour sauver la terre en flammes."],
    ["Quelle déesse ouvre chaque matin les portes du jour ?", ['Éos, l\'Aurore', 'Séléné', 'Iris'], 0, "Homère l\'appelle « l\'Aurore aux doigts de rose »."],
    ["Où reposent les âmes des héros les plus vertueux ?", ['Aux Champs Élysées', 'Au Tartare', 'Aux bords du Léthé'], 0, "Un pré éternel, sans hiver ni douleur."],
    ["Quel supplice subissent les Danaïdes aux Enfers ?", ['Remplir un tonneau percé', 'Pousser un rocher', 'Tourner sur une roue'], 0, "D\'où l\'expression « le tonneau des Danaïdes »."],
    ["Comment Hippomène battit-il Atalante à la course ?", ['En lâchant des pommes d\'or', 'En volant', 'En trichant au départ'], 0, "Elle s\'arrêtait pour les ramasser."],
    ["Quels jumeaux devinrent la constellation des Gémeaux ?", ['Castor et Pollux', 'Apollon et Artémis', 'Romulus et Rémus'], 0, "Pollux, immortel, partagea son immortalité avec son frère."],
    ["Quel devin de Thèbes était aveugle ?", ['Tirésias', 'Calchas', 'Mopsos'], 0, "Il voyait l\'avenir mieux que quiconque."],
    ["Quelle nymphe ne pouvait que répéter les derniers mots des autres ?", ['Écho', 'Daphné', 'Syrinx'], 0, "Héra l\'avait punie ; elle aimait Narcisse sans pouvoir lui parler."],
    ["De quel dieu vient le mot « panique » ?", ['Pan', 'Phobos', 'Arès'], 0, "Son cri soudain semait la terreur dans les troupeaux et les armées."],
    ["Quel centaure fut le maître d\'Achille et de Jason ?", ['Chiron', 'Nessos', 'Pholos'], 0, "Sage et savant, il connaissait la médecine, la musique et la chasse."],
    ["Pourquoi Zeus enleva-t-il le jeune Ganymède ?", ['Pour en faire l\'échanson des dieux', 'Pour le punir', 'Pour qu\'il garde l\'Olympe'], 0, "Il versait le nectar aux Olympiens."],
    ["En quel animal Io fut-elle changée ?", ['En génisse', 'En biche', 'En oiseau'], 0, "Zeus voulait la cacher à Héra, qui la fit garder par Argos aux cent yeux."],
    ["Quel dieu ailé lance des flèches d\'amour ?", ['Éros', 'Hermès', 'Apollon'], 0, "Une flèche d\'or fait aimer, une flèche de plomb fait fuir."],
    ["Quelle princesse fut sacrifiée pour que la flotte grecque parte vers Troie ?", ['Iphigénie', 'Électre', 'Polyxène'], 0, "Artémis, dit-on, la remplaça au dernier instant par une biche."],
    ["Quel fleuve des Enfers est celui des lamentations ?", ['Le Cocyte', 'Le Styx', 'L\'Achéron'], 0, "Les Enfers ont cinq fleuves : Styx, Achéron, Cocyte, Phlégéthon et Léthé."],
    ["Quel est le fleuve de feu des Enfers ?", ['Le Phlégéthon', 'Le Cocyte', 'Le Léthé'], 0, "Il entoure le Tartare de ses flammes."]
  ];
  function oracleDuJour(date) {
    const n = joursDepuis(date), cycle = Math.floor(n / QUESTIONS.length);
    // ordre mélangé par cycle : toutes les questions passent avant qu'une ne revienne (les mêmes pour tous les joueurs)
    const h = hasardDe('oracle|' + cycle), ordre = QUESTIONS.map((_, i) => i);
    for (let i = ordre.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }
    const q = QUESTIONS[ordre[n % QUESTIONS.length]];
    // les réponses sont mélangées (la même façon pour tous ce jour-là) : la bonne n'est plus presque toujours la première
    const hr = hasardDe('oracle-rep|' + date), idx = q[1].map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(hr() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return { question: q[0], reponses: idx.map(i => q[1][i]), bonne: idx.indexOf(q[2]), explication: q[3] };
  }
  function oracleFait(profil, date) { return profil.activites.oracle.date === date; }
  function repondreOracle(profil, date, choix) {
    const o = profil.activites.oracle, q = oracleDuJour(date);
    if (o.date === date) return null;
    const juste = choix === q.bonne;
    o.date = date; o.choix = choix; o.juste = juste;
    const hier = dateDe(joursDepuis(date) - 1);
    o.serie = juste ? (o.derniereJuste === hier ? (o.serie || 0) + 1 : 1) : 0;
    if (juste) { o.derniereJuste = date; o.justes = (o.justes || 0) + 1; }
    const x = (feteDuJour(date) || {}).id === 'selene' ? 2 : 1;
    const gains = { drachmes: (juste ? 20 : 5) * x, materiaux: juste ? { eclat: (o.serie % 5 === 0 ? 2 : 1) * x } : {} };
    profil.drachmes += gains.drachmes; ajouterMateriaux(profil, gains.materiaux);
    if (juste) { noterPenchant(profil, 'piete', 1, date, 'oracle'); if (o.justes % 7 === 0) gains.fragment = donnerFragment(profil, hasardDe('oracle-frag|' + date)); }
    return { juste, gains, q };
  }

  // ====================== FORGE D'HÉPHAÏSTOS ======================
  // Chaque héros porte un talisman (l'Errant, Phaéna et la créature de l'équipe) : il renforce son porteur
  // dans les épreuves, l'Arène et contre le Titan. Un talisman ne se porte que par un héros à la fois. Trois niveaux.
  const TALISMANS = [
    { id: 'athena', nom: "Amulette d'Athéna", emoji: '🪬', effet: n => 'PV du porteur +' + [10, 15, 22][n - 1] + ' %',
      cout: [{ airain: 3, olivier: 2, drachmes: 40 }, { airain: 5, olivier: 4, eclat: 1, drachmes: 90 }, { airain: 8, olivier: 6, perle: 1, drachmes: 160 }],
      appliquer: (u, n) => { u.pvMax = Math.round(u.pvMax * (1 + [0.10, 0.15, 0.22][n - 1])); } },
    { id: 'zeus', nom: 'Plume de Zeus', emoji: '🪶', effet: n => 'Attaque du porteur +' + [8, 12, 18][n - 1] + ' %',
      cout: [{ airain: 2, eclat: 2, drachmes: 50 }, { airain: 4, eclat: 3, drachmes: 100 }, { airain: 6, eclat: 4, perle: 1, drachmes: 180 }],
      appliquer: (u, n) => { u.attaque = Math.round(u.attaque * (1 + [0.08, 0.12, 0.18][n - 1])); } },
    { id: 'hermes', nom: "Sandales d'Hermès", emoji: '🪽', effet: n => 'Vitesse du porteur +' + [9, 15, 22][n - 1],
      cout: [{ laine: 3, olivier: 1, drachmes: 40 }, { laine: 5, olivier: 2, eclat: 1, drachmes: 90 }, { laine: 7, olivier: 3, perle: 1, drachmes: 160 }],
      appliquer: (u, n) => { u.vitesse += [9, 15, 22][n - 1]; } },
    { id: 'pythie', nom: 'Œil de la Pythie', emoji: '🧿', effet: n => 'Critique du porteur +' + [8, 12, 18][n - 1] + ' %',
      cout: [{ eclat: 3, laine: 1, drachmes: 50 }, { eclat: 4, laine: 3, drachmes: 100 }, { eclat: 6, laine: 4, perle: 1, drachmes: 180 }],
      appliquer: (u, n) => { u.critBonus = (u.critBonus || 0) + [0.08, 0.12, 0.18][n - 1]; } },
    { id: 'olivier', nom: "Couronne d'olivier", emoji: '🫒', effet: n => 'Soins du porteur +' + [15, 30, 45][n - 1] + ' %' + (n === 3 ? ', +1 énergie au départ' : ''),
      cout: [{ olivier: 3, laine: 2, drachmes: 40 }, { olivier: 5, laine: 3, eclat: 1, drachmes: 90 }, { olivier: 7, laine: 5, perle: 1, drachmes: 160 }],
      appliquer: (u, n) => { u.soinMult = (u.soinMult || 1) * (1 + [0.15, 0.3, 0.45][n - 1]); if (n === 3) u.energieDepart = (u.energieDepart != null ? u.energieDepart : 2) + 1; } }
  ];
  function talisman(id) { return TALISMANS.find(t => t.id === id); }
  function coutForge(profil, id) { const t = talisman(id), n = profil.activites.talismans[id] || 0; return n >= 3 ? null : t.cout[n]; }
  function peutForger(profil, id) {
    const c = coutForge(profil, id); if (!c) return false;
    return Object.keys(c).every(k => k === 'drachmes' ? profil.drachmes >= c[k] : (profil.activites.materiaux[k] || 0) >= c[k]);
  }
  function forger(profil, id) {
    if (!peutForger(profil, id)) return false;
    const c = coutForge(profil, id);
    Object.keys(c).forEach(k => { if (k === 'drachmes') profil.drachmes -= c[k]; else profil.activites.materiaux[k] -= c[k]; });
    const a = profil.activites;
    a.talismans[id] = (a.talismans[id] || 0) + 1;
    // un talisman tout neuf va au premier héros sans talisman
    const portes = portesDe(a);
    if (a.talismans[id] === 1 && !Object.values(portes).includes(id)) { const libre = porteursDe(profil).find(x => !portes[x]); if (libre) porter(profil, libre, id); }
    return a.talismans[id];
  }
  // ---------- Qui porte quoi ----------
  // Chaque personnage peut porter un talisman : l'Errant, Phaéna, Kelos et chaque créature liée de l'Enclos (clé : son uid).
  // Le talisman suit son porteur : il ne sert que quand celui-ci combat.
  const PORTEURS = ['errant', 'phaena', 'griffon'];
  const porteurDe = u => (u.invite ? null : u.id === 'errant' || u.id === 'phaena' ? u.id : u.lienUid || u.id);
  function portesDe(act) {
    if (!act) return {};
    if (act.portes) return act.portes;
    return act.talisman ? { errant: act.talisman } : {};
  }
  // Tous les porteurs possibles d'un profil
  function porteursDe(profil) {
    return PORTEURS.filter(x => x === 'errant' || (profil.compagnons || []).includes(x)).concat((profil.liens || []).map(l => l.uid));
  }
  // L'ancien emplacement « compagnon » (version 1.27.0) passe à la créature qui était dans l'équipe
  function migrerPortes(profil) {
    const a = profil.activites; if (!a || !a.portes || !a.portes.compagnon) return;
    const cle = profil.lienActif || 'griffon';
    if (!a.portes[cle]) a.portes[cle] = a.portes.compagnon;
    delete a.portes.compagnon;
  }
  function porter(profil, porteur, id) {
    const a = profil.activites; a.portes = Object.assign({}, portesDe(a));
    Object.keys(a.portes).forEach(x => { if (a.portes[x] === id) delete a.portes[x]; });
    if (id) a.portes[porteur] = id; else delete a.portes[porteur];
    a.talisman = a.portes.errant || Object.values(a.portes)[0] || null; // pour les scripts de sauvegarde plus anciens
    return a.portes;
  }
  // Applique à chaque héros le talisman qu'il porte
  function appliquerTalisman(equipe, act) {
    const portes = portesDe(act);
    equipe.forEach(u => {
      const cle = porteurDe(u);
      // une ombre venue d'une sauvegarde 1.27.0 a encore un emplacement « compagnon »
      const id = cle && (portes[cle] || (cle !== 'errant' && cle !== 'phaena' ? portes.compagnon : null)), n = id && act.talismans && act.talismans[id], t = id && talisman(id);
      if (t && n) { t.appliquer(u, n); u.talismanPorte = t.emoji; }
    });
    // Arme et parure trouvées (butin.js), avec la même clé de porteur
    return B ? B.appliquer(equipe, act, porteurDe) : equipe;
  }

  // ====================== EXPÉDITIONS ======================
  const LIEUX = [
    { id: 'foret', nom: "La forêt d'automne", emoji: '🌳', jour: 1, affinite: 'sylve', butin: ['olivier', 'olivier', 'laine', 'airain'],
      recits: ["{c} revient les pattes couvertes de feuilles rousses, fier d'un tas de branches d'olivier.", "{c} a suivi un satyre jusqu'à sa cachette : il y avait de quoi se servir.", "Au creux d'un chêne creux, {c} a trouvé un nid de laine abandonné.", "{c} a passé la nuit à chasser des lucioles. Il ramène quand même quelque chose.", "Une dryade a confié à {c} un présent pour toi, en échange d'un peu de calme."] },
    { id: 'ruines', nom: "Les ruines d'Aelwen", emoji: '🏛️', jour: 8, affinite: 'roc', butin: ['airain', 'airain', 'eclat', 'olivier'],
      recits: ["Sous une colonne effondrée, {c} a déterré des pièces d'airain.", "{c} a fouillé l'autel brisé : un éclat d'oracle y brillait encore.", "{c} a entendu des voix dans les ruines. Il n'a pas traîné, mais n'est pas revenu les mains vides.", "Un bouclier rongé, quelques clous de bronze : {c} a tout rapporté.", "{c} a dormi au pied d'une statue sans visage. Au matin, il y avait une offrande à ses pieds."] },
    { id: 'fils', nom: 'Le bois des Effilés', emoji: '🧵', jour: 15, affinite: 'ombre', butin: ['laine', 'laine', 'eclat', 'perle'],
      recits: ["{c} revient emmêlé dans des fils dorés. Tu en démêles de la laine sacrée.", "Les Effilés ont ignoré {c}. Il en a profité pour ramasser ce qu'ils laissaient tomber.", "{c} a suivi un fil qui pendait du ciel. Au bout, un éclat d'oracle.", "{c} tremble un peu en rentrant, mais serre quelque chose de précieux.", "Dans le bois sans bruit, {c} a trouvé une bobine abandonnée."] },
    { id: 'etang', nom: "L'Étang noir", emoji: '🌙', jour: 22, affinite: 'onde', butin: ['perle', 'eclat', 'laine', 'airain'],
      recits: ["{c} a plongé dans l'eau noire et ressort avec une perle de Thétis.", "Sur la rive, {c} a trouvé des coquillages… et mieux encore.", "Quelque chose a bougé sous la surface. {c} a filé, en emportant son butin.", "{c} a veillé toute la nuit au bord de l'étang. La lune lui a laissé un cadeau.", "Entre les roseaux, {c} a repêché un trésor englouti."] }
  ];
  function lieuxOuverts(profil) { return LIEUX.filter(l => (profil.joursJoues || 0) + 1 >= l.jour); }
  // Le lieu du jour : le même pour tous les tisserands (parmi les lieux ouverts). Butin doublé, et une perle au retour d'une longue expédition.
  function lieuDuJour(profil, date) {
    const ouverts = lieuxOuverts(profil), h = hasardDe('lieu-du-jour|' + date);
    return ouverts[Math.floor(h() * LIEUX.length) % ouverts.length];
  }
  const dateLocale = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function explorateurs(profil) {
    const ids = (profil.compagnons || []).includes('griffon') ? ['griffon'] : [];
    return ids.concat(profil.creatures || []).map(id => D.HEROS.concat(D.CREATURES).find(x => x.id === id)).filter(Boolean);
  }
  // Expéditions en parallèle : jusqu'à 3 créatures en route, missions de 2, 4 ou 8 heures (temps réel)
  const PLACES_EXPEDITION = 3;
  const DUREES = [
    { id: 'court', nom: 'Courte', heures: 2, n: 2, drachmes: 8, frag: 0.08 },
    { id: 'moyen', nom: 'Moyenne', heures: 4, n: 3, drachmes: 15, frag: 0.15 },
    { id: 'long', nom: 'Longue', heures: 8, n: 5, drachmes: 30, frag: 0.3 }
  ];
  // Les explorateurs : Kelos, puis chaque créature de l'Enclos (par sa fiche)
  function explorateursEnclos(profil) {
    const r = (profil.compagnons || []).includes('griffon') ? [{ uid: 'griffon', espece: 'griffon', nom: 'Kelos' }] : [];
    (profil.liens || []).forEach(l => r.push({ uid: l.uid, espece: l.espece, nom: l.surnom }));
    return r.map(x => Object.assign(x, { modele: D.HEROS.concat(D.CREATURES).find(c => c.id === x.espece) })).filter(x => x.modele);
  }
  function migrerExpeditions(profil) {
    const a = profil.activites;
    if (!a.expeditions) a.expeditions = [];
    if (a.expedition) { // ancienne expédition d'un jour : elle rentre tout de suite
      const e = a.expedition; a.expeditions.push({ id: 'ancienne', creature: e.creature, espece: e.creature, lieu: e.lieu, duree: 'long', depart: 0, fin: 0 });
      a.expedition = null;
    }
    return a.expeditions;
  }
  function partirExpedition(profil, maintenant, uid, lieuId, dureeId) {
    const ex = migrerExpeditions(profil), x = explorateursEnclos(profil).find(c => c.uid === uid), du = DUREES.find(d => d.id === dureeId);
    if (!x || !du || ex.length >= PLACES_EXPEDITION || ex.some(e => e.creature === uid)) return false;
    const vogue = lieuDuJour(profil, dateLocale(maintenant)).id === lieuId;
    ex.push({ id: maintenant.toString(36) + '-' + uid, creature: uid, espece: x.espece, nom: x.nom, lieu: lieuId, duree: dureeId, depart: maintenant, fin: maintenant + du.heures * 3600e3, vogue: vogue || undefined });
    return true;
  }
  const expeditionsPretes = (profil, maintenant) => migrerExpeditions(profil).filter(e => e.fin <= maintenant);
  function expeditionPrete(profil, date, maintenant) { return expeditionsPretes(profil, maintenant || Date.now()).length > 0; }
  function recolterExpedition(profil, date, maintenant, id) {
    const ex = migrerExpeditions(profil), k = ex.findIndex(e => e.id === id && e.fin <= (maintenant || Date.now()));
    if (k < 0) return null;
    const e = ex.splice(k, 1)[0];
    const lieu = LIEUX.find(l => l.id === e.lieu) || LIEUX[0], du = DUREES.find(d => d.id === e.duree) || DUREES[2];
    const cr = D.HEROS.concat(D.CREATURES).find(x => x.id === e.espece) || { nom: 'Ta créature', affinite: '' };
    const h = hasardDe('expedition|' + e.id + '|' + e.creature + '|' + e.lieu + '|' + (profil.pseudo || ''));
    const affine = cr.affinite === lieu.affinite;
    const n = (du.n + Math.floor(h() * 2) + (affine ? (du.n >= 5 ? 2 : 1) : 0)) * (e.vogue ? 2 : 1), materiaux = {};
    for (let i = 0; i < n; i++) { const m = lieu.butin[Math.floor(h() * lieu.butin.length)]; materiaux[m] = (materiaux[m] || 0) + 1; }
    if (e.vogue && du.id === 'long') materiaux.perle = (materiaux.perle || 0) + 1;
    // Une fois tous les talismans au niveau 3, un quart de matériaux en moins (les drachmes ne changent pas)
    if (forgeAchevee(profil)) Object.keys(materiaux).forEach(k => { materiaux[k] = Math.ceil(materiaux[k] * 0.75); });
    const fete = (feteDuJour(date) || {}).id === 'dionysies';
    if (fete) for (let i = 0; i < Math.ceil(du.n / 2); i++) { const m = lieu.butin[Math.floor(h() * lieu.butin.length)]; materiaux[m] = (materiaux[m] || 0) + 1; }
    const drachmes = du.drachmes + Math.floor(h() * du.drachmes * 0.6);
    const recit = lieu.recits[Math.floor(h() * lieu.recits.length)].replace('{c}', e.nom || cr.nom);
    profil.drachmes += drachmes; ajouterMateriaux(profil, materiaux);
    profil.activites.expeditionsFaites = (profil.activites.expeditionsFaites || 0) + 1;
    noterPenchant(profil, 'ruse', 1, date, 'expedition');
    const fragment = h() < du.frag ? donnerFragment(profil, h) : null;
    return { lieu, creature: Object.assign({}, cr, { nom: e.nom || cr.nom }), materiaux, drachmes, recit, affine, fete, fragment, duree: du, vogue: !!e.vogue };
  }

  // ====================== LE LABYRINTHE DES ÉCHOS ======================
  // Une descente de salle en salle, les PV se gardent d'une salle à l'autre, un bienfait à choisir entre deux salles.
  // On peut recommencer autant qu'on veut ; seule la meilleure profondeur du jour est récompensée (et comparée).
  const BIENFAITS = [
    { id: 'source', nom: 'Source de Déméter', emoji: '🌾', desc: 'Toute l\'équipe récupère 35 % de ses PV.', soin: 0.35 },
    { id: 'ares', nom: "Bénédiction d'Arès", emoji: '⚔️', desc: '+10 % d\'attaque pour toute la descente.', appliquer: u => { u.attaque = Math.round(u.attaque * 1.1); } },
    { id: 'hermes', nom: "Ailes d'Hermès", emoji: '🪽', desc: '+8 vitesse pour toute la descente.', appliquer: u => { u.vitesse += 8; } },
    { id: 'egide', nom: 'Égide', emoji: '🛡️', desc: '+12 % de PV max pour toute la descente (et autant de soin).', appliquer: u => { u.pvMax = Math.round(u.pvMax * 1.12); }, soinMax: 0.12 },
    { id: 'nectar', nom: 'Nectar', emoji: '🍯', desc: 'Les héros tombés reviennent avec 50 % de leurs PV.', ranime: 0.5 },
    { id: 'pythie', nom: 'Œil de la Pythie', emoji: '🧿', desc: '+6 % de critique pour toute la descente.', appliquer: u => { u.critBonus = (u.critBonus || 0) + 0.06; } }
  ];
  function salleLabyrinthe(profil, n, graine) {
    const h = hasardDe('laby|' + graine + '|' + n), vus = Object.keys(profil.codex || {}).filter(id => profil.codex[id].vu && D.ENNEMIS[id]);
    const pool = vus.filter(id => !D.ENNEMIS[id].gardien), gardiens = vus.filter(id => D.ENNEMIS[id].gardien && id !== 'hydre_eveillee');
    const base = pool.length ? pool : ['satyre', 'harpie', 'loup'].filter(id => D.ENNEMIS[id]);
    const ids = [];
    if (n % 5 === 0 && gardiens.length) ids.push(gardiens[Math.floor(h() * gardiens.length)]);
    const nb = Math.min(3, 2 + (n >= 4 ? 1 : 0)) - ids.length;
    for (let i = 0; i < nb; i++) ids.push(base[Math.floor(h() * base.length)]);
    const jour = Math.max(4, profil.joursJoues || 4) + 2 * (n - 1);
    const ennemis = P.ennemisPourJoueur({ ennemis: ids }, profil, jour).map(e => Object.assign(e, { liable: false },
      e.gardien ? { pvMax: Math.round(e.pvMax * 0.55), attaque: Math.round(e.attaque * 0.9) } : {}));
    return { n, nom: n % 5 === 0 ? 'Salle ' + n + ' : la Gardienne d\'écho' : 'Salle ' + n, ennemis };
  }
  function deuxBienfaits(n, graine) {
    const h = hasardDe('bienfait|' + graine + '|' + n), l = BIENFAITS.slice(), r = [];
    while (r.length < 2) r.push(l.splice(Math.floor(h() * l.length), 1)[0]);
    return r;
  }
  function etatLabyrinthe(profil, date) {
    const l = profil.activites.labyrinthe;
    if (!l || l.date !== date) profil.activites.labyrinthe = { date, best: 0, descentes: 0, record: (l && l.record) || 0 };
    return profil.activites.labyrinthe;
  }
  function gainsProfondeur(p) {
    return { drachmes: 8 * p + (p >= 5 ? 20 : 0) + (p >= 10 ? 40 : 0), materiaux: Object.assign({}, p >= 3 ? { airain: Math.floor(p / 3) } : {}, p >= 6 ? { eclat: Math.floor(p / 6) } : {}, p >= 10 ? { perle: 1 } : {}) };
  }
  // Fin d'une descente : récompense seulement l'amélioration du meilleur du jour
  function finLabyrinthe(profil, date, profondeur) {
    const l = etatLabyrinthe(profil, date), avant = l.best;
    l.descentes++; l.record = Math.max(l.record || 0, profondeur);
    if (profondeur <= avant) return { profondeur, best: avant, gains: null };
    l.best = profondeur;
    const g1 = gainsProfondeur(profondeur), g0 = gainsProfondeur(avant), gains = { drachmes: g1.drachmes - g0.drachmes, materiaux: {} };
    Object.keys(g1.materiaux).forEach(k => { const d = g1.materiaux[k] - (g0.materiaux[k] || 0); if (d > 0) gains.materiaux[k] = d; });
    profil.drachmes += gains.drachmes; ajouterMateriaux(profil, gains.materiaux);
    if (profondeur >= 5) noterPenchant(profil, 'honneur', 1, date, 'labyrinthe');
    // Butin : un coffre en passant la salle 5, un meilleur en passant la salle 10 (une fois par jour)
    gains.coffres = [];
    if (avant < 5 && profondeur >= 5) gains.coffres.push(coffre(profil, 'laby|' + date + '|5', { etoiles: 2 }));
    if (avant < 10 && profondeur >= 10) gains.coffres.push(coffre(profil, 'laby|' + date + '|10', { etoiles: 3, min: 2 }));
    return { profondeur, best: profondeur, gains, nouveau: true };
  }

  // ====================== LES ASTRAGALES D'HERMÈS ======================
  // Quatre osselets à quatre faces (1, 3, 4, 6). Le coup de Vénus (quatre faces différentes) bat tout ; le Chien (quatre 1) perd tout.
  const MISE = 10, PARTIES_MAX = 10;
  const FACES = [1, 3, 4, 6];
  function lancer(h) { return [0, 0, 0, 0].map(() => FACES[Math.floor(h() * 4)]); }
  function valeurCoup(c) {
    if (new Set(c).size === 4) return { nom: 'Coup de Vénus', score: 100 };
    if (c.every(x => x === 1)) return { nom: 'Le Chien', score: -1 };
    if (c.every(x => x === c[0])) return { nom: 'Quatre ' + c[0], score: 50 + c[0] };
    return { nom: c.reduce((a, b) => a + b, 0) + ' points', score: c.reduce((a, b) => a + b, 0) };
  }
  function etatAstragales(profil, date) {
    const x = profil.activites.astragales;
    if (!x || x.date !== date) profil.activites.astragales = { date, parties: 0, bilan: 0 };
    return profil.activites.astragales;
  }
  function jouerAstragales(profil, date, h) {
    const x = etatAstragales(profil, date);
    if (x.parties >= PARTIES_MAX || profil.drachmes < MISE) return null;
    h = h || Math.random;
    const toi = lancer(h), lui = lancer(h), vt = valeurCoup(toi), vh = valeurCoup(lui);
    let issue = vt.score > vh.score ? 'gagne' : vt.score < vh.score ? 'perdu' : 'egal';
    const gain = issue === 'gagne' ? (vt.score === 100 ? 3 * MISE : MISE) : issue === 'perdu' ? -MISE : 0;
    x.parties++; x.bilan += gain; profil.drachmes += gain;
    return { toi, lui, vt, vh, issue, gain, restantes: PARTIES_MAX - x.parties };
  }

  // En deux temps : on lance ses quatre osselets (la mise est engagée), on peut en relancer jusqu'à 2, puis Hermès lance les siens.
  function lancerAstragales(profil, date, h) {
    const x = etatAstragales(profil, date);
    if (x.encours) return x.encours;
    if (x.parties >= PARTIES_MAX || profil.drachmes < MISE) return null;
    profil.drachmes -= MISE; x.encours = { toi: lancer(h || Math.random) };
    return x.encours;
  }
  function finirAstragales(profil, date, relancer, h) {
    const x = etatAstragales(profil, date), e = x.encours; if (!e) return null;
    h = h || Math.random;
    const toi = e.toi.slice(); (relancer || []).slice(0, 2).forEach(i => { if (i >= 0 && i < 4) toi[i] = FACES[Math.floor(h() * FACES.length)]; });
    const lui = lancer(h), vt = valeurCoup(toi), vh = valeurCoup(lui);
    const issue = vt.score > vh.score ? 'gagne' : vt.score < vh.score ? 'perdu' : 'egal';
    const gain = issue === 'gagne' ? (vt.score === 100 ? 3 * MISE : MISE) : issue === 'perdu' ? -MISE : 0;
    profil.drachmes += MISE + gain; // la mise revient, plus le gain (ou moins la perte)
    delete x.encours; x.parties++; x.bilan += gain;
    return { avant: e.toi, toi, lui, vt, vh, issue, gain, relances: (relancer || []).slice(0, 2), restantes: PARTIES_MAX - x.parties };
  }

  // ====================== ARÈNE DES OMBRES ======================
  const LIGUES = [[0, 'Ligue de bronze', '🥉'], [100, "Ligue d'argent", '🥈'], [300, "Ligue d'or", '🥇'], [600, "Ligue de l'Olympe", '🏛️']];
  function ligue(trophees) { let l = LIGUES[0]; LIGUES.forEach(x => { if (trophees >= x[0]) l = x; }); return { min: l[0], nom: l[1], emoji: l[2] }; }
  // Équipe d'un joueur (pour toi, ou pour l'ombre d'un autre joueur) hors épreuve du Chant
  function equipeHorsChant(p) {
    const comp = p.compagnons || ['errant'];
    const equipe = {}; D.HEROS.forEach(h => { if (h.id === 'errant' || comp.includes(h.id)) equipe[h.id] = 'tout'; });
    const pseudo = { equipement: p.equipement || {}, cartes: p.cartes || {}, compagnons: comp, creature: p.creature, creatures: p.creatures || [], liens: p.liens || [], lienActif: p.lienActif || null,
      niveau: p.niveau || 1, serments: p.serments || {}, voie: p.voie, histoire: { choix: {} } };
    const unites = P.equipeDuJoueur({ equipe, gloire: false }, pseudo, 10)
      .map(u => Object.assign(u, { competences: u.competences.filter(c => c.type !== 'lier' && !c.prouesse) }));
    return appliquerTalisman(unites, p.activites || p.act);
  }
  // L'ombre d'un joueur devient une équipe ennemie pilotée par l'ordinateur
  function equipeOmbre(fiche, nom) {
    // une ombre est un peu plus faible que l'original (90 %) : tu gardes l'avantage du vivant
    return equipeHorsChant(fiche).map(u => Object.assign(u, { pvMax: Math.round(u.pvMax * 0.9), attaque: Math.round(u.attaque * 0.9), ombre: true, comportement: 'agressif', nom: u.nom + (nom ? ' (' + nom + ')' : ''),
      desc: "L'ombre d'un tisserand, telle qu'elle était à sa dernière sauvegarde.", special: 'Elle joue ses cartes comme un vrai joueur.' }));
  }
  // Les champions de l'Arène : des personnages du jeu, pour ne pas toujours affronter les mêmes ombres.
  // Deux champions par jour (les mêmes pour tous), parmi ceux déjà rencontrés dans le récit.
  const CHAMPIONS = [
    { id: 'nikias', nom: 'Nikias et les satyres de Dionysos', emoji: '🍇', jour: 4, ennemis: ['satyre', 'satyre', 'harpie'], force: 1.45, mot: "Nikias rit : « Mes satyres sont ivres, mais ils tapent fort ! »" },
    { id: 'sirenes', nom: 'Le chœur des Sirènes', emoji: '🧜‍♀️', jour: 10, ennemis: ['sirene', 'sirene', 'harpie'], force: 1.2, mot: "« Écoute notre chant, tisserand. Juste un instant. »" },
    { id: 'dryades', nom: 'Les Dryades effilochées', emoji: '🌳', jour: 6, ennemis: ['dryade', 'dryade', 'satyre'], force: 1.85, mot: "Les branches craquent : la forêt t'a reconnu." },
    { id: 'chimere', nom: 'La Chimère', emoji: '🦁', jour: 14, ennemis: ['chimere'], force: 1.9, mot: "Trois têtes, un seul appétit." },
    { id: 'lysandre', nom: 'Lysandre et ses Effilés', emoji: '✂️', jour: 21, ennemis: ['effile', 'lysandre', 'effile'], force: 0.72, mot: "« Ma Dame m'a dit de te tester. Pas de te tuer. Pas encore. »" },
    { id: 'hermes', nom: 'Les voleurs d\'Hermès', emoji: '🪽', jour: 9, ennemis: ['harpie', 'harpie', 'harpie'], force: 0.9, mot: "Hermès parie contre toi. Il parie toujours contre tout le monde." },
    { id: 'forges', nom: 'Les gardiennes des Forges', emoji: '🤖', jour: 45, ennemis: ['automate', 'salamandre', 'automate'], force: 1.4, mot: "Cédalion soupire : « Elles ne m'écoutent plus du tout. »" },
    { id: 'keres', nom: 'Les Kères d\'Atropos', emoji: '👻', jour: 35, ennemis: ['kere', 'kere', 'chien_cendre'], force: 0.75, mot: "Atropos regarde depuis les gradins. Elle ne sourit pas." }
  ];
  function championsDuJour(profil, date) {
    const ouverts = CHAMPIONS.filter(c => (profil.joursJoues || 0) >= c.jour);
    const h = hasardDe('champions|' + date), l = ouverts.slice();
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l.slice(0, 2);
  }
  // Le champion est taillé à la mesure de ton équipe (PV et attaque), puis ajusté par sa « force »
  function equipeChampion(profil, c) {
    const moi = equipeHorsChant(profil);
    const pv = moi.reduce((x, u) => x + u.pvMax, 0), atk = moi.reduce((x, u) => x + u.attaque, 0) / moi.length;
    const base = c.ennemis.map(id => JSON.parse(JSON.stringify(D.ENNEMIS[id])));
    const bpv = base.reduce((x, u) => x + u.pvMax, 0), batk = base.reduce((x, u) => x + u.attaque, 0) / base.length;
    const kpv = pv * FORCE_CHAMPION.pv * c.force / bpv, katk = atk * FORCE_CHAMPION.atk * c.force / batk;
    return base.map(u => Object.assign(u, { pvMax: Math.round(u.pvMax * kpv), attaque: Math.round(u.attaque * katk), liable: false, mortel: true, gardien: false }));
  }
  const FORCE_CHAMPION = { pv: 1.8, atk: 1.5 };
  function areneFaite(profil, date) { return profil.activites.arene.date === date; }
  function resultatArene(profil, date, adversaire, victoire) {
    const a = profil.activites.arene;
    a.date = date;
    const x = (feteDuJour(date) || {}).id === 'panathenees' ? 2 : 1;
    const delta = victoire ? 30 * x : -10;
    a.trophees = Math.max(0, (a.trophees || 0) + delta);
    a.journal = [{ date, adversaire, victoire }].concat(a.journal || []).slice(0, 10);
    const gains = { drachmes: (victoire ? 25 : 5) * x, materiaux: victoire ? { airain: x } : {}, trophees: delta };
    // Le Labyrinthe a disparu : son coffre passe à l'Arène (un par victoire, donc un par jour au plus)
    if (victoire) gains.coffres = [coffre(profil, 'arene|' + date, { etoiles: 2 })];
    profil.drachmes += gains.drachmes; ajouterMateriaux(profil, gains.materiaux);
    if (victoire) noterPenchant(profil, 'honneur', 1, date, 'arene');
    return gains;
  }

  // ====================== TITAN DE LA SEMAINE ======================
  const TITANS = [
    { id: 'talos', nom: 'Talos, le géant de bronze', emoji: '🗿', affinite: 'airain', desc: 'Le gardien de bronze de la Crète, réveillé par les fils qui se défont.',
      coup: { id: 'poing', nom: 'Poing de bronze', puissance: 44, affinite: 'airain' }, zone: { id: 'seisme', nom: 'Séisme', puissance: 30, affinite: 'roc' } },
    { id: 'charybde', nom: 'Charybde, le gouffre', emoji: '🐙', affinite: 'onde', desc: 'Le tourbillon qui avale les navires, remonté des profondeurs.',
      coup: { id: 'tentacule', nom: 'Tentacule', puissance: 42, affinite: 'onde' }, zone: { id: 'tourbillon', nom: 'Tourbillon', puissance: 30, affinite: 'onde' } },
    { id: 'typhon', nom: 'Typhon, sous l\'Etna', emoji: '🌋', affinite: 'flamme', desc: 'Le père des monstres gronde sous le volcan qui le retient.',
      coup: { id: 'lave', nom: 'Jet de lave', puissance: 44, affinite: 'flamme' }, zone: { id: 'eruption', nom: 'Éruption', puissance: 32, affinite: 'flamme' } },
    { id: 'nemee', nom: 'Le lion de Némée', emoji: '🦁', affinite: 'roc', desc: 'Sa peau ne craint aucune lame : il faut beaucoup de coups pour l\'user.',
      coup: { id: 'griffes', nom: 'Griffes', puissance: 46, affinite: 'roc' }, zone: { id: 'rugissement', nom: 'Rugissement', puissance: 28, affinite: 'vent' } },
    { id: 'ladon', nom: 'Ladon, le dragon aux cent têtes', emoji: '🐉', affinite: 'sylve', desc: 'Le gardien des pommes d\'or ne dort jamais.',
      coup: { id: 'morsure', nom: 'Morsures', puissance: 42, affinite: 'sylve' }, zone: { id: 'souffle', nom: 'Souffle venimeux', puissance: 30, affinite: 'sylve' } }
  ];
  const ACTIONS_TITAN = 12;          // actions de ton équipe par assaut
  const OBJECTIF_PAR_JOUEUR = 3000;  // dégâts à infliger en une semaine, par joueur
  const PALIERS = [
    { pct: 25, libelle: '40 drachmes, 2 airain et 1 sang de Titan', gains: { drachmes: 40, materiaux: { airain: 2 }, sang: 1 } },
    { pct: 50, libelle: '2 éclats d\'oracle, 2 laines sacrées et 1 sang de Titan', gains: { drachmes: 0, materiaux: { eclat: 2, laine: 2 }, sang: 1 } },
    { pct: 75, libelle: '70 drachmes, 1 perle de Thétis et 1 sang de Titan', gains: { drachmes: 70, materiaux: { perle: 1 }, sang: 1 } },
    { pct: 100, libelle: '1 Fil de réserve, 100 drachmes, 2 perles et 2 sangs de Titan', gains: { drachmes: 100, materiaux: { perle: 2 }, fil: 1, sang: 2 } }
  ];
  function semaine(date) { const n = joursDepuis(date), lundi = n - ((n + 3) % 7); return dateDe(lundi); } // lundi de la semaine
  function titanDeLaSemaine(date) { const n = Math.floor((joursDepuis(semaine(date))) / 7); return TITANS[((n % TITANS.length) + TITANS.length) % TITANS.length]; }
  function etatTitan(profil, date) {
    const s = semaine(date), t = profil.activites.titan;
    if (t.semaine !== s) {
      if (t.semaine && (t.degats || (t.essais || []).length)) profil.activites.titanPrec = t; // pour réclamer ses récompenses la semaine suivante
      profil.activites.titan = { semaine: s, degats: 0, essais: [], paliers: [] };
    }
    return profil.activites.titan;
  }
  function titanFait(profil, date) { return etatTitan(profil, date).essais.includes(date); }
  // total de la semaine : tes dégâts + ceux des autres joueurs (lus dans le classement)
  function totalTitan(profil, date, autres) {
    const s = semaine(date);
    const lesAutres = (autres || []).filter(x => x && x.titan && x.titan.semaine === s);
    return { total: etatTitan(profil, date).degats + lesAutres.reduce((n, x) => n + (x.titan.degats || 0), 0),
      objectif: OBJECTIF_PAR_JOUEUR * (1 + (autres || []).length), contributions: lesAutres.map(x => ({ nom: x.nom, degats: x.titan.degats })) };
  }
  function uniteTitan(date, niveau, restant, objectif) {
    const T = titanDeLaSemaine(date), m = 1 + 0.05 * ((niveau || 1) - 1);
    return { id: 'titan_' + T.id, nom: T.nom, emoji: T.emoji, affinite: T.affinite, pvMax: objectif, attaque: Math.round(30 * m), defense: 22, vitesse: 85,
      gardien: true, liable: false, titan: true, comportement: 'agressif', desc: T.desc,
      special: 'Tous les 3 tours, ' + T.zone.nom + ' frappe toute ton équipe. Ton assaut dure ' + ACTIONS_TITAN + ' actions : inflige un maximum de dégâts.',
      competences: [Object.assign({ type: 'attaque', cible: 'ennemi', poids: 'normal' }, T.coup), Object.assign({ type: 'attaque', cible: 'ennemi', zone: true, poids: 'lourd', chaque: 3 }, T.zone)],
      pvDepart: Math.max(1, restant) };
  }
  function enregistrerTitan(profil, date, degats) {
    const t = etatTitan(profil, date);
    if (!t.essais.includes(date)) { t.essais.push(date); noterPenchant(profil, 'honneur', 1, date, 'titan'); }
    t.degats += degats;
    return t;
  }
  function paliersAReclamer(profil, date, total, objectif) {
    const t = etatTitan(profil, date);
    return PALIERS.filter(p => total >= objectif * p.pct / 100 && !t.paliers.includes(p.pct));
  }
  // Tous ensemble : si chaque tisserand a fait au moins 3 assauts dans la semaine, chacun reçoit une récompense commune
  const ENSEMBLE = { assauts: 3, libelle: '1 perle de Thétis et 40 drachmes pour chacun', gains: { drachmes: 40, materiaux: { perle: 1 } } };
  function ensembleTitan(profil, date, autres) {
    const s = semaine(date), moi = etatTitan(profil, date);
    const tous = [{ nom: 'Toi', essais: (moi.essais || []).length, moi: true }].concat((autres || []).map(x => ({ nom: x.nom, essais: x.titan && x.titan.semaine === s ? (x.titan.essais || []).length : 0 })));
    return { tous, actif: tous.length > 1, ok: tous.length > 1 && tous.every(x => x.essais >= ENSEMBLE.assauts), pris: !!moi.ensemble };
  }
  function reclamerEnsemble(profil, date, autres) {
    const e = ensembleTitan(profil, date, autres); if (!e.ok || e.pris) return null;
    etatTitan(profil, date).ensemble = true;
    profil.drachmes += ENSEMBLE.gains.drachmes; ajouterMateriaux(profil, ENSEMBLE.gains.materiaux);
    return ENSEMBLE;
  }
  // Le palier le plus haut franchi par un assaut (pour prévenir les autres tisserands)
  function palierFranchi(avant, apres, objectif) {
    const p = PALIERS.filter(x => avant < objectif * x.pct / 100 && apres >= objectif * x.pct / 100).pop();
    return p ? p.pct : null;
  }
  const coffreTitan = (profil, date, pct) => pct === 50 || pct === 100 ? coffre(profil, 'titan|' + date + '|' + pct, pct === 100 ? { min: 2, etoiles: 3 } : { etoiles: 2 }) : null;
  function reclamerPalier(profil, date, pct) {
    const t = etatTitan(profil, date), p = PALIERS.find(x => x.pct === pct);
    if (!p || t.paliers.includes(pct)) return null;
    t.paliers.push(pct);
    profil.drachmes += p.gains.drachmes; ajouterMateriaux(profil, p.gains.materiaux);
    if (p.gains.fil) profil.filsReserve = Math.min(3, (profil.filsReserve || 0) + p.gains.fil);
    if (p.gains.sang) profil.sangTitan = (profil.sangTitan || 0) + p.gains.sang; // pour forger la Chimère
    if (pct === 100) profil.activites.titansVaincus = (profil.activites.titansVaincus || 0) + 1;
    // Butin : un coffre à 50 %, un coffre au moins rare quand le Titan tombe
    const c = coffreTitan(profil, date, pct);
    const fragment = pct >= 50 && pct % 50 === 0 ? donnerFragment(profil, hasardDe('titan-frag|' + date + pct)) : null;
    return Object.assign({}, p, { fragment, coffre: c });
  }


  // ====================== DÉFI COMMUN DE LA SEMAINE ======================
  // Un objectif partagé par tous les tisserands, du lundi au dimanche. Chacun réclame la récompense une fois l'objectif atteint.
  const DEFIS = [
    { id: 'etoiles', nom: 'La toile étoilée', emoji: '⭐', desc: n => `À vous tous, ${n} étoiles dans les épreuves de la semaine`, cible: nb => 14 * nb,
      mesure: rangs => rangs.reduce((n, r) => n + (r.victoire ? r.etoiles || 0 : 0), 0) },
    { id: 'parfaits', nom: 'Le fil sans nœud', emoji: '✨', desc: n => `À vous tous, ${n} épreuves parfaites (3 étoiles) cette semaine`, cible: nb => 4 * nb,
      mesure: rangs => rangs.filter(r => r.victoire && r.etoiles === 3).length },
    { id: 'victoires', nom: 'Les fileuses tiennent bon', emoji: '🧵', desc: n => `À vous tous, ${n} épreuves gagnées cette semaine`, cible: nb => 6 * nb,
      mesure: rangs => rangs.filter(r => r.victoire).length },
    { id: 'titan', nom: 'Le Titan à genoux', emoji: '🗿', desc: () => 'Faire perdre au Titan de la semaine au moins 75 % de sa vie', cible: () => 75, titan: true }
  ];
  const GAINS_DEFI = { drachmes: 60, materiaux: { perle: 1, eclat: 1 }, libelle: '60 drachmes, 1 perle et 1 éclat d\'oracle pour chacun' };
  function defiDeLaSemaine(date) { return DEFIS[Math.floor(joursDepuis(semaine(date)) / 7) % DEFIS.length]; } // chaque semaine le suivant
  function etatDefi(profil, date, autres) {
    const s = semaine(date), a = profil.activites;
    if (!a.defi || a.defi.semaine !== s) { if (a.defi && a.defi.semaine) a.defiPrec = a.defi; a.defi = { semaine: s, pris: false }; }
    return calculDefi(profil, s, autres, () => { const t = totalTitan(profil, date, autres); return Math.min(100, Math.floor(100 * t.total / t.objectif)); }, a.defi.pris);
  }
  // Les épreuves connues d'un autre tisserand : celles du classement, complétées par ses annonces dans le Corbeau
  function rangsConnus(x) {
    const parJour = {};
    (x.annonces || []).forEach(r => { parJour[r.jour] = r; });
    ((x.fiche && x.fiche.recents) || []).forEach(r => { if (!r.echo) parJour[r.jour] = r; });
    return Object.values(parJour);
  }
  // Lit une annonce « X a tissé le jour 12 · Titre · ★★☆ »
  function lireAnnonce(texte, date) {
    const m = /le jour (\d+)/.exec(texte || ''); if (!m) return null;
    const etoiles = ((texte.split('·').pop() || '').match(/★/g) || []).length;
    return { jour: +m[1], date, victoire: etoiles > 0, etoiles };
  }
  function calculDefi(profil, s, autres, pctTitan, pris) {
    const defi = defiDeLaSemaine(s), nb = 1 + (autres || []).length;
    const fin = dateDe(joursDepuis(s) + 6), dans = r => r.date && r.date >= s && r.date <= fin && !r.echo;
    let valeur, detail;
    if (defi.titan) { valeur = pctTitan(); detail = []; }
    else {
      detail = [{ nom: 'Toi', valeur: defi.mesure((profil.rangs || []).filter(dans)) }]
        .concat((autres || []).map(x => ({ nom: x.nom, valeur: defi.mesure(rangsConnus(x).filter(dans)) })));
      valeur = detail.reduce((n, x) => n + x.valeur, 0);
    }
    const cible = defi.cible(nb);
    return { defi, nom: defi.nom, emoji: defi.emoji, texte: defi.desc(cible) + '.', cible, valeur, detail, ok: valeur >= cible, pris: !!pris, unite: defi.titan ? ' %' : '' };
  }

  // ====================== RÉCOMPENSES DE LA SEMAINE DERNIÈRE ======================
  // Les paliers du Titan et le défi commun restent réclamables pendant toute la semaine suivante.
  // pctAnnonce : le palier annoncé par le Corbeau pour cette semaine-là (utile si les sauvegardes des autres ont déjà changé de semaine).
  function semainePrec(date) { return dateDe(joursDepuis(semaine(date)) - 7); }
  function recompensesPrec(profil, date, autres, pctAnnonce) {
    const sp = semainePrec(date), a = profil.activites;
    etatTitan(profil, date); etatDefi(profil, date, autres); // fait passer les semaines si besoin
    const tp = a.titanPrec && a.titanPrec.semaine === sp ? a.titanPrec : null;
    const desAutres = (autres || []).map(x => x.titan && x.titan.semaine === sp ? x.titan : x.titanPrec && x.titanPrec.semaine === sp ? x.titanPrec : null).filter(Boolean);
    const total = (tp ? tp.degats : 0) + desAutres.reduce((n, t) => n + (t.degats || 0), 0), objectif = OBJECTIF_PAR_JOUEUR * (1 + (autres || []).length);
    const pct = Math.max(Math.min(100, Math.floor(100 * total / objectif)), pctAnnonce || 0);
    const pris = (tp && tp.paliers) || [];
    // seulement si l'on a gardé la trace de sa semaine dernière (sinon on ne sait pas ce qui a déjà été réclamé)
    const paliers = tp ? PALIERS.filter(p => pct >= p.pct && !pris.includes(p.pct)) : [];
    const dp = a.defiPrec && a.defiPrec.semaine === sp ? a.defiPrec : null;
    const defi = calculDefi(profil, sp, autres, () => pct, !dp || dp.pris);
    return { semaine: sp, titan: titanDeLaSemaine(sp), pct, paliers, defi, rien: !paliers.length && !(defi.ok && !defi.pris) };
  }
  function reclamerPalierPrec(profil, date, autres, pctAnnonce, pct) {
    const r = recompensesPrec(profil, date, autres, pctAnnonce), p = r.paliers.find(x => x.pct === pct); if (!p) return null;
    const a = profil.activites;
    a.titanPrec.paliers = (a.titanPrec.paliers || []).concat(pct);
    if (pct === 100) a.titansVaincus = (a.titansVaincus || 0) + 1;
    profil.drachmes += p.gains.drachmes; ajouterMateriaux(profil, p.gains.materiaux);
    if (p.gains.fil) profil.filsReserve = Math.min(3, (profil.filsReserve || 0) + p.gains.fil);
    if (p.gains.sang) profil.sangTitan = (profil.sangTitan || 0) + p.gains.sang;
    return Object.assign({}, p, { coffre: coffreTitan(profil, 'prec|' + date, pct) });
  }
  function reclamerDefiPrec(profil, date, autres, pctAnnonce) {
    const r = recompensesPrec(profil, date, autres, pctAnnonce); if (!r.defi.ok || r.defi.pris) return null;
    profil.activites.defiPrec = { semaine: r.semaine, pris: true };
    profil.drachmes += GAINS_DEFI.drachmes; ajouterMateriaux(profil, GAINS_DEFI.materiaux);
    return GAINS_DEFI;
  }
  function reclamerDefi(profil, date, autres) {
    const e = etatDefi(profil, date, autres); if (!e.ok || e.pris) return null;
    profil.activites.defi.pris = true;
    profil.drachmes += GAINS_DEFI.drachmes; ajouterMateriaux(profil, GAINS_DEFI.materiaux);
    return GAINS_DEFI;
  }

  // ====================== PENCHANT (Honneur, Ruse, Piété) ======================
  // Les choix du Chant comptent 10 points, chaque activité 1 point : assaut sur le Titan et victoire dans l'Arène = Honneur, expédition = Ruse, bonne réponse à l'Oracle = Piété.
  const PENCHANTS = {
    honneur: { nom: 'Honneur', emoji: '🛡️', titre: "Fil d'Honneur", faveur: '+5 % PV pour toute l\'équipe' },
    ruse: { nom: 'Ruse', emoji: '🦊', titre: 'Fil de Ruse', faveur: '+5 % de critique pour toute l\'équipe' },
    piete: { nom: 'Piété', emoji: '🕯️', titre: 'Fil de Piété', faveur: '+10 % de soins' }
  };
  function scoresPenchant(profil) {
    const h = profil.histoire || {}, j = h.jauges || {}, e = h.echos || {};
    const r = {}; Object.keys(PENCHANTS).forEach(k => { r[k] = 10 * (j[k] || 0) + (e[k] || 0); }); return r;
  }
  function dominante(profil) {
    return P.departager(scoresPenchant(profil), profil.histoire);
  }
  // Renvoie le nouveau penchant s'il vient de changer (Lachésis l'annonce)
  // Une activité ne compte qu'une fois par jour (source : 'expedition', 'oracle'...), pour que les choix du récit pèsent plus que la routine
  function noterPenchant(profil, id, n, jour, source) {
    const h = profil.histoire = profil.histoire || { choix: {}, jauges: {}, sceaux: [] };
    if (jour) {
      if (!h.echosJour || h.echosJour.date !== jour) h.echosJour = { date: jour, faits: [] };
      const cle = (source || id);
      if (h.echosJour.faits.includes(cle)) return majDominante(profil);
      h.echosJour.faits.push(cle);
    }
    h.echos = h.echos || {}; h.echos[id] = (h.echos[id] || 0) + (n || 1); h.dernierPenchant = id;
    return majDominante(profil);
  }
  function majDominante(profil) {
    const avant = profil.histoire.dominante || null, d = dominante(profil);
    profil.histoire.dominante = d;
    return d !== avant ? d : null;
  }

  // ====================== FÊTES ======================
  // Tous les 9 jours, une fête de 2 jours, la même pour tous les joueurs.
  const FETES = [
    { id: 'panathenees', nom: 'Les Panathénées', emoji: '🏟️', qui: 'lachesis', desc: 'Arène : trophées, drachmes et airain doublés pour une victoire.' },
    { id: 'dionysies', nom: 'Les Dionysies', emoji: '🍇', qui: 'dionysos', desc: 'Expéditions : 3 matériaux de plus au retour.' },
    { id: 'selene', nom: 'La Nuit de Séléné', emoji: '🌙', qui: 'clotho', desc: "Oracle : récompenses doublées." }
  ];
  function feteDuJour(date) { const n = joursDepuis(date); return n % 9 < 2 ? FETES[Math.floor(n / 9) % FETES.length] : null; }
  function prochaineFete(date) { const n = joursDepuis(date); for (let i = 0; i < 10; i++) { const f = feteDuJour(dateDe(n + i)); if (f) return { fete: f, dans: i }; } return null; }

  // ====================== FRAGMENTS DE LA TAPISSERIE ======================
  const SERIES = [
    { id: 'metier', nom: 'Le Grand Métier', emoji: '📜', qui: 'clotho',
      page: "Au début, nous étions trois autour du Métier, et le Métier avait quatre fuseaux. Le quatrième n'a jamais tourné. Mère Nuit disait qu'il attendait une main qui n'était pas encore née. Je l'ai regardé longtemps, Errant. Puis un soir, j'y ai enroulé ton fil." },
    { id: 'effiles', nom: 'Les Effilés', emoji: '🧵', qui: 'lachesis',
      page: "Je mesure tout ce qui est, et je n'arrive plus à mesurer les Effilés. Leur fil n'est pas coupé : il est tiré, maille après maille, vers le bas de la tapisserie. Quelque chose, sous le Métier, tire. Les Sceaux de Maïa le retiennent. Il en reste six." },
    { id: 'atropos', nom: "Le Fil d'Atropos", emoji: '✂️', qui: 'atropos',
      page: "Ma sœur croit que je coupe par plaisir. Je coupe ce qui pourrit, avant que la pourriture ne gagne le reste. Il y a eu un Errant avant toi. Clotho ne te l'a pas dit ? Son fil aussi était sans destin. Je n'ai pas eu à le couper. Il s'est défait tout seul. Demande-toi pourquoi." }
,
    { id: 'premier', nom: 'Le premier Errant', emoji: '🗿', qui: 'clotho', apres: 'maia',
      page: "Il s'appelait Alastor. Je l'avais filé au quatrième fuseau, comme toi, un soir où le monde avait froid. Il a tenu trois Sceaux. Au quatrième, il a voulu voir ce qui tirait les fils vers le bas. Il est descendu. Quand il est remonté, il ne se souvenait plus de son nom, et Héphaïstos a effacé son visage pour que personne ne le reconnaisse. Je ne te laisserai pas descendre seul, Errant." }
  ];
  const FRAGMENTS = [
    ['metier', 1, "« ...un métier plus vaste que le ciel, et quatre fuseaux de bronze... »"],
    ['metier', 2, "« ...Clotho file, Lachésis mesure, Atropos coupe. Le quatrième fuseau reste immobile... »"],
    ['metier', 3, "« ...les fils d'or ne pendent pas : ils ont été tirés vers le bas... »"],
    ['metier', 4, "« ...une main nouvelle, née hors du destin, fera tourner le dernier fuseau... »"],
    ['effiles', 1, "« ...à Myrtos, une tisserande défaisait la nuit ce qu'elle tissait le jour... »"],
    ['effiles', 2, "« ...l'Effilé ne meurt pas : il s'oublie, et le monde l'oublie avec lui... »"],
    ['effiles', 3, "« ...sept sceaux, posés par Maïa, la plus discrète des Pléiades... »"],
    ['effiles', 4, "« ...sous l'Étang noir, le premier sceau. Sous les Monts, le deuxième... »"],
    ['atropos', 1, "« ...les ciseaux d'Atropos sont faits d'une étoile tombée... »"],
    ['atropos', 2, "« ...elle a pleuré, une fois, en coupant un fil. Personne ne sait lequel... »"],
    ['atropos', 3, "« ...un autre fil sans destin, bien avant celui de l'Errant... »"],
    ['atropos', 4, "« ...son nom a été effacé de la tapisserie. Il en reste un trou, en haut à gauche... »"],
    ['premier', 1, "« ...une statue de bronze, un glaive, et un visage effacé au burin... »"],
    ['premier', 2, "« ...il a tenu trois Sceaux, puis il a voulu savoir ce qui tirait les fils... »"],
    ['premier', 3, "« ...Héphaïstos a pleuré en tenant le burin. Il l'appelait \"mon ami\"... »"],
    ['premier', 4, "« ...celui qui descend sous le dernier Sceau ne remonte jamais tout à fait le même... »"]
  ].map(([serie, n, texte]) => ({ id: serie + n, serie, n, texte }));
  function donnerFragment(profil, h) {
    const sceaux = (profil.histoire && profil.histoire.sceaux) || [];
    const a = profil.activites, manquants = FRAGMENTS.filter(f => !(a.fragments || []).includes(f.id) && (!(SERIES.find(x => x.id === f.serie) || {}).apres || sceaux.includes(SERIES.find(x => x.id === f.serie).apres)));
    if (!manquants.length) return null;
    const f = manquants[Math.floor((typeof h === 'function' ? h() : Math.random()) * manquants.length)];
    a.fragments = (a.fragments || []).concat(f.id);
    return f;
  }
  function serieComplete(profil, id) { return FRAGMENTS.filter(f => f.serie === id).every(f => (profil.activites.fragments || []).includes(f.id)); }

  // ====================== LE MARCHAND HERMÈS ======================
  const ARTICLES = [
    { id: 'eclats', nom: "3 éclats d'oracle", emoji: '🔮', prix: 60, mat: { eclat: 3 } },
    { id: 'airain', nom: '4 airain', emoji: '⚙️', prix: 50, mat: { airain: 4 } },
    { id: 'laine', nom: '4 laines sacrées', emoji: '🧶', prix: 50, mat: { laine: 4 } },
    { id: 'olivier', nom: "4 bois d'olivier", emoji: '🪵', prix: 45, mat: { olivier: 4 } },
    { id: 'perle', nom: '1 perle de Thétis', emoji: '💎', prix: 130, mat: { perle: 1 } },
    { id: 'fil', nom: '1 Fil de réserve', emoji: '🧵', prix: 160, fil: 1 },
    { id: 'fragment', nom: 'Un fragment de tapisserie', emoji: '📜', prix: 200, fragment: true },
    { id: 'doublons', nom: '3 exemplaires d\'une de tes cartes', emoji: '🃏', prix: 70, doublons: 3 }
  ];
  function etalage(profil, date) {
    const s = semaine(date), h = hasardDe('hermes|' + s + '|' + (profil.pseudo || ''));
    const pool = ARTICLES.filter(x => (!x.fragment || FRAGMENTS.some(f => !(profil.activites.fragments || []).includes(f.id))) && !(x.fil && (profil.filsReserve || 0) >= 3)).slice();
    const choix = [];
    while (choix.length < 4 && pool.length) choix.push(pool.splice(Math.floor(h() * pool.length), 1)[0]);
    // la carte proposée par Hermès : une de tes cartes qui peut encore progresser
    const cartes = Object.keys(profil.cartes || {}).filter(id => (profil.cartes[id].niveau || 1) < 5).sort();
    const carte = cartes.length ? cartes[Math.floor(h() * cartes.length)] : null;
    return choix.filter(x => !x.doublons || carte).map(x => Object.assign({}, x, x.doublons ? { carte } : {}));
  }
  function etatMarchand(profil, date) {
    const s = semaine(date), m = profil.activites.marchand;
    if (!m || m.semaine !== s) profil.activites.marchand = { semaine: s, achats: [], vu: false };
    return profil.activites.marchand;
  }
  function marchandNeuf(profil, date) { return !etatMarchand(profil, date).vu; }
  // Hermès rachète les matériaux en trop (lot de 5, ou 1 perle), jusqu'à 150 drachmes par jour
  const RACHAT = { airain: 10, olivier: 10, laine: 10, eclat: 25, perle: 15 }; // drachmes pour un lot
  const LOT_RACHAT = { airain: 5, olivier: 5, laine: 5, eclat: 5, perle: 1 }, RACHAT_MAX = 150;
  function rachatDuJour(profil, date) { const a = profil.activites; if (!a.rachat || a.rachat.date !== date) a.rachat = { date, total: 0 }; return a.rachat; }
  function revendre(profil, date, mat) {
    const r = rachatDuJour(profil, date), n = LOT_RACHAT[mat], prix = RACHAT[mat];
    if (!n || (profil.activites.materiaux[mat] || 0) < n || r.total + prix > RACHAT_MAX) return null;
    profil.activites.materiaux[mat] -= n; profil.drachmes += prix; r.total += prix;
    return { mat, n, prix, reste: RACHAT_MAX - r.total };
  }
  function acheter(profil, date, id) {
    const m = etatMarchand(profil, date), art = etalage(profil, date).find(x => x.id === id);
    if (!art || m.achats.includes(id) || profil.drachmes < art.prix) return null;
    profil.drachmes -= art.prix; m.achats.push(id);
    profil.activites.achatsTotal = (profil.activites.achatsTotal || 0) + 1;
    const r = { article: art };
    if (art.mat) ajouterMateriaux(profil, art.mat);
    if (art.fil) profil.filsReserve = Math.min(3, (profil.filsReserve || 0) + art.fil);
    if (art.fragment) r.fragment = donnerFragment(profil);
    if (art.doublons && profil.cartes[art.carte]) profil.cartes[art.carte].doublons = (profil.cartes[art.carte].doublons || 0) + art.doublons;
    return r;
  }

  // ====================== HAUTS FAITS ======================
  const HAUTS_FAITS = [
    { id: 'premier', nom: 'Premier rang', titre: 'Apprenti tisserand', desc: 'Tisser son premier rang.', test: p => p.joursJoues >= 1 },
    { id: 'semaine', nom: 'Une semaine de fil', titre: 'Fil tenace', desc: 'Jouer 7 jours d\'affilée.', test: p => ((p.serie || {}).jours || 0) >= 7 },
    { id: 'parfaits', nom: "Main d'or", titre: "Main d'or", desc: 'Obtenir 5 rangs parfaits (3 étoiles).', test: p => (p.rangs || []).filter(r => r.victoire && r.etoiles === 3 && !r.echo).length >= 5 },
    { id: 'especes', nom: 'Ami des bêtes', titre: 'Ami des bêtes', desc: 'Lier 3 espèces différentes.', test: p => (p.creatures || []).length >= 3 },
    { id: 'enclos', nom: "Gardien de l'Enclos", titre: "Gardien de l'Enclos", desc: "Remplir les 10 places de l'Enclos.", test: p => (p.liens || []).length >= 10 },
    { id: 'oracle', nom: 'Voix de Delphes', titre: 'Voix de Delphes', desc: "10 bonnes réponses à l'Oracle.", test: p => (p.activites.oracle.justes || 0) >= 10 },
    { id: 'arene', nom: "Champion d'or", titre: "Champion d'or", desc: "Atteindre la Ligue d'or dans l'Arène (300 trophées).", test: p => (p.activites.arene.trophees || 0) >= 300 },
    { id: 'titan', nom: 'Tueur de Titans', titre: 'Tueur de Titans', desc: "Atteindre 100 % contre un Titan de la semaine.", test: p => (p.activites.titansVaincus || 0) >= 1 },
    { id: 'forge', nom: "Disciple d'Héphaïstos", titre: "Disciple d'Héphaïstos", desc: 'Forger un talisman au niveau 3.', test: p => Object.values(p.activites.talismans || {}).some(n => n >= 3) },
    { id: 'voyageur', nom: 'Grand voyageur', titre: 'Grand voyageur', desc: '10 expéditions.', test: p => (p.activites.expeditionsFaites || 0) >= 10 },
    { id: 'hermes', nom: "Ami d'Hermès", titre: "Ami d'Hermès", desc: '5 achats chez le Marchand.', test: p => (p.activites.achatsTotal || 0) >= 5 },
    { id: 'fragments', nom: 'Lecteur de fils', titre: 'Lecteur de fils', desc: 'Compléter une série de fragments.', test: p => SERIES.some(s => FRAGMENTS.filter(f => f.serie === s.id).every(f => (p.activites.fragments || []).includes(f.id))) },
    { id: 'penchant', nom: 'Un fil qui penche', titre: null, desc: 'Avoir un penchant affirmé (Honneur, Ruse ou Piété).', test: p => !!(p.histoire && p.histoire.dominante) },
    { id: 'hydre', nom: "Vainqueur de l'Hydre", titre: "Vainqueur de l'Hydre", desc: 'Achever le Chant I.', test: p => ((p.histoire || {}).sceaux || []).includes('maia') },
    { id: 'campe', nom: 'Briseur de chaînes', titre: 'Briseur de chaînes', desc: 'Achever le Chant II : vaincre Campé, la Geôlière.', test: p => ((p.histoire || {}).sceaux || []).includes('campe') },
    { id: 'forge', nom: "Ami d'Héphaïstos", titre: "Ami d'Héphaïstos", desc: 'Lier une créature des Forges (Salamandre, Chien de cendre ou Automate).', test: p => (p.liens || []).some(l => ['salamandre', 'chien_cendre', 'automate'].includes(l.espece)) }
  ];
  function verifierHautsFaits(profil, date) {
    const a = profil.activites; a.hautsFaits = a.hautsFaits || {};
    const neufs = HAUTS_FAITS.filter(h => !a.hautsFaits[h.id] && (() => { try { return h.test(profil); } catch (e) { return false; } })());
    neufs.forEach(h => { a.hautsFaits[h.id] = date; });
    return neufs;
  }
  // Titres que le joueur peut porter : ceux de ses hauts faits, plus celui de son penchant
  function titresDisponibles(profil) {
    const a = profil.activites, t = HAUTS_FAITS.filter(h => h.titre && (a.hautsFaits || {})[h.id]).map(h => ({ id: h.id, nom: h.titre }));
    const d = profil.histoire && profil.histoire.dominante;
    if (d) t.push({ id: 'penchant_' + d, nom: PENCHANTS[d].titre });
    return t;
  }
  function nomTitre(id) {
    if (!id) return null;
    if (id.indexOf('penchant_') === 0) return (PENCHANTS[id.slice(9)] || {}).titre || null;
    const h = HAUTS_FAITS.find(x => x.id === id); return h ? h.titre : null;
  }

  // Combien d'activités attendent le joueur aujourd'hui (pour la pastille de l'onglet)
  function enAttente(profil, date) {
    let n = 0;
    if (debloquee(profil, 'oracle') && !oracleFait(profil, date)) n++;
    if (debloquee(profil, 'arene') && !areneFaite(profil, date)) n++;
    if (debloquee(profil, 'expedition') && (expeditionPrete(profil, date) || migrerExpeditions(profil).length < Math.min(PLACES_EXPEDITION, explorateursEnclos(profil).length))) n++;
    if (debloquee(profil, 'titan') && !titanFait(profil, date) && !(etatTitan(profil, date).paliers || []).includes(100)) n++;
    if (debloquee(profil, 'forge') && TALISMANS.some(t => peutForger(profil, t.id))) n++;
    if (debloquee(profil, 'marchand') && marchandNeuf(profil, date)) n++;
    return n;
  }

  const Activites = {
    DEBLOCAGE, NOMS, MATERIAUX, QUESTIONS, TALISMANS, LIEUX, TITANS, LIGUES, PALIERS, ACTIONS_TITAN, OBJECTIF_PAR_JOUEUR,
    initialiser, debloquee, ajouterMateriaux, joursDepuis,
    oracleDuJour, oracleFait, repondreOracle,
    HUILE, AIGUISER, payer, forgeAchevee, migrerButin, chantDe,
    TRANSMUTATIONS, AFFUTAGE, transmuter, affutagesRestants, affuter, COLIS_DRACHMES_MAX, preparerColis, annulerColis, colisRecu, recevoirColis,
    lireAnnonce, rangsConnus,
    DEFIS, GAINS_DEFI, defiDeLaSemaine, etatDefi, reclamerDefi, semainePrec, recompensesPrec, reclamerPalierPrec, reclamerDefiPrec,
    CHAMPIONS, championsDuJour, equipeChampion, FORCE_CHAMPION,
    talisman, coutForge, peutForger, forger, appliquerTalisman, PORTEURS, portesDe, porteursDe, porter, migrerPortes,
    lieuxOuverts, lieuDuJour, explorateurs, explorateursEnclos, migrerExpeditions, partirExpedition, expeditionPrete, expeditionsPretes, recolterExpedition, DUREES, PLACES_EXPEDITION,
    BIENFAITS, salleLabyrinthe, deuxBienfaits, etatLabyrinthe, finLabyrinthe, gainsProfondeur,
    MISE, PARTIES_MAX, lancerAstragales, finirAstragales, valeurCoup, etatAstragales, jouerAstragales,
    ligue, equipeHorsChant, equipeOmbre, areneFaite, resultatArene,
    semaine, titanDeLaSemaine, etatTitan, titanFait, totalTitan, uniteTitan, ENSEMBLE, ensembleTitan, reclamerEnsemble, palierFranchi, enregistrerTitan, paliersAReclamer, reclamerPalier,
    enAttente,
    PENCHANTS, scoresPenchant, dominante, noterPenchant, majDominante,
    FETES, feteDuJour, prochaineFete,
    SERIES, FRAGMENTS, donnerFragment, serieComplete,
    ARTICLES, etalage, etatMarchand, marchandNeuf, acheter, RACHAT, LOT_RACHAT, RACHAT_MAX, rachatDuJour, revendre,
    HAUTS_FAITS, verifierHautsFaits, titresDisponibles, nomTitre
  };
  if (node) module.exports = Activites; else racine.Activites = Activites;
})(typeof window !== 'undefined' ? window : this);
