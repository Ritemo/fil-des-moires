/* Le Fil des Moires : contenu de la phase 0 (héros, ennemis, épreuve, conseils de Clotho). */
(function (racine) {
  'use strict';

  const garde = { id: 'garde', art: '🛡️', nom: 'Garde', type: 'garde', cible: 'autreAllie', cout: 0, poids: 'leger', affinite: 'airain',
    desc: "Protège un allié jusqu'à ton prochain tour : tu encaisses à sa place la moitié du coup." };

  const HEROS = [
    {
      id: 'errant', nom: "L'Errant", emoji: '🧔🏻', role: 'Hoplite', affinite: 'airain',
      bio: "Un mortel sans nom, éveillé dans une clairière avec un glaive trop beau pour un vagabond. Son fil est vierge : Atropos ne peut pas le voir.",
      pvMax: 170, attaque: 30, defense: 20, vitesse: 100, energieDepart: 2,
      competences: [
        { id: 'frappe', art: '🗡️', nom: 'Frappe', type: 'attaque', cible: 'ennemi', puissance: 40, cout: 0, poids: 'normal', affinite: 'airain', desc: 'Un coup de glaive simple.' },
        { id: 'torche', art: '🔥', nom: 'Coup de torche', type: 'attaque', cible: 'ennemi', puissance: 34, cout: 1, poids: 'normal', affinite: 'flamme', brulure: { tours: 2, degats: 8 }, desc: 'Flamme. Brûle la cible 2 tours. Cautérise les plaies de l\'Hydre.' },
        { id: 'charge', art: '🐂', nom: 'Charge lourde', type: 'attaque', cible: 'ennemi', puissance: 72, cout: 2, poids: 'lourd', affinite: 'roc', etourdit: 0.3, desc: 'Roc, fort contre la Foudre. Lourd : frappe fort mais te recule dans la file. 30 % d\'étourdir.' },
        { id: 'ares', art: '⚔️', nom: "Colère d'Arès", type: 'attaque', cible: 'ennemi', puissance: 115, cout: 3, poids: 'lourd', affinite: 'airain', desc: 'Le coup le plus puissant de l\'Errant. Brise la garde : la défense de la cible baisse de 40 % pendant 2 tours.', briseGarde: { tours: 2 } },
        { id: 'pommeau', art: '🔨', nom: 'Coup de pommeau', type: 'attaque', cible: 'ennemi', puissance: 22, cout: 0, poids: 'leger', affinite: 'airain', etourdit: 0.5, desc: 'Léger. 50 % d\'étourdir la cible.' },
        { id: 'ralliement', art: '📯', nom: 'Cri de ralliement', type: 'ralliement', cible: 'aucune', zone: true, puissance: 20, gloire: 25, cout: 2, poids: 'normal', affinite: 'airain', desc: '+25 Gloire et environ 20 PV pour toute l\'équipe.' },
        { id: 'mur', art: '🛡️', nom: 'Mur de boucliers', voie: 'hoplite', type: 'bouclier', cible: 'aucune', zone: true, cout: 2, poids: 'leger', affinite: 'airain', desc: 'Léger. Toute l\'équipe prend moitié moins de dégâts au prochain coup reçu.' },
        { id: 'coupbouclier', art: '🔰', nom: 'Coup de bouclier', voie: 'hoplite', type: 'attaque', cible: 'ennemi', puissance: 34, cout: 1, poids: 'normal', affinite: 'roc', etourdit: 0.6, desc: '60 % d\'étourdir la cible.' },
        { id: 'fleche', art: '🏹', nom: "Flèche d'Artémis", voie: 'chasseur', type: 'attaque', cible: 'ennemi', puissance: 46, cout: 1, poids: 'leger', affinite: 'sylve', critique: 0.5, desc: 'Sylve, légère. 50 % de coup critique.' },
        { id: 'pluie', art: '🌧️', nom: 'Pluie de flèches', voie: 'chasseur', type: 'attaque', cible: 'ennemi', zone: true, puissance: 30, cout: 2, poids: 'normal', affinite: 'vent', desc: 'Vent. Touche tous les ennemis.' },
        { id: 'lameombre', art: '🌑', nom: "Lame d'ombre", voie: 'mystique', type: 'attaque', cible: 'ennemi', puissance: 54, cout: 1, poids: 'normal', affinite: 'ombre', desc: 'Ombre, forte contre la Lumière.' },
        { id: 'benediction', art: '🕊️', nom: 'Bénédiction', voie: 'mystique', type: 'benediction', cible: 'allie', puissance: 36, cout: 2, poids: 'normal', affinite: 'lumiere', desc: 'Soigne un allié (environ 36 PV) et rend son prochain coup critique.' },
        { id: 'marteau', art: '🔨', nom: 'Marteau-tonnerre', secret: true, type: 'attaque', cible: 'ennemi', puissance: 64, cout: 2, poids: 'normal', affinite: 'foudre', etourdit: 0.3, desc: 'Foudre. Le marteau volé à Brontès : frappe fort, 30 % d\'étourdir.' },
        garde,
        { id: 'prouesse', art: '🏛️', nom: 'Phalange des Moires', type: 'attaque', cible: 'ennemi', zone: true, puissance: 85, cout: 0, poids: 'normal', affinite: 'airain', prouesse: true, desc: 'Prouesse (Gloire pleine) : toute l\'équipe frappe tous les ennemis.' }
      ]
    },
    {
      id: 'phaena', nom: 'Phaéna', emoji: '🧝🏻‍♀️', role: 'Oracle', affinite: 'lumiere',
      titre: "l'oracle aux yeux d'or",
      bio: "Elle voit le fil de chaque être, sauf le tien. Elle a quitté le sanctuaire d'Apollon quand ses visions ont commencé à se contredire. Derrière toi, dit-elle, il y a un nœud.",
      apport: "Elle soigne, protège et manipule la File : avec son Présage, un allié rejoue juste après elle.",
      pvMax: 115, attaque: 27, defense: 14, vitesse: 115, energieDepart: 2,
      competences: [
        { id: 'rayon', art: '☀️', nom: 'Rayon', type: 'attaque', cible: 'ennemi', puissance: 36, cout: 0, poids: 'normal', affinite: 'lumiere', desc: 'Lumière. Fort contre l\'Ombre.' },
        { id: 'ronces', art: '🌿', nom: 'Ronces de Déméter', type: 'attaque', cible: 'ennemi', puissance: 46, cout: 2, poids: 'normal', affinite: 'sylve', recul: 40, desc: 'Sylve, fort contre l\'Onde. Empoisonne (3 tours) et recule la cible dans la file.', poison: { tours: 3, part: 0.2 } },
        { id: 'soin', art: '🍯', nom: 'Baume de Déméter', type: 'soin', cible: 'allie', puissance: 48, cout: 2, poids: 'normal', affinite: 'sylve', desc: 'Rend environ 48 PV à un allié, puis 5 % par tour pendant 2 tours.', regen: { tours: 2, pct: 0.05 } },
        { id: 'aube', art: '🌅', nom: "Aube d'Apollon", type: 'soin', cible: 'allie', zone: true, puissance: 30, cout: 3, poids: 'normal', affinite: 'lumiere', desc: 'Soigne toute l\'équipe (environ 30 PV chacun).' },
        { id: 'oeil', art: '👁️', nom: "Œil d'Apollon", type: 'oeil', cible: 'autreAllie', cout: 1, poids: 'leger', affinite: 'lumiere', desc: 'Léger. Le prochain coup de l\'allié choisi sera critique.' },
        { id: 'presage', art: '🔮', nom: 'Présage', type: 'presage', cible: 'autreAllie', cout: 2, poids: 'leger', affinite: 'lumiere', desc: 'Léger. L\'allié choisi joue juste après toi.' },
        garde
      ]
    },
    {
      id: 'griffon', nom: 'Kelos', emoji: '🦅', role: 'Griffon d\'orage', affinite: 'foudre',
      titre: "le griffon d'orage",
      bio: "Un griffon à demi effiloché, que tu as trouvé pris dans les ronces au bord de l'Étang. Tu as noué ton fil au sien : il ne te quittera plus. Il ne parle pas, mais ses plumes disent tout.",
      apport: "Très rapide, il frappe souvent avec des attaques légères, et foudroie les créatures du Vent.",
      pvMax: 125, attaque: 32, defense: 15, vitesse: 130, energieDepart: 2,
      competences: [
        { id: 'serres', art: '🦅', nom: 'Serres', type: 'attaque', cible: 'ennemi', puissance: 30, cout: 0, poids: 'leger', affinite: 'vent', desc: 'Vent, fort contre le Roc. Léger : tu rejoues vite.' },
        { id: 'eclair', art: '⚡', nom: 'Éclair', type: 'attaque', cible: 'ennemi', puissance: 52, cout: 2, poids: 'normal', affinite: 'foudre', desc: 'Foudre, fort contre le Vent.' },
        { id: 'cri', art: '📢', nom: 'Cri perçant', type: 'attaque', cible: 'ennemi', puissance: 20, cout: 0, poids: 'leger', affinite: 'airain', recul: 50, desc: 'Léger. Fait reculer la cible dans la File et l\'affaiblit (-25 % d\'attaque, 2 tours).', affaiblit: { tours: 2 } },
        { id: 'rafale', art: '🌪️', nom: 'Rafale', type: 'attaque', cible: 'ennemi', zone: true, puissance: 34, cout: 3, poids: 'normal', affinite: 'vent', desc: 'Vent. Touche tous les ennemis.' },
        { id: 'pique', art: '🌩️', nom: 'Piqué orageux', type: 'attaque', cible: 'ennemi', puissance: 88, cout: 3, poids: 'lourd', affinite: 'foudre', desc: 'Lourd : un plongeon dévastateur.' },
        garde
      ]
    }
  ];

  const ENNEMIS = {
    satyre: {
      id: 'satyre', nom: 'Satyre ivre', emoji: '🐐', affinite: 'sylve', pvMax: 130, attaque: 27, defense: 14, vitesse: 105,
      comportement: 'aleatoire',
      desc: "Un fêtard des bois, plus dangereux qu'il n'en a l'air. Il frappe au hasard.",
      special: 'Tous les 3 tours, Flûte de Pan : touche toute ton équipe (annoncée par ⚠️).',
      competences: [
        { id: 'coupcorne', nom: 'Coup de corne', type: 'attaque', cible: 'ennemi', puissance: 32, poids: 'normal', affinite: 'airain' },
        { id: 'flute', nom: 'Flûte de Pan', type: 'attaque', cible: 'ennemi', zone: true, puissance: 18, poids: 'normal', affinite: 'sylve', chaque: 3, affaiblit: { tours: 2 } }
      ]
    },
    harpie: {
      id: 'harpie', nom: 'Harpie', emoji: '🦇', affinite: 'vent', pvMax: 100, attaque: 25, defense: 10, vitesse: 135,
      comportement: 'agressif',
      desc: 'Rapide et cruelle, elle vise toujours le plus faible de ton équipe.',
      special: 'Très rapide : elle joue souvent. Cible en priorité le héros qui a le moins de PV.',
      role: 'saboteur',
      competences: [
        { id: 'griffes', nom: 'Griffes', type: 'attaque', cible: 'ennemi', puissance: 28, poids: 'leger', affinite: 'airain', voleEnergie: 1 },
        { id: 'bourrasque', nom: 'Bourrasque', type: 'attaque', cible: 'ennemi', puissance: 38, poids: 'normal', affinite: 'vent' }
      ]
    },
    sirene: {
      id: 'sirene', nom: 'Sirène des récifs', emoji: '🧜‍♀️', affinite: 'onde', pvMax: 105, attaque: 26, defense: 12, vitesse: 120,
      comportement: 'aleatoire',
      desc: "Elle chantait pour noyer les marins. L'Effilochage a rendu son chant fou.",
      special: "Tous les 3 tours, son Chant touche toute l'équipe et peut étourdir (25 %).",
      competences: [
        { id: 'griffe', nom: 'Griffe', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'normal', affinite: 'airain' },
        { id: 'vague', nom: 'Vague', type: 'attaque', cible: 'ennemi', puissance: 36, poids: 'normal', affinite: 'onde' },
        { id: 'chant', nom: 'Chant des abysses', type: 'attaque', cible: 'ennemi', zone: true, puissance: 16, etourdit: 0.25, poids: 'normal', affinite: 'onde', chaque: 3 }
      ]
    },
    cyclope: {
      id: 'cyclope', nom: 'Cyclope des Monts', emoji: '👹', affinite: 'roc', pvMax: 1000, attaque: 54, defense: 24, vitesse: 85,
      mecanique: 'cyclope', comportement: 'agressif', gardien: true,
      desc: "Un géant à l'œil unique, geôlier oublié d'une prison de pierre.",
      special: "Lent mais très fort. Un coup de Lumière l'aveugle : sa prochaine attaque a de grandes chances de rater. Tous les 3 tours : Séisme sur toute l'équipe.",
      phase2: { rage: true, bouclier: true, texte: "Le Cyclope arrache un pan de montagne et s'en fait un bouclier." },
      competences: [
        { id: 'massue', nom: 'Massue', type: 'attaque', cible: 'ennemi', puissance: 44, poids: 'lourd', affinite: 'airain', briseGarde: { tours: 2 } },
        { id: 'rocher', nom: 'Jet de rocher', type: 'attaque', cible: 'ennemi', puissance: 38, poids: 'normal', affinite: 'roc' },
        { id: 'seisme', nom: 'Séisme', type: 'attaque', cible: 'ennemi', zone: true, puissance: 40, poids: 'lourd', affinite: 'roc', chaque: 3 }
      ]
    },
    chimere: {
      id: 'chimere', nom: 'Chimère', emoji: '🦁', affinite: 'flamme', pvMax: 880, attaque: 44, defense: 18, vitesse: 115,
      comportement: 'aleatoire', gardien: true,
      desc: "Lion, chèvre et serpent à la fois. Trois têtes, trois colères.",
      special: "Ses Crocs frappent deux fois de suite. Tous les 3 tours, son Souffle brûle toute l'équipe.",
      phase2: { rage: true, texte: 'Les trois gueules de la Chimère crachent ensemble.' },
      competences: [
        { id: 'crocs', nom: 'Crocs jumeaux', type: 'attaque', cible: 'ennemi', puissance: 22, coups: 2, poids: 'normal', affinite: 'airain' },
        { id: 'cornes', nom: 'Cornes de chèvre', type: 'attaque', cible: 'ennemi', puissance: 34, poids: 'normal', affinite: 'flamme' },
        { id: 'souffle', nom: 'Souffle ardent', type: 'attaque', cible: 'ennemi', zone: true, puissance: 30, brulure: { tours: 2, degats: 7 }, poids: 'lourd', affinite: 'flamme', chaque: 3 }
      ]
    },
    hydre: {
      id: 'hydre', nom: "Hydre de l'Étang", emoji: '🐉', affinite: 'onde', pvMax: 560, attaque: 31, defense: 20, vitesse: 90,
      mecanique: 'hydre', tetes: 1, tetesMax: 4, comportement: 'aleatoire', gardien: true,
      desc: "La gardienne de l'étang. On dit qu'elle ne meurt pas comme les autres bêtes.",
      special: "Chaque coup de 30 dégâts ou plus qui n'est pas de Flamme fait repousser une tête (max 4). Chaque tête = une morsure de plus par tour. Un coup de Flamme cautérise : plus de repousse pendant 2 de ses tours. Tous les 3 tours : Déluge sur toute l'équipe.",
      phase2: { regen: 0.04, texte: 'Les plaies de l\'Hydre se referment toutes seules.' },
      competences: [
        { id: 'morsure', nom: 'Morsure', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'normal', affinite: 'airain', poison: { tours: 3, part: 0.2 } },
        { id: 'jet', nom: "Jet d'eau", type: 'attaque', cible: 'ennemi', puissance: 36, poids: 'normal', affinite: 'onde' },
        { id: 'deluge', nom: 'Déluge', type: 'attaque', cible: 'ennemi', zone: true, puissance: 44, poids: 'lourd', affinite: 'onde', chaque: 3 }
      ]
    },
    // ---------- Chant I : les Vals d'Aelwen ----------
    dryade: {
      id: 'dryade', nom: 'Dryade effilochée', emoji: '🧚‍♀️', affinite: 'sylve', pvMax: 115, attaque: 24, defense: 14, vitesse: 100,
      comportement: 'aleatoire',
      desc: "Gardienne d'un arbre, elle ne reconnaît plus personne. Sa sève est devenue grise.",
      special: 'Tous les 3 tours, Sève grise : soigne un de ses alliés (ou elle-même). Abats-la en premier.',
      competences: [
        { id: 'branche', nom: 'Coup de branche', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'normal', affinite: 'airain' },
        { id: 'epines', nom: 'Épines', type: 'attaque', cible: 'ennemi', puissance: 34, poids: 'normal', affinite: 'sylve' },
        { id: 'sevegrise', nom: 'Sève grise', type: 'soin', cible: 'allie', puissance: 40, poids: 'normal', affinite: 'sylve', chaque: 3 }
      ]
    },
    effile: {
      id: 'effile', nom: 'Effilé', emoji: '🥷', affinite: 'ombre', pvMax: 115, attaque: 25, defense: 13, vitesse: 112,
      comportement: 'agressif', mortel: true,
      desc: "Un fidèle d'Atropos. Il s'est coupé ses propres souvenirs et sourit comme quelqu'un qui n'a plus peur de rien.",
      special: "Son Coupe-souvenir peut te faire oublier ton prochain tour (25 %). C'est un mortel : on ne lie pas un fil humain.",
      role: 'saboteur',
      competences: [
        { id: 'dague', nom: 'Dague grise', type: 'attaque', cible: 'ennemi', puissance: 28, poids: 'leger', affinite: 'airain' },
        { id: 'coupesouvenir', nom: 'Coupe-souvenir', type: 'attaque', cible: 'ennemi', puissance: 26, etourdit: 0.25, poids: 'normal', affinite: 'ombre', voleEnergie: 1 }
      ]
    },
    sanglier: {
      id: 'sanglier', nom: "Sanglier d'Érymanthe", emoji: '🐗', affinite: 'roc', pvMax: 900, attaque: 50, defense: 26, vitesse: 95,
      comportement: 'aleatoire', gardien: true,
      desc: "Une bête de légende, aux défenses de pierre. L'Effilochage l'a rendue folle de rage.",
      special: "Roc : la Foudre glisse sur lui, le Vent l'ébranle. Tous les 3 tours, Piétinement sur toute l'équipe.",
      phase2: { rage: true, texte: 'Le Sanglier gratte la terre et fonce, fou de rage.' },
      competences: [
        { id: 'defenses', nom: 'Défenses', type: 'attaque', cible: 'ennemi', puissance: 40, poids: 'normal', affinite: 'airain' },
        { id: 'charge_s', nom: 'Charge de pierre', type: 'attaque', cible: 'ennemi', puissance: 56, poids: 'lourd', affinite: 'roc' },
        { id: 'pietinement', nom: 'Piétinement', type: 'attaque', cible: 'ennemi', zone: true, puissance: 38, poids: 'lourd', affinite: 'roc', chaque: 3 }
      ]
    },
    lysandre: {
      id: 'lysandre', nom: 'Lysandre la Coupeuse', emoji: '✂️', affinite: 'ombre', pvMax: 720, attaque: 42, defense: 20, vitesse: 118,
      comportement: 'agressif', gardien: true, mortel: true,
      desc: "La prêtresse des Effilés. Elle s'est coupé tous ses souvenirs, sauf sa promesse à Atropos.",
      special: "Ombre : la Lumière la blesse. Ses Ciseaux frappent deux fois. Tous les 3 tours, Grande Coupe sur toute l'équipe (20 % d'oublier son tour).",
      phase2: { bouclier: true, texte: 'Lysandre se coupe un souvenir de plus : plus rien ne la retient.' },
      competences: [
        { id: 'ciseaux', nom: 'Ciseaux', type: 'attaque', cible: 'ennemi', puissance: 22, coups: 2, poids: 'normal', affinite: 'ombre' },
        { id: 'oubli', nom: 'Oubli', type: 'attaque', cible: 'ennemi', puissance: 30, etourdit: 0.3, poids: 'normal', affinite: 'ombre' },
        { id: 'grandecoupe', nom: 'Grande Coupe', type: 'attaque', cible: 'ennemi', zone: true, puissance: 32, etourdit: 0.2, poids: 'lourd', affinite: 'ombre', chaque: 3 }
      ]
    },
    hydre_eveillee: {
      id: 'hydre_eveillee', nom: "L'Hydre éveillée", emoji: '🐲', affinite: 'onde', pvMax: 600, attaque: 31, defense: 22, vitesse: 92,
      mecanique: 'hydre', tetes: 1, tetesMax: 5, comportement: 'aleatoire', gardien: true,
      desc: "Mille ans qu'elle garde la pierre d'étoile sous l'étang. Cette fois, elle ne replongera pas.",
      special: "Comme l'Hydre de l'Étang, en plus terrible : jusqu'à 5 têtes au lieu de 4. Chaque coup de 30 ou plus qui n'est pas de Flamme fait repousser une tête. La Flamme cautérise. Tous les 3 tours : Déluge sur toute l'équipe.",
      phase2: { regen: 0.04, rage: true, texte: 'L\'Hydre se dresse de toutes ses têtes, et ses plaies se referment.' },
      competences: [
        { id: 'morsure', nom: 'Morsure', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'normal', affinite: 'airain', poison: { tours: 3, part: 0.2 } },
        { id: 'jet', nom: "Jet d'eau", type: 'attaque', cible: 'ennemi', puissance: 38, poids: 'normal', affinite: 'onde' },
        { id: 'deluge', nom: 'Déluge', type: 'attaque', cible: 'ennemi', zone: true, puissance: 46, poids: 'lourd', affinite: 'onde', chaque: 3 }
      ]
    },
    // ---------- Chant II : la Forge sous la Montagne ----------
    salamandre: {
      id: 'salamandre', nom: 'Salamandre des braises', emoji: '🦎', affinite: 'flamme', pvMax: 135, attaque: 28, defense: 14, vitesse: 108,
      comportement: 'aleatoire',
      desc: "Elle vivait dans le foyer d'Héphaïstos. Depuis que la Forge déborde, elle brûle tout ce qu'elle touche.",
      special: "Sa Langue de feu brûle 2 tours. Tous les 3 tours, Gerbe d'étincelles sur toute l'équipe. L'Onde l'éteint.",
      competences: [
        { id: 'queue_s', nom: 'Coup de queue', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'normal', affinite: 'airain' },
        { id: 'langue', nom: 'Langue de feu', type: 'attaque', cible: 'ennemi', puissance: 30, brulure: { tours: 2, degats: 7 }, poids: 'normal', affinite: 'flamme' },
        { id: 'gerbe', nom: "Gerbe d'étincelles", type: 'attaque', cible: 'ennemi', zone: true, puissance: 18, poids: 'normal', affinite: 'flamme', chaque: 3 }
      ]
    },
    chien_cendre: {
      id: 'chien_cendre', nom: 'Chien de cendre', emoji: '🐕', affinite: 'ombre', pvMax: 120, attaque: 29, defense: 11, vitesse: 138,
      comportement: 'agressif',
      desc: "Un chien de garde des Forges, fait de suie et de braise froide. Il chasse en meute et ne lâche jamais.",
      special: "Très rapide, il vise le plus faible. Sa Morsure sombre frappe deux fois. La Lumière le dissipe.",
      competences: [
        { id: 'croc_c', nom: 'Croc de braise', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'leger', affinite: 'flamme' },
        { id: 'morsure_c', nom: 'Morsure sombre', type: 'attaque', cible: 'ennemi', puissance: 18, coups: 2, poids: 'normal', affinite: 'ombre' }
      ]
    },
    kere: {
      id: 'kere', nom: 'Kère', emoji: '👻', affinite: 'ombre', pvMax: 125, attaque: 27, defense: 12, vitesse: 118,
      comportement: 'agressif', mortel: true,
      desc: "Un esprit de mort violente, fille de la Nuit. Les Kères boivent la vie des blessés sur les champs de bataille.",
      special: "Sa Soif rend à la Kère la moitié des dégâts infligés. Ce n'est pas une bête : on ne lie pas un esprit de mort. La Lumière la brûle.",
      competences: [
        { id: 'griffe_k', nom: 'Aile de nuit', type: 'attaque', cible: 'ennemi', puissance: 34, poids: 'normal', affinite: 'vent' },
        { id: 'soif', nom: 'Soif de la Kère', type: 'attaque', cible: 'ennemi', puissance: 32, drain: 0.5, poids: 'normal', affinite: 'ombre' }
      ]
    },
    automate: {
      id: 'automate', nom: 'Automate de bronze', emoji: '🤖', affinite: 'airain', pvMax: 160, attaque: 27, defense: 22, vitesse: 90,
      comportement: 'aleatoire',
      desc: "Une servante d'Héphaïstos, forgée pour porter ses outils. Sans maître, elle garde les galeries et frappe tout ce qui bouge.",
      special: "Lente et solide. Tous les 3 tours, Engrenage : elle se protège (moitié moins de dégâts au prochain coup reçu) et frappe.",
      role: 'protecteur',
      competences: [
        { id: 'poing_a', nom: "Poing d'éclair", type: 'attaque', cible: 'ennemi', puissance: 36, poids: 'normal', affinite: 'foudre' },
        { id: 'vapeur', nom: 'Jet de vapeur', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'normal', affinite: 'onde' },
        { id: 'engrenage', nom: 'Engrenage', type: 'attaque', cible: 'ennemi', puissance: 34, bouclierSoi: true, poids: 'lourd', affinite: 'airain', chaque: 3 }
      ]
    },
    chimere_forges: {
      id: 'chimere_forges', nom: 'Chimère des Forges', emoji: '🦁', affinite: 'flamme', pvMax: 980, attaque: 45, defense: 20, vitesse: 115,
      comportement: 'aleatoire', gardien: true,
      desc: "La Chimère qu'Aëlis avait vue descendre vers le Nord. Elle a bu à la fournaise des Forges, et ses trois têtes crachent du métal fondu.",
      special: "Ses Crocs frappent deux fois. Tous les 3 tours, Coulée de bronze sur toute l'équipe (brûlure 3 tours). L'Onde la blesse.",
      phase2: { rage: true, texte: 'La Chimère des Forges plonge dans la lave et en ressort brûlante.' },
      competences: [
        { id: 'crocs', nom: 'Crocs jumeaux', type: 'attaque', cible: 'ennemi', puissance: 24, coups: 2, poids: 'normal', affinite: 'airain' },
        { id: 'cornes', nom: 'Cornes de chèvre', type: 'attaque', cible: 'ennemi', puissance: 36, poids: 'normal', affinite: 'flamme' },
        { id: 'coulee', nom: 'Coulée de bronze', type: 'attaque', cible: 'ennemi', zone: true, puissance: 32, brulure: { tours: 3, degats: 8 }, poids: 'lourd', affinite: 'flamme', chaque: 3 }
      ]
    },
    arges: {
      id: 'arges', nom: 'Argès, Cyclope de la lueur', emoji: '👹', affinite: 'foudre', pvMax: 1150, attaque: 52, defense: 24, vitesse: 92,
      mecanique: 'cyclope', comportement: 'agressif', gardien: true,
      desc: "Le plus jeune des trois Cyclopes d'Héphaïstos, celui qui forgeait la lueur des éclairs. Un fil tiré vers le bas lui a volé la raison.",
      special: "Foudre : le Roc le blesse, le Vent ne lui fait presque rien. Tous les 3 tours, Arc de lueur sur toute l'équipe (étourdit 20 %).",
      phase2: { rage: true, bouclier: true, texte: 'Argès frappe son enclume : la foudre l\'enveloppe.' },
      competences: [
        { id: 'marteau_a', nom: 'Marteau de forge', type: 'attaque', cible: 'ennemi', puissance: 46, poids: 'lourd', affinite: 'airain', briseGarde: { tours: 2 } },
        { id: 'eclat_a', nom: 'Éclat de foudre', type: 'attaque', cible: 'ennemi', puissance: 40, poids: 'normal', affinite: 'foudre' },
        { id: 'arc', nom: 'Arc de lueur', type: 'attaque', cible: 'ennemi', zone: true, puissance: 34, etourdit: 0.2, poids: 'lourd', affinite: 'foudre', chaque: 3 }
      ]
    },
    lysandre_lame: {
      id: 'lysandre_lame', nom: 'Lysandre à la lame d\'étoile', emoji: '✂️', affinite: 'ombre', pvMax: 960, attaque: 46, defense: 22, vitesse: 120,
      comportement: 'agressif', gardien: true, mortel: true,
      desc: "Lysandre revient avec une lame forgée dans un éclat des ciseaux d'Atropos. Quelque chose s'est fissuré en elle, mais sa main ne tremble pas.",
      special: "Ombre : la Lumière la blesse. Sa Lame d'étoile frappe deux fois. Tous les 3 tours, Coupe du destin sur toute l'équipe (25 % d'oublier son tour).",
      phase2: { bouclier: true, texte: 'Lysandre lève sa lame d\'étoile : un voile d\'ombre la protège.' },
      competences: [
        { id: 'lame_e', nom: "Lame d'étoile", type: 'attaque', cible: 'ennemi', puissance: 24, coups: 2, poids: 'normal', affinite: 'ombre' },
        { id: 'oubli', nom: 'Oubli', type: 'attaque', cible: 'ennemi', puissance: 32, etourdit: 0.3, poids: 'normal', affinite: 'ombre' },
        { id: 'coupedestin', nom: 'Coupe du destin', type: 'attaque', cible: 'ennemi', zone: true, puissance: 34, etourdit: 0.25, poids: 'lourd', affinite: 'ombre', chaque: 3 }
      ]
    },
    talos: {
      id: 'talos', nom: 'Talos, le géant de bronze', emoji: '🗿', affinite: 'airain', pvMax: 2304, attaque: 58, defense: 30, vitesse: 85,
      mecanique: 'talos', comportement: 'aleatoire', gardien: true,
      desc: "Le gardien de bronze qu'Héphaïstos avait forgé pour la Crète. Une seule veine court en lui, fermée par un clou à la cheville.",
      special: "Très solide. Un coup d'Onde le refroidit et fend son bronze : les 2 coups suivants lui font 50 % de dégâts en plus. Tous les 3 tours, Étreinte brûlante sur toute l'équipe.",
      phase2: { bouclier: true, regen: 0.03, texte: 'Le bronze de Talos se ressoude sous le feu de ses veines.' },
      competences: [
        { id: 'poing_t', nom: 'Poing de bronze', type: 'attaque', cible: 'ennemi', puissance: 46, poids: 'lourd', affinite: 'airain', briseGarde: { tours: 2 } },
        { id: 'rocher_t', nom: 'Rocher lancé', type: 'attaque', cible: 'ennemi', puissance: 40, poids: 'normal', affinite: 'roc' },
        { id: 'etreinte', nom: 'Étreinte brûlante', type: 'attaque', cible: 'ennemi', zone: true, puissance: 34, brulure: { tours: 2, degats: 8 }, poids: 'lourd', affinite: 'flamme', chaque: 3 }
      ]
    },
    chaine: {
      id: 'chaine', nom: 'Chaîne du Tartare', emoji: '⛓️', affinite: 'roc', pvMax: 260, attaque: 30, defense: 22, vitesse: 95,
      comportement: 'aleatoire', mortel: true, chaine: true,
      desc: "Une des chaînes qui tenaient les Cyclopes au fond du Tartare. Elle obéit à sa Geôlière et la protège.",
      special: "Tant qu'une chaîne tient, Campé ne prend que 35 % des dégâts. Brise les chaînes d'abord. Le Vent les ébranle.",
      role: 'protecteur',
      competences: [
        { id: 'fouet_c', nom: 'Fouet de fer', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'normal', affinite: 'airain' },
        { id: 'entrave', nom: 'Entrave', type: 'attaque', cible: 'ennemi', puissance: 22, etourdit: 0.35, poids: 'normal', affinite: 'roc' }
      ]
    },
    campe: {
      id: 'campe', nom: 'Campé, la Geôlière', emoji: '🦂', affinite: 'ombre', pvMax: 1150, attaque: 46, defense: 24, vitesse: 104,
      mecanique: 'campe', comportement: 'agressif', gardien: true,
      desc: "La geôlière du Tartare. Femme jusqu'à la taille, dragon en dessous, une queue de scorpion dressée au-dessus d'elle. Elle garde le deuxième Sceau.",
      special: "Phase 1 : ses Chaînes la protègent (elle ne prend que 35 % des dégâts). Phase 2, chaînes brisées : elle enrage (+25 % d'attaque). Son Dard empoisonne. Tous les 3 tours, Queue de scorpion sur toute l'équipe. La Lumière la blesse.",
      competences: [
        { id: 'dard', nom: 'Dard', type: 'attaque', cible: 'ennemi', puissance: 36, brulure: { tours: 3, degats: 8 }, poids: 'normal', affinite: 'ombre' },
        { id: 'griffes_c', nom: 'Griffes de dragonne', type: 'attaque', cible: 'ennemi', puissance: 44, poids: 'lourd', affinite: 'airain' },
        { id: 'queue_c', nom: 'Queue de scorpion', type: 'attaque', cible: 'ennemi', zone: true, puissance: 36, poids: 'lourd', affinite: 'ombre', chaque: 3 }
      ]
    },
    // ---------- Chant III : les Îles du Couchant ----------
    nereide: {
      id: 'nereide', nom: 'Néréide troublée', emoji: '🧜‍♀️', affinite: 'onde', pvMax: 130, attaque: 28, defense: 13, vitesse: 120,
      comportement: 'aleatoire',
      desc: "Une des cinquante filles de Nérée. Son fil s'est emmêlé dans les filets d'Atropos : elle ne reconnaît plus les marins qu'elle protégeait.",
      special: "Tous les 3 tours, Chant des profondeurs : elle soigne tous ses alliés. Abats-la en premier. La Sylve la blesse.",
      competences: [
        { id: 'griffe_n', nom: 'Embrun', type: 'attaque', cible: 'ennemi', puissance: 28, poids: 'leger', affinite: 'vent' },
        { id: 'vague_n', nom: 'Vague', type: 'attaque', cible: 'ennemi', puissance: 32, poids: 'normal', affinite: 'onde' },
        { id: 'chant_n', nom: 'Chant des profondeurs', type: 'soin', cible: 'allie', zone: true, puissance: 22, poids: 'normal', affinite: 'onde', chaque: 3 }
      ]
    },
    crabe: {
      id: 'crabe', nom: 'Crabe de Carcinos', emoji: '🦀', affinite: 'roc', pvMax: 175, attaque: 27, defense: 24, vitesse: 86,
      comportement: 'aleatoire',
      desc: "Un descendant du crabe qu'Héra envoya mordre Héraclès. Sa carapace a la couleur des récifs, et il ne lâche jamais ce qu'il pince.",
      special: "Lent et très solide. Sa Double pince frappe deux fois. Tous les 3 tours, Carapace : il se protège (moitié moins de dégâts au prochain coup) et frappe. Le Vent le renverse.",
      role: 'protecteur',
      competences: [
        { id: 'pince_c', nom: 'Pince', type: 'attaque', cible: 'ennemi', puissance: 34, poids: 'normal', affinite: 'roc' },
        { id: 'double_c', nom: 'Double pince', type: 'attaque', cible: 'ennemi', puissance: 18, coups: 2, poids: 'normal', affinite: 'airain' },
        { id: 'carapace_c', nom: 'Carapace', type: 'attaque', cible: 'ennemi', puissance: 30, bouclierSoi: true, poids: 'lourd', affinite: 'roc', chaque: 3 }
      ]
    },
    pourceau: {
      id: 'pourceau', nom: 'Marin changé en pourceau', emoji: '🐖', affinite: 'sylve', pvMax: 170, attaque: 32, defense: 12, vitesse: 100,
      comportement: 'aleatoire', mortel: true,
      desc: "Un marin qui a bu le vin de Circé. Il grogne, il fouit, mais ses yeux sont encore ceux d'un homme qui voudrait rentrer chez lui.",
      special: "Un homme sous un sort : on ne le lie pas. Sa Charge repousse sa cible dans la file ; tous les 3 tours, Bousculade sur toute l'équipe. La Flamme le blesse (et le sort se brise s'il tombe).",
      competences: [
        { id: 'groin', nom: 'Coup de groin', type: 'attaque', cible: 'ennemi', puissance: 28, poids: 'leger', affinite: 'airain' },
        { id: 'charge_p', nom: 'Charge', type: 'attaque', cible: 'ennemi', puissance: 32, recul: 20, poids: 'normal', affinite: 'sylve' },
        { id: 'bousculade', nom: 'Bousculade', type: 'attaque', cible: 'ennemi', zone: true, puissance: 20, poids: 'normal', affinite: 'sylve', chaque: 3 }
      ]
    },
    pirate: {
      id: 'pirate', nom: 'Pirate tyrrhénien', emoji: '🏴‍☠️', affinite: 'airain', pvMax: 140, attaque: 30, defense: 15, vitesse: 112,
      comportement: 'agressif', mortel: true,
      desc: "Les pirates qui enlevèrent Dionysos ont fini changés en dauphins. Ceux-là ont choisi un autre maître : les Effilés leur paient chaque fil coupé.",
      special: "Il vise le plus faible. Son Grappin repousse sa cible dans la file. Tous les 3 tours, Bordée sur toute l'équipe. On ne lie pas un homme.",
      competences: [
        { id: 'sabre', nom: 'Sabre', type: 'attaque', cible: 'ennemi', puissance: 34, poids: 'normal', affinite: 'airain' },
        { id: 'grappin', nom: 'Paquet de mer', type: 'attaque', cible: 'ennemi', puissance: 26, recul: 30, poids: 'normal', affinite: 'onde' },
        { id: 'bordee', nom: 'Bordée', type: 'attaque', cible: 'ennemi', zone: true, puissance: 18, poids: 'normal', affinite: 'flamme', chaque: 3 }
      ]
    },
    triton: {
      id: 'triton', nom: 'Triton de la tempête', emoji: '🧜‍♂️', affinite: 'vent', pvMax: 3600, attaque: 60, defense: 22, vitesse: 112,
      comportement: 'aleatoire', gardien: true,
      desc: "Le fils de Poséidon souffle dans sa conque pour calmer ou lever la mer. Quelqu'un lui a volé sa conque d'or ; il souffle maintenant dans une conque noire, et la mer ne se calme plus.",
      special: "Vent : la Foudre le blesse, le Roc lui résiste. Tous les 3 tours, Conque des tempêtes sur toute l'équipe : elle repousse tout le monde dans la file.",
      phase2: { renforts: ['nereide', 'nereide'], texte: 'Triton souffle dans sa conque : deux Néréides surgissent des vagues.' },
      competences: [
        { id: 'trident_t', nom: 'Trident', type: 'attaque', cible: 'ennemi', puissance: 44, poids: 'lourd', affinite: 'airain' },
        { id: 'fond_t', nom: 'Vague de fond', type: 'attaque', cible: 'ennemi', puissance: 40, poids: 'normal', affinite: 'onde' },
        { id: 'conque', nom: 'Conque des tempêtes', type: 'attaque', cible: 'ennemi', zone: true, puissance: 30, recul: 25, poids: 'lourd', affinite: 'vent', chaque: 3 }
      ]
    },
    circe: {
      id: 'circe', nom: "Circé, l'enchanteresse", emoji: '🧙‍♀️', affinite: 'lumiere', pvMax: 1500, attaque: 50, defense: 22, vitesse: 116,
      comportement: 'agressif', gardien: true, mortel: true,
      desc: "La fille d'Hélios vit seule sur l'île d'Aiaié avec ses lions et ses pourceaux. Elle ne sert personne. Elle aime seulement qu'on lui obéisse.",
      special: "Tous les 3 tours, Métamorphose : sa cible perd son prochain tour. Tous les 4 tours, Philtre : elle soigne ses alliés. L'Ombre la blesse.",
      phase2: { bouclier: true, regen: 0.02, texte: 'Circé boit son propre philtre.' },
      competences: [
        { id: 'rayon_c', nom: "Rayon d'Hélios", type: 'attaque', cible: 'ennemi', puissance: 40, poids: 'normal', affinite: 'lumiere' },
        { id: 'baguette', nom: 'Baguette', type: 'attaque', cible: 'ennemi', puissance: 34, poids: 'leger', affinite: 'airain', affaiblit: { tours: 2 } },
        { id: 'metamorphose', nom: 'Métamorphose', type: 'attaque', cible: 'ennemi', puissance: 26, etourdit: 1, poids: 'normal', affinite: 'ombre', chaque: 3 },
        { id: 'philtre', nom: 'Philtre', type: 'soin', cible: 'allie', zone: true, puissance: 34, poids: 'normal', affinite: 'lumiere', chaque: 4 }
      ]
    },
    scylla: {
      id: 'scylla', nom: 'Scylla aux six têtes', emoji: '🐙', affinite: 'ombre', pvMax: 1900, attaque: 53, defense: 22, vitesse: 120,
      comportement: 'agressif', gardien: true,
      desc: "Une nymphe que la jalousie de Circé a changée en monstre. Six têtes de chienne sortent de sa grotte, et chacune prend un marin à chaque navire qui passe.",
      special: "Ses Six gueules frappent trois fois le plus faible. Tous les 3 tours, Ruée des têtes sur toute l'équipe. La Lumière la blesse.",
      phase2: { rage: true, texte: 'Les six têtes de Scylla hurlent ensemble.' },
      competences: [
        { id: 'gueules', nom: 'Six gueules', type: 'attaque', cible: 'ennemi', puissance: 17, coups: 3, poids: 'normal', affinite: 'ombre' },
        { id: 'crocs_s', nom: 'Crocs de chienne', type: 'attaque', cible: 'ennemi', puissance: 42, poids: 'lourd', affinite: 'airain', poison: { tours: 3, part: 0.25 } },
        { id: 'ruee', nom: 'Ruée des têtes', type: 'attaque', cible: 'ennemi', zone: true, puissance: 32, poids: 'lourd', affinite: 'ombre', chaque: 3 }
      ]
    },
    charybde: {
      id: 'charybde', nom: 'Charybde', emoji: '🌀', affinite: 'onde', pvMax: 4700, attaque: 66, defense: 26, vitesse: 100,
      comportement: 'aleatoire', gardien: true,
      desc: "Trois fois par jour, elle avale la mer et la recrache. Les navires qui passent trop près ne laissent même pas d'épave.",
      special: "Lente mais terrible. Tous les 3 tours, Tourbillon sur toute l'équipe : il repousse tout le monde dans la file. À marée haute, son Onde frappe encore plus fort. La Sylve la blesse.",
      phase2: { regen: 0.03, rage: true, texte: 'Charybde avale la mer et reprend des forces.' },
      competences: [
        { id: 'engloutir', nom: 'Engloutir', type: 'attaque', cible: 'ennemi', puissance: 46, poids: 'lourd', affinite: 'onde' },
        { id: 'ressac', nom: 'Ressac', type: 'attaque', cible: 'ennemi', puissance: 36, poids: 'normal', affinite: 'airain' },
        { id: 'tourbillon', nom: 'Tourbillon', type: 'attaque', cible: 'ennemi', zone: true, puissance: 32, recul: 30, poids: 'lourd', affinite: 'onde', chaque: 3 }
      ]
    },
    ketos: {
      id: 'ketos', nom: 'Kétos, le monstre des abysses', emoji: '🐳', affinite: 'onde', pvMax: 5800, attaque: 64, defense: 26, vitesse: 105,
      mecanique: 'ketos', comportement: 'aleatoire', gardien: true,
      desc: "Le monstre que Poséidon envoya contre Andromède. Persée l'avait cru mort. Il dormait sous le troisième Sceau, et le Sceau s'est fendu.",
      special: "Il suit la marée. Marée haute : il plonge et encaisse 40 % de moins. Marée basse : il s'échoue et encaisse 30 % de plus. Garde tes gros coups pour la marée basse. Tous les 3 tours, Raz-de-marée sur toute l'équipe. La Sylve le blesse.",
      phase2: { renforts: ['crabe'], rage: true, texte: 'Kétos fend le rocher : un crabe géant en sort.' },
      competences: [
        { id: 'machoires', nom: 'Mâchoires', type: 'attaque', cible: 'ennemi', puissance: 46, poids: 'lourd', affinite: 'airain', briseGarde: { tours: 2 } },
        { id: 'queue_k', nom: 'Coup de queue', type: 'attaque', cible: 'ennemi', puissance: 40, poids: 'normal', affinite: 'onde' },
        { id: 'raz', nom: 'Raz-de-marée', type: 'attaque', cible: 'ennemi', zone: true, puissance: 36, poids: 'lourd', affinite: 'onde', chaque: 3 }
      ]
    },
    // ---------- Variété du Chant I : bêtes et esprits qu'on croise de temps en temps ----------
    stymphalide: {
      id: 'stymphalide', nom: 'Oiseau du Stymphale', emoji: '🐦', affinite: 'airain', pvMax: 100, attaque: 27, defense: 15, vitesse: 128,
      comportement: 'agressif',
      desc: "Un oiseau du lac Stymphale, aux plumes de bronze tranchantes. Héraclès les avait chassés ; l'Effilochage les a ramenés.",
      special: "Rapide, il vise le plus faible. Tous les 3 tours, Pluie de plumes sur toute l'équipe. Neutre : aucune affinité ne le craint ni ne le blesse plus.",
      competences: [
        { id: 'bec', nom: 'Piqué du ciel', type: 'attaque', cible: 'ennemi', puissance: 30, poids: 'leger', affinite: 'vent', poison: { tours: 2, part: 0.2 } },
        { id: 'plumes', nom: 'Pluie de plumes', type: 'attaque', cible: 'ennemi', zone: true, puissance: 17, poids: 'normal', affinite: 'airain', chaque: 3 }
      ]
    },
    biche: {
      id: 'biche', nom: 'Biche de Cérynie', emoji: '🦌', affinite: 'lumiere', pvMax: 120, attaque: 23, defense: 13, vitesse: 132,
      comportement: 'aleatoire',
      desc: "La biche aux cornes d'or d'Artémis. Elle court plus vite qu'une flèche et protège les bêtes qui l'entourent.",
      special: "Tous les 3 tours, Bénédiction d'Artémis : soigne tous ses alliés. Abats-la en premier. L'Ombre la blesse.",
      competences: [
        { id: 'sabot', nom: 'Coup de sabot', type: 'attaque', cible: 'ennemi', puissance: 28, poids: 'leger', affinite: 'airain' },
        { id: 'eclatdor', nom: "Éclat d'or", type: 'attaque', cible: 'ennemi', puissance: 32, poids: 'normal', affinite: 'lumiere' },
        { id: 'benediction', nom: "Bénédiction d'Artémis", type: 'soin', cible: 'allie', zone: true, puissance: 24, poids: 'normal', affinite: 'lumiere', chaque: 3 }
      ]
    },
    lampade: {
      id: 'lampade', nom: 'Lampade', emoji: '🕯️', affinite: 'flamme', pvMax: 110, attaque: 28, defense: 12, vitesse: 115,
      comportement: 'aleatoire', mortel: true,
      desc: "Une nymphe des Enfers qui porte la torche d'Hécate. Elle s'est égarée à la surface, et sa flamme brûle tout ce qu'elle éclaire.",
      special: "Sa Torche d'Hécate brûle 2 tours. Ce n'est pas une bête : on ne lie pas une servante d'Hécate. L'Onde l'éteint.",
      competences: [
        { id: 'torche_h', nom: "Torche d'Hécate", type: 'attaque', cible: 'ennemi', puissance: 28, brulure: { tours: 2, degats: 6 }, poids: 'normal', affinite: 'flamme' },
        { id: 'cendres', nom: 'Poignée de cendres', type: 'attaque', cible: 'ennemi', puissance: 24, etourdit: 0.2, poids: 'leger', affinite: 'ombre', affaiblit: { tours: 2, chance: 0.5 } }
      ]
    },
    gegenes: {
      id: 'gegenes', nom: 'Gégénès aux six bras', emoji: '🧌', affinite: 'roc', pvMax: 175, attaque: 28, defense: 20, vitesse: 78,
      comportement: 'aleatoire',
      desc: "Un géant né de la terre, avec six bras. Les Argonautes en avaient combattu une tribu entière sur une île.",
      special: "Lent mais très solide. Six bras : il frappe trois fois d'un coup. Le Vent l'ébranle, la Foudre glisse sur lui.",
      role: 'protecteur',
      competences: [
        { id: 'sixbras', nom: 'Six bras', type: 'attaque', cible: 'ennemi', puissance: 14, coups: 3, poids: 'lourd', affinite: 'roc', briseGarde: { tours: 2, chance: 0.5 } },
        { id: 'rocher', nom: 'Rocher', type: 'attaque', cible: 'ennemi', puissance: 38, poids: 'lourd', affinite: 'roc' }
      ]
    }
  };

  // Créatures qu'on peut lier après les avoir affaiblies (elles remplacent Kelos dans l'équipe, au choix)
  const LIER = { id: 'lier', art: '🧵', nom: 'Lier', type: 'lier', cible: 'liable', cout: 2, poids: 'normal', affinite: 'airain',
    desc: "Noue ton fil à celui d'une créature affaiblie (moins de 35 % de PV, hors Gardien). Plus elle est faible, plus le lien a de chances de tenir." };
  const CREATURES = [
    { id: 'satyre', nom: 'Satyre', emoji: '🐐', role: 'Créature liée', titre: 'le fêtard des bois', affinite: 'sylve',
      pvMax: 135, attaque: 28, defense: 15, vitesse: 108, energieDepart: 2,
      bio: "Il a dégrisé le jour où ton fil a touché le sien. Il en garde une reconnaissance bruyante, et une flûte.",
      apport: 'Robuste et polyvalent : il frappe, il soigne avec son vin, et sa flûte peut étourdir tous les ennemis.',
      competences: [
        { id: 'corne_l', art: '🐐', nom: 'Coup de corne', type: 'attaque', cible: 'ennemi', puissance: 40, cout: 0, poids: 'normal', affinite: 'airain', desc: 'Une charge tête baissée.' },
        { id: 'flute_l', art: '🪈', nom: 'Flûte de Pan', type: 'attaque', cible: 'ennemi', zone: true, puissance: 22, cout: 3, poids: 'normal', affinite: 'sylve', etourdit: 0.2, desc: 'Sylve. Touche tous les ennemis, 20 % d\'étourdir chacun.' },
        { id: 'vin_l', art: '🍷', nom: 'Vin de Dionysos', type: 'soin', cible: 'allie', puissance: 42, cout: 2, poids: 'normal', affinite: 'sylve', desc: 'Rend environ 42 PV à un allié.' },
        { id: 'bacchanale_l', art: '🍇', nom: 'Bacchanale', type: 'attaque', cible: 'ennemi', zone: true, puissance: 26, cout: 3, poids: 'normal', affinite: 'sylve', affaiblit: { tours: 2, chance: 0.5 }, lien5: true, secret: true, desc: 'Sylve. Touche tous les ennemis, une chance sur deux de les affaiblir. Apprise au lien de niveau 5.' }
      ] },
    { id: 'harpie', nom: 'Harpie', emoji: '🦇', role: 'Créature liée', titre: 'l\'aile noire', affinite: 'vent',
      pvMax: 105, attaque: 30, defense: 11, vitesse: 140, energieDepart: 2,
      bio: "Elle a cessé de crier le jour où tu l'as épargnée. Elle vole devant toi, et revient toujours.",
      apport: 'La plus rapide de toutes : elle joue souvent, frappe fort en Vent et repousse les ennemis dans la File.',
      competences: [
        { id: 'griffes_l', art: '🪶', nom: 'Griffes', type: 'attaque', cible: 'ennemi', puissance: 30, cout: 0, poids: 'leger', affinite: 'airain', desc: 'Légère : elle rejoue vite.' },
        { id: 'bourrasque_l', art: '🌪️', nom: 'Bourrasque', type: 'attaque', cible: 'ennemi', puissance: 50, cout: 2, poids: 'normal', affinite: 'vent', desc: 'Vent, fort contre le Roc.' },
        { id: 'cristrident_l', art: '📣', nom: 'Cri strident', type: 'attaque', cible: 'ennemi', puissance: 18, cout: 1, poids: 'leger', affinite: 'vent', recul: 60, desc: 'Légère. Repousse la cible loin dans la File.' },
        { id: 'cyclone_l', art: '🌪️', nom: 'Œil du cyclone', type: 'attaque', cible: 'ennemi', puissance: 58, cout: 2, poids: 'normal', affinite: 'vent', voleEnergie: 1, lien5: true, secret: true, desc: "Vent. Vole 1 énergie à la cible. Apprise au lien de niveau 5." }
      ] },
    { id: 'sirene', nom: 'Sirène', emoji: '🧜‍♀️', role: 'Créature liée', titre: 'la voix des récifs', affinite: 'onde',
      pvMax: 115, attaque: 29, defense: 13, vitesse: 122, energieDepart: 2,
      bio: "Ton fil a apaisé son chant. Elle chante encore, mais pour toi.",
      apport: 'L\'Onde qui manquait à l\'équipe : redoutable contre la Flamme et la Chimère. Elle soigne et endort.',
      competences: [
        { id: 'vague_l', art: '🌊', nom: 'Vague', type: 'attaque', cible: 'ennemi', puissance: 44, cout: 1, poids: 'normal', affinite: 'onde', desc: 'Onde, forte contre la Flamme.' },
        { id: 'chant_l', art: '🎶', nom: 'Chant des abysses', type: 'attaque', cible: 'ennemi', zone: true, puissance: 18, cout: 3, poids: 'normal', affinite: 'onde', etourdit: 0.3, desc: 'Onde. Touche tous les ennemis, 30 % d\'étourdir chacun.' },
        { id: 'ecume_l', art: '🫧', nom: 'Écume', type: 'soin', cible: 'allie', puissance: 36, cout: 2, poids: 'leger', affinite: 'onde', desc: 'Légère. Rend environ 36 PV à un allié.' },
        { id: 'abysses_l', art: '🐚', nom: 'Appel des abysses', type: 'attaque', cible: 'ennemi', puissance: 60, cout: 2, poids: 'normal', affinite: 'onde', etourdit: 0.25, lien5: true, secret: true, desc: "Onde. 25 % d'étourdir. Apprise au lien de niveau 5." }
      ] },
    { id: 'dryade', nom: 'Dryade', emoji: '🧚‍♀️', role: 'Créature liée', titre: 'la sève retrouvée', affinite: 'sylve',
      pvMax: 120, attaque: 26, defense: 14, vitesse: 104, energieDepart: 2,
      bio: "Ton fil a rendu sa sève verte. Elle ne retrouvera pas son arbre, alors elle a choisi de te suivre.",
      apport: 'La soigneuse de la nature : soins puissants, épines de Sylve contre l\'Onde, et des racines qui étourdissent.',
      competences: [
        { id: 'epines_l', art: '🌵', nom: 'Épines', type: 'attaque', cible: 'ennemi', puissance: 42, cout: 1, poids: 'normal', affinite: 'sylve', desc: 'Sylve, forte contre l\'Onde (et l\'Hydre).' },
        { id: 'seve_l', art: '🌿', nom: 'Sève verte', type: 'soin', cible: 'allie', puissance: 46, cout: 2, poids: 'normal', affinite: 'sylve', desc: 'Rend environ 46 PV à un allié.' },
        { id: 'racines_l', art: '🌳', nom: 'Racines', type: 'attaque', cible: 'ennemi', zone: true, puissance: 20, cout: 3, poids: 'normal', affinite: 'sylve', etourdit: 0.25, desc: 'Sylve. Touche tous les ennemis, 25 % d\'étourdir chacun.' },
        { id: 'etreinte_l', art: '🌳', nom: 'Étreinte des racines', type: 'attaque', cible: 'ennemi', puissance: 48, cout: 2, poids: 'normal', affinite: 'sylve', poison: { tours: 3, part: 0.25 }, lien5: true, secret: true, desc: 'Sylve. Empoisonne la cible. Apprise au lien de niveau 5.' }
      ] },
    { id: 'salamandre', nom: 'Salamandre', emoji: '🦎', role: 'Créature liée', titre: 'la braise apprivoisée', affinite: 'flamme',
      pvMax: 125, attaque: 31, defense: 13, vitesse: 112, energieDepart: 2,
      bio: "Ton fil l'a refroidie juste assez pour qu'elle se souvienne du foyer d'Héphaïstos. Elle dort dans les cendres de ton feu de camp.",
      apport: 'La Flamme de l\'équipe : brûlures, dégâts contre la Sylve, et une gerbe qui touche tous les ennemis.',
      competences: [
        { id: 'langue_l', art: '🔥', nom: 'Langue de feu', type: 'attaque', cible: 'ennemi', puissance: 38, cout: 1, poids: 'normal', affinite: 'flamme', brulure: { tours: 2, degats: 8 }, desc: 'Flamme. Brûle la cible 2 tours.' },
        { id: 'queue_l', art: '🦎', nom: 'Coup de queue', type: 'attaque', cible: 'ennemi', puissance: 40, cout: 0, poids: 'leger', affinite: 'airain', desc: 'Léger. Un coup vif.' },
        { id: 'gerbe_l', art: '✨', nom: "Gerbe d'étincelles", type: 'attaque', cible: 'ennemi', zone: true, puissance: 26, cout: 3, poids: 'normal', affinite: 'flamme', brulure: { tours: 2, degats: 6 }, desc: 'Flamme. Touche et brûle tous les ennemis.' },
        { id: 'souffle_l', art: '🔥', nom: 'Souffle de braise', type: 'attaque', cible: 'ennemi', zone: true, puissance: 30, cout: 3, poids: 'normal', affinite: 'flamme', brulure: { tours: 2, degats: 8 }, lien5: true, secret: true, desc: 'Flamme. Touche et brûle tous les ennemis. Apprise au lien de niveau 5.' }
      ] },
    { id: 'chien_cendre', nom: 'Chien de cendre', emoji: '🐕', role: 'Créature liée', titre: 'le fidèle de suie', affinite: 'ombre',
      pvMax: 115, attaque: 32, defense: 11, vitesse: 140, energieDepart: 2,
      bio: "Un chien de garde des Forges qui a trouvé un nouveau maître. Il dort contre Kelos, qui fait semblant de ne pas aimer ça.",
      apport: 'Le chasseur rapide : il joue souvent, frappe deux fois et protège ses alliés.',
      competences: [
        { id: 'morsure_l', art: '🐕', nom: 'Morsure sombre', type: 'attaque', cible: 'ennemi', puissance: 22, coups: 2, cout: 1, poids: 'normal', affinite: 'ombre', desc: 'Ombre. Frappe deux fois, forte contre la Lumière.' },
        { id: 'croc_l', art: '🦷', nom: 'Croc de suie', type: 'attaque', cible: 'ennemi', puissance: 36, cout: 0, poids: 'leger', affinite: 'airain', desc: 'Léger. Il joue très vite.' },
        { id: 'meute_l', art: '🐾', nom: 'Hurlement de meute', type: 'attaque', cible: 'ennemi', zone: true, puissance: 22, cout: 3, poids: 'normal', affinite: 'ombre', etourdit: 0.2, desc: 'Ombre. Touche tous les ennemis, 20 % d\'étourdir chacun.' },
        { id: 'curee_l', art: '🦴', nom: 'Curée', type: 'attaque', cible: 'ennemi', puissance: 34, coups: 2, cout: 2, poids: 'normal', affinite: 'ombre', drain: 0.3, lien5: true, secret: true, desc: 'Ombre. Deux morsures qui rendent des PV. Apprise au lien de niveau 5.' }
      ] },
    { id: 'automate', nom: 'Automate de bronze', emoji: '🤖', role: 'Créature liée', titre: 'la servante sans maître', affinite: 'airain',
      pvMax: 165, attaque: 27, defense: 22, vitesse: 92, energieDepart: 2,
      bio: "Ton fil s'est enroulé autour de ses engrenages. Elle t'appelle « maître » et porte ton bagage sans qu'on lui demande.",
      apport: 'Le rempart de bronze : beaucoup de PV, une bonne défense, et un jet de vapeur d\'Onde contre la Flamme.',
      competences: [
        { id: 'poing_l', art: '🤖', nom: 'Poing de bronze', type: 'attaque', cible: 'ennemi', puissance: 42, cout: 0, poids: 'normal', affinite: 'airain', desc: 'Un coup lourd de bronze.' },
        { id: 'vapeur_l', art: '♨️', nom: 'Jet de vapeur', type: 'attaque', cible: 'ennemi', puissance: 44, cout: 1, poids: 'normal', affinite: 'onde', desc: 'Onde, forte contre la Flamme (et les Forges).' },
        { id: 'bouclier_l', art: '🛡️', nom: 'Engrenage', type: 'bouclier', cible: 'aucune', zone: true, cout: 2, poids: 'normal', affinite: 'airain', desc: 'Toute l\'équipe prend moitié moins de dégâts au prochain coup reçu.' },
        { id: 'marteau_l', art: '🔨', nom: "Marteau d'Héphaïstos", type: 'attaque', cible: 'ennemi', puissance: 62, cout: 2, poids: 'lourd', affinite: 'airain', briseGarde: 2, lien5: true, secret: true, desc: 'Brise la garde de la cible (-40 % de défense, 2 tours). Apprise au lien de niveau 5.' }
      ] },
    { id: 'stymphalide', nom: 'Oiseau du Stymphale', emoji: '🐦', role: 'Créature liée', titre: 'la plume de bronze', affinite: 'airain',
      pvMax: 100, attaque: 31, defense: 15, vitesse: 130, energieDepart: 2,
      bio: "Ton fil s'est pris dans ses plumes de bronze. Il se pose sur ton épaule et coupe parfois tes cheveux sans le vouloir.",
      apport: 'Le chasseur neutre : rapide, il frappe là où il faut sans craindre aucune affinité.',
      competences: [
        { id: 'bec_l', art: '🐦', nom: 'Bec de bronze', type: 'attaque', cible: 'ennemi', puissance: 38, cout: 0, poids: 'leger', affinite: 'airain', desc: 'Léger. Il rejoue vite.' },
        { id: 'pique_l', art: '🪶', nom: 'Piqué', type: 'attaque', cible: 'ennemi', puissance: 54, cout: 2, poids: 'normal', affinite: 'airain', desc: 'Un piqué depuis le ciel.' },
        { id: 'plumes_l', art: '✨', nom: 'Pluie de plumes', type: 'attaque', cible: 'ennemi', zone: true, puissance: 24, cout: 3, poids: 'normal', affinite: 'airain', desc: 'Touche tous les ennemis.' },
        { id: 'pique_bronze_l', art: '🪶', nom: 'Piqué de bronze', type: 'attaque', cible: 'ennemi', puissance: 64, cout: 2, poids: 'normal', affinite: 'vent', critique: 0.25, lien5: true, secret: true, desc: 'Vent. 25 % de coup critique en plus. Apprise au lien de niveau 5.' }
      ] },
    { id: 'biche', nom: 'Biche de Cérynie', emoji: '🦌', role: 'Créature liée', titre: "l'amie d'Artémis", affinite: 'lumiere',
      pvMax: 120, attaque: 24, defense: 14, vitesse: 134, energieDepart: 2,
      bio: "Artémis l'aurait laissée partir avec toi, dit Phaéna. Elle ne court plus pour fuir, seulement pour arriver la première.",
      apport: 'La soigneuse rapide : elle soigne toute l\'équipe et sa Lumière blesse l\'Ombre.',
      competences: [
        { id: 'sabot_l', art: '🦌', nom: 'Coup de sabot', type: 'attaque', cible: 'ennemi', puissance: 34, cout: 0, poids: 'leger', affinite: 'airain', desc: 'Léger. Elle rejoue vite.' },
        { id: 'eclatdor_l', art: '🌟', nom: "Éclat d'or", type: 'attaque', cible: 'ennemi', puissance: 44, cout: 1, poids: 'normal', affinite: 'lumiere', desc: "Lumière, forte contre l'Ombre." },
        { id: 'benediction_l', art: '🌙', nom: "Bénédiction d'Artémis", type: 'soin', cible: 'allie', zone: true, puissance: 26, cout: 3, poids: 'normal', affinite: 'lumiere', desc: 'Soigne toute l\'équipe (environ 26 PV chacun).' },
        { id: 'lune_l', art: '🌕', nom: 'Flèche de lune', type: 'attaque', cible: 'ennemi', puissance: 56, cout: 2, poids: 'normal', affinite: 'lumiere', etourdit: 0.2, lien5: true, secret: true, desc: "Lumière. 20 % d'étourdir. Apprise au lien de niveau 5." }
      ] },
    { id: 'nereide', nom: 'Néréide', emoji: '🧜‍♀️', role: 'Créature liée', titre: 'la fille de Nérée', affinite: 'onde',
      pvMax: 122, attaque: 30, defense: 12, vitesse: 124, energieDepart: 2,
      bio: "Ton fil a démêlé le sien. Elle se souvient des marins qu'elle guidait, et elle a décidé que tu en étais un.",
      apport: "La soigneuse des mers : Onde contre la Flamme, soins, et une grande marée qui frappe tous les ennemis.",
      competences: [
        { id: 'flot_l', art: '🌊', nom: 'Flot', type: 'attaque', cible: 'ennemi', puissance: 40, cout: 1, poids: 'normal', affinite: 'onde', desc: 'Onde, forte contre la Flamme.' },
        { id: 'caresse_l', art: '🐚', nom: 'Caresse de la mer', type: 'soin', cible: 'allie', puissance: 46, cout: 2, poids: 'normal', affinite: 'onde', desc: 'Rend environ 46 PV à un allié.' },
        { id: 'grandemaree_l', art: '🌀', nom: 'Grande marée', type: 'attaque', cible: 'ennemi', zone: true, puissance: 26, cout: 3, poids: 'normal', affinite: 'onde', etourdit: 0.15, desc: 'Onde. Touche tous les ennemis, 15 % d\'étourdir chacun.' },
        { id: 'source_l', art: '💧', nom: 'Source vive', type: 'soin', cible: 'allie', puissance: 40, regen: { tours: 2, pct: 0.05 }, cout: 2, poids: 'normal', affinite: 'onde', lien5: true, secret: true, desc: 'Soigne un allié (environ 40 PV), puis il se régénère 2 tours. Apprise au lien de niveau 5.' }
      ] },
    { id: 'crabe', nom: 'Crabe de Carcinos', emoji: '🦀', role: 'Créature liée', titre: 'la pince des récifs', affinite: 'roc',
      pvMax: 178, attaque: 27, defense: 24, vitesse: 88, energieDepart: 2,
      bio: "Il marche de côté, toujours un peu en retard, mais il arrive toujours. Kelos a renoncé à lui voler sa place au soleil.",
      apport: 'Le mur des récifs : très solide, il protège l\'équipe, et son Roc est fort contre la Foudre.',
      competences: [
        { id: 'pince_l', art: '🦀', nom: 'Pince', type: 'attaque', cible: 'ennemi', puissance: 40, cout: 0, poids: 'normal', affinite: 'roc', desc: 'Roc, fort contre la Foudre.' },
        { id: 'tenaille_l', art: '✂️', nom: 'Tenaille', type: 'attaque', cible: 'ennemi', puissance: 24, coups: 2, cout: 1, poids: 'normal', affinite: 'airain', desc: 'Frappe deux fois.' },
        { id: 'carapace_l', art: '🪸', nom: 'Carapace de corail', type: 'bouclier', cible: 'aucune', zone: true, cout: 2, poids: 'normal', affinite: 'roc', desc: 'Toute l\'équipe prend moitié moins de dégâts au prochain coup reçu.' },
        { id: 'raz_l', art: '🦀', nom: 'Raz de corail', type: 'attaque', cible: 'ennemi', puissance: 58, cout: 2, poids: 'lourd', affinite: 'roc', bouclierSoi: true, lien5: true, secret: true, desc: 'Roc. Frappe, puis le crabe se protège. Apprise au lien de niveau 5.' }
      ] }
  ];


  // Évolutions : au niveau 5, une carte peut évoluer une fois (300 drachmes). mult : puissance ; mod : champs remplacés.
  const COUT_EVOLUTION = 300;
  const EVOLUTIONS = {
    frappe: { nom: "Frappe d'Achille", art: '⚔️', mult: 1.2, mod: { critique: 0.3 }, desc: 'Puissance +20 %, 30 % de critique.' },
    torche: { nom: "Torche d'Héphaïstos", art: '🌋', mult: 1.2, mod: { brulure: { tours: 3, degats: 12 } }, desc: 'Puissance +20 %, brûlure plus forte et plus longue.' },
    charge: { nom: 'Charge du Taureau de Crète', art: '🐂', mult: 1.15, mod: { etourdit: 0.6 }, desc: 'Puissance +15 %, 60 % d\'étourdir.' },
    ares: { nom: "Fureur d'Arès", art: '🗡️', mult: 1.25, mod: { critique: 0.25 }, desc: 'Puissance +25 %, 25 % de critique.' },
    pommeau: { nom: 'Pommeau de bronze céleste', art: '🔨', mult: 1.3, mod: { etourdit: 0.5 }, desc: 'Puissance +30 %, 50 % d\'étourdir.' },
    ralliement: { nom: 'Chant de guerre', art: '🎺', mult: 1.2, mod: { cout: 1 }, desc: 'Ne coûte plus que 1 Énergie, effet +20 %.' },
    mur: { nom: 'Égide', art: '🛡️', mult: 1.2, mod: { cout: 1 }, desc: 'Ne coûte plus que 1 Énergie, bouclier +20 %.' },
    coupbouclier: { nom: "Bouclier d'Ajax", art: '🪖', mult: 1.2, mod: { etourdit: 0.5 }, desc: 'Puissance +20 %, 50 % d\'étourdir.' },
    fleche: { nom: "Flèche d'argent", art: '🏹', mult: 1.2, mod: { critique: 0.5 }, desc: 'Puissance +20 %, 50 % de critique.' },
    pluie: { nom: 'Pluie de Stymphale', art: '🪶', mult: 1.3, mod: {}, desc: 'Puissance +30 % sur tous les ennemis.' },
    lameombre: { nom: "Lame d'Hadès", art: '🌑', mult: 1.2, mod: { poids: 'leger' }, desc: 'Puissance +20 %, devient légère (tu rejoues vite).' },
    benediction: { nom: "Bénédiction d'Athéna", art: '🦉', mult: 1.2, mod: { cout: 1 }, desc: 'Ne coûte plus que 1 Énergie, effet +20 %.' },
    rayon: { nom: "Rayon d'Hélios", art: '🌞', mult: 1.25, mod: { critique: 0.25 }, desc: 'Puissance +25 %, 25 % de critique.' },
    ronces: { nom: 'Ronces de Perséphone', art: '🥀', mult: 1.15, mod: { etourdit: 0.3 }, desc: 'Puissance +15 %, 30 % d\'étourdir en plus du recul.' },
    soin: { nom: "Baume d'Asclépios", art: '⚕️', mult: 1.3, mod: {}, desc: 'Soin +30 %.' },
    aube: { nom: "Aurore d'Éos", art: '🌅', mult: 1.3, mod: {}, desc: 'Soin de groupe +30 %.' },
    oeil: { nom: "Œil d'Argos", art: '👁️', mult: 1, mod: { cout: 0 }, desc: 'Ne coûte plus d\'Énergie.' },
    presage: { nom: 'Oracle de Delphes', art: '🏛️', mult: 1, mod: { cout: 1 }, desc: 'Ne coûte plus que 1 Énergie.' },
    serres: { nom: "Serres d'airain", art: '🦅', mult: 0.65, mod: { coups: 2 }, desc: 'Frappe deux fois (environ +30 % au total).' },
    eclair: { nom: 'Foudre de Zeus', art: '⚡', mult: 1.25, mod: { etourdit: 0.25 }, desc: 'Puissance +25 %, 25 % d\'étourdir.' },
    cri: { nom: "Cri d'orage", art: '📯', mult: 1.3, mod: { recul: 90 }, desc: 'Puissance +30 %, repousse beaucoup plus loin.' },
    rafale: { nom: 'Tempête', art: '🌀', mult: 1.2, mod: { cout: 2 }, desc: 'Ne coûte plus que 2 Énergie, puissance +20 %.' },
    pique: { nom: "Chute d'orage", art: '🌩️', mult: 1.2, mod: { critique: 0.3 }, desc: 'Puissance +20 %, 30 % de critique.' },
    corne_l: { nom: 'Charge du bouc', art: '🐐', mult: 1.2, mod: { etourdit: 0.25 }, desc: 'Puissance +20 %, 25 % d\'étourdir.' },
    flute_l: { nom: 'Flûte de Pan enchantée', art: '🎵', mult: 1.2, mod: { etourdit: 0.35 }, desc: 'Puissance +20 %, 35 % d\'étourdir chacun.' },
    vin_l: { nom: 'Grand cru de Dionysos', art: '🍇', mult: 1.3, mod: {}, desc: 'Soin +30 %.' },
    griffes_l: { nom: 'Griffes de bronze', art: '🪶', mult: 0.65, mod: { coups: 2 }, desc: 'Frappe deux fois (environ +30 % au total).' },
    bourrasque_l: { nom: 'Ouragan', art: '🌪️', mult: 1.25, mod: { recul: 40 }, desc: 'Puissance +25 %, repousse la cible.' },
    cristrident_l: { nom: 'Cri des Érinyes', art: '😱', mult: 1.3, mod: { etourdit: 0.3 }, desc: 'Puissance +30 %, 30 % d\'étourdir.' },
    vague_l: { nom: 'Raz-de-marée', art: '🌊', mult: 0.75, mod: { zone: true }, desc: 'Touche tous les ennemis.' },
    chant_l: { nom: 'Chant des profondeurs', art: '🐚', mult: 1.2, mod: { etourdit: 0.45 }, desc: 'Puissance +20 %, 45 % d\'étourdir chacun.' },
    ecume_l: { nom: "Écume d'Aphrodite", art: '🫧', mult: 1.3, mod: {}, desc: 'Soin +30 %.' },
    epines_l: { nom: 'Épines de Perséphone', art: '🌹', mult: 1.2, mod: { etourdit: 0.25 }, desc: 'Puissance +20 %, 25 % d\'étourdir.' },
    seve_l: { nom: "Sève de l'Arbre-Mère", art: '🌳', mult: 1.3, mod: {}, desc: 'Soin +30 %.' },
    racines_l: { nom: 'Racines du Monde', art: '🌲', mult: 1.2, mod: { etourdit: 0.4 }, desc: 'Puissance +20 %, 40 % d\'étourdir chacun.' }
  };

  // Rareté de chaque carte (la Garde n'est pas une carte : toujours disponible)
  const RARETES = {
    epines_l: 'commune', seve_l: 'rare', racines_l: 'epique', corne_l: 'commune', flute_l: 'epique', vin_l: 'rare', griffes_l: 'commune', bourrasque_l: 'rare', cristrident_l: 'rare', vague_l: 'rare', chant_l: 'epique', ecume_l: 'rare',
    mur: 'epique', coupbouclier: 'rare', fleche: 'rare', pluie: 'epique', lameombre: 'rare', benediction: 'epique',
    frappe: 'commune', torche: 'commune', pommeau: 'commune', charge: 'rare', ralliement: 'rare', ares: 'epique', prouesse: 'legendaire',
    rayon: 'commune', ronces: 'rare', soin: 'rare', aube: 'rare', presage: 'epique', oeil: 'epique',
    serres: 'commune', cri: 'commune', eclair: 'rare', rafale: 'rare', pique: 'epique',
    langue_l: 'commune', queue_l: 'commune', gerbe_l: 'epique', morsure_l: 'rare', croc_l: 'commune', meute_l: 'epique', poing_l: 'commune', vapeur_l: 'rare', bouclier_l: 'rare', marteau: 'epique',
    bec_l: 'commune', pique_l: 'rare', plumes_l: 'epique', sabot_l: 'commune', eclatdor_l: 'rare', benediction_l: 'epique',
    flot_l: 'commune', caresse_l: 'rare', grandemaree_l: 'epique', pince_l: 'commune', tenaille_l: 'rare', carapace_l: 'epique'
  };
  // Les Voies de l'Errant : un passif et deux cartes exclusives
  const VOIES = {
    hoplite: { nom: 'Voie de l\'Hoplite', icone: '🛡️', resume: 'Tenir la ligne', passif: '+20 % de PV pour l\'Errant, et sa Garde n\'encaisse plus que 30 % du coup (au lieu de 50 %).',
      lore: "Le bouclier avant le glaive. Ceux qui marchent derrière toi rentreront chez eux.", cartes: ['mur', 'coupbouclier'] },
    chasseur: { nom: 'Voie du Chasseur', icone: '🏹', resume: 'Frapper juste et vite', passif: '+15 vitesse et +10 % de chance de critique pour l\'Errant.',
      lore: "Artémis t'a appris à voir la faille dans la cuirasse. Une seule flèche suffit, si elle part au bon moment.", cartes: ['fleche', 'pluie'] },
    mystique: { nom: 'Voie du Mystique', icone: '🔮', resume: 'Les fils et les ombres', passif: '+1 Énergie au départ et +1 Énergie maximum pour l\'Errant.',
      lore: "Ton fil est vierge : tu peux le tremper dans la lumière comme dans l'ombre. Clotho n'aime pas ça.", cartes: ['lameombre', 'benediction'] }
  };
  // Serments : à certains niveaux d'équipe, un choix définitif entre deux bénédictions
  const SERMENTS = {
    4: [{ id: 'aube', nom: "Serment de l'Aube", icone: '🌅', desc: '+1 Énergie au départ de chaque combat pour toute l\'équipe.' },
        { id: 'sang', nom: 'Serment du Sang', icone: '🩸', desc: '+10 % de PV pour toute l\'équipe.' }],
    8: [{ id: 'gloire', nom: 'Serment de Gloire', icone: '🏆', desc: 'La Gloire démarre à 30 au début de chaque épreuve.' },
        { id: 'vengeance', nom: 'Serment de Vengeance', icone: '⚔️', desc: '+15 % de dégâts tant qu\'un allié est tombé.' }],
    12: [{ id: 'fil', nom: 'Serment du Fil', icone: '🧵', desc: 'Tous les soins sont plus forts de 20 %.' },
         { id: 'airain', nom: "Serment de l'Airain", icone: '🛡️', desc: '+12 % de défense pour toute l\'équipe.' }],
    16: [{ id: 'hermes', nom: "Serment d'Hermès", icone: '🪽', desc: '+10 vitesse pour toute l\'équipe.' },
         { id: 'nemesis', nom: 'Serment de Némésis', icone: '🎯', desc: '+8 % de chance de critique pour toute l\'équipe.' }],
    20: [{ id: 'or', nom: "Serment d'Or", icone: '👑', desc: 'La Prouesse est plus puissante de 30 %.' },
         { id: 'souffle', nom: 'Second Souffle', icone: '💨', desc: 'Une fois par combat, le premier héros qui tombe se relève avec 25 % de ses PV.' }]
  };

  // Invités de passage : ils rejoignent l'équipe pour quelques épreuves du Chant II
  const INVITES = {
    brontes: { id: 'brontes', nom: 'Brontès', emoji: '👹', role: 'Cyclope du tonnerre (invité)', affinite: 'foudre', invite: true,
      pvMax: 240, attaque: 34, defense: 24, vitesse: 82, energieDepart: 2,
      competences: [
        { id: 'tonnerre_b', art: '⚡', nom: 'Coup de tonnerre', type: 'attaque', cible: 'ennemi', puissance: 52, cout: 0, poids: 'lourd', affinite: 'foudre', desc: 'Foudre. Lourd.' },
        { id: 'grondement_b', art: '🌩️', nom: 'Grondement', type: 'attaque', cible: 'ennemi', zone: true, puissance: 26, cout: 2, poids: 'lourd', affinite: 'foudre', etourdit: 0.2, desc: 'Foudre. Touche tous les ennemis.' },
        garde
      ] },
    lysandre_amie: { id: 'lysandre_amie', nom: 'Lysandre', emoji: '✂️', role: 'Celle qui se souvient (invitée)', affinite: 'ombre', invite: true,
      pvMax: 200, attaque: 36, defense: 18, vitesse: 120, energieDepart: 2,
      competences: [
        { id: 'lame_la', art: '✂️', nom: "Lame d'étoile", type: 'attaque', cible: 'ennemi', puissance: 24, coups: 2, cout: 0, poids: 'normal', affinite: 'ombre', desc: 'Ombre. Frappe deux fois.' },
        { id: 'coupe_la', art: '🌘', nom: 'Coupe des fils', type: 'attaque', cible: 'ennemi', zone: true, puissance: 30, cout: 2, poids: 'normal', affinite: 'ombre', etourdit: 0.25, desc: 'Ombre. Touche tous les ennemis, 25 % d\'étourdir.' },
        garde
      ] },
    glaucos: { id: 'glaucos', nom: 'Glaucos', emoji: '👴', role: 'Pêcheur devenu dieu marin (invité)', affinite: 'onde', invite: true,
      pvMax: 210, attaque: 32, defense: 18, vitesse: 108, energieDepart: 2,
      competences: [
        { id: 'harpon_g', art: '🎣', nom: 'Harpon', type: 'attaque', cible: 'ennemi', puissance: 44, cout: 0, poids: 'normal', affinite: 'onde', desc: 'Onde.' },
        { id: 'herbe_g', art: '🌿', nom: "L'herbe d'Anthédon", type: 'soin', cible: 'allie', zone: true, puissance: 30, cout: 2, poids: 'normal', affinite: 'sylve', desc: 'Soigne toute l\'équipe.' },
        garde
      ] }
  };

  // Cartes possédées au départ (les autres se découvrent)
  const CARTES_DEPART = ['frappe', 'torche', 'charge', 'ares', 'prouesse', 'rayon', 'ronces', 'soin', 'presage', 'serres', 'eclair', 'pique'];
  // Équipement par défaut (4 cartes par héros)
  const EQUIPEMENT_DEPART = { errant: ['frappe', 'torche', 'charge', 'ares'], phaena: ['rayon', 'ronces', 'soin', 'presage'], griffon: ['serres', 'eclair', 'pique'] };

  // Épreuves par jour de jeu : le contenu se débloque progressivement.
  // equipe : héros présents et compétences disponibles ; gloire : jauge active ou non.
  const JOURS = [
    {
      titre: 'Le Prologue : la clairière',
      presage: "« Un mortel sans nom s'éveille dans une clairière. Une flûte ivre résonne entre les arbres. »",
      nouveau: 'Les bases du combat : la File, l\'Énergie et les affinités.',
      equipe: { errant: ['frappe', 'torche'] },
      gloire: false,
      rencontres: [{ nom: 'Le satyre de la clairière', ennemis: ['satyre'], modif: { pvMax: 0.8, attaque: 0.85 } }]
    },
    {
      titre: 'Le chemin des harpies',
      presage: "« Une oracle t'attend au bord du chemin. Au-dessus, des ailes noires tournent en cercle. »",
      nouveau: 'Phaéna rejoint l\'équipe : soins, Garde et poids des actions.',
      equipe: { errant: ['frappe', 'torche', 'charge', 'garde'], phaena: ['rayon', 'soin', 'ronces', 'garde'] },
      gloire: false,
      rencontres: [{ nom: 'Le chemin des harpies', ennemis: ['satyre', 'harpie'], modif: { pvMax: 0.85 } }]
    },
    {
      titre: "L'Étang des Sept Têtes",
      presage: "« Le fil se noue près d'un étang noir. Un chant de flûte, des ailes, puis une bête qui ne meurt pas comme les autres. »",
      nouveau: 'Kelos, le griffon d\'orage, se lie à toi. La Gloire et la Prouesse s\'éveillent. Premier Gardien.',
      equipe: { errant: 'tout', phaena: 'tout', griffon: 'tout' },
      gloire: true,
      rencontres: [
        { nom: 'Rencontre 1 : la clairière', ennemis: ['satyre', 'harpie'] },
        { nom: 'Le Gardien : l\'Hydre', ennemis: ['hydre'] }
      ]
    }
  ];
  // À partir du jour 4, l'épreuve complète (dans le prototype, toujours la même).
  function epreuveDuJour(n) { return JOURS[Math.min(n, JOURS.length) - 1]; }
  // Construit l'équipe d'un jour (copie des héros, compétences filtrées)
  function equipeDuJour(ep) {
    return HEROS.filter(h => ep.equipe[h.id]).map(h => {
      const liste = ep.equipe[h.id];
      const copie = JSON.parse(JSON.stringify(h));
      if (liste !== 'tout') copie.competences = copie.competences.filter(c => liste.includes(c.id));
      if (!ep.gloire) copie.competences = copie.competences.filter(c => !c.prouesse);
      return copie;
    });
  }
  function ennemisDeRencontre(r) {
    return r.ennemis.map(id => {
      const e = JSON.parse(JSON.stringify(ENNEMIS[id]));
      if (r.modif) Object.keys(r.modif).forEach(k => { e[k] = Math.round(e[k] * r.modif[k]); });
      return e;
    });
  }
  const SOIN_ENTRE = 0.3;

  // Conseils de Clotho, déclenchés la première fois qu'une situation arrive.
  const CLOTHO = {
    debut: "Je suis Clotho, et je tisse ta tapisserie. Chaque épreuve y ajoute un rang. En haut, la File montre qui joue, et dans quel ordre. Touche une compétence, puis une cible.",
    intention: "Au-dessus de chaque ennemi, son intention : ce qu'il va faire, à qui, et à peu près combien de dégâts. Profites-en.",
    energie: "Les points bleus 🔹 sous chaque héros, c'est son Énergie : elle remonte de 1 à chaque tour, jusqu'à 5. Le chiffre 🔹 sur une carte, c'est ce qu'elle coûte ; les cartes gratuites ne coûtent rien. Garde de l'Énergie pour tes grosses attaques.",
    prouesseDispo: "La Gloire est pleine : la Prouesse de l'Errant brille sur la jauge de Gloire. Touche-la quand tu veux, c'est l'attaque la plus forte de l'équipe.",
    fantome: "Quand tu choisis une compétence, un jeton en pointillés apparaît dans la File : c'est là que tu rejoueras.",
    don: "Le Don des Moires. Une carte nouvelle, des doublons pour renforcer une carte, ou des drachmes. Choisis selon ce qui te manque.",
    collection: "Ta Collection est sur l'accueil (📜). Avec assez de doublons et de drachmes, une carte monte de niveau. À partir du jour 4, tu choisiras aussi tes 4 cartes par héros avant de partir.",
    niveau: "Ton équipe monte de niveau. Elle frappe plus fort et résiste mieux. Les ennemis, eux aussi, grandissent avec toi.",
    evolution: "Une carte au niveau 5 ! Elle peut maintenant évoluer une fois : nouveau nom, nouvelle forme, et un effet en plus. Ouvre sa fiche dans tes Cartes.",
    lierCarte: "L'Errant a appris un geste nouveau : 🧵 Lier. Il ne sert pas à frapper. Quand une créature sauvage est presque à bout (moins de 35 % de PV), il peut nouer son fil au tien. Garde-la en vie jusque-là, puis essaie.",
    lienRate: "Le fil a glissé : ça arrive. Frappe-la encore un peu et retente, la chance monte quand ses PV baissent. Et chaque créature de cette espèce que tu vaincs rend le nœud suivant plus sûr.",
    choixCrea: "Tu as plusieurs créatures, maintenant. Une seule part avec toi : choisis-la en haut de la Préparation. Regarde ce qui t'attend aujourd'hui et prends celle dont l'affinité frappe fort contre.",
    codex: "Le Codex garde la trace de chaque créature croisée : vue, vaincue, liée. Les silhouettes sont celles que tu n'as pas encore rencontrées. Touche une fiche pour lire ce qu'on sait d'elle.",
    lier: "Ce fil est à nu. Avec 🧵 Lier, l'Errant peut le nouer au sien : la créature ne meurt pas, elle te suit. Plus elle est faible, plus le nœud tient. Les Gardiens 👑, eux, ne se lient pas.",
    lie: "Le nœud tient. Ta nouvelle créature rejoint l'Enclos de Chiron (onglet Cartes) : tu pourras l'emmener à la place de Kelos, depuis l'Enclos ou la Préparation. Le Codex garde aussi sa trace.",
    tapisserie: "Voilà ton premier rang. Chaque jour en ajoutera un. Or pour une victoire parfaite, gris pour une défaite : l'histoire continue quand même.",
    discret: "Tu connais les bases. Désormais je me tais, sauf pour les nouveautés. Le bouton 💡 te donne un indice si tu en veux un.",
    poids: "Chaque action a un poids. Léger : tu rejoues vite. Lourd : tu frappes fort, mais tu recules dans la File. Le jeton en pointillés te montre où.",
    garde: "La Garde : protège un allié. Le prochain coup qui le vise sera pour toi, et tu n'en prendras que la moitié. Regarde les intentions pour savoir qui protéger.",
    renfort: "Une créature en renfort ne prend pas de place dans l'équipe : elle intervient seule toutes les 3 actions de tes héros, avec son don (soin, bouclier, marque, énergie...). Elle progresse aussi en lien à chaque victoire.",
    chimere: "Ta Chimère remplace Kelos dans l'équipe. Tu peux reprendre Kelos quand tu veux, depuis l'Enclos ou la préparation. Ses cartes viennent des espèces sacrifiées : améliorer ces cartes la renforce aussi.",
    comboEnnemi: "Attention : une annonce ennemie en violet 💥 prépare un combo sur un de tes héros. Mets-le en garde (la garde efface sa marque et amortit le coup), étourdis l'ennemi, ou abats-le avant qu'il joue.",
    combo: "Le bouton violet : cette carte ferait réagir un ennemi déjà marqué. La roue ☯️ liste tous les combos de ton équipe, et la fiche de chaque carte dit avec quelles cartes elle réagit.",
    reaction: "Une réaction ! Ton coup a frappé une cible marquée par une autre affinité. Varie les affinités de ton équipe et enchaîne-les : la roue ☯️ en haut de l'écran donne toutes les paires.",
    interrompu: "Interrompu ! Étourdir un ennemi qui prépare une grande attaque (⚠️ dans son intention) la lui fait perdre, et te rapporte de la Gloire.",
    phase: "À mi-vie, un Gardien passe en deuxième phase : il se déchaîne, appelle des renforts ou se protège. Garde des forces pour la suite.",
    marque: "Ton coup a laissé une marque sur la cible (l'icône sur sa carte). Frappe-la avec une autre affinité de la bonne paire pour déclencher une réaction.",
    efficace: "Efficace ! Flamme bat Sylve, Sylve bat Onde, Onde bat Flamme. Foudre bat Vent, Vent bat Roc, Roc bat Foudre.",
    peuEfficace: "Peu efficace. Cette affinité est faible contre ta cible. Touche 📖 en haut à droite pour revoir le cycle dans le Lexique.",
    gloireIntro: "Nouveau : la Gloire, la barre dorée sous ton équipe. Elle monte à chaque coup, surtout s'il est efficace. Pleine, elle débloque la Prouesse.",
    gloire: "La Gloire est pleine. L'Errant peut lancer la Phalange des Moires : toute l'équipe frappe ensemble.",
    hubris: "Attention à l'Hubris. Les dieux tolèrent l'audace, pas l'orgueil. À 100, Némésis te fait perdre un tour.",
    nemesis: "Némésis est passée. Je te l'avais dit, les fils trop tendus se rompent.",
    annonce: "⚠️ Un grand coup se prépare : il touchera toute ton équipe. Soigne ou frappe avant qu'il ne parte.",
    gardien: "Le Gardien. Cette Hydre fait repousser une tête à chaque gros coup qui n'est pas de Flamme. Le feu cautérise, mais l'eau résiste au feu. À toi de doser.",
    tete: "Une tête repousse. Chaque tête, c'est une morsure de plus à chacun de ses tours.",
    ko: "Un des tiens est tombé. Il se relèvera demain, mais l'épreuve du jour n'attend pas.",
    victoire: "Le fil tient. Pour aujourd'hui.",
    defaite: "Le fil a cédé, pas rompu. Lis l'indice ci-dessous, puis reviens. L'Entraînement 🎯 rejoue l'épreuve en Écho, sans récompense."
  };

  // Lexique consultable à tout moment
  // Ce que disent les Gardiens pendant le combat : [à l'entrée, à la deuxième phase, quand ils faiblissent]. *texte* = narration
  const PAROLES_GARDIENS = {
    cyclope: ["Petit tisserand. Mes montagnes n'aiment pas les fils.", "Tu m'as fâché. Personne ne fâche un Cyclope !", "Mon œil... je ne vois plus tes fils..."],
    chimere: ["*Trois gueules grondent, chacune sur un ton différent.*", "*La chèvre bêle, le serpent siffle, le lion rugit.*", "*La Chimère recule. Ses trois têtes hésitent.*"],
    hydre: ["*Sept têtes se lèvent hors de l'eau noire.*", "*Chaque plaie bouillonne et se referme.*", "*L'Hydre plonge à moitié, elle cherche à fuir.*"],
    sanglier: ["*Le Sanglier souffle un nuage de vapeur. Il t'a choisi.*", "*Il racle le sol jusqu'à la roche.*", "*Ses défenses tremblent. Il fatigue.*"],
    lysandre: ["Ma Dame veut savoir de quoi tu es fait. Montre-moi.", "Encore un souvenir de moins. Je n'en ai plus besoin.", "Pourquoi est-ce que je me souviens de toi ?"],
    hydre_eveillee: ["*L'Hydre éveillée ouvre des yeux qui n'ont jamais dormi.*", "*Les têtes coupées repoussent, deux par deux.*", "*L'étang lui-même semble la retenir.*"],
    chimere_forges: ["*La Chimère sort de la fournaise, couverte de bronze fondu.*", "*Elle plonge dans la lave et en ressort plus rouge encore.*", "*Le bronze refroidit sur sa peau. Elle ralentit.*"],
    arges: ["La lueur est à moi. Tu viens me la voler, toi aussi ?", "Mon enclume chante ! Écoute-la gronder !", "Le fil d'or... il me serrait trop fort..."],
    lysandre_lame: ["Cette lame coupe les fils sans destin. Le tien, Errant.", "Atropos m'a promis que je n'aurais plus mal.", "Si je pose cette lame... qui serai-je ?"],
    talos: ["*Le géant de bronze tourne la tête dans un grincement immense.*", "*Le métal en fusion coule dans ses veines et le ressoude.*", "*Le clou de sa cheville vacille.*"],
    campe: ["Personne ne sort de ma prison. Personne.", "Mes serpents ont faim, tisserand. Très faim.", "Les Cyclopes... ils vont s'enfuir..."],
    triton: ["La mer m'obéit. Et toi, tu es sur la mer.", "Néréides ! À moi !", "Ma conque... elle se fend..."],
    circe: ["Encore des voyageurs. J'ai justement des cochons à nourrir.", "Un philtre pour moi, cette fois. Juste un.", "Tu résistes à mes charmes ? Personne n'y résiste..."],
    scylla: ["*Six têtes se penchent hors de la falaise. Elles ont faim.*", "*Les six gueules hurlent ensemble.*", "*Scylla se replie dans sa grotte en gémissant.*"],
    charybde: ["*La mer se creuse. Au fond, une bouche immense.*", "*Charybde avale la mer et reprend des forces.*", "*Le tourbillon faiblit. On aperçoit le fond.*"],
    ketos: ["*Une ombre plus grande que le navire glisse sous la coque.*", "*Kétos fend le rocher d'un coup de queue.*", "*Le monstre des abysses cherche à replonger.*"]
  };
  const LEXIQUE = [
    { cat: 'Combat', icone: '☯️', terme: 'Réactions', texte: "Un coup d'affinité laisse une marque sur sa cible (💧 Trempé, 🔥 Embrasé, 🌿 Enraciné, ⚡ Chargé, 🌪️ Soufflé, 🪨 Ébranlé, ☀️ Ébloui, 🌑 Voilé) pendant 2 de ses tours. Un coup d'une autre affinité qui forme une paire déclenche une réaction : Électrocution (Onde + Foudre), Brasier (Flamme + Vent), Incendie (Sylve + Flamme), Vapeur (Onde + Flamme), Éboulement (Roc + Vent), Pétrification (Roc + Sylve), Floraison (Onde + Sylve), Éclipse (Lumière + Ombre), Tempête (Foudre + Vent), Fracture (Roc + Foudre). La roue ☯️ en combat les détaille. Les ennemis peuvent en faire autant, et se coordonnent : leur annonce devient violette 💥 quand un combo se prépare. Se mettre en garde efface la marque du héros protégé." },
    { cat: 'Combat', icone: '☠️', terme: 'États', texte: "Poison : dégâts chaque tour, sans tenir compte de la défense. Affaibli : -25 % d'attaque. Garde brisée : -40 % de défense. Régénération : des PV chaque tour. Étourdi : perd son prochain tour." },
    { cat: 'Combat', icone: '✋', terme: 'Interrompre', texte: "Quand un ennemi prépare une grande attaque (⚠️ dans son intention), l'étourdir la lui fait perdre et rapporte 25 de Gloire." },
    { cat: 'Combat', icone: '🛡️', terme: 'Rôles des ennemis', texte: "Protecteur (🛡️ Provocation) : tant qu'il est debout, tes coups simples doivent le viser ; les coups de zone passent. Voleur d'énergie (🫳) : ses coups te prennent de l'énergie." },
    { cat: 'Combat', icone: '⚠️', terme: 'Deuxième phase', texte: "À la moitié de ses PV, un Gardien passe en deuxième phase : selon lui, il enrage, se protège, se régénère ou appelle des renforts." },
    { cat: 'Cartes', icone: '🌟', terme: 'Éveil', texte: "Une carte au niveau maximum (évoluée si elle peut l'être) peut encore s'éveiller, jusqu'à 3 étoiles : +6 % de puissance par étoile. Chaque étoile coûte des exemplaires de la carte, des éclats d'oracle et des perles. Le bouton est dans sa fiche." },
    { cat: 'Cartes', icone: '🃏', terme: 'Emplacements', texte: "Chaque personnage porte 4 cartes en combat, pas une de plus (la Garde et, pour l'Errant, le Lien s'y ajoutent toujours). La seconde Voie de l'Errant élargit son choix de cartes, pas leur nombre." },
    { cat: 'Combat', icone: '🎁', terme: 'Butin', texte: "Chaque personnage porte trois objets : un talisman (forgé), une arme et une parure (trouvées dans des coffres). Un coffre tombe à chaque épreuve gagnée, à chaque victoire dans l'Arène, à 50 % et 100 % du Titan. Cinq raretés : commun, peu commun, rare (deux bonus), épique (deux bonus et un effet), légendaire (un objet unique par héros). Au moins un épique tous les 10 coffres. On équipe et on vend dans Cartes, onglet Équipement." },
    { cat: 'Créatures', icone: '🧵', terme: 'Lien', texte: "Plus une créature liée combat à tes côtés, plus votre lien grandit (niveaux 1 à 5, après 3, 7, 12 et 18 victoires) : +5 % de PV et d'attaque par niveau. Le niveau se voit dans l'Enclos." },
    { cat: 'Cartes', icone: '✦', terme: 'Évolution', texte: "Une carte au niveau 5 peut évoluer une fois, contre 300 drachmes : elle change de nom et d'illustration, et gagne un effet (critique, étourdissement, coût réduit, double coup...). Le détail est dans sa fiche." },
    { cat: 'Récit', icone: '📜', terme: 'Chant', texte: "Une saison de 30 jours, dans une région, autour d'un Sceau. Le Chant I se passe dans les Vals d'Aelwen, le Chant II sous les Monts du Nord (la Forge sous la Montagne), le Chant III en mer (les Îles du Couchant), chacun en quatre chapitres. La Chronique (📜, sur la Tapisserie) garde tout ce que tu y as vécu." },
    { cat: 'Combat', icone: '🌊', terme: 'Marée', texte: "Au Chant III, en mer : toutes les 8 actions, la mer monte ou descend. Marée haute, les coups d'Onde font 25 % de dégâts en plus, des deux côtés. Kétos, lui, plonge à marée haute (il encaisse moins) et s'échoue à marée basse (il encaisse plus)." },
    { cat: 'Récit', icone: '🤝', terme: 'Invité', texte: "Aux Chants II et III, un allié de passage peut rejoindre ton équipe pour quelques épreuves, selon tes choix. Tu le diriges comme tes héros." },
    { cat: 'Récit', icone: '🔀', terme: 'Choix', texte: "Certains jours se terminent par un choix. Il est définitif : il change des répliques, des combats et parfois la fin du Chant." },
    { cat: 'Récit', icone: '✨', terme: 'Sceau', texte: "Une des sept pierres d'étoile qui enchaînent Kronar, le Titan qui dévore. Elles se fissurent. Celui du Chant I, le Sceau de Maïa, dort sous l'étang noir ; celui du Chant II sous les Monts du Nord, gardé par Campé ; celui du Chant III sous le rocher d'Andromède, à l'Ouest." },
    { cat: 'Récit', icone: '🥷', terme: 'Effilés', texte: "Le culte d'Atropos. Ces mortels se coupent eux-mêmes leurs souvenirs et veulent briser les Sceaux. On ne lie pas un fil humain." },
    { cat: 'Combat', icone: '⏳', terme: 'File', texte: "La rangée en haut de l'écran : l'ordre des 8 prochains tours. Le plus grand jeton joue maintenant." },
    { cat: 'Combat', icone: '🔹', terme: 'Énergie', texte: "Les points bleus sous chaque héros. +1 au début de chaque tour (max 5). Les compétences fortes en coûtent (🔹🔹 = 2 points). Les compétences gratuites n'en coûtent pas." },
    { cat: 'Combat', icone: '💥', terme: 'Puissance', texte: "La force de base d'une attaque (Puiss. 40). Les dégâts réels dépendent aussi de l'attaque du lanceur, de la défense de la cible, de l'affinité et d'un peu de hasard." },
    { cat: 'Combat', icone: '🪶', terme: 'Poids', texte: "Léger : tu rejoues vite. Normal. Lourd : tu frappes fort mais tu recules dans la File." },
    { cat: 'Combat', icone: '🛡️', terme: 'Garde', texte: "Tu protèges un allié jusqu'à ton prochain tour : le prochain coup qui le vise est pour toi, et tu n'en prends que la moitié." },
    { cat: 'Combat', icone: '⏩', terme: 'Présage', texte: "Compétence de Phaéna : l'allié choisi joue juste après elle." },
    { cat: 'Combat', icone: '🏆', terme: 'Gloire', texte: "Jauge commune. Elle monte quand tu touches, surtout avec un coup efficace, un critique ou un ennemi vaincu. Pleine : la Prouesse est disponible." },
    { cat: 'Combat', icone: '⚔️', terme: 'Prouesse', texte: "La Phalange des Moires : l'Errant frappe tous les ennemis d'un coup. Vide la Gloire." },
    { cat: 'Combat', icone: '🎯', terme: 'Intention', texte: "Au-dessus de chaque ennemi : ce qu'il fera à son prochain tour, sa cible et les dégâts estimés. ⚠️ signale un grand coup qui touche toute l'équipe." },
    { cat: 'Combat', icone: '◌', terme: 'Jeton fantôme', texte: "Le jeton en pointillés dans la File, quand tu choisis une compétence : là où ton héros rejouera ensuite." },
    { cat: 'Combat', icone: '💡', terme: 'Indice', texte: "Du jour 4 au jour 10, le bouton 💡 surligne une bonne action. Ensuite, à toi de jouer." },
    { cat: 'Épreuve', icone: '♨️', terme: 'Chaleur des Forges', texte: "Dans certaines épreuves du Chant II, la chaleur monte toutes les 9 actions et brûle tout le monde, de plus en plus fort. Les unités d'Onde et de Flamme ne la craignent pas. Ne traîne pas." },
    { cat: 'Combat', icone: '⛓️', terme: 'Chaînes de Campé', texte: "Tant qu'une Chaîne du Tartare tient, Campé ne prend que 35 % des dégâts. Brise les chaînes d'abord : elle enrage alors (+25 % d'attaque), mais elle n'est plus protégée." },
    { cat: 'Combat', icone: '👻', terme: 'Soif', texte: "La Kère boit la vie : elle récupère la moitié des dégâts de sa Soif. Abats-la vite, ou frappe-la avec la Lumière." },
    { cat: 'Épreuve', icone: '🧵', terme: 'Tapisserie', texte: "Chaque épreuve tisse un rang. Fil d'or : 3 étoiles. Couleur de ton affinité favorite : victoire. Gris : défaite, mais l'histoire continue. Touche un rang pour revoir ta journée." },
    { cat: 'États', icone: '🔥', terme: 'Brûlure', texte: "Perd quelques PV au début de ses 2 prochains tours." },
    { cat: 'États', icone: '💫', terme: 'Étourdi', texte: "Perd son prochain tour." },
    { cat: 'États', icone: '♨️', terme: 'Cautérisé', texte: "Propre à l'Hydre : aucune tête ne peut repousser pendant 2 de ses tours." },
    { cat: 'États', icone: '🐍', terme: 'Têtes', texte: "Nombre de têtes de l'Hydre. Chaque tête = une attaque par tour." },
    { cat: 'Combat', icone: '🧵', terme: 'Lier', texte: "Action de l'Errant (à partir du jour 4, 🔹2). Sur une créature à moins de 35 % de PV (hors Gardien), noue son fil au tien. Plus elle est faible, plus la chance est grande, et chaque spécimen déjà vaincu l'augmente encore. Une créature liée rejoint ton Enclos (10 places), même si tu as déjà cette espèce." },
    { cat: 'Cartes', icone: '🐾', terme: 'Créature d\'équipe', texte: "Le troisième membre de ton équipe : Kelos ou une créature de ton Enclos. Tu la choisis dans l'Enclos ou dans la Préparation. Ses cartes s'améliorent comme les autres ; son trait la rend un peu différente des autres de son espèce." },
    { cat: 'Épreuve', icone: '📖', terme: 'Codex', texte: "Le bestiaire de tout ce que tu as croisé : vu, vaincu, lié. Les silhouettes ❔ sont les créatures qui t'attendent encore." },
    { cat: 'Cartes', icone: '🧭', terme: 'Voies', texte: "Au niveau 5, l'Errant choisit sa Voie : Hoplite (défense), Chasseur (vitesse, critiques) ou Mystique (Énergie, Ombre et Lumière). Chacune donne un passif et deux cartes exclusives. Au niveau 10, une Voie secondaire ajoute ses deux cartes (sans le passif)." },
    { cat: 'Cartes', icone: '📜', terme: 'Serments', texte: "Aux niveaux 4, 8, 12, 16 et 20, un choix définitif entre deux bénédictions pour toute l'équipe." },
    { cat: 'Cartes', icone: '🃏', terme: 'Cartes', texte: "Chaque capacité est une carte, avec une rareté (Commune, Rare, Épique, Légendaire) et un niveau de 1 à 5. Chaque niveau donne +10 % de puissance." },
    { cat: 'Cartes', icone: '⬆', terme: 'Améliorer', texte: "Il faut des doublons de la carte et des drachmes. Les cartes rares demandent moins de doublons que les communes." },
    { cat: 'Cartes', icone: '🪙', terme: 'Drachmes', texte: "La monnaie du jeu, gagnée à chaque épreuve (plus avec des étoiles). Elle sert à payer les améliorations." },
    { cat: 'Cartes', icone: '⚔️', terme: 'Préparation', texte: "À partir du jour 4, avant chaque épreuve, tu choisis 4 cartes par héros. La Garde et la Prouesse sont toujours disponibles." },
    { cat: 'Cartes', icone: '🎁', terme: 'Don des Moires', texte: "Après chaque victoire, choisis 1 récompense parmi 3 : une carte inédite, des doublons ou une bourse. Passer rapporte 25 drachmes." },
    { cat: 'Cartes', icone: '✨', terme: 'Niveau d\'équipe', texte: "L'XP des épreuves fait monter le niveau de l'équipe : +4 % de PV et d'attaque par niveau pour tous tes héros. Les ennemis grandissent aussi." },
    { cat: 'Épreuve', icone: '🏺', terme: 'Offrande du jour', texte: "Une amphore gratuite à ouvrir chaque jour sur l'accueil : des drachmes, des doublons, parfois une carte inédite. Sa qualité dépend de ta série. Les taux sont consultables." },
    { cat: 'Épreuve', icone: '🔥', terme: 'Série', texte: "Le nombre de jours de suite où tu ouvres l'Offrande. Paliers : 3, 7, 14 jours. Un jour manqué fait reculer d'un palier, sans remise à zéro." },
    { cat: 'Épreuve', icone: '🧵', terme: 'Fil de réserve', texte: "Gagné tous les 7 jours de série, sur la Route, contre le Titan ou chez Hermès (3 au maximum). Il protège automatiquement ta série si tu manques un jour." },
    { cat: 'Épreuve', icone: '🛤️', terme: 'Route de la Tapisserie', texte: "Aux rangs 2, 4, 6, 9, 12 et 15 de ta Tapisserie, une récompense connue à l'avance : une carte inédite, un Fil de réserve ou une amphore dorée." },
    { cat: 'Épreuve', icone: '☀️', terme: 'Épreuve des Dieux', texte: "Le dimanche, le Gardien est renforcé, et l'XP et les drachmes sont multipliés par 1,5." },
    { cat: 'États', icone: '🔰', terme: 'Bouclier', texte: "Le prochain coup reçu est réduit de moitié." },
    { cat: 'États', icone: '🙈', terme: 'Aveuglé', texte: "Propre au Cyclope : touché par la Lumière, sa prochaine attaque a 45 % de chances de rater." },
    { cat: 'Épreuve', icone: '📅', terme: 'Épreuve du jour', texte: "Une nouvelle épreuve chaque jour. Une seule tentative compte pour les récompenses. Un jour manqué se rattrape plus tard (voir Rattrapage)." },
    { cat: 'Épreuve', icone: '🔁', terme: 'Mode Écho', texte: "Dans l'Entraînement 🎯 : rejouer la dernière épreuve pour tester une autre équipe. Aucune récompense." },
    { cat: 'Épreuve', icone: '⭐', terme: 'Étoiles', texte: "3 : victoire sans perte. 2 : un héros tombé. 1 : victoire de justesse." },
    { cat: 'Épreuve', icone: '⏪', terme: 'Rattrapage', texte: "Chaque jour manqué donne droit à une épreuve de plus, à jouer quand tu veux (3 au maximum en réserve). L'accueil propose alors « Rattraper un jour »." },
    { cat: 'Créatures', icone: '🐾', terme: 'Renfort', texte: "Une créature liée qui ne prend pas de place dans l'équipe : elle intervient seule toutes les 3 actions de tes héros, avec le don de son espèce (Dryade : soigne l'équipe ; Automate et Crabe : bouclier ; Sirène : marque Onde ; Harpie : donne de l'énergie ; Satyre : affaiblit ; Salamandre : brûle ; Chien de cendre : mord deux fois ; Stymphalide : frappe tous les ennemis ; Biche : régénération ; Néréide : soigne et efface les marques). On la choisit à la préparation ou dans sa fiche de l'Enclos." },
    { cat: 'Créatures', icone: '🔗', terme: 'Lien', texte: "Chaque victoire avec une créature (dans l'équipe ou en renfort) renforce son lien : niveau 8 au plus, +5 % de PV et d'attaque par niveau. Au niveau 5, son espèce apprend une carte de lien." },
    { cat: 'Créatures', icone: '🐉', terme: 'Chimère', texte: "Après le premier Sceau, l'Antre d'Échidna (dans l'Enclos) forge une Chimère à partir de cinq créatures liées, sacrifiées : la tête donne l'affinité et la meilleure attaque, le corps les PV et la défense, les pattes la vitesse et une carte, la queue une carte et l'affinité de la Fureur hybride, l'attribut un pouvoir. Coût : 5 sangs de Titan (paliers du Titan, Gardiens vaincus) et 150 drachmes. Plus les liens sacrifiés étaient forts, plus elle l'est." },
    { cat: 'Combat', icone: '🎯', terme: 'Entraînement', texte: "Sous le bouton de l'épreuve : des leçons courtes et sans risque (réactions, parer un combo, interrompre un grand coup, rôles ennemis), 40 drachmes à la première réussite. On y trouve aussi l'Écho : rejouer la dernière épreuve sans récompense." },
    { cat: 'Combat', icone: '💡', terme: 'Revanche', texte: "Après une défaite, Clotho donne un indice précis sur l'adversaire. Contre un Gardien, chaque défaite donne aussi un soutien pour la revanche : +8 % de PV et d'attaque (jusqu'à +16 %), jusqu'à la victoire." },
    { cat: 'Combat', icone: '🔎', terme: 'Fiche en combat', texte: "Touche une carte (ou appuie longtemps pendant que tu vises) pour lire sa fiche : affinité, faiblesses, rôle, états en cours, prochain coup et combo annoncé." },
    { cat: 'Agora', icone: '🏛️', terme: 'Agora', texte: "L'onglet des activités du jour : Oracle, Arène, Expéditions, Titan, Forge et Hermès (son étalage et ses osselets), en plus de l'Offrande et de la Route. Elles s'ouvrent une à une au fil des jours." },
    { cat: 'Agora', icone: '🔮', terme: 'Oracle de Delphes', texte: "Une énigme mythologique par jour, la même pour tous. Bonne réponse : drachmes, éclat d'oracle, et le Présage de la Pythie (faiblesse du prochain gardien, et un coup critique pour toute l'équipe au début de l'épreuve)." },
    { cat: 'Agora', icone: '🏟️', terme: 'Arène des ombres', texte: "Un duel par jour contre l'ombre d'un autre tisserand (son équipe, pilotée par l'ordinateur, à 90 % de sa force). Victoire : +30 trophées ; défaite : -10. Les trophées font monter de ligue." },
    { cat: 'Agora', icone: '🗺️', terme: 'Expéditions', texte: "Jusqu'à trois créatures explorent en même temps les lieux déjà traversés, pour 2, 4 ou 8 heures. Au retour : matériaux, drachmes, parfois un fragment. Butin plus riche si l'affinité de la créature est celle du lieu. Le lieu du jour (⭐), le même pour tout le monde, double le butin et ajoute une perle aux longues expéditions." },
    { cat: 'Agora', icone: '🔥', terme: 'Atelier', texte: "Dans la Forge : fondre l'airain en perle, brûler l'olivier en éclat, tisser de la laine, affûter une carte (+2 doublons, 3 fois par jour) ou envoyer un colis de matériaux à un autre tisserand par le Corbeau. Ailleurs : 12 airain pour aiguiser les armes avant le Titan (+15 % de dégâts)." },
    { cat: 'Agora', icone: '🤝', terme: 'Défi de la semaine', texte: "Un objectif commun à tous les tisserands, du lundi au dimanche (étoiles, épreuves parfaites, victoires ou Titan). Une fois atteint, chacun réclame sa récompense dans l'Agora, jusqu'à la fin de la semaine suivante." },
    { cat: 'Agora', icone: '🏟️', terme: 'Champions', texte: "Chaque jour, deux personnages du récit attendent dans l'Arène, à la mesure de ton équipe. Les battre rapporte autant de trophées qu'une ombre." },
    { cat: 'Agora', icone: '🎲', terme: 'Astragales', texte: "Le jeu d'osselets d'Hermès : mise 10 drachmes, quatre osselets, le plus gros total gagne. Coup de Vénus (faces toutes différentes) : imbattable et payé triple. Chien (quatre 1) : perdu. Dix parties par jour, depuis la tuile d'Hermès." },
    { cat: 'Agora', icone: '🗿', terme: 'Titan de la semaine', texte: "Un boss commun du lundi au dimanche. Un assaut de 12 actions par jour ; les dégâts de tous les tisserands s'additionnent. Récompenses à 25, 50, 75 et 100 % de l'objectif." },
    { cat: 'Agora', icone: '⚒️', terme: 'Forge et talismans', texte: "Héphaïstos forge des talismans (3 niveaux) avec tes matériaux. Le talisman équipé renforce toute ton équipe, partout." },
    { cat: 'Agora', icone: '🪽', terme: 'Marchand Hermès', texte: "Quatre articles par semaine, renouvelés le lundi, chacun achetable une fois : matériaux, perles, Fil de réserve, exemplaires de cartes, fragments." },
    { cat: 'Agora', icone: '🍇', terme: 'Fêtes', texte: "Tous les 9 jours, 2 jours de fête pour tous : Panathénées (Arène doublée), Dionysies (expéditions plus riches), Nuit de Séléné (Oracle doublé)." },
    { cat: 'Récit', icone: '⚖️', terme: 'Penchant', texte: "Honneur, Ruse ou Piété. Chaque choix du Chant compte 10 points ; Titan et victoires d'Arène nourrissent l'Honneur, expéditions la Ruse, bonnes réponses à l'Oracle la Piété (1 point par activité et par jour au plus). Le penchant dominant donne une faveur à l'équipe et change certaines répliques." },
    { cat: 'Récit', icone: '📜', terme: 'Fragments', texte: "Morceaux d'une très vieille tapisserie. Quatre fragments d'une même série révèlent une page du mythe. À lire dans le Codex." },
    { cat: 'Récit', icone: '🧶', terme: 'Les trois Moires', texte: "Clotho file (épreuves, liens), Lachésis mesure (Oracle, Arène, Titan, hauts faits), Atropos coupe (et veut tout trancher)." },
    { cat: 'Cartes', icone: '🐾', terme: 'Enclos de Chiron', texte: "Tes créatures liées, 10 places. Chacune a un surnom et un trait (Vif, Robuste, Féroce, Placide, Fidèle). Tu peux la renommer, la mettre dans l'équipe ou la libérer." },
    { cat: 'Épreuve', icone: '🏅', terme: 'Hauts faits', texte: "14 exploits à accomplir (Codex). Ils donnent des titres à afficher dans le classement." },
    { cat: 'Épreuve', icone: '🐦‍⬛', terme: "Corbeau d'Hermès", texte: "La messagerie entre tisserands (icône du bandeau) : messages, présages rapides et réactions aux épreuves des autres." }
  ];

  const Donnees = { INVITES, EVOLUTIONS, COUT_EVOLUTION, LIER, CREATURES, VOIES, SERMENTS, RARETES, CARTES_DEPART, EQUIPEMENT_DEPART, HEROS, ENNEMIS, JOURS, CLOTHO, LEXIQUE, PAROLES_GARDIENS, epreuveDuJour, equipeDuJour, ennemisDeRencontre, SOIN_ENTRE };
  if (typeof module !== 'undefined' && module.exports) module.exports = Donnees;
  else racine.Donnees = Donnees;
})(typeof window !== 'undefined' ? window : this);
