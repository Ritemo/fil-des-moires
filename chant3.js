/* Le Fil des Moires : Chant III, « Les Îles du Couchant » (jours 61 à 90 du Chant).
   Même format que chant2.js. Les jours sont numérotés 61 à 90 : c'est le « jour du Chant » (jc), compté à partir du
   lendemain de la victoire sur Campé (histoire.debutChant3). Les choix sont gardés sous les clés j71, j79, j86.
   Une épreuve peut avoir « maree: true » (la Marée : toutes les 8 actions, la mer monte ou descend ; marée haute, l'Onde frappe plus fort). */
(function (racine) {
  'use strict';
  const C1 = typeof module !== 'undefined' && module.exports ? require('./chant1.js') : racine.Chant1;

  // Nouveaux personnages (ajoutés à ceux des Chants I et II)
  Object.assign(C1.PERSOS, {
    glaucos: { nom: 'Glaucos, le pêcheur des dieux', emoji: '👴' },
    circe: { nom: "Circé d'Aiaié", emoji: '🧙‍♀️' },
    scylla: { nom: 'Scylla', emoji: '🐙' }
  });

  const CHAPITRES = [
    { num: 'IX', titre: 'Le Port des fileuses', debut: 61, fin: 67 },
    { num: 'X', titre: "L'Île de Circé", debut: 68, fin: 74 },
    { num: 'XI', titre: 'Les Écueils', debut: 75, fin: 81 },
    { num: 'XII', titre: "Le Phare d'Atropos", debut: 82, fin: 90 }
  ];
  const chapitreDu = jc => CHAPITRES.find(c => jc >= c.debut && jc <= c.fin) || null;

  const R = (nom, ennemis, modif) => ({ nom, ennemis, modif: modif || null });
  const G = (nom, id, modif) => ({ nom: 'Le Gardien : ' + nom, ennemis: [id], modif: modif || null });

  const JOURS = {
    // ---------- Chapitre IX : Le Port des fileuses ----------
    61: {
      titre: 'La mer au bout des fils',
      presage: "« Deux Sceaux tiennent. À l'Ouest, là où le soleil se couche dans l'eau, le troisième se fend sans bruit. »",
      nouveau: 'Le Chant III commence. Nouvel ennemi : la Néréide troublée (Onde, elle soigne ses alliés, on peut la lier). La Sylve la blesse.',
      scene: [
        ['clotho', "Tu es remonté du Tartare avec de la suie jusqu'aux yeux. Lave-toi dans la mer, Errant : c'est là que tu vas."],
        ['clotho', "Le troisième Sceau dort sous les Îles du Couchant, au bout du monde connu. Les marins disent que la mer y avale le soleil chaque soir."],
        ['phaena', "Je vois moins bien chaque jour. Mais la mer, je l'entends. Elle chante faux."],
        ['narrateur', "La créature que tu as offerte au Sceau des Monts te manque. Kelos regarde souvent derrière lui.", 'j57=creature'],
        ['kelos', "Kelos plonge le bec dans l'écume et le ressort aussitôt, furieux. L'eau est salée. Personne ne l'avait prévenu."]
      ],
      rencontres: [R('La grève', ['harpie', 'sirene']), R('Les rochers', ['nereide', 'harpie']), R("L'écume", ['nereide', 'sirene'])],
      fin: {
        victoire: ['phaena', "Les Néréides gardaient les marins, autrefois. Quelqu'un a emmêlé leurs fils. Encore."],
        defaite: ['phaena', "La mer nous a repoussés. Elle est plus vieille que nous, et elle le sait."]
      }
    },
    62: {
      titre: 'Le port de Phalère',
      presage: "« Dans le port, aucun bateau ne part plus. Ceux qui sont partis reviennent sans équipage, voiles déchirées. »",
      nouveau: "Nouvel ennemi : le Pirate tyrrhénien (Airain, il vise le plus faible, son Grappin repousse dans la file). On ne lie pas un homme.",
      scene: [
        ['narrateur', "Le port sent le goudron et le poisson. Sur les quais, des femmes filent des cordages en silence."],
        ['phaena', "Ce sont des fileuses. Elles tissent des voiles pour des bateaux qui ne partent plus."],
        ['narrateur', "Une fileuse lève les yeux : « Les pirates prennent nos maris pour les vendre aux Effilés. Un fil coupé, une drachme. »"],
        ['clotho', "Des mortels qui vendent des fils. Atropos n'a même plus besoin de se salir les mains."]
      ],
      rencontres: [R('Les quais', ['pirate', 'harpie']), R('Les entrepôts', ['pirate', 'pirate']), R('La galère noire', ['pirate', 'effile', 'sirene'])],
      fin: {
        victoire: ['phaena', "Les fileuses chantent. C'est la première fois depuis des semaines, disent-elles."],
        defaite: ['phaena', "Les pirates sont repartis avec leurs prisonniers. Nous les retrouverons."]
      }
    },
    63: {
      titre: 'Le vieux pêcheur à la queue de poisson',
      presage: "« Sous le ponton, un vieil homme à la barbe verte répare un filet. À partir de la taille, il a une queue de poisson. »",
      nouveau: "La Marée apparaît : toutes les 8 actions, la mer monte ou descend. Marée haute, l'Onde frappe 25 % plus fort, des deux côtés. Glaucos, un dieu marin, rejoint l'équipe.",
      maree: true, invite: 'glaucos',
      scene: [
        ['glaucos', "N'aie pas peur, petit. Je m'appelle Glaucos. J'étais pêcheur à Anthédon, avant de manger une herbe que je n'aurais pas dû manger."],
        ['glaucos', "Elle m'a donné l'éternité et cette queue de poisson. On ne choisit pas toujours ce qu'on gagne."],
        ['glaucos', "Je connais la route du Couchant. Toutes les îles, tous les écueils. Et je sais ce qui dort sous le troisième Sceau."],
        ['phaena', "Son fil est vert, et il sent la mer. Il dit vrai, Errant. Mais il ne dit pas tout."]
      ],
      rencontres: [R('Le ponton', ['nereide', 'pirate']), R('La marée montante', ['nereide', 'sirene', 'harpie']), R('Le chenal', ['pirate', 'nereide'])],
      fin: {
        victoire: ['glaucos', "Tu te bats bien, pour quelqu'un qui n'a pas de queue de poisson. Demain, on prend la mer."],
        defaite: ['glaucos', "La marée était contre nous. Elle change toutes les heures, petit. Toi aussi, tu changeras."]
      }
    },
    64: {
      titre: 'Le premier jour en mer',
      presage: "« Un navire prêté par les fileuses, une voile neuve, et des crabes plus gros que des boucliers sur les récifs. »",
      nouveau: "Nouvel ennemi : le Crabe de Carcinos (Roc, lent et très solide, on peut le lier). Le Vent le renverse. Aujourd'hui, les crabes se lient plus facilement.",
      maree: true, invite: 'glaucos', lienBonus: 0.1,
      scene: [
        ['narrateur', "Le navire s'appelle l'Alcyon. Les fileuses ont tissé sa voile en une nuit, avec un fil d'or au milieu."],
        ['glaucos', "Les récifs de Carcinos. Le crabe qu'Héra envoya contre Héraclès a eu beaucoup d'enfants. Ils n'aiment pas les visiteurs."],
        ['kelos', "Kelos s'est perché en haut du mât. Il refuse d'en descendre tant que le pont bouge."]
      ],
      rencontres: [R('Les premiers récifs', ['crabe', 'harpie']), R('Le banc de sable', ['crabe', 'nereide']), R('La passe étroite', ['crabe', 'crabe'])],
      fin: {
        victoire: ['glaucos', "Le navire tient, l'équipage aussi. C'est déjà plus que la plupart de ceux qui passent ici."],
        defaite: ['glaucos', "Une pince a fendu la coque. Les fileuses la recoudront. Elles recousent tout."]
      }
    },
    65: {
      titre: 'Les Néréides en colère',
      presage: "« Cinquante sœurs nagent autour du navire. Elles chantent la même chanson, et c'est une chanson de deuil. »",
      nouveau: "Aujourd'hui, les Néréides se lient plus facilement.",
      maree: true, invite: 'glaucos', lienBonus: 0.1,
      scene: [
        ['phaena', "Leurs fils sont noués ensemble, toutes les cinquante. Quelqu'un les a attachées comme on attache des chèvres."],
        ['glaucos', "Ce sont les filles de Nérée. Elles me connaissent. Elles devraient me connaître."],
        ['clotho', "Un fil démêlé redevient un fil. Délivre celles que tu peux. Les autres suivront."]
      ],
      rencontres: [R('Le cercle des sœurs', ['nereide', 'nereide']), R('Le chant de deuil', ['nereide', 'sirene', 'nereide']), R("L'aînée", ['nereide', 'crabe', 'nereide'])],
      fin: {
        victoire: ['glaucos', "Elles se souviennent de moi. L'une d'elles m'a appelé par mon nom. Mon nom d'avant."],
        defaite: ['glaucos', "Elles chantent encore. Mais j'ai entendu une voix douter, au milieu du chœur."]
      }
    },
    66: {
      titre: 'La conque noire',
      presage: "« Le ciel tourne au violet. Au loin, une conque souffle une note si grave que les mouettes tombent du ciel. »",
      maree: true, invite: 'glaucos',
      scene: [
        ['glaucos', "Triton, le fils de Poséidon. Sa conque d'or calmait les tempêtes. Celle-ci est noire. Elle les appelle."],
        ['narrateur', "Une galère des Effilés croise devant l'Alcyon. Sur sa proue, une conque d'or, enchaînée comme un prisonnier."],
        ['phaena', "Ils lui ont volé sa conque et lui en ont donné une autre. Il ne sait même pas qu'il souffle pour eux."],
        ['clotho', "Rends-lui sa conque, Errant. Une tempête de moins, c'est toujours ça."]
      ],
      rencontres: [R('Les vagues hautes', ['harpie', 'stymphalide', 'nereide'], { pvMax: 0.85 }), R('La galère des Effilés', ['effile', 'pirate', 'effile'], { pvMax: 0.85 }), R('La proue', ['pirate', 'effile', 'kere'], { pvMax: 0.85 })],
      fin: {
        victoire: ['phaena', "La conque d'or est à bord. Elle est froide. Et la note grave approche."],
        defaite: ['phaena', "La galère s'éloigne avec la conque. Demain, Triton viendra nous chercher lui-même."]
      }
    },
    67: {
      titre: 'Triton de la tempête',
      presage: "« Le fils de Poséidon sort de l'eau, immense, une conque noire aux lèvres. Le ciel se fend en deux. »",
      nouveau: "Gardien du chapitre : Triton (Vent). La Foudre le blesse, le Roc lui résiste. Sa Conque des tempêtes repousse toute l'équipe dans la file.",
      maree: true, invite: 'glaucos',
      scene: [
        ['narrateur', "Triton se dresse au-dessus de l'Alcyon. Sa queue fouette la mer, et le navire penche."],
        ['glaucos', "Triton ! C'est moi, Glaucos, d'Anthédon. Regarde ta conque, regarde ce que tu souffles !"],
        ['phaena', "Il n'entend rien. Le vent de sa conque lui remplit la tête."],
        ['clotho', "Fais-le taire. Ensuite, rends-lui sa voix."]
      ],
      rencontres: [R("L'avant-garde", ['nereide', 'harpie']), G('Triton de la tempête', 'triton')],
      fin: {
        victoire: ['glaucos', "Il a repris sa conque d'or. La mer se couche comme un chien fatigué. Il dit merci, à sa manière : en partant sans un mot."],
        defaite: ['glaucos', "Il souffle encore. Mais j'ai vu ses yeux, petit. Il hésite. Demain, il hésitera plus."]
      }
    },
    // ---------- Chapitre X : L'Île de Circé ----------
    68: {
      titre: 'Aiaié',
      presage: "« Une île couverte de forêts, et au milieu, une fumée bleue qui monte d'un palais de pierre. Des lions dorment sur la plage. »",
      nouveau: "Nouvel ennemi : le Marin changé en pourceau (Sylve). La Flamme le blesse. On ne lie pas un homme.",
      invite: 'glaucos',
      scene: [
        ['glaucos', "Aiaié, l'île de Circé. Je ne voulais pas revenir ici. Je suis venu une fois lui demander un philtre d'amour."],
        ['glaucos', "Elle m'a dit qu'elle m'aimait, moi. Quand j'ai refusé, elle s'est vengée sur celle que j'aimais."],
        ['phaena', "Les lions ne bougent pas. Leurs fils sont doux. Ils étaient des hommes, eux aussi."],
        ['kelos', "Kelos se met en boule contre l'Errant. Pour une fois, il ne fait pas semblant de ne pas avoir peur."]
      ],
      rencontres: [R('La plage aux lions', ['pourceau', 'pourceau', 'pourceau']), R('La forêt', ['pourceau', 'stymphalide', 'pourceau']), R('La fumée bleue', ['pourceau', 'biche', 'pourceau'])],
      fin: {
        victoire: ['phaena', "Quand un pourceau tombe, il redevient un homme quelques instants. Il dit merci, puis il s'endort."],
        defaite: ['phaena', "Ils sont nombreux, et ils ne veulent pas vraiment nous faire du mal. C'est le plus difficile."]
      }
    },
    69: {
      titre: "L'équipage d'Ithaque",
      presage: "« Une étable pleine de pourceaux qui pleurent. Sur le sable, un navire au nom effacé, venu d'une île appelée Ithaque. »",
      invite: 'glaucos',
      scene: [
        ['narrateur', "Dans l'étable, des pourceaux se serrent les uns contre les autres. L'un d'eux grave quelque chose dans la boue avec son sabot : un nom de port."],
        ['phaena', "Ce sont les marins d'un roi qui cherche à rentrer chez lui. Leur roi n'est pas là. Il est parti chercher de l'aide."],
        ['glaucos', "Circé ne les relâchera pas. À moins qu'on ne lui donne une meilleure raison de le faire."]
      ],
      rencontres: [R("L'étable", ['pourceau', 'pourceau', 'pourceau']), R('Les gardiens de pierre', ['automate', 'pourceau']), R('Le jardin aux herbes', ['pourceau', 'nereide', 'biche'])],
      fin: {
        victoire: ['phaena', "Ils nous suivent des yeux. Ils espèrent. C'est lourd à porter, l'espoir des autres."],
        defaite: ['phaena', "Les gardiens du palais nous ont repoussés. Le palais nous regarde."]
      }
    },
    70: {
      titre: 'Le palais de pierre',
      presage: "« Une voix chante en tissant, derrière des portes de pierre. La toile est si belle qu'elle fait mal aux yeux. »",
      invite: 'glaucos',
      scene: [
        ['circe', "Entrez, entrez. Je tisse, moi aussi. Mes toiles sont plus belles que celles des Moires, et personne ne les coupe."],
        ['circe', "Glaucos. Tu es revenu. Toujours aussi vieux, toujours aussi vert. Et toujours amoureux de ma petite Scylla ?"],
        ['circe', "Et toi, la petite oracle. Tes yeux s'éteignent. Je pourrais les rallumer. Je peux presque tout, ici."],
        ['phaena', "Ne l'écoute pas, Errant. Ou plutôt, écoute-la bien. Elle ne ment jamais. Elle choisit seulement ce qu'elle dit."]
      ],
      rencontres: [R('Le vestibule', ['pourceau', 'automate', 'pourceau']), R('La salle des toiles', ['pourceau', 'pourceau', 'biche']), R('Les lions du trône', ['pourceau', 'automate', 'pourceau'])],
      fin: {
        victoire: ['circe', "Tu as abîmé mes gardes. Ce n'est pas grave, j'en fabrique tous les jours. Reviens demain : je t'offrirai à boire."],
        defaite: ['circe', "Déjà fatigué ? Repose-toi, petit tisserand. Demain, je t'offrirai à boire."]
      }
    },
    71: {
      titre: 'Le vin de Circé',
      presage: "« Une coupe d'or, un vin couleur de miel, et au fond de la coupe, quelque chose qui tourne lentement. »",
      nouveau: "Un choix t'attend à la fin de l'épreuve, quelle qu'en soit l'issue.",
      invite: 'glaucos',
      scene: [
        ['circe', "Bois. Tous ceux qui viennent ici boivent. Ensuite, ils restent."],
        ['hermes', "Psst. Errant. Avant de boire, regarde ce que j'ai dans la main : une herbe blanche à la racine noire. Le moly. Les dieux l'appellent comme ça."],
        ['hermes', "Avec ça, ses philtres glissent sur toi comme l'eau sur un canard. Gratuit. Enfin, presque."],
        ['hermes', "Tu me dois déjà quelque chose, d'ailleurs. Je n'oublie jamais un passage sans payer.", 'j57=ruse'],
        ['clotho', "Bats-toi d'abord contre ses servants. Tu choisiras ensuite comment entrer chez elle."]
      ],
      rencontres: [R('La cour', ['pourceau', 'pourceau', 'stymphalide']), R('Le cellier', ['automate', 'pourceau', 'biche']), R('La table de Circé', ['pourceau', 'automate', 'pourceau'])],
      fin: {
        victoire: ['circe', "Tu as faim, tu as soif. La coupe t'attend. Prends-la, ou ne la prends pas : c'est la seule chose que je te laisse choisir."],
        defaite: ['circe', "Même vaincu, tu as soif. La coupe t'attend."]
      },
      choix: {
        question: "Circé te tend sa coupe. Hermès te tend le moly. Que fais-tu ?",
        options: [
          { id: 'moly', texte: "Prendre le moly d'Hermès, puis boire", jauge: 'piete', effet: { xp: 80 },
            resultat: "Tu mâches l'herbe amère, puis tu bois. Le vin descend, tiède, et ne te fait rien. Circé pâlit. Elle sait ce que ça veut dire. (Sa Métamorphose aura moins de prise sur toi : Circé sera plus faible. +80 XP)" },
          { id: 'vin', texte: 'Faire semblant de boire et verser le vin dans ta manche', jauge: 'ruse', effet: { drachmes: 40, fil: 1 },
            resultat: "Tu portes la coupe aux lèvres et tu laisses le vin couler dans ta manche. Circé sourit, persuadée de t'avoir. Elle te montre ses trésors, et tu en prends un peu. (+40 drachmes, un Fil de réserve)" },
          { id: 'epee', texte: "Renverser la coupe et lever ton arme", jauge: 'honneur', effet: { xp: 60 },
            resultat: "La coupe roule sur les dalles. Circé recule d'un pas, pour la première fois depuis longtemps. « Un tisserand qui ne boit pas. Intéressant. » (Tu commenceras le combat contre Circé avec de la Gloire. +60 XP)" }
        ],
        defaut: 'moly'
      }
    },
    72: {
      titre: "Le prix d'Hermès",
      presage: "« Une sandale ailée posée sur un rocher. Hermès est assis à côté, et il compte sur ses doigts. »",
      invite: 'glaucos',
      scene: [
        ['hermes', "Bon. On fait les comptes. Je ne suis pas pressé, mais Circé, si."],
        ['hermes', "Sous les Monts, tu es passé par mon chemin sans rien payer. Aujourd'hui, c'est le jour. Je reprends ce que je t'ai prêté : ta chance.", 'j57=ruse'],
        ['hermes', "Le moly, je te l'ai donné. Les dieux te le rendront, ou pas. Moi, je ne demande rien. Pour l'instant.", 'j71=moly'],
        ['phaena', "Il a laissé la porte de derrière ouverte. Il n'est pas si mauvais, au fond. Il aime seulement qu'on le remarque."]
      ],
      rencontres: [R('Le chemin de derrière', ['pourceau', 'biche']), R('La serre aux poisons', ['pourceau', 'automate']), R('Les cuisines', ['pourceau', 'pourceau', 'nereide'])],
      variantes: {
        'j57=ruse': { nouveau: "Hermès réclame le prix du passage sous les Monts : aujourd'hui, les ennemis sont plus forts.",
          rencontres: [R('Le chemin de derrière', ['pourceau', 'biche', 'pourceau'], { pvMax: 1.15, attaque: 1.1 }), R('La serre aux poisons', ['pourceau', 'automate', 'biche'], { pvMax: 1.15, attaque: 1.1 }), R('Les cuisines', ['pourceau', 'pourceau', 'nereide'], { pvMax: 1.15, attaque: 1.1 })] }
      },
      fin: {
        victoire: ['hermes', "Voilà, on est quittes. Ou presque. Je ne suis jamais tout à fait quitte avec personne."],
        defaite: ['hermes', "Tiens, tu as perdu. Ce n'est pas moi, promis. Enfin, pas seulement moi."]
      }
    },
    73: {
      titre: 'La veille dans le jardin',
      presage: "« Circé t'attend dans son jardin. Elle a renvoyé ses lions. Elle n'en a plus besoin. »",
      nouveau: 'La veille : trois rencontres sans répit. Demain, Circé.',
      invite: 'glaucos',
      scene: [
        ['glaucos', "Demain, quand tu l'auras vaincue, demande-lui où est Scylla. Elle seule le sait vraiment."],
        ['phaena', "J'ai réfléchi, cette nuit. Si Circé me propose mes yeux, je dirai non. Je préfère voir les fils que voir le monde."],
        ['phaena', "C'est un mensonge. Mais c'est un mensonge que j'ai besoin de dire."],
        ['clotho', "Garde tes forces, Errant. Une magicienne ne se bat pas loyalement. Elle n'a jamais eu à le faire."]
      ],
      rencontres: [R('Les allées', ['pourceau', 'pourceau', 'biche'], { pvMax: 0.9 }), R('Les fontaines', ['nereide', 'pourceau', 'automate'], { pvMax: 0.9 }), R('Le seuil', ['pourceau', 'automate', 'pourceau'], { pvMax: 0.9 })],
      fin: {
        victoire: ['circe', "Demain, alors. Je mettrai ma plus belle robe. Ce n'est pas tous les jours qu'on me résiste."],
        defaite: ['circe', "Tu arriveras fatigué. Tant mieux. Les gens fatigués écoutent mieux."]
      }
    },
    74: {
      titre: "Circé, l'enchanteresse",
      presage: "« La fille du Soleil se lève de son trône. La lumière se plie autour d'elle, et ses pourceaux grognent à ses pieds. »",
      nouveau: "Gardien du chapitre : Circé (Lumière). L'Ombre la blesse. Tous les 3 tours, sa Métamorphose fait perdre un tour à sa cible ; tous les 4 tours, son Philtre soigne ses pourceaux.",
      invite: 'glaucos',
      scene: [
        ['circe', "Tu sais ce que je fais de ceux qui refusent ma coupe ? Je les écoute. Puis je les change quand même."],
        ['narrateur', "Le moly brûle doucement dans ta bouche. Les sorts de Circé glissent sur toi.", 'j71=moly'],
        ['narrateur', "Ton manteau sent encore le vin. Circé ne s'est toujours pas aperçue que tu n'avais pas bu.", 'j71=vin'],
        ['circe', "Tu as renversé ma coupe. Je n'ai pas oublié. Je n'oublie jamais une coupe renversée.", 'j71=epee'],
        ['glaucos', "Circé. Rends-moi Scylla. Rends-lui son visage, et je partirai pour toujours."],
        ['circe', "Pour toujours, Glaucos ? Personne ne part pour toujours. Même pas toi."]
      ],
      rencontres: [R('Les pourceaux du trône', ['pourceau', 'pourceau']), { nom: "Le Gardien : Circé, l'enchanteresse", ennemis: ['pourceau', 'circe', 'pourceau'], modif: null }],
      variantes: {
        'j71=moly': { rencontres: [R('Les pourceaux du trône', ['pourceau', 'pourceau']), { nom: "Le Gardien : Circé, l'enchanteresse", ennemis: ['pourceau', 'circe', 'pourceau'], modif: { pvMax: 0.85 } }] },
        'j71=epee': { gloireBonus: 60 }
      },
      fin: {
        victoire: ['circe', "Assez. Tu as gagné le droit de partir, et tes marins d'Ithaque aussi. Scylla est au détroit, entre les deux rochers. Je ne peux pas la défaire. Je l'ai trop bien faite."],
        defaite: ['circe', "Reviens quand tu voudras. Je ne bouge pas. C'est l'avantage d'avoir une île à soi."]
      }
    },
    // ---------- Chapitre XI : Les Écueils ----------
    75: {
      titre: 'Le détroit',
      presage: "« Deux rochers face à face. Sur l'un, une grotte d'où sortent des aboiements. Sous l'autre, un trou dans la mer. »",
      maree: true, invite: 'glaucos',
      scene: [
        ['glaucos', "À gauche, Scylla. À droite, Charybde. Entre les deux, la seule route vers l'Ouest."],
        ['glaucos', "Les marins disent qu'il vaut mieux perdre six hommes que le navire. Je n'ai jamais aimé ce proverbe."],
        ['phaena', "Sous Charybde, je sens un fil énorme, enroulé sur lui-même. Ce n'est pas elle. C'est ce qu'elle garde."]
      ],
      rencontres: [R("L'entrée du détroit", ['harpie', 'nereide', 'stymphalide']), R('Les récifs', ['crabe', 'pirate']), R('Les épaves', ['pirate', 'nereide', 'crabe'])],
      fin: {
        victoire: ['glaucos', "On mouille ici, à l'abri. Cette nuit, je te raconterai une histoire. Elle n'est pas drôle."],
        defaite: ['glaucos', "Le détroit nous a recrachés. Il fait ça avec tout le monde, la première fois."]
      }
    },
    76: {
      titre: "L'histoire de Glaucos",
      presage: "« Un feu sur la grève. Le vieux pêcheur parle à voix basse, et même la mer se tait pour l'écouter. »",
      maree: true, invite: 'glaucos',
      scene: [
        ['glaucos', "Scylla était une nymphe. Elle se baignait dans une crique, près de Zancle. Je l'ai aimée le premier jour."],
        ['glaucos', "Elle a eu peur de moi, de ma barbe verte, de ma queue de poisson. Alors je suis allé voir Circé, pour un philtre."],
        ['glaucos', "Circé a versé son poison dans la crique. Le lendemain, Scylla avait six têtes de chienne, et elle ne me reconnaissait plus."],
        ['phaena', "Et depuis, tu nages autour de son rocher."],
        ['glaucos', "Depuis, je nage autour de son rocher."]
      ],
      rencontres: [R('La crique', ['nereide', 'nereide']), R('Les ossements', ['crabe', 'kere']), R('La nuit sur la grève', ['kere', 'nereide', 'pirate'])],
      fin: {
        victoire: ['glaucos', "Merci de m'avoir écouté. Je ne l'avais jamais dit à voix haute."],
        defaite: ['glaucos', "Les Kères rôdent là où les marins sont morts. Ici, il y en a beaucoup."]
      }
    },
    77: {
      titre: 'Les os sur les récifs',
      presage: "« À marée basse, les récifs de Scylla sont blancs. Ce ne sont pas des coquillages. »",
      maree: true, invite: 'glaucos',
      scene: [
        ['narrateur', "Des casques, des rames brisées, des sandales. Une figure de proue en forme de chouette, à moitié mangée par le sel."],
        ['phaena', "Leurs fils sont coupés net. Pas par Atropos. Par des dents."],
        ['clotho', "Scylla n'obéit à personne. C'est pour ça que les Effilés ont posé le troisième Sceau derrière elle : ils n'ont pas besoin de la garder."]
      ],
      rencontres: [R('La grève blanche', ['crabe', 'crabe']), R('La figure de proue', ['kere', 'nereide', 'crabe']), R('La montée vers la grotte', ['stymphalide', 'kere', 'harpie'])],
      fin: {
        victoire: ['phaena', "J'entends ses six voix. Chacune appelle quelqu'un. Une seule appelle Glaucos."],
        defaite: ['phaena', "On reviendra à la marée suivante. La mer, au moins, est patiente."]
      }
    },
    78: {
      titre: 'La grotte aux six voix',
      presage: "« Une grotte au flanc du rocher. Des aboiements, puis un silence, puis une voix de femme qui chante très bas. »",
      nouveau: 'La veille : trois rencontres sans répit. Demain, Scylla.',
      maree: true, invite: 'glaucos',
      scene: [
        ['scylla', "Qui passe ? Qui passe sur ma mer ? Six marins, un navire, ou un navire tout entier ?"],
        ['glaucos', "Scylla. C'est moi. Tu te souviens de la crique ? Des figues que je t'apportais ?"],
        ['scylla', "Je me souviens des figues. Je ne me souviens pas de toi. Va-t'en, vieux poisson, ou mes têtes te mangeront aussi."],
        ['phaena', "Elle a dit « aussi ». Elle a dit « aussi », Glaucos. Elle sait."]
      ],
      rencontres: [R("L'entrée de la grotte", ['kere', 'crabe', 'nereide'], { pvMax: 0.9 }), R('Le couloir des os', ['kere', 'kere', 'crabe'], { pvMax: 0.9 }), R('Le seuil de Scylla', ['nereide', 'kere', 'pirate'], { pvMax: 0.9 })],
      fin: {
        victoire: ['glaucos', "Demain, petit. Quoi qu'il arrive, ne la hais pas. Elle n'a rien choisi."],
        defaite: ['glaucos', "Elle nous a repoussés sans même sortir de sa grotte. Demain, elle sortira."]
      }
    },
    79: {
      titre: 'Scylla aux six têtes',
      presage: "« Six cous de serpent, six gueules de chienne, et tout en haut, un visage de femme qui pleure. »",
      nouveau: "Gardienne du chapitre : Scylla (Ombre). La Lumière la blesse. Ses Six gueules frappent trois fois le plus faible : garde-le avec la Garde. Un choix t'attend à la fin, quelle qu'en soit l'issue.",
      maree: true, invite: 'glaucos',
      scene: [
        ['scylla', "Six têtes, et pas une pour penser à autre chose qu'à manger. Tu sais ce que c'est, d'avoir faim pour six ?"],
        ['glaucos', "Je vais chanter, petit. Pendant que tu te bats. Une chanson d'Anthédon. Peut-être qu'une de ses têtes l'écoutera."],
        ['phaena', "Au milieu de son fil noir, il y a un fil bleu. Tout petit. Il vibre quand Glaucos chante."]
      ],
      rencontres: [R('Les gueules de la grotte', ['kere', 'nereide']), G('Scylla aux six têtes', 'scylla')],
      fin: {
        victoire: ['clotho', "Scylla est à terre, ses six têtes couchées sur les rochers. Glaucos s'approche. Choisis, Errant."],
        defaite: ['clotho', "Scylla s'est retirée dans sa grotte. Elle saigne. Glaucos te regarde. Choisis, Errant."]
      },
      choix: {
        question: 'Scylla est blessée, Glaucos chante pour elle. Que fais-tu ?',
        options: [
          { id: 'chanter', texte: 'Laisser Glaucos chanter jusqu\'au bout', jauge: 'piete', effet: { xp: 100 },
            resultat: "Glaucos chante toute la nuit. À l'aube, une des six têtes pose son museau sur son épaule et ferme les yeux. Il ne partira plus. « Va, petit. Je reste avec elle. » (Glaucos quitte l'équipe, +100 XP)" },
          { id: 'achever', texte: "L'achever, pour qu'elle ne prenne plus jamais de marins", jauge: 'honneur', effet: { drachmes: 80, talisman: 1 },
            resultat: "Ton coup est rapide et juste. Glaucos ne dit rien. Il plonge, et tu ne le revois plus. Les fileuses de Phalère, elles, allumeront un feu en ton honneur. (Glaucos quitte l'équipe, +80 drachmes, ton talisman gagne un niveau)" },
          { id: 'passer', texte: 'Profiter de ce que Scylla écoute la chanson pour passer', jauge: 'ruse', effet: { fil: 1, drachmes: 40 },
            resultat: "Pendant que les six têtes écoutent, tu fais glisser l'Alcyon entre les rochers. Glaucos te rejoint plus loin, les yeux rouges. « Elle a écouté. Une tête a écouté. C'est déjà ça. » (Glaucos reste jusqu'à Charybde, un Fil de réserve, +40 drachmes)" }
        ],
        defaut: 'chanter'
      }
    },
    80: {
      titre: 'Le souffle de Charybde',
      presage: "« Trois fois par jour, la mer descend dans un trou sans fond, puis remonte en hurlant. Entre deux souffles, on a le temps de compter jusqu'à cent. »",
      maree: true, invite: 'glaucos', inviteSi: 'j79=passer',
      scene: [
        ['narrateur', "L'Alcyon est amarré au rocher de Charybde, sous un figuier sauvage. Chaque fois que la mer descend, le navire grince."],
        ['glaucos', "Elle avale, elle recrache. Elle ne pense à rien d'autre. C'est presque reposant, après Scylla.", 'j79=passer'],
        ['phaena', "Glaucos nous manque. Il savait toujours de quel côté venait la vague.", 'j79!=passer'],
        ['phaena', "Le fil énorme est juste en dessous. Charybde ne le garde pas : elle s'enroule autour, comme un chat autour d'un œuf."]
      ],
      rencontres: [R('Le figuier', ['harpie', 'stymphalide', 'nereide']), R('Le rocher qui tremble', ['crabe', 'crabe', 'nereide']), R("Le bord de l'abîme", ['kere', 'nereide', 'crabe'])],
      fin: {
        victoire: ['phaena', "Entre deux souffles, j'ai vu le fond. Il y a quelque chose d'énorme, qui respire très lentement."],
        defaite: ['phaena', "Le tourbillon nous a renvoyés au large. Demain, il faudra plonger dedans."]
      }
    },
    81: {
      titre: 'Charybde',
      presage: "« La mer se creuse en entonnoir. Au fond, une bouche ronde, sans dents, qui avale tout. »",
      nouveau: "Gardienne du chapitre : Charybde (Onde). La Sylve la blesse. Son Tourbillon repousse toute l'équipe dans la file. À marée haute, ses coups d'Onde frappent encore plus fort : profite de la marée basse.",
      maree: true, invite: 'glaucos', inviteSi: 'j79=passer',
      scene: [
        ['clotho', "Elle n'a ni haine ni faim. Elle est une porte, Errant. Et les portes, il faut les ouvrir de force."],
        ['glaucos', "Je te tiens la barre. Toi, frappe quand la mer descend.", 'j79=passer'],
        ['kelos', "Kelos déploie ses ailes au-dessus du tourbillon et pousse un cri que personne ne lui connaissait."]
      ],
      rencontres: [R('Le bord du tourbillon', ['nereide', 'crabe']), G('Charybde', 'charybde')],
      fin: {
        victoire: ['clotho', "Charybde s'est refermée. La mer est plate comme un miroir, et au fond, tu vois la lumière d'un phare. Il n'y avait pas de phare, hier."],
        defaite: ['clotho', "Le tourbillon t'a recraché. Charybde ne garde rien, même pas ses victoires. Reviens."]
      }
    },
    // ---------- Chapitre XII : Le Phare d'Atropos ----------
    82: {
      titre: "L'île sans ombre",
      presage: "« Une île plate, sans arbre, sans pierre, sans ombre. Au milieu, un phare si haut qu'il touche les étoiles. »",
      maree: true,
      scene: [
        ['narrateur', "Sur l'île, rien ne fait d'ombre. Ni les rochers, ni l'Errant, ni Kelos. Le soleil couchant ne se couche pas."],
        ['phaena', "Le phare n'éclaire pas la mer. Il éclaire les fils. Tous les fils du monde, jusqu'ici."],
        ['clotho', "C'est d'ici qu'Atropos regarde. Elle choisit, de là-haut, quel fil couper. Je ne savais pas qu'elle avait construit ça."],
        ['lachesis', "Moi, je savais. Je n'ai rien dit. Je mesure, je ne juge pas."]
      ],
      rencontres: [R('La grève sans ombre', ['effile', 'pirate']), R('Les marches de sel', ['effile', 'kere', 'nereide']), R('Le pied du phare', ['effile', 'effile', 'pirate'])],
      fin: {
        victoire: ['phaena', "Les Effilés gardent le phare comme on garde un temple. Ils ont peur de quelque chose, là-haut."],
        defaite: ['phaena', "Sans ombre, on ne peut pas se cacher. Eux non plus. Demain."]
      }
    },
    83: {
      titre: 'Les marches du phare',
      presage: "« Mille marches en spirale. À chaque palier, une fenêtre, et derrière chaque fenêtre, un fil tendu vers la mer. »",
      maree: true,
      scene: [
        ['narrateur', "Sur chaque palier, un Effilé file sans relâche. Ils filent leurs propres souvenirs, et la lumière du phare les avale."],
        ['phaena', "Ils nourrissent la lumière avec ce qu'ils oublient. C'est pour ça qu'elle est si blanche."],
        ['clotho', "Coupe leurs fuseaux, pas leurs fils. Ce sont des mortels. Ils pourraient encore se souvenir de quelque chose."]
      ],
      rencontres: [R('Le premier palier', ['effile', 'effile']), R('La salle des fuseaux', ['effile', 'kere', 'effile']), R('Le palier des cloches', ['effile', 'pirate', 'kere'])],
      fin: {
        victoire: ['phaena', "Un Effilé s'est assis et a pleuré. Il a retrouvé le nom de sa fille. Rien d'autre. C'est déjà beaucoup."],
        defaite: ['phaena', "Les marches tournent sans fin. On remontera demain."]
      }
    },
    84: {
      titre: 'Celle qui se souvient',
      presage: "« Sur le palier du milieu, une femme vêtue de gris attend, une lame d'étoile à la main. »",
      maree: true, invite: 'lysandre_amie', inviteSi: 'j48=nom',
      scene: [
        ['lysandre', "Errant. Je t'attendais. Ismène t'attendait, plutôt. J'ai décidé de garder ce nom.", 'j48=nom'],
        ['lysandre', "Je connais le phare. J'y ai servi. Laisse-moi te guider jusqu'en haut.", 'j48=nom'],
        ['lysandre', "Tu m'as laissée partir, aux Forges. Je suis venue te rendre la pareille : la porte du haut est piégée. Passe par la fenêtre.", 'j48=partir'],
        ['narrateur', "Une silhouette grise s'enfuit en te voyant. Elle tient sa main droite contre elle, là où était sa lame.", 'j48=lame'],
        ['phaena', "Le fil de Phaéna. Je parle de moi à la troisième personne, maintenant. C'est mauvais signe, non ?"]
      ],
      rencontres: [R('Le palier gris', ['effile', 'kere']), R('Les pièges', ['effile', 'pirate', 'kere']), R('La fenêtre', ['kere', 'effile', 'nereide'])],
      fin: {
        victoire: ['clotho', "Plus que quelques paliers. Je sens la main d'Atropos, tout près. Elle aussi te sent."],
        defaite: ['clotho', "Le phare est long à gravir. Atropos ne se presse pas : elle sait que tu viendras."]
      }
    },
    85: {
      titre: 'Le fil qui s\'use',
      presage: "« Ce matin, Phaéna ne voit plus rien du tout. Elle tient le bras de l'Errant, et elle sourit quand même. »",
      maree: true, invite: 'lysandre_amie', inviteSi: 'j48=nom',
      scene: [
        ['phaena', "Ne fais pas cette tête. Je l'entends, ta tête. Je vois encore les fils, c'est ce qui compte."],
        ['phaena', "Le mien est presque transparent. Il s'use depuis l'Étang noir, depuis que je regarde ton fil sans le voir."],
        ['clotho', "Elle regarde trop longtemps un fil qui n'est pas filé comme les autres. Ça use. Je n'avais pas prévu ça."],
        ['kelos', "Kelos marche à côté de Phaéna, une aile posée sur son épaule. Il ne la quitte plus."]
      ],
      rencontres: [R('Le palier aveugle', ['kere', 'kere']), R('Les miroirs', ['effile', 'kere', 'effile']), R('La dernière fenêtre', ['nereide', 'effile', 'kere'])],
      fin: {
        victoire: ['phaena', "Encore un palier. Ensuite, je ne sais pas. Personne ne sait. C'est presque reposant."],
        defaite: ['phaena', "Je t'ai ralenti, aujourd'hui. Pardon. Demain, je te dirai où frapper, comme au début."]
      }
    },
    86: {
      titre: 'Atropos',
      presage: "« Au sommet du phare, une femme voilée tient une paire de ciseaux d'or, ouverte. Entre les deux lames, un fil presque transparent. »",
      nouveau: "Un choix t'attend à la fin de l'épreuve, quelle qu'en soit l'issue.",
      maree: true, invite: 'lysandre_amie', inviteSi: 'j48=nom',
      scene: [
        ['atropos', "Aux Portes du Tartare, je t'ai proposé de couper le fil de la petite oracle. Aujourd'hui, il ne tient plus qu'à moi. Tu veux savoir pourquoi ?"],
        ['atropos', "Parce que ton fuseau ne tourne pas comme les autres, Errant. Il use tout ce qui le regarde. Le premier Errant a usé mes sœurs, presque."],
        ['atropos', "Je te propose un marché : je coupe son fil, et je le noue au tien. Elle vivra tant que tu vivras. Pas un jour de plus."],
        ['clotho', "Ne lui fais pas confiance. Ou fais-lui confiance, mais garde ta main sur ton propre fil."],
        ['phaena', "Ne choisis pas pour moi, Errant. Ou plutôt, choisis. Je suis trop fatiguée pour le faire."]
      ],
      rencontres: [R("La garde d'Atropos", ['effile', 'kere', 'effile']), R('La lanterne', ['kere', 'effile', 'kere'])],
      fin: {
        victoire: ['atropos', "Tu as abattu ma garde. Peu importe. Les ciseaux sont toujours ouverts. Choisis."],
        defaite: ['atropos', "Même à terre, tu dois choisir. C'est ça, être un fil : on choisit toujours en tombant."]
      },
      choix: {
        question: "Atropos tient le fil de Phaéna entre ses ciseaux ouverts. Que fais-tu ?",
        options: [
          { id: 'nouer', texte: 'Accepter : nouer le fil de Phaéna au tien', jauge: 'piete', effet: { xp: 120 },
            resultat: "Les ciseaux se ferment. Avant que le fil ne tombe, Atropos le noue au tien, d'un geste très doux. Phaéna respire. Elle ne voit toujours rien, mais son fil est redevenu d'or. (+120 XP)" },
          { id: 'refuser', texte: 'Refuser, et protéger son fil toi-même', jauge: 'honneur', effet: { drachmes: 80, talisman: 1 },
            resultat: "Tu poses ta main entre les lames. Atropos hésite. Les ciseaux se referment sur le vide. « Comme tu voudras. Elle s'usera, et toi avec. » Elle appelle sa garde. (+80 drachmes, ton talisman gagne un niveau. La finale sera plus dure)" },
          { id: 'ciseaux', texte: 'Feindre d\'accepter et lui arracher les ciseaux', jauge: 'ruse', effet: { fil: 1, drachmes: 40 },
            resultat: "Tu tends la main comme pour accepter, et tu frappes le poignet d'Atropos. Les ciseaux tombent, une lame se fend. Un éclat d'or reste dans ta paume. Atropos rit. « Bien. Tu apprends. » (Un Fil de réserve, +40 drachmes. Kétos sera plus faible)" }
        ],
        defaut: 'nouer'
      }
    },
    87: {
      titre: 'La lumière éteinte',
      presage: "« Le phare s'est éteint. Pour la première fois depuis des siècles, la mer est noire, et on y voit des étoiles. »",
      maree: true, invite: 'lysandre_amie', inviteSi: 'j48=nom',
      scene: [
        ['phaena', "Je sens ton fil, maintenant. Pas comme avant : je le sens comme on sent une main dans la sienne.", 'j86=nouer'],
        ['phaena', "Tu as refusé pour moi. Je ne sais pas si c'était sage. Mais c'était toi.", 'j86=refuser'],
        ['phaena', "Tu as volé les ciseaux d'Atropos. Elle va s'en souvenir longtemps. Moi aussi.", 'j86=ciseaux'],
        ['clotho', "Sans la lumière, les Effilés ne savent plus quoi couper. Ils errent sur l'île. Ne les laisse pas se regrouper."]
      ],
      rencontres: [R('Les Effilés perdus', ['effile', 'effile']), R('La grève noire', ['effile', 'pirate', 'kere']), R('La barque des Effilés', ['pirate', 'effile', 'pirate'])],
      fin: {
        victoire: ['clotho', "L'île est calme. Mais sous la mer, quelque chose s'est réveillé quand le phare s'est éteint."],
        defaite: ['clotho', "Les Effilés se regroupent sur la grève. Il faudra recommencer."]
      }
    },
    88: {
      titre: "Le rocher d'Andromède",
      presage: "« Un rocher noir au large, avec deux anneaux de bronze rouillés. On y enchaîna jadis une princesse, en offrande à un monstre. »",
      maree: true, invite: 'lysandre_amie', inviteSi: 'j48=nom',
      scene: [
        ['narrateur', "Les anneaux sont encore là. Les chaînes ont été brisées, il y a très longtemps, par un héros aux sandales ailées."],
        ['hermes', "Persée. Je lui avais prêté mes sandales. Il ne me les a jamais rendues, d'ailleurs. Les héros sont terribles pour ça."],
        ['phaena', "Le Sceau est sous le rocher. Et sous le Sceau, Kétos. Persée ne l'avait pas tué. Il l'avait endormi."],
        ['clotho', "Kétos, le monstre des abysses. Il suit la marée, comme toute chose dans la mer. Frappe-le quand l'eau descend."]
      ],
      rencontres: [R('Les anneaux', ['nereide', 'crabe', 'nereide']), R('La faille', ['kere', 'nereide', 'crabe']), R("L'eau qui bouge", ['nereide', 'nereide', 'kere'])],
      fin: {
        victoire: ['phaena', "Il respire plus vite. Il sait que nous sommes là."],
        defaite: ['phaena', "La faille s'élargit. Il faut faire vite."]
      }
    },
    89: {
      titre: 'La veille du troisième Sceau',
      presage: "« Toute la nuit, la mer monte et descend autour du rocher. Chaque fois qu'elle descend, on voit un œil, grand comme une voile, qui s'ouvre. »",
      nouveau: 'La veille : trois rencontres sans répit. Demain, Kétos.',
      maree: true, invite: 'lysandre_amie', inviteSi: 'j48=nom',
      scene: [
        ['clotho', "Trois Sceaux, Errant. Si tu tiens celui-ci, il en restera quatre. Kronar, sous le monde, commencera à avoir peur."],
        ['lachesis', "J'ai mesuré ton fil, cette nuit. Il est plus long que je ne pensais. Je ne sais pas si c'est une bonne nouvelle."],
        ['phaena', "Demain, je serai à côté de toi. Je ne vois rien, mais je sais exactement où tu es. Ça suffira."]
      ],
      rencontres: [R('La marée de nuit', ['nereide', 'kere', 'crabe'], { pvMax: 0.85 }), R('Les serviteurs de Kétos', ['crabe', 'nereide', 'crabe'], { pvMax: 0.85 }), R('Le bord du Sceau', ['effile', 'nereide', 'kere'], { pvMax: 0.85 })],
      fin: {
        victoire: ['phaena', "On a tenu. La mer s'est calmée. Elle attend, comme nous."],
        defaite: ['phaena', "Ils nous ont fatigués. Demain, on affrontera Kétos avec ce qui nous reste."]
      }
    },
    90: {
      titre: 'Kétos, le monstre des abysses',
      presage: "« Le rocher d'Andromède se fend. Une gueule plus grande qu'un navire sort de la mer, et le troisième Sceau brille au fond de sa gorge. »",
      nouveau: "Finale du Chant III : Kétos suit la marée. Marée haute, il plonge et encaisse 40 % de moins ; marée basse, il s'échoue et encaisse 30 % de plus. La Sylve le blesse. Récompenses doublées.",
      final: true, sceau: 'ketos', bonus: { xp: 2, drachmes: 2 }, maree: true, invite: 'lysandre_amie', inviteSi: 'j48=nom',
      scene: [
        ['narrateur', "Kétos se dresse. L'eau ruisselle de ses flancs comme une cascade. Ses yeux se posent sur l'Errant, et ils le reconnaissent."],
        ['atropos', "Il a avalé le premier Errant, tu sais. Pas son corps : son fil. C'est pour ça qu'il te regarde comme ça."],
        ['phaena', "Nos fils sont noués. S'il te prend, il me prend. Alors il ne te prendra pas.", 'j86=nouer'],
        ['clotho', "Atropos a envoyé sa garde contre toi. Kétos ne sera pas seul. Tiens bon.", 'j86=refuser'],
        ['narrateur', "L'éclat d'or des ciseaux brille dans ta paume. Kétos recule, comme s'il avait reconnu l'odeur d'Atropos.", 'j86=ciseaux'],
        ['lysandre', "Ismène est avec toi. Pour le premier Errant, et pour moi.", 'j48=nom'],
        ['lachesis', "J'ai mesuré ton fil, Errant. Droit comme une lance. L'Honneur te gardera debout.", 'dominante=honneur'],
        ['lachesis', "J'ai mesuré ton fil, Errant. Il passe entre les mailles. Ta Ruse trouvera la marée basse.", 'dominante=ruse'],
        ['lachesis', "J'ai mesuré ton fil, Errant. Les dieux le tiennent par l'autre bout. Ils ne le lâcheront pas ce soir.", 'dominante=piete'],
        ['clotho', "Frappe à marée basse. Garde-toi à marée haute. Je tiens l'autre bout de ton fil."]
      ],
      rencontres: [R('Les serviteurs des abysses', ['nereide', 'crabe']), G('Kétos, le monstre des abysses', 'ketos')],
      variantes: {
        'j86=refuser': { rencontres: [R("La garde d'Atropos", ['effile', 'kere', 'effile']), R('Les serviteurs des abysses', ['nereide', 'crabe']), G('Kétos, le monstre des abysses', 'ketos')] },
        'j86=ciseaux': { rencontres: [R('Les serviteurs des abysses', ['nereide', 'crabe']), G('Kétos, le monstre des abysses', 'ketos', { pvMax: 0.9 })] }
      },
      fin: {
        victoire: ['clotho', "Le troisième Sceau tient. Kétos redescend dans les abysses, et cette fois, il dort pour de bon. Il en reste quatre, Errant. Et dans sa gorge, il y avait un fil d'or. Le fil du premier Errant."],
        defaite: ['clotho', "Kétos a replongé avec le Sceau dans la gorge. La marée reviendra demain, et toi aussi : tant qu'il n'est pas vaincu, le Chant ne s'achève pas."]
      },
      epilogue: ['atropos', "Tu as repêché le fil du premier Errant. Garde-le bien. Un jour, tu voudras savoir où il menait. Et ce jour-là, je serai là."]
    }
  };

  // Cinématique de transition, jouée une fois après la victoire sur Campé
  const TRANSITION = [
    { plan: 'sceau', qui: 'clotho', texte: "Le deuxième Sceau tient. Sous les Monts du Nord, les forges se rallument une à une, et Cédalion lit de nouveau les braises." },
    { plan: 'tapisFinie', chant: 'II', qui: 'lachesis', texte: "Ta deuxième tapisserie est achevée, Errant. Soixante rangs. Je les ai tous mesurés, et ils sont tous à toi." },
    { plan: 'mer', qui: 'narrateur', texte: "Mais à l'Ouest, là où le soleil se couche dans la mer, les marins ne rentrent plus. Les fileuses des ports tissent des voiles pour des bateaux qui ne partent plus." },
    { plan: 'fuseau', qui: 'phaena', texte: "Mon fil s'use, Errant. Je le sens. Il s'use depuis que je regarde le tien. Emmène-moi voir la mer, avant que je ne voie plus rien." },
    { plan: 'titreIII', qui: 'clotho', texte: "Chant III : les Îles du Couchant. Demain, ta troisième tapisserie commence." }
  ];

  function jourDuChant(jc, histoire) {
    const base = JOURS[jc];
    if (!base) return null;
    const j = Object.assign({}, base);
    Object.keys(base.variantes || {}).forEach(cond => { if (C1.verifie(cond, histoire)) Object.assign(j, base.variantes[cond]); });
    j.scene = (j.scene || []).filter(l => C1.verifie(l[2], histoire));
    if (j.inviteSi && !C1.verifie(j.inviteSi, histoire)) delete j.invite;
    return j;
  }

  const Chant3 = { PERSOS: C1.PERSOS, CHAPITRES, JOURS, TRANSITION, chapitreDu, jourDuChant, PREMIER_JOUR: 61, DERNIER_JOUR: 90 };
  if (typeof module !== 'undefined' && module.exports) module.exports = Chant3; else racine.Chant3 = Chant3;
})(typeof window !== 'undefined' ? window : this);
