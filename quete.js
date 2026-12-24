/* Le Fil des Moires : la trame de fond, pour que le joueur voie toujours où il va et pourquoi.
   - CHANTS : le grand enjeu de chaque Chant (une phrase).
   - CHAPITRES : pour chaque chapitre, l'objectif (affiché sur l'accueil) et une ouverture (2 à 4 répliques, montrée une fois
     au début du chapitre : ce qui s'est passé, où l'on va, pourquoi).
   - INDICES : ce que l'Errant apprend chaque jour (clé : jour du Chant, 1 à 90). « Ce que tu sais » les rassemble.
   Logique pure : window.Quete dans le navigateur, module.exports dans Node. */
(function (racine) {
  'use strict';

  const CHANTS = {
    I: "Le monde s'effiloche : des fils se défont, des villages oublient. Tout descend vers l'étang noir, où une pierre qui retient un Titan se fissure. Il faut l'atteindre avant ceux qui veulent la briser.",
    II: "Le Sceau de Maïa tient, mais il y en a sept. Le deuxième, sous les Monts du Nord, ferme les portes du Tartare. Et tu viens d'apprendre d'où tu viens.",
    III: "Deux Sceaux tiennent. Le troisième dort à l'Ouest, sous la mer. Le fil de Phaéna s'use, et Atropos le sait."
  };

  const CHAPITRES = {
    I: { objectif: "Protéger Myrtos, le village qui oublie, et trouver ce qui le ronge. Tous les fils qui se défont descendent vers l'étang noir.",
      ouverture: [
        ['clotho', "Tu t'éveilles sans nom ni souvenir. C'est normal : je t'ai filé cette nuit, en secret de mes sœurs."],
        ['clotho', "Le monde s'effiloche, Errant. Des fils se défont, des villages oublient leurs enfants. Je veux savoir pourquoi, et toi seul peux aller voir sans être coupé."],
        ['clotho', "Une seule chose est sûre : tout ce qui se défait descend vers l'étang noir, là où dort la bête à plusieurs têtes. Ce qu'elle garde, je n'ose pas encore le nommer."],
        ['clotho', "Commence par Myrtos, le village des bergers : c'est là que l'oubli est le plus fort. Défends-le, et suis les fils qui se défont."]
      ] },
    II: { objectif: "Rejoindre les Eldrans avant leur départ. Leurs chants racontent ce qu'on a enfermé sous l'étang, il y a mille ans.",
      ouverture: [
        ['clotho', "À Myrtos, tu as vu les premiers fils se défaire, et un fil d'or coupé net qui pendait vers l'étang noir."],
        ['clotho', "Les Eldrans, le vieux peuple des chants, savent peut-être ce qui se passe. Leurs ruines sont à l'Est. Va les voir avant qu'ils ne partent."],
        ['phaena', "Et moi, je veux comprendre pourquoi je ne vois pas ton fil. Je n'ai jamais rien vu de pareil."]
      ] },
    III: { objectif: "Arrêter les Effilés et leur cheffe, Lysandre. Ils marchent vers l'étang pour y briser ce que les Eldrans ont enfermé.",
      ouverture: [
        ['clotho', "Les Effilés. Des mortels qui prient ma sœur Atropos et brûlent les chants pour oublier. Ils marchent sur Myrtos."],
        ['clotho', "Atropos coupe les fils d'en haut. Eux les coupent d'en bas. Ensemble, ils défont la trame plus vite que je ne la file."],
        ['phaena', "Ils vont vers l'étang, Errant. Tous. Comme si quelque chose les y appelait."]
      ] },
    IV: { objectif: "Atteindre l'étang noir avant les Effilés, et défendre le Sceau de Maïa contre l'Hydre qui s'éveille.",
      ouverture: [
        ['clotho', "Il est temps que tu saches. Sous l'étang dort une pierre d'étoile : le Sceau de Maïa. Il y en a sept dans le monde."],
        ['clotho', "Les sept Sceaux enchaînent Kronar, le Titan qui dévore, celui qui mangeait ses enfants avant que les dieux ne naissent. S'ils cèdent, il dévorera la trame entière."],
        ['clotho', "Le Sceau de Maïa se fissure. L'Hydre qui le garde devient folle, et les Effilés veulent le briser. Tu as quelques jours."]
      ] },
    V: { objectif: "Remonter vers le Nord, là où la cendre tombe, et trouver ce qui tire les fils des villages sous la montagne.",
      ouverture: [
        ['clotho', "Le Sceau de Maïa tient, grâce à toi. Mais il y en a sept, et le deuxième est sous les Monts du Nord."],
        ['clotho', "Et je te dois une vérité : tu n'es pas filé comme les autres. Tu viens du quatrième fuseau, celui qui n'avait jamais tourné."],
        ['phaena', "Là-haut, des villages entiers se vident. Leurs fils sont tirés vers le bas, sous la montagne."]
      ] },
    VI: { objectif: "Entrer dans la Forge d'Héphaïstos, comprendre pourquoi le dieu a disparu, et libérer les Cyclopes de ce fil d'or qui les rend fous.",
      ouverture: [
        ['cedalion', "Mon maître, Héphaïstos, est descendu au fond de la Forge il y a trois lunes. Il n'est jamais remonté."],
        ['clotho', "Les portes de la Forge sont ouvertes, et la chaleur ne s'éteint plus. Quelqu'un tire sur le feu par en dessous."],
        ['phaena', "Les Cyclopes forgeaient la foudre de Zeus. Si l'un d'eux tombe du mauvais côté, toute la montagne suivra."]
      ] },
    VII: { objectif: "Traverser le labyrinthe de lave sous la Forge, et découvrir ce qui est arrivé au premier Errant.",
      ouverture: [
        ['clotho', "Sur l'enclume, Héphaïstos a écrit qu'il descendait chercher le fuseau qui ne tourne pas. Le tien, Errant."],
        ['cedalion', "Sous la Forge, il y a un labyrinthe. Le maître y gardait ses secrets, et ses servantes de bronze les gardent encore."],
        ['phaena', "Plus on descend, plus mon fil tire. Je crois que ce qu'on cherche est tout en bas."]
      ] },
    VIII: { objectif: "Descendre jusqu'aux Portes du Tartare et tenir le deuxième Sceau contre Campé, la Geôlière.",
      ouverture: [
        ['clotho', "Il y a eu un Errant avant toi. Sa statue n'a plus de visage. Je ne voulais pas que tu l'apprennes comme ça."],
        ['clotho', "Sous la montagne, le deuxième Sceau ferme les Portes du Tartare. Si elles s'ouvrent, les Titans remonteront avant même Kronar."],
        ['hermes', "Je connais le chemin : je le prends chaque jour avec les morts. Suis-moi, et ne regarde pas le fleuve de feu."]
      ] },
    IX: { objectif: "Prendre la mer vers l'Ouest, là où le troisième Sceau se fend, et trouver quelqu'un qui connaisse la route.",
      ouverture: [
        ['clotho', "Deux Sceaux tiennent. Le troisième dort sous les Îles du Couchant, au bout du monde connu."],
        ['phaena', "Mon fil s'use depuis l'Étang noir, depuis que je regarde le tien. Emmène-moi voir la mer."],
        ['clotho', "Dans les ports, les marins ne rentrent plus. Des pirates les vendent aux Effilés, un fil coupé pour une drachme."]
      ] },
    X: { objectif: "Passer l'île de Circé, libérer ses prisonniers, et lui arracher la route vers le troisième Sceau.",
      ouverture: [
        ['glaucos', "Avant les Écueils, il y a Aiaié, l'île de Circé. Personne ne passe sans boire à sa coupe."],
        ['glaucos', "Elle sait où est Scylla, et la route qui passe derrière. Elle ne le dira qu'à quelqu'un qui lui résiste."],
        ['phaena', "On dit qu'elle peut tout guérir. Même des yeux qui s'éteignent. Je ne sais pas si j'ai envie de le savoir."]
      ] },
    XI: { objectif: "Franchir le détroit entre Scylla et Charybde : la seule route vers le troisième Sceau.",
      ouverture: [
        ['circe', "Scylla à gauche, Charybde à droite. Entre les deux, ta route. Je ne peux pas défaire ce que j'ai fait à Scylla."],
        ['glaucos', "Scylla, c'est celle que j'aimais. Circé l'a changée en monstre parce que je l'avais refusée, elle."],
        ['phaena', "Sous Charybde, il y a un fil énorme, enroulé sur lui-même. C'est là qu'on va."]
      ] },
    XII: { objectif: "Gravir le phare d'Atropos, décider du sort du fil de Phaéna, et tenir le troisième Sceau contre Kétos.",
      ouverture: [
        ['clotho', "Au bout de la mer, une île sans ombre, et un phare. C'est de là qu'Atropos regarde le monde et choisit quoi couper."],
        ['phaena', "Je n'y vois presque plus. Mais je sens que mon fil passe par ce phare. Elle l'attend là-haut."],
        ['clotho', "Sous le rocher d'Andromède dort le troisième Sceau, et sous lui, Kétos. Le phare l'a réveillé."]
      ] }
  };

  // Ce que l'Errant apprend, jour après jour (jour du Chant)
  const INDICES = {
    1: "Clotho t'a filé en secret de ses sœurs. Tu n'as ni nom ni souvenir.",
    2: "Phaéna voit le fil de chaque être. Le tien, elle ne le voit pas.",
    3: "Quelque chose à plusieurs têtes dort dans un étang noir.",
    4: "À Myrtos, les gens oublient leurs propres noms : leurs fils s'effilochent.",
    5: "Une créature qu'on lie ne s'effiloche plus.",
    6: "Un fil d'or coupé net pend du ciel et descend vers l'étang.",
    7: "Les bêtes deviennent folles autour des villages qui oublient.",
    8: "Les Eldrans, le vieux peuple des chants, quittent les Vals pour l'Ouest.",
    9: "Hermès te connaît, alors que tu ne le connais pas. Un cyclope a quitté les Monts Gris.",
    10: "Apollon a entendu le chant de l'étang, le jour où les Eldrans l'ont chanté, il y a mille ans.",
    11: "Sous l'étang bat une pierre d'étoile. La mosaïque montre sept étoiles posées sur une bête enchaînée. Derrière toi, un nœud ancien.",
    12: "Des hommes en gris grattent les mosaïques la nuit et rôdent autour de la bibliothèque des chants.",
    13: "Les Effilés prient Atropos, se coupent la mémoire et brûlent les chants.",
    14: "Au Nord, les Forges débordent : une chimère en est descendue.",
    15: "Les Effilés disent que l'oubli est une délivrance.",
    16: "Kelos vient de la meute d'Artémis.",
    17: "Les Sœurs Grises savent ce qui dort sous l'étang.",
    18: "Un fil qu'on lie ne peut plus être coupé par les Effilés.",
    19: "Tu as rêvé d'une porte de bronze et d'un nom que personne ne t'a dit : Maïa. Sous l'étang, l'eau bat comme un cœur.",
    20: "Atropos coupe les fils d'en haut, avec des ciseaux immenses. Clotho a peur d'elle.",
    21: "Lysandre la Coupeuse ne garde qu'un souvenir : sa promesse à Atropos.",
    22: "Sous l'étang dort le Sceau de Maïa, une des sept pierres qui enchaînent Kronar. Il se fissure.",
    23: "Les sirènes de l'étang sont liées à l'Hydre : elles attirent les bergers vers l'eau.",
    24: "La prison de Kronar tremble. Tu battais ce cyclope à mains nues, autrefois.",
    25: "Artémis chasse ce qui est perdu. Toi, tu lies ce qui peut encore être sauvé.",
    26: "Atropos a effacé le hameau de Kélia. Ton fil vierge est le seul à s'en souvenir.",
    27: "Aëlis donne son chant pour te porter contre l'Hydre.",
    28: "Lysandre veut atteindre l'étang avant toi pour réveiller l'Hydre.",
    29: "Le Sceau de Maïa bat sous l'eau comme un cœur. Clotho te cache encore quelque chose.",
    30: "L'Hydre garde le Sceau depuis mille ans. Le fil qu'elle tient est noué à quelque chose qui a faim.",
    31: "Tu viens du quatrième fuseau du Grand Métier, celui qui n'avait jamais tourné.",
    32: "Au Nord, les fils des villages sont tirés vers le bas, sous la montagne.",
    33: "Héphaïstos est descendu au fond de sa Forge et n'est jamais remonté.",
    34: "Un feu qu'on vole laisse de la pierre derrière lui.",
    35: "Les Kères servent Atropos : elle sait que tu es là.",
    36: "Hermès : sous la montagne, le feu ne ment pas, mais les statues, si.",
    37: "La Chimère des Forges a bu à la fournaise.",
    38: "Quelque chose respire sous la Forge.",
    39: "Un fil d'or descendu du plafond rend Argès fou et le tire vers le bas.",
    40: "Héphaïstos est descendu chercher le fuseau qui ne tourne pas : le tien.",
    41: "Les Cyclopes forgent la foudre de Zeus. Brontès est enchaîné par son frère.",
    42: "Les galeries descendent vers le cœur de la montagne.",
    43: "Argès forge des chaînes pour le Tartare.",
    44: "Couper le fil d'or qui tient Argès peut le ramener à lui.",
    45: "Les servantes de bronze gardent la Forge pour un maître absent.",
    46: "Il y a eu un Errant avant toi. Sa statue n'a plus de visage.",
    47: "Lysandre porte une lame forgée dans un éclat des ciseaux d'Atropos.",
    48: "Le premier Errant a fini le visage effacé, dit Atropos.",
    49: "Plus on approche d'un Sceau, plus le fil de Phaéna s'amincit.",
    50: "Talos, le géant de bronze, garde le chemin du Tartare. L'eau froide fend son bronze.",
    51: "Derrière Talos, une porte descend sous les racines des montagnes.",
    52: "Hermès guide les morts : tu es le premier vivant qu'il accompagne depuis Orphée.",
    53: "Tout le feu du monde vient du Phlégéthon, le fleuve de feu.",
    54: "Les morts te prennent pour le premier Errant.",
    55: "Atropos veut couper le fil de Phaéna. Elle ne peut pas voir le tien.",
    56: "Campé, la Geôlière, garde le deuxième Sceau. Le premier Errant est resté chez elle.",
    57: "Pour que le Sceau tienne, il faut lui offrir quelque chose.",
    58: "Campé déteste la lumière.",
    59: "Si le deuxième Sceau cède, les Titans du Tartare remonteront.",
    60: "Le deuxième Sceau tient. Il en reste cinq.",
    61: "Le troisième Sceau dort à l'Ouest, sous les Îles du Couchant.",
    62: "Des pirates vendent les marins aux Effilés : un fil coupé, une drachme.",
    63: "Glaucos, pêcheur devenu dieu marin, connaît la route du Couchant.",
    64: "La marée change la force de l'Onde. Les crabes de Carcinos gardent les récifs.",
    65: "Quelqu'un a noué ensemble les fils des cinquante Néréides.",
    66: "Les Effilés ont volé la conque d'or de Triton : il souffle des tempêtes pour eux sans le savoir.",
    67: "Triton a retrouvé sa conque. La route de l'Ouest passe par Aiaié, l'île de Circé.",
    68: "Circé change les hommes en bêtes. Elle s'est vengée sur Scylla, que Glaucos aimait.",
    69: "Les pourceaux de Circé sont les marins d'un roi d'Ithaque.",
    70: "Circé pourrait rallumer les yeux de Phaéna. Elle ne ment jamais, mais choisit ce qu'elle dit.",
    71: "Hermès t'a offert le moly, l'herbe qui résiste aux philtres de Circé.",
    72: "Hermès n'oublie jamais une dette.",
    73: "Phaéna préfère voir les fils que voir le monde. Elle dit qu'elle ment.",
    74: "Circé vaincue : Scylla est au détroit, et Circé ne peut pas défaire son sort.",
    75: "Le détroit passe entre Scylla et Charybde. Sous Charybde, un fil énorme est enroulé.",
    76: "Circé a changé Scylla en monstre parce que Glaucos l'avait refusée.",
    77: "Les Effilés ont posé le troisième Sceau derrière Scylla, pour ne pas avoir à le garder.",
    78: "Scylla se souvient des figues de Glaucos, pas de lui.",
    79: "Une des six têtes de Scylla a écouté la chanson de Glaucos.",
    80: "Charybde ne garde pas le fil énorme : elle s'enroule autour, comme un chat autour d'un œuf.",
    81: "Au-delà de Charybde, un phare est apparu.",
    82: "Du haut de son phare, Atropos regarde tous les fils du monde et choisit quoi couper.",
    83: "Les Effilés nourrissent la lumière du phare avec leurs souvenirs.",
    84: "Le fil de Phaéna passe par le phare.",
    85: "Le fil de Phaéna s'use parce qu'elle regarde le tien, filé autrement.",
    86: "Atropos propose de nouer le fil de Phaéna au tien : elle vivrait tant que tu vivras.",
    87: "Le phare s'est éteint ; quelque chose s'est réveillé sous la mer.",
    88: "Persée n'avait pas tué Kétos : il l'avait endormi sous le rocher d'Andromède, sur le troisième Sceau.",
    89: "Il reste quatre Sceaux après celui-ci. Kronar commence à avoir peur.",
    90: "Kétos avait avalé le fil du premier Errant. Tu l'as repêché."
  };

  // Numéro du Chant (I, II ou III) d'un jour du Chant
  const chantDu = jc => (jc > 60 ? 'III' : jc > 30 ? 'II' : 'I');

  const Quete = { CHANTS, CHAPITRES, INDICES, chantDu };
  if (typeof module !== 'undefined' && module.exports) module.exports = Quete; else racine.Quete = Quete;
})(typeof window !== 'undefined' ? window : this);
