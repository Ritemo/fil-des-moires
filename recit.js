/* Le Fil des Moires : le récit dans les combats.
   Pour chaque jour du récit (1 à 90, comme quete.js) :
   - enjeu : pourquoi ce jour compte, relié à la quête du chapitre (affiché sur l'accueil et avant la scène).
   - etapes : pour chaque rencontre (clé = son nom exact), ce que ce combat accomplit dans l'histoire.
     Montré avant la rencontre et en bannière au début du combat : chaque combat est un pas de l'histoire.
   FINS_CHAPITRE : l'épilogue de chaque chapitre, selon que l'Errant a tenu (au moins les deux tiers des jours gagnés) ou non.
   Logique pure : window.Recit dans le navigateur, module.exports dans Node. */
(function (racine) {
  'use strict';

  const JOURS = {
    // ---------- Prologue ----------
    1: { enjeu: "Tu ne sais rien, pas même ton nom. Survis à ce premier matin : Clotho te dira ensuite pourquoi elle t'a filé." },
    2: { enjeu: "Une oracle qui voit tous les fils, sauf le tien. Garde-la en vie : elle seule peut t'aider à comprendre ce que tu es." },
    3: { enjeu: "Un griffon pris dans les ronces, et une bête à plusieurs têtes sous l'étang. Libère l'un, et regarde bien l'autre." },

    // ---------- Chant I, chapitre I : L'Éveil ----------
    4: { enjeu: "Myrtos oublie ses enfants. C'est ici que l'Effilochage commence : protège le village et cherche ce qui le ronge.",
      etapes: {
        'Les bergeries': "Les bêtes affolées tournent autour des bergeries. Chasse-les avant qu'elles ne s'en prennent aux enfants.",
        'Le puits': "Deux satyres se sont installés au puits. Sans eau, Myrtos ne tiendra pas trois jours.",
        'La route du bois': "Les bêtes viennent toutes du même côté : du bois. Repousse-les et regarde d'où elles fuient."
      } },
    5: { enjeu: "Les bêtes fuyaient le bois. Si même les dryades s'effilochent, la maladie vient de plus loin que Myrtos.",
      etapes: {
        'La lisière': "Une dryade soigne les bêtes qui t'attaquent. Elle ne sait plus qui elle protège : abats-la, ou lie-la.",
        'Les chênes gris': "La sève grise remonte les troncs. Avance jusqu'aux chênes qui chantent encore.",
        'Le cœur du bois': "Au cœur du bois, les fils des dryades partent tous dans la même direction : vers l'étang."
      } },
    6: { enjeu: "Une enfant a disparu, et un fil d'or coupé net pend vers l'étang. Les deux pistes mènent au même mal.",
      etapes: {
        'Le sentier': "Les traces de Ianthe s'arrêtent au sentier. Des bêtes gardent le passage : ouvre-le.",
        'Les ronciers': "Dans les ronciers, une sirène chante. Les sirènes vivent dans l'étang : que fait-elle si loin ?",
        'La croisée': "À la croisée, le bois d'un côté, l'étang de l'autre. Dégage-la, puis il faudra choisir."
      } },
    7: { enjeu: "Le Sanglier descend sur Myrtos. Si le village tombe, il n'y aura plus personne pour se souvenir.",
      etapes: {
        'Les collines': "Les bêtes fuient devant le Sanglier. Arrête-les dans les collines, avant qu'elles n'entrent à Myrtos.",
        "Le Gardien : Sanglier d'Érymanthe": "Le Sanglier d'Érymanthe. Il est fou de peur, comme toutes les bêtes. Arrête-le ici, ou Myrtos est perdu."
      } },

    // ---------- Chant I, chapitre II : Les Ruines d'Aelwen ----------
    8: { enjeu: "Les Eldrans chantaient déjà quand l'étang a été creusé. Ils savent ce qu'il cache. Trouve-les avant qu'ils ne partent.",
      etapes: {
        "L'allée des colonnes": "Des pillards rôdent dans les ruines. Fais-toi un chemin jusqu'à celle qui chante.",
        'Le théâtre effondré': "Le chant vient du théâtre. Les bêtes l'entendent aussi, et il les rend furieuses.",
        "L'autel brisé": "Devant l'autel, une vieille Eldrane chante seule. Protège-la : elle est peut-être la dernière à savoir."
      } },
    9: { enjeu: "Un cyclope a quitté sa montagne. Les cyclopes ne bougent jamais, sauf quand la terre tremble sous eux.",
      etapes: {
        'Le chemin du nord': "Le cyclope a laissé des bêtes paniquées derrière lui. Remonte sa piste.",
        'Le Gardien : Cyclope des Monts': "Le Cyclope des Monts. Il ne t'attaque pas par haine : il fuit quelque chose. Fais-le reculer, et souviens-toi de ce qu'il fuit."
      } },
    10: { enjeu: "Apollon a entendu le chant de l'étang il y a mille ans. Phaéna va le lui demander : garde le sanctuaire pendant qu'elle prie.",
      etapes: {
        'Le parvis': "Sans Phaéna, personne ne soigne. Tiens le parvis pour qu'elle prie en paix.",
        'Les escaliers': "Des bêtes montent vers le sanctuaire. Si elles l'atteignent, Apollon ne répondra à personne."
      } },
    11: { enjeu: "Phaéna a vu une pierre d'étoile sous l'étang. Les mosaïques des thermes racontent le chant de l'étang : dégage-les pour qu'Aëlis les lise.",
      etapes: {
        'La source': "La source sacrée des Eldrans est souillée. Nettoie-la : Aëlis n'y parle qu'aux gens purifiés.",
        'Les thermes': "Dans les thermes, des bêtes boivent l'eau sacrée. Chasse-les.",
        'Le bassin': "Au fond du bassin, des mosaïques racontent un chant ancien. Dégage-les pour qu'Aëlis puisse les lire."
      } },
    12: { enjeu: "Quelqu'un a gratté la mosaïque de l'étang. Dionysos a vu qui, mais il ne parle qu'à ceux qui tiennent jusqu'à la dernière danse.",
      etapes: {
        'La farandole': "La fête a rendu les satyres fous. Suis la farandole sans te faire piétiner.",
        'Le banquet': "Au banquet, on se bat pour les amphores. Gagne ta place à la table du dieu.",
        'Les danseuses': "Dernière danse. Tiens jusqu'au bout, et Dionysos te dira ce qu'il a vu dans la nuit."
      } },
    13: { enjeu: "Les hommes en gris brûlent la bibliothèque des chants. S'ils détruisent les chants, plus personne ne saura ce qui dort sous l'étang.",
      etapes: {
        'La bibliothèque': "Les Effilés ont mis le feu aux portes. Entre avant que le toit ne s'effondre.",
        'Les rayonnages': "Ils jettent les rouleaux au feu un par un. Chaque rouleau sauvé est un chant qui survit.",
        'Le brasier': "Au centre, le brasier. Repousse-les assez longtemps pour qu'Aëlis sauve les plus vieux chants."
      } },
    14: { enjeu: "Les Eldrans partent, et une chimère descendue du Nord attend les retardataires. Escorte-les jusqu'au fleuve.",
      etapes: {
        'La berge': "Les derniers Eldrans embarquent. Tiens la berge pendant qu'ils montent dans les barques.",
        'Le Gardien : Chimère': "La Chimère, chassée des Forges par une chaleur qui ne s'éteint pas. Elle veut les barques. Elle ne les aura pas."
      } },

    // ---------- Chant I, chapitre III : Les Effilés ----------
    15: { enjeu: "Les Effilés marchent sur Myrtos pour « libérer » les bergers de leurs souvenirs. Défends ceux qui veulent encore se souvenir.",
      etapes: {
        'La grand-place': "Les Effilés prêchent sur la grand-place. Disperse-les avant qu'on ne les écoute.",
        'Les bergeries': "Ils fouillent les bergeries pour trouver les enfants. Ianthe est cachée quelque part là-dedans.",
        'Le puits': "Les derniers fidèles se sont retranchés au puits. Chasse-les, et écoute le nom qu'ils répètent."
      } },
    16: { enjeu: "Kelos t'entraîne vers un autel de chasse. Artémis a perdu ses enfants à cause de Kronar : elle peut devenir une alliée.",
      etapes: {
        "L'orée": "À l'orée, les bêtes de la déesse sont devenues folles. Avance sans tuer celles qu'on peut lier.",
        'Le gué des biches': "Les biches sacrées sont attaquées au gué. Protège-les : Artémis regarde.",
        "L'autel": "Devant l'autel, Kelos se pose. Défends l'endroit pendant que la déesse parle."
      } },
    17: { enjeu: "Les Sœurs Grises savent ce qui dort sous l'étang. Leur savoir a un prix, mais il te dirait enfin contre quoi tu te bats.",
      etapes: {
        'La masure': "Des harpies assiègent la masure des Sœurs. Débarrasse-les : on ne marchande pas au milieu des griffes.",
        'Le cercle de pierres': "Le cercle de pierres où elles lisent l'avenir est envahi. Libère-le.",
        'Le nid': "Le nid des harpies, juste au-dessus. Détruis-le, et les Sœurs parleront."
      } },
    18: { enjeu: "Les Effilés coupent les fils des créatures enchaînées. Chaque fil coupé affaiblit la trame autour de l'étang.",
      etapes: {
        'Les chaînes': "Les captifs sont enchaînés en ligne. Affaiblis les gardes, et lie ce que tu peux.",
        'Les cages': "Dans les cages, des dryades. Ouvre-les avant que les Effilés ne passent avec leurs couteaux.",
        'Le billot': "Au billot, ils commencent à couper. Arrête-les maintenant."
      } },
    19: { enjeu: "Dans ton rêve, un nom que personne ne t'a dit : Maïa, et une pierre sous l'eau noire. Va voir si l'étang bat vraiment.",
      etapes: {
        'Les roseaux': "Le rêve t'a mené aux roseaux de l'étang. Quelque chose y guette.",
        'Le ponton': "Le vieux ponton, comme dans ton rêve. Les bêtes de l'étang le gardent.",
        "L'île aux saules": "L'île aux saules, au milieu de l'eau. Ici, la voix de ton rêve était plus forte."
      } },
    20: { enjeu: "Atropos coupe des fils dans le ciel, et les Effilés les ramassent. Frappe leur camp avant qu'ils ne soient prêts.",
      etapes: {
        'Le camp gris': "Le camp des Effilés, plein de fils d'or coupés. Disperse les fidèles.",
        'Le Gardien : Chimère': "Ils ont apprivoisé une Chimère pour garder leurs reliques. Abats-la, et Lysandre devra venir en personne."
      } },
    21: { enjeu: "Lysandre la Coupeuse mène les Effilés. Si elle tombe, ils perdent leur chemin vers l'étang.",
      etapes: {
        'Le cercle des fidèles': "Ses fidèles font cercle autour d'elle. Brise-le.",
        'Le Gardien : Lysandre la Coupeuse': "Lysandre. Elle ne veut pas te tuer : elle veut couper ton fil. Désarme-la."
      } },

    // ---------- Chant I, chapitre IV : L'Étang noir ----------
    22: { enjeu: "L'étang déborde : le Sceau de Maïa qui enchaîne Kronar se fissure. Contiens l'eau, chaque jour compte.",
      etapes: {
        'Les prés noyés': "L'eau noire a noyé les prés. Les bêtes de l'étang en sortent. Repousse-les.",
        'Le moulin': "Le moulin de Myrtos est encerclé. S'il tombe, l'eau coupera le village en deux.",
        'La digue': "La vieille digue tient encore. Garde-la jusqu'à ce que l'eau redescende."
      } },
    23: { enjeu: "Les sirènes attirent les bergers dans l'eau pour l'Hydre. Réveille-les avant qu'ils ne se noient.",
      etapes: {
        'Les roseaux': "Les bergers marchent dans les roseaux, les yeux ouverts. Fais taire celles qui les guident.",
        'La rive': "Sur la rive, les Effilés regardent sans aider. Chasse-les.",
        'Le chœur': "Le chœur des sirènes chante le rêve de l'Hydre. Brise-le, et les bergers se réveilleront."
      } },
    24: { enjeu: "Le cyclope garde l'étang comme une prison : il sent le Sceau trembler. Comprends ce qu'il garde avant de le chasser.",
      etapes: {
        'Les éboulis': "Le cyclope a fait rouler des rochers pour barrer la berge. Fraie-toi un chemin.",
        'Le Gardien : Cyclope des Monts': "Le Cyclope des Monts, en geôlier perdu. Fais-le reculer sans le briser : il a peur pour la même raison que toi."
      } },
    25: { enjeu: "Artémis chasse avec toi jusqu'à l'étang. Chaque bête folle que tu lies est un fil qui ne tire plus sur le Sceau.",
      etapes: {
        'La battue': "La meute rabat les bêtes folles vers toi. Tiens ta ligne.",
        'Le vallon': "Dans le vallon, les bêtes se retournent. Lie celles qui peuvent encore l'être.",
        'La curée': "La fin de la chasse. Tout ce qui reste fonce sur toi."
      } },
    26: { enjeu: "Atropos a effacé un hameau entier, et tu es le seul à t'en souvenir. Voilà son plan : que plus personne ne sache pourquoi les Sceaux existent.",
      etapes: {
        'Le gué': "Là où était Kélia, il n'y a plus qu'un gué. Des bêtes y rôdent comme sur une tombe.",
        'Le Gardien : Chimère': "Une Chimère garde le trou dans la trame. Abats-la : tu porteras Kélia pour tous les autres."
      } },
    27: { enjeu: "Les Effilés se massent sur l'autre rive. S'ils traversent, ils atteindront l'étang avant toi.",
      etapes: {
        'Le pont': "Le seul pont. Tiens-le.",
        'Les ruines': "Ils passent par les ruines. Coupe-leur la route.",
        'La rive': "Les derniers atteignent la rive. Repousse-les dans l'eau."
      } },
    28: { enjeu: "Lysandre revient pour ouvrir le chemin de l'étang. Si elle passe, l'Hydre s'éveille cette nuit.",
      etapes: {
        'Le gué': "Les Effilés franchissent le gué derrière Lysandre. Arrête-les dans l'eau.",
        'Le Gardien : Lysandre la Coupeuse': "Lysandre, encore. Cette fois, elle n'a plus rien à perdre. Toi, si : l'étang est derrière elle."
      } },
    29: { enjeu: "Cette nuit, tout ce qui vit dans l'étang se lève. Tiens jusqu'au matin pour affronter l'Hydre à l'aube.",
      etapes: {
        'Les eaux montent': "Les eaux montent avec ce qu'elles portent. Première vague.",
        'Les fidèles': "Les Effilés profitent de la nuit pour avancer. Deuxième vague.",
        'Le chœur noyé': "Le chœur noyé chante pour réveiller l'Hydre. Fais-le taire avant l'aube."
      } },
    30: { enjeu: "L'Hydre s'éveille sur le Sceau de Maïa. Si elle le brise, Kronar respire. Calme-la.",
      etapes: {
        'La berge': "Les serviteurs de l'Hydre défendent la berge. Ouvre-toi un passage jusqu'à l'eau.",
        "Le Gardien : L'Hydre éveillée": "L'Hydre éveillée, sur le Sceau de Maïa. Elle garde la pierre depuis mille ans. Ramène-la au sommeil."
      } },

    // ---------- Chant II, chapitre V : La Cendre ----------
    31: { enjeu: "Le deuxième Sceau est sous les Monts du Nord, et la Forge d'Héphaïstos déborde. Monte vers la cendre.",
      etapes: {
        'La route du Nord': "La route du Nord est pleine de bêtes qui fuient la chaleur. Remonte le courant.",
        'La plaine tiède': "La plaine est tiède comme une peau. Les salamandres y sont descendues : passe.",
        'Le ruisseau qui fume': "Le ruisseau fume. Plus haut, la montagne. Dégage le gué."
      } },
    32: { enjeu: "Des villages entiers se sont vidés : leurs fils sont tirés sous la montagne. Trouve où ils vont.",
      etapes: {
        'La place': "Des chiens de cendre gardent la place vide. Gardent quoi ?",
        'Les ruelles': "Dans les ruelles, des traces de pas qui descendent toutes vers la montagne. Suis-les.",
        'Le four banal': "Au four banal, quelque chose bouge. Quelqu'un s'est caché là."
      } },
    33: { enjeu: "L'apprenti d'Héphaïstos sait lire les braises et connaît la Forge. Sans lui, tu ne trouveras pas le chemin.",
      etapes: {
        'Le four': "Cédalion tremble dans le four. Chasse ce qui le traque.",
        'Le chemin des charbonniers': "Il connaît le chemin des charbonniers. Protège-le pendant qu'il te guide.",
        'Le pont de cendre': "Le pont de cendre mène vers les Forges. Fais-le traverser vivant."
      } },
    34: { enjeu: "Une forêt changée en pierre : quelqu'un vole le feu de la Forge. Comprends qui, et comment.",
      etapes: {
        'Les troncs gris': "Les troncs de pierre cachent des bêtes. Avance prudemment.",
        'La clairière morte': "Au milieu de la clairière, la pierre est encore chaude. Le feu est passé ici.",
        'Le chêne-roi': "Le chêne-roi, figé en plein cri. Dégage-le : une dryade y respire peut-être encore."
      } },
    35: { enjeu: "Les Kères, servantes d'Atropos, boivent ce qui reste aux blessés. Atropos sait que tu es là. Montre-lui que tu ne recules pas.",
      etapes: {
        'Le champ de bataille': "Les Kères se penchent sur les blessés. Chasse-les avant qu'elles ne finissent leur repas.",
        'Le tertre': "Elles se regroupent sur le tertre. Ne t'attarde pas sous leurs ailes.",
        'Le vol noir': "Le vol noir repart vers Atropos. Frappe les dernières, qu'elle sache à qui elle a affaire."
      } },
    36: { enjeu: "Hermès t'attend au carrefour : il connaît les chemins sous la montagne. Rejoins-le avant les pillards.",
      etapes: {
        'Le carrefour': "Des pillards tiennent le carrefour des trois chemins. Hermès regarde, amusé.",
        "L'auberge brûlée": "L'auberge a brûlé, mais quelqu'un s'y cache. Fouille-la.",
        'La sortie de la vallée': "La vallée se ferme vers la Forge. Ouvre la route."
      } },
    37: { enjeu: "La Chimère des Forges garde la route d'Héphaïstos. Derrière elle, le deuxième Sceau.",
      etapes: {
        'Le col de cendre': "Le col est couvert de cendre chaude. Ses rejetons y guettent.",
        'Le Gardien : Chimère des Forges': "La Chimère des Forges, nourrie de bronze fondu. Passe, ou la route reste fermée."
      } },

    // ---------- Chant II, chapitre VI : La Forge ----------
    38: { enjeu: "Les portes de la Forge sont ouvertes et la chaleur ne s'éteint plus : quelque chose tire sur le feu par en dessous.",
      etapes: {
        'Le seuil brûlant': "Le seuil brûle. Avance quand la chaleur retombe.",
        'La salle des soufflets': "Les soufflets tournent seuls. Arrête ceux qui les gardent.",
        'Le couloir rouge': "Le couloir rouge descend vers le cœur de la Forge."
      } },
    39: { enjeu: "Un Cyclope pleure dans une forge éteinte. Lui seul peut te dire ce qui est arrivé à Argès.",
      etapes: {
        "L'atelier de l'éclair": "Des bêtes de feu ont envahi l'atelier de Stéropès. Libère-le.",
        'Les fourneaux morts': "Les fourneaux sont morts, mais pas ce qui y vit. Chasse-les.",
        'La cheminée': "Par la cheminée, quelque chose descend. Arrête-le avant qu'il n'atteigne le Cyclope."
      } },
    40: { enjeu: "Sur l'enclume d'Héphaïstos, une phrase qui parle de toi. Atteins-la.",
      etapes: {
        "La salle de l'enclume": "La salle de l'enclume est gardée. Le dieu y a laissé un message.",
        'Les réserves de bronze': "Les réserves de bronze sont pillées. Chasse les pillards.",
        'Le trou de coulée': "Le trou de coulée descend encore plus bas. Quelque chose en remonte."
      } },
    41: { enjeu: "Brontès est enchaîné par son frère. Libéré, il peut t'aider à sauver Argès.",
      etapes: {
        'La forge du tonnerre': "Les gardiens d'Argès tiennent la forge du tonnerre. Entre.",
        'Les chaînes': "Les chaînes de Brontès sont gardées de près. Approche.",
        "Les fidèles d'Argès": "Les fidèles d'Argès arrivent en renfort. Tiens bon : ensuite, tu choisiras."
      } },
    42: { enjeu: "Les galeries descendent vers la forge d'Argès. Chaque galerie gagnée te rapproche du fil d'or.",
      etapes: {
        'La galerie basse': "La galerie basse est étroite. Avance un pas à la fois.",
        'Le puits de suie': "Le puits de suie crache des bêtes. Traverse.",
        'Le carrefour des tunnels': "Au carrefour, la lueur d'Argès. C'est par là."
      } },
    43: { enjeu: "Argès forge des chaînes pour le Tartare. Prépare l'assaut de demain.",
      etapes: {
        'Les étincelles': "Les étincelles d'Argès ont pris vie. Éteins-les.",
        'Les chiens de la lueur': "Ses chiens gardent la dernière galerie.",
        'Le seuil de la forge': "Le seuil de sa forge. Demain, tu entreras."
      } },
    44: { enjeu: "Un fil d'or tire Argès vers le bas. Fais-le tomber pour couper ce fil, et il redeviendra lui-même.",
      etapes: {
        'La forge de la lueur': "La lumière blanche aveugle tout. Abats ceux qui protègent Argès.",
        'Le Gardien : Argès, Cyclope de la lueur': "Argès, tiré par le fil d'or. Fais-le tomber sans le tuer : le fil se rompra."
      } },

    // ---------- Chant II, chapitre VII : Le Labyrinthe de lave ----------
    45: { enjeu: "Le fil d'or descendait plus bas que la Forge. Sous elle, un labyrinthe gardé par des servantes de bronze.",
      etapes: {
        "L'entrée des galeries": "Les servantes de bronze lèvent le poing. Elles gardent tout ce qui bouge.",
        'La salle des moules': "La salle des moules, pleine de statues pas finies. Certaines bougent.",
        'Le fleuve figé': "Un fleuve de lave figée. On peut marcher dessus. Elles aussi."
      } },
    46: { enjeu: "Au centre du labyrinthe, une statue qui te ressemble. Atteins-la : elle sait qui tu étais.",
      etapes: {
        'Les gardiennes de la statue': "Les gardiennes entourent la statue. Écarte-les.",
        'Le cercle de lave': "Un cercle de lave entoure le socle. Tiens-y bon.",
        'Le socle': "Le socle porte une inscription. Libère-le pour la lire."
      } },
    47: { enjeu: "Lysandre a une lame qui peut couper ton fil. Elle t'attend demain à la statue.",
      etapes: {
        'Les fidèles de Lysandre': "Ses fidèles te barrent la route. Passe.",
        'Le pont de lave': "Le pont de lave tremble à chaque pas. Traverse.",
        'La galerie des échos': "Dans la galerie des échos, ta propre voix te répond. Et une autre."
      } },
    48: { enjeu: "Devant la statue sans visage, Lysandre lève sa lame. Elle veut t'épargner le sort du premier Errant.",
      etapes: {
        'Le cercle de la statue': "Les fidèles gardent le cercle. Entre.",
        "Le Gardien : Lysandre à la lame d'étoile": "Lysandre et sa lame d'étoile. Fais-la tomber, et décide de ce qu'elle deviendra."
      } },
    49: { enjeu: "Plus on approche du Sceau, plus le fil de Phaéna s'amincit. Avance vite : chaque jour lui coûte.",
      etapes: {
        'Les galeries profondes': "Les galeries profondes. Phaéna voit moins bien : guide-la.",
        'La salle des soupirs': "Dans la salle des soupirs, les bêtes l'entendent respirer. Protège-la.",
        'Le passage étroit': "Le passage étroit mène au cœur de la montagne."
      } },
    50: { enjeu: "Talos garde le chemin du Tartare. Prépare-toi : l'eau froide fend son bronze.",
      etapes: {
        'La rive de lave': "Les servantes gardent la rive. Repousse-les.",
        "L'éboulis brûlant": "L'éboulis brûlant descend vers le lac. Fraie-toi un chemin.",
        'Le gué de pierre': "Le gué de pierre mène à l'île de Talos. Tiens-le pour demain."
      } },
    51: { enjeu: "Talos se réveille. Derrière lui, la porte qui descend vers le Tartare et le deuxième Sceau.",
      etapes: {
        "Les servantes de l'île": "Les servantes défendent leur géant. Écarte-les.",
        'Le Gardien : Talos, le géant de bronze': "Talos, le géant de bronze. Fends son bronze, et la porte du Tartare sera à toi."
      } },

    // ---------- Chant II, chapitre VIII : Les Portes du Tartare ----------
    52: { enjeu: "Hermès te guide vers les Portes du Tartare par le chemin des morts. Descends.",
      etapes: {
        "L'escalier": "Mille marches. Ce qui vit dans le noir monte à ta rencontre.",
        'Le palier des ombres': "Le palier des ombres. Les Kères préfèrent qu'on tombe : ne tombe pas.",
        'Les dernières marches': "Les dernières marches. En bas, le fleuve de feu."
      } },
    53: { enjeu: "Le Phlégéthon barre la route. Traverse-le, et tu seras chez les morts.",
      etapes: {
        'La rive brûlante': "La rive brûle. Phaéna ne voit plus que des ombres : dis-lui où frapper.",
        'Le pont de basalte': "Le pont de basalte est gardé. Passe.",
        "L'autre rive": "L'autre rive. Plus de feu : seulement le froid."
      } },
    54: { enjeu: "Les morts te prennent pour le premier Errant. Passe le gué sans t'arrêter : les ombres retiennent ceux qui écoutent.",
      etapes: {
        'Les ombres agitées': "Les ombres s'agitent en te voyant. Calme celles qui s'en prennent à toi.",
        'Le gué': "Le gué des morts. Avance, ne te retourne pas.",
        'Les gardiens du gué': "Les gardiens du gué veulent savoir qui tu es. Montre-leur."
      } },
    55: { enjeu: "Atropos t'attend devant les Portes. Elle veut le fil de Phaéna. Refuse-le-lui.",
      etapes: {
        "Les Kères d'Atropos": "Les Kères d'Atropos t'encerclent. Protège Phaéna.",
        'Les Effilés': "Les Effilés lui obéissent. Ils viennent pour Phaéna.",
        'Le voile': "Derrière le voile, Atropos. Fais-lui comprendre ce que coûte ton refus."
      } },
    56: { enjeu: "Les Portes du Tartare. Derrière, le deuxième Sceau et Campé, qui garde le premier Errant.",
      etapes: {
        'Les gonds': "Les gonds sont gardés. Approche.",
        'Les chaînes vives': "Les chaînes bougent toutes seules. Brise celles qui t'attaquent.",
        'Le seuil du Tartare': "Le seuil. Les Portes s'entrouvrent."
      } },
    57: { enjeu: "Le deuxième Sceau faiblit. Pour qu'il tienne mille ans, il faudra lui offrir quelque chose.",
      etapes: {
        'Le vestibule': "Le vestibule est plein des serviteurs de Campé. Avance.",
        'La garde de Campé': "Sa garde t'attend. Brise-la.",
        'Le Sceau': "Le Sceau. Garde-le le temps de choisir ton offrande."
      } },
    58: { enjeu: "Lysandre t'attend dans les couloirs. Ce qu'elle sait de Campé peut tout changer.",
      etapes: {
        'Le couloir gris': "Le couloir gris. Les fidèles d'Atropos le tiennent.",
        "Les fidèles d'Atropos": "Ils ne te laisseront pas passer. Toi, si.",
        'La cellule vide': "La cellule vide. Quelqu'un y a vécu longtemps."
      } },
    59: { enjeu: "Cette nuit, tout ce qui est enfermé ici veut sortir. Tiens jusqu'à Campé.",
      etapes: {
        'Les cellules ouvertes': "Les cellules s'ouvrent. Referme-les.",
        'Les prisonniers': "Les prisonniers veulent sortir avant leur maîtresse.",
        'Le chemin de Campé': "Le chemin de Campé. Demain, elle."
      } },
    60: { enjeu: "Campé s'enroule autour du deuxième Sceau. Si elle tombe, le Tartare reste fermé.",
      etapes: {
        'Les cellules du fond': "Les cellules du fond. Brise ses chaînes.",
        'Le Gardien : Campé, la Geôlière': "Campé, la Geôlière. Abats-la, et le deuxième Sceau tiendra."
      } },

    // ---------- Chant III, chapitre IX : Les Ports ----------
    61: { enjeu: "Le troisième Sceau est sous les Îles du Couchant. Il te faut un bateau, et quelqu'un qui connaisse la route.",
      etapes: {
        'La grève': "Sur la grève, des Néréides aux fils emmêlés. Écarte-les sans leur faire de mal.",
        'Les rochers': "Les rochers sont pleins de crabes. Passe.",
        "L'écume": "L'écume cache ce qui vient du large."
      } },
    62: { enjeu: "Des pirates vendent les marins aux Effilés. Libère le port, et tu auras un navire.",
      etapes: {
        'Les quais': "Les pirates tiennent les quais. Chasse-les.",
        'Les entrepôts': "Les marins sont enfermés dans les entrepôts. Libère-les.",
        'La galère noire': "La galère noire allait partir avec eux. Monte à bord."
      } },
    63: { enjeu: "Glaucos connaît la route du Couchant. Protège-le, il sera ton pilote.",
      etapes: {
        'Le ponton': "Sous le ponton, Glaucos répare un filet. Ce qui le guette sort de l'eau.",
        'La marée montante': "La marée monte, et ramène des bêtes. Tiens.",
        'Le chenal': "Le chenal de sortie. Demain, on prend la mer."
      } },
    64: { enjeu: "Premier jour en mer. Passe les récifs de Carcinos, ou l'Alcyon n'ira pas plus loin.",
      etapes: {
        'Les premiers récifs': "Les crabes de Carcinos montent à l'abordage. Repousse-les.",
        'Le banc de sable': "Le navire racle le banc de sable. Tiens le pont.",
        'La passe étroite': "La passe étroite, la dernière avant le large."
      } },
    65: { enjeu: "Quelqu'un a noué les fils des cinquante Néréides. Démêle-les : elles gardaient les marins.",
      etapes: {
        'Le cercle des sœurs': "Elles encerclent l'Alcyon. Délivre celles que tu peux.",
        'Le chant de deuil': "Leur chant de deuil endort l'équipage. Fais-le taire.",
        "L'aînée": "L'aînée tient le nœud. Libère-la, et les autres suivront."
      } },
    66: { enjeu: "Les Effilés ont volé la conque d'or de Triton. Reprends-la avant la tempête.",
      etapes: {
        'Les vagues hautes': "Les vagues se lèvent. Tiens le navire.",
        'La galère des Effilés': "La galère des Effilés croise devant toi. Aborde-la.",
        'La proue': "Sur la proue, la conque d'or enchaînée. Prends-la."
      } },
    67: { enjeu: "Triton souffle la tempête pour les Effilés sans le savoir. Fais-le taire, puis rends-lui sa voix.",
      etapes: {
        "L'avant-garde": "Son avant-garde attaque l'Alcyon. Repousse-la.",
        'Le Gardien : Triton de la tempête': "Triton de la tempête. Fais-le tomber, et rends-lui sa conque d'or."
      } },

    // ---------- Chant III, chapitre X : Aiaié ----------
    68: { enjeu: "Circé sait où est Scylla, et la route du troisième Sceau. Pour lui parler, il faut traverser son île.",
      etapes: {
        'La plage aux lions': "Les lions de Circé gardent la plage. Ils étaient des hommes.",
        'La forêt': "Dans la forêt, ses pourceaux. Chaque pourceau qui tombe redevient un homme un instant.",
        'La fumée bleue': "La fumée bleue monte de son palais. Avance."
      } },
    69: { enjeu: "Les marins d'Ithaque sont changés en pourceaux. Libère-les : Circé devra négocier.",
      etapes: {
        "L'étable": "L'étable est gardée. Approche des marins.",
        'Les gardiens de pierre': "Des gardiens de pierre se lèvent. Brise-les.",
        'Le jardin aux herbes': "Le jardin aux herbes. Une herbe ici pourrait tout changer."
      } },
    70: { enjeu: "Circé tisse derrière ses portes. Entre dans son palais : elle t'attend.",
      etapes: {
        'Le vestibule': "Le vestibule, plein de servants. Écarte-les.",
        'La salle des toiles': "Ses toiles sont si belles qu'elles font mal. Ne les regarde pas trop.",
        'Les lions du trône': "Les lions du trône. Après eux, Circé."
      } },
    71: { enjeu: "Circé te tend sa coupe. Prépare-toi à résister : tout dépend de ce que tu feras à sa table.",
      etapes: {
        'La cour': "Ses servants gardent la cour. Passe.",
        'Le cellier': "Le cellier. Quelqu'un y a caché une herbe blanche à racine noire.",
        'La table de Circé': "La table de Circé. Ensuite, tu choisiras."
      } },
    72: { enjeu: "Hermès réclame ce qu'on lui doit. Sa porte de derrière mène droit au cœur du palais.",
      etapes: {
        'Le chemin de derrière': "Le chemin de derrière. Gardé, bien sûr.",
        'La serre aux poisons': "La serre aux poisons. Ne respire pas trop fort.",
        'Les cuisines': "Les cuisines. Juste à côté, le jardin de Circé."
      } },
    73: { enjeu: "Circé t'attend dans son jardin. Demain, elle te dira où est Scylla, de gré ou de force.",
      etapes: {
        'Les allées': "Les allées du jardin sont piégées. Avance.",
        'Les fontaines': "Les fontaines sont gardées.",
        'Le seuil': "Le seuil de son jardin. Demain."
      } },
    74: { enjeu: "Bats Circé : c'est le prix de la route vers Scylla, et de la liberté des marins d'Ithaque.",
      etapes: {
        'Les pourceaux du trône': "Ses pourceaux protègent son trône. Écarte-les.",
        "Le Gardien : Circé, l'enchanteresse": "Circé, fille du Soleil. Résiste à ses charmes, et elle te dira où est Scylla."
      } },

    // ---------- Chant III, chapitre XI : Le Détroit ----------
    75: { enjeu: "Entre Scylla et Charybde, la seule route vers le troisième Sceau. Entre dans le détroit.",
      etapes: {
        "L'entrée du détroit": "L'entrée du détroit est gardée par des bêtes de mer.",
        'Les récifs': "Les récifs se referment sur l'Alcyon. Tiens.",
        'Les épaves': "Les épaves de ceux qui ont échoué. Trouve un abri pour la nuit."
      } },
    76: { enjeu: "Glaucos raconte Scylla. Pour la vaincre sans la haïr, il faut savoir qui elle était.",
      etapes: {
        'La crique': "Dans la crique, ce qui vit la nuit s'approche du feu.",
        'Les ossements': "Les ossements des marins. Les bêtes s'en nourrissent.",
        'La nuit sur la grève': "La nuit sur la grève. Garde le feu jusqu'au matin."
      } },
    77: { enjeu: "Les Effilés ont posé le troisième Sceau derrière Scylla. Monte vers sa grotte.",
      etapes: {
        'La grève blanche': "La grève est blanche d'os. Avance.",
        'La figure de proue': "La figure de proue en forme de chouette. Elle était sur un navire perdu.",
        'La montée vers la grotte': "La montée vers la grotte. Ses six voix appellent."
      } },
    78: { enjeu: "Une seule des six voix de Scylla appelle Glaucos. Approche-toi assez pour l'entendre.",
      etapes: {
        "L'entrée de la grotte": "L'entrée de la grotte. Ses aboiements y résonnent.",
        'Le couloir des os': "Le couloir des os mène à elle.",
        'Le seuil de Scylla': "Le seuil de Scylla. Demain, il faudra passer."
      } },
    79: { enjeu: "Scylla barre la route du troisième Sceau. Glaucos chantera pendant que tu te bats.",
      etapes: {
        'Les gueules de la grotte': "Ses six gueules sortent de la grotte. Tiens.",
        'Le Gardien : Scylla aux six têtes': "Scylla aux six têtes. Abats-la, et décide de ce que tu fais d'elle."
      } },
    80: { enjeu: "Sous Charybde, un fil énorme. Approche du tourbillon entre deux souffles.",
      etapes: {
        'Le figuier': "Le figuier sur le rocher. Les bêtes de mer s'y accrochent.",
        'Le rocher qui tremble': "Le rocher tremble à chaque souffle. Tiens.",
        "Le bord de l'abîme": "Le bord de l'abîme. Tu vois le fond."
      } },
    81: { enjeu: "Charybde est une porte. Il faut l'ouvrir de force pour passer vers le troisième Sceau.",
      etapes: {
        'Le bord du tourbillon': "Le bord du tourbillon. Ce qu'elle a avalé remonte.",
        'Le Gardien : Charybde': "Charybde. Frappe quand la mer descend."
      } },

    // ---------- Chant III, chapitre XII : Le Phare ----------
    82: { enjeu: "Un phare est apparu là où il n'y en avait pas : c'est de là qu'Atropos choisit quoi couper. Monte.",
      etapes: {
        'La grève sans ombre': "Les Effilés gardent la grève comme un temple.",
        'Les marches de sel': "Les marches de sel. Avance.",
        'Le pied du phare': "Le pied du phare. Demain, les marches."
      } },
    83: { enjeu: "Les Effilés nourrissent la lumière du phare avec leurs souvenirs. Coupe leurs fuseaux, pas leurs fils.",
      etapes: {
        'Le premier palier': "Premier palier. Des Effilés filent leurs souvenirs.",
        'La salle des fuseaux': "La salle des fuseaux. Brise-les.",
        'Le palier des cloches': "Le palier des cloches. Plus haut."
      } },
    84: { enjeu: "Une femme en gris t'attend au milieu du phare. Elle connaît les pièges du haut.",
      etapes: {
        'Le palier gris': "Le palier gris. Les gardes d'Atropos.",
        'Les pièges': "Les pièges. Avance avec prudence.",
        'La fenêtre': "La fenêtre. Par là, on monte plus vite."
      } },
    85: { enjeu: "Phaéna ne voit plus rien. Monte vite : chaque palier lui coûte.",
      etapes: {
        'Le palier aveugle': "Le palier aveugle. Tu guides Phaéna.",
        'Les miroirs': "Les miroirs renvoient la lumière. Brise-les.",
        'La dernière fenêtre': "La dernière fenêtre. Au-dessus, Atropos."
      } },
    86: { enjeu: "Au sommet, Atropos tient le fil de Phaéna entre ses ciseaux. Abats sa garde, puis choisis.",
      etapes: {
        "La garde d'Atropos": "La garde d'Atropos t'attend. Abats-la.",
        'La lanterne': "La lanterne. Atropos, et le fil de Phaéna."
      } },
    87: { enjeu: "Le phare s'est éteint et les Effilés errent. Empêche-les de se regrouper : quelque chose s'est réveillé sous la mer.",
      etapes: {
        'Les Effilés perdus': "Les Effilés perdus. Ne les laisse pas se regrouper.",
        'La grève noire': "La grève noire. Avance.",
        'La barque des Effilés': "La barque des Effilés. Ils fuient vers le rocher d'Andromède."
      } },
    88: { enjeu: "Sous le rocher d'Andromède dort le troisième Sceau, et Kétos. Approche-toi avant qu'il ne se réveille tout à fait.",
      etapes: {
        'Les anneaux': "Les anneaux de bronze. Ses serviteurs les gardent.",
        'La faille': "La faille dans le rocher. Avance.",
        "L'eau qui bouge": "L'eau bouge. Il respire."
      } },
    89: { enjeu: "Toute la nuit, la mer monte et descend. Tiens jusqu'au matin, et défends le troisième Sceau.",
      etapes: {
        'La marée de nuit': "La marée de nuit. Tiens.",
        'Les serviteurs de Kétos': "Les serviteurs de Kétos sortent de l'eau.",
        'Le bord du Sceau': "Le bord du Sceau. Demain, Kétos."
      } },
    90: { enjeu: "Kétos se lève sur le troisième Sceau. Tiens-le, et il en restera quatre.",
      etapes: {
        'Les serviteurs des abysses': "Les serviteurs des abysses protègent leur maître.",
        'Le Gardien : Kétos, le monstre des abysses': "Kétos, le monstre des abysses. Frappe à marée basse, garde-toi à marée haute."
      } }
  };

  // Épilogue de chaque chapitre : [qui, texte] si l'Errant a tenu (2/3 des jours gagnés au moins), sinon l'autre
  const FINS_CHAPITRE = {
    I: { tenu: ['nikias', "Myrtos tient. Les enfants savent encore leurs noms. Mais tout ce qui s'effiloche descend vers l'étang, et il faut savoir pourquoi."],
      fragile: ['phaena', "Myrtos tient à peine. Les enfants oublient, un peu plus chaque jour. Ce qui tire les fils est vers l'étang : il faut y aller."] },
    II: { tenu: ['aelis', "Les chants sont sauvés, et mon peuple est en sûreté. Retiens ceci : nous avons chanté quelque chose sous l'étang, il y a mille ans."],
      fragile: ['aelis', "La moitié des chants a brûlé. Ce qui reste suffira peut-être. Nous avons chanté quelque chose sous l'étang. Va voir."] },
    III: { tenu: ['clotho', "Les Effilés ont perdu Lysandre et leur élan. Mais ils savaient où aller : l'étang. Il est temps que je te dise ce qu'il y a dessous."],
      fragile: ['clotho', "Les Effilés avancent, Lysandre ou pas. Ils savent où aller : l'étang. Il est temps que je te dise ce qu'il y a dessous."] },
    IV: { tenu: ['clotho', "Le Sceau de Maïa tient, et l'Hydre dort. Les Vals se souviendront de toi. Il reste six Sceaux."],
      fragile: ['clotho', "Le Sceau de Maïa tient, de justesse. L'étang garde une cicatrice. Il reste six Sceaux, et ma sœur a vu ce qu'il nous en coûte."] },
    V: { tenu: ['cedalion', "On est aux portes de la Forge. Le maître est là-dessous, je le sens dans les braises."],
      fragile: ['cedalion', "On est arrivés, mais la montagne nous a fait payer chaque pas. Le maître est là-dessous."] },
    VI: { tenu: ['steropes', "Argès dort, Brontès est libre. Les Cyclopes te doivent la foudre. Mais le fil d'or descendait encore."],
      fragile: ['steropes', "Argès dort, mais la Forge est à moitié éteinte. Le fil d'or descendait encore, plus bas que nous."] },
    VII: { tenu: ['clotho', "Talos est tombé, et tu as vu la statue. Tu sais maintenant qu'il y en a eu un autre avant toi. En bas, le Tartare."],
      fragile: ['clotho', "Talos est tombé, mais le labyrinthe t'a coûté cher. Il y a eu un autre Errant avant toi. En bas, le Tartare."] },
    VIII: { tenu: ['clotho', "Le deuxième Sceau tient, et tu as dit non à ma sœur. Il en reste cinq."],
      fragile: ['clotho', "Le deuxième Sceau tient, mais les Portes ont tremblé. Il en reste cinq, et Phaéna s'use."] },
    IX: { tenu: ['glaucos', "L'Alcyon a de bonnes voiles et un bon équipage. Prochaine escale : Aiaié, l'île de Circé."],
      fragile: ['glaucos', "On a perdu des hommes et des voiles, mais on avance. Prochaine escale : Aiaié."] },
    X: { tenu: ['glaucos', "Les marins d'Ithaque sont libres, et Circé a parlé. Scylla est au détroit."],
      fragile: ['glaucos', "Circé a parlé, enfin. Scylla est au détroit. Les marins d'Ithaque, eux, attendront encore."] },
    XI: { tenu: ['phaena', "Le détroit est passé. Au-delà, un phare. Je ne le vois pas, mais je le sens qui regarde."],
      fragile: ['phaena', "On est passés, de justesse. Au-delà, un phare qui regarde tout."] },
    XII: { tenu: ['clotho', "Le troisième Sceau tient, et tu as repêché le fil du premier Errant. Il en reste quatre. Kronar commence à avoir peur."],
      fragile: ['clotho', "Le troisième Sceau tient, mais la mer garde ses cicatrices. Il en reste quatre."] }
  };

  // Ce qu'a coûté une défaite : la réplique ouvre la scène du jour suivant (et le « Précédemment »)
  const REVERS = {
    4: ["nikias", "Hier, les bêtes ont pris trois moutons et le puits est souillé. Ce matin, deux enfants ne savent plus le nom de leur mère."],
    5: ["phaena", "Hier, le bois nous a rejetés. Ce matin, la sève grise a atteint la lisière. Elle avance vers Myrtos."],
    6: ["nikias", "Hier, on n'a pas pu passer la croisée. On a cherché Ianthe toute la nuit, à tâtons."],
    7: ["nikias", "Le Sanglier a renversé deux bergeries avant de repartir. Myrtos tient, mais à peine. Les gens se regardent comme des inconnus."],
    8: ["aelis", "Hier, les pillards ont brisé l'autel. Une partie de nos chants était gravée dessus. Elle est perdue."],
    9: ["phaena", "Le cyclope est passé hier, sans qu'on l'arrête. Il a écrasé un village sur sa route. Il fuyait vers le sud, vers l'étang."],
    10: ["phaena", "Le sanctuaire a été souillé pendant que je priais. Apollon ne m'a montré qu'une image, très brève, avant de se taire."],
    11: ["aelis", "La moitié des mosaïques est brisée. Ce qui reste montre sept étoiles et une chaîne. C'est peu, mais c'est quelque chose."],
    12: ["phaena", "Hier, à la fête, on n'a pas tenu. Mais Dionysos a parlé quand même : des hommes en gris, avec des torches, autour de la bibliothèque."],
    13: ["aelis", "La moitié des chants a brûlé hier. Je porte ce que j'ai pu sauver dans ma tête. Si je meurs, ils meurent avec moi."],
    14: ["aelis", "La Chimère a pris deux barques hier. Mon peuple est parti quand même, moins nombreux qu'il n'était arrivé."],
    15: ["nikias", "Les Effilés ont « libéré » quatre bergers hier. Ils sourient, maintenant. Ils ne savent plus qui ils sont."],
    16: ["phaena", "Hier, l'autel d'Artémis a été profané sous nos yeux. La déesse est en colère. Pas contre toi, j'espère."],
    17: ["phaena", "Les harpies tiennent toujours la masure. Les Sœurs Grises ont haussé leur prix. Elles nous attendent quand même."],
    18: ["phaena", "Hier, ils ont coupé les fils de trois captifs avant qu'on arrive. Une dryade s'est effacée sous mes yeux. Comme de la brume."],
    19: ["clotho", "Hier, l'étang t'a repoussé. Mais tu as senti l'eau battre sous tes pieds. Ton rêve ne mentait pas."],
    20: ["phaena", "Les Effilés ont gardé leurs reliques. Ils ont maintenant des dizaines de fils d'or coupés. Je ne sais pas ce qu'ils en feront."],
    21: ["phaena", "Lysandre s'est enfuie. Elle a coupé le fil de deux bergers en partant, pour l'exemple."],
    22: ["nikias", "La digue a cédé cette nuit. L'eau noire est dans les bergeries du bas. On a monté les enfants au moulin."],
    23: ["nikias", "Un berger n'est pas revenu de l'eau. Les autres se sont réveillés, trempés. Ils ne veulent plus dormir."],
    24: ["phaena", "Le cyclope a gardé la berge. Il ne nous laisse pas approcher. Il a peur, et la peur le rend sourd."],
    25: ["clotho", "La chasse a mal tourné hier. Des bêtes folles ont rejoint l'étang. Chacune tire un peu plus sur le Sceau."],
    26: ["clotho", "La Chimère garde toujours le trou de Kélia. Le trou s'élargit. Un autre hameau a commencé à pâlir."],
    27: ["phaena", "Une partie des Effilés a traversé hier. Ils campent déjà sur notre rive, à une journée de l'étang."],
    28: ["clotho", "Lysandre est passée. Elle a ouvert le gué aux Effilés. L'Hydre a remué toute la nuit."],
    29: ["phaena", "La nuit a été mauvaise. L'eau est montée jusqu'au moulin. Mais l'Hydre ne s'est pas encore levée. Il reste une chance."],
    31: ["phaena", "On n'a pas trouvé le passage du Nord hier. On a dormi dans la cendre tiède. Mes yeux piquent encore."],
    32: ["phaena", "Hier, les chiens de cendre nous ont chassés du village. Les fils qui descendaient vers la montagne se sont perdus dans la fumée."],
    33: ["cedalion", "Vous m'avez retrouvé quand même. J'ai passé la nuit caché dans un four froid. Je sais encore le chemin, ne vous inquiétez pas."],
    34: ["cedalion", "La forêt de pierre nous a rejetés. Mais j'ai touché un tronc : il était chaud. Le feu est passé par là il y a peu."],
    35: ["clotho", "Les Kères ont bu trois blessés hier, sous nos yeux. Atropos sait maintenant que tu recules quand elle frappe. Ne le refais pas."],
    36: ["cedalion", "Hermès a ri de nous hier. Il nous attend quand même. Il dit que les dieux aiment les gens qui se relèvent."],
    37: ["cedalion", "La Chimère tient le col. On passera autrement, ou on passera sur elle. Le maître n'attend pas."],
    38: ["cedalion", "La chaleur nous a repoussés hier. Les soufflets tournent encore tout seuls. Quelqu'un les fait tourner d'en bas."],
    39: ["cedalion", "Stéropès s'est caché plus loin, terrifié. Il a fallu le chercher toute la nuit. Il parle encore."],
    40: ["cedalion", "Les pillards ont emporté du bronze hier. Mais l'enclume, ils n'ont pas pu la soulever. Le message du maître est toujours là."],
    41: ["cedalion", "Les fidèles d'Argès ont renforcé les chaînes de Brontès hier. Il gronde à faire tomber les plafonds."],
    42: ["phaena", "On s'est perdus dans les galeries hier. Mon fil tirait vers le bas, je l'ai suivi. On est au bon endroit, je crois."],
    43: ["cedalion", "Argès sait que tu viens. Il a doublé ses chiens. Les braises disent que demain sera plus dur."],
    44: ["steropes", "Argès forge toujours ses chaînes. Le fil d'or le tire un peu plus bas chaque jour. Il faut recommencer."],
    45: ["cedalion", "Les servantes nous ont chassés des galeries hier. Elles se souviennent de toi, maintenant. Elles t'attendent."],
    46: ["phaena", "On n'a pas pu approcher la statue hier. Mais je l'ai vue de loin. Elle te ressemble, Errant."],
    47: ["phaena", "Les fidèles de Lysandre nous ont repoussés hier. Elle a eu le temps de préparer le cercle de la statue."],
    48: ["phaena", "Lysandre a frôlé ton fil avec sa lame. Je l'ai vu frémir. C'est la première fois que je vois ton fil, Errant. Une seconde."],
    49: ["clotho", "Phaéna a perdu un peu plus de lumière hier. Chaque jour de retard lui coûte."],
    50: ["cedalion", "Les servantes tiennent toujours la rive. Talos dort encore. Pour combien de temps ?"],
    51: ["cedalion", "Talos s'est rendormi dans le lac, mais il garde la porte. Prends de l'Onde. Encore plus d'Onde."],
    52: ["hermes", "Tu es tombé dans l'escalier ? Tout le monde tombe, la première fois. Orphée aussi. Lui, il s'est relevé en chantant."],
    53: ["phaena", "Le fleuve de feu nous a repoussés. Je n'ai vu que des ombres. Dis-moi où frapper, cette fois."],
    54: ["hermes", "Les ombres t'ont retenu hier. L'une d'elles t'a appelé par un nom qui n'est pas le tien. Ne réponds plus."],
    55: ["clotho", "Atropos t'a fait reculer. Elle a touché le fil de Phaéna, juste une fois. Phaéna ne dit rien, mais elle tremble."],
    56: ["cedalion", "Les chaînes nous ont repoussés hier. Les Portes sont toujours entrouvertes. Le froid en sort."],
    57: ["clotho", "Le Sceau a faibli encore cette nuit. L'offrande devra être plus forte."],
    58: ["phaena", "Les fidèles d'Atropos ont fermé le couloir. Lysandre nous a laissé un signe pour passer quand même."],
    59: ["cedalion", "Des prisonniers se sont échappés hier. Ils remontent vers la surface. Campé est furieuse."],
    61: ["phaena", "La mer nous a repoussés hier. Elle chante faux, et ce matin, plus fort."],
    62: ["narrateur", "Hier, la galère noire est partie avec ses captifs. Sur les quais, les fileuses ne chantent plus."],
    63: ["glaucos", "Vous avez failli me perdre hier. Je suis vieux, mais je nage vite. Je vous attends toujours au chenal."],
    64: ["glaucos", "L'Alcyon a touché un récif hier. La coque tient, mais on a perdu un jour."],
    65: ["glaucos", "Les Néréides chantent encore leur deuil. Deux marins ont sauté à l'eau cette nuit. On les a repêchés à temps."],
    66: ["glaucos", "La galère des Effilés s'est enfuie avec la conque d'or. Triton soufflera la tempête pour eux encore un jour."],
    67: ["glaucos", "La tempête a déchiré une voile. Triton souffle toujours. Il faut le faire taire."],
    68: ["glaucos", "Les lions nous ont chassés de la plage. Circé sait que nous sommes là. Elle sourit, j'en suis sûr."],
    69: ["phaena", "Les marins d'Ithaque nous ont vus partir sans eux. Ils pleuraient. Des pourceaux qui pleurent."],
    70: ["glaucos", "Circé nous a renvoyés hier, poliment. C'est pire que si elle avait crié."],
    71: ["hermes", "Tu as raté sa table, hier. Elle te réinvite. Circé aime qu'on revienne."],
    72: ["hermes", "La porte de derrière s'est refermée hier. Je l'ai rouverte. Tu me dois encore plus, maintenant."],
    73: ["glaucos", "Le jardin nous a repoussés. Demain, elle sera prête, et nous moins."],
    74: ["glaucos", "Circé a gardé les marins et sa langue. Elle n'a rien dit sur Scylla. Il faut recommencer."],
    75: ["glaucos", "Les récifs nous ont repoussés hier. On a passé la nuit au large, sans abri."],
    76: ["glaucos", "La nuit a été mauvaise. Je n'ai pas fini mon histoire. Je la finirai, je te le promets."],
    77: ["phaena", "La montée nous a repoussés. Les six voix ont ri toute la nuit."],
    78: ["glaucos", "On n'a pas atteint le seuil. Mais je l'ai entendue. Une de ses voix a dit mon nom."],
    79: ["glaucos", "Scylla a pris deux marins hier. Je n'ai pas pu chanter assez fort."],
    80: ["phaena", "Charybde nous a presque avalés. Le fil énorme a bougé quand on est tombés. Il nous a sentis."],
    81: ["glaucos", "Le tourbillon nous a recrachés au large. L'Alcyon tient. On y retourne."],
    82: ["phaena", "Les Effilés nous ont repoussés de la grève. La lumière du phare a balayé l'île toute la nuit. Elle nous cherchait."],
    83: ["phaena", "On n'a pas brisé les fuseaux. Les Effilés ont filé encore plus de souvenirs cette nuit. La lumière est plus blanche."],
    84: ["phaena", "Les pièges nous ont arrêtés. Lysandre nous attend encore, je crois. Elle a de la patience, maintenant."],
    85: ["phaena", "J'ai trébuché dans les marches. Ce n'est rien. Continue. Je tiens ton bras."],
    86: ["clotho", "Atropos a gardé ses ciseaux ouverts. Le fil de Phaéna est encore plus fin ce matin."],
    87: ["clotho", "Les Effilés se sont regroupés dans la nuit. Ils ont pris la barque vers le rocher d'Andromède."],
    88: ["phaena", "Kétos a ouvert un œil hier. Juste un. Il nous a regardés longtemps."],
    89: ["clotho", "La marée de nuit a été terrible. Le rocher d'Andromède est fendu. Il ne reste qu'une nuit."]
  };
  // Répliques ajoutées au début d'une scène, pour rappeler où l'on va et pourquoi
  const AVANT = {
    8: [["clotho", "Si quelqu'un sait ce qu'on a enfermé sous l'étang, ce sont les Eldrans. Ils chantaient déjà quand on l'a creusé. Ils partent : c'est maintenant ou jamais."]],
    13: [["phaena", "Dionysos avait raison. Les hommes en gris. Ils ne grattaient pas les mosaïques par hasard : ils effacent tout ce qui parle de l'étang."]],
    15: [["clotho", "Les Effilés ont un but, Errant. Ils brûlent les chants qui parlent de l'étang, et maintenant ils marchent vers lui. Myrtos est sur leur route."]],
    16: [["phaena", "Les Effilés sont repartis vers le bois. Kelos tire vers l'est depuis ce matin, comme si quelqu'un l'appelait."]],
    17: [["clotho", "On ne sait toujours pas ce qu'il y a sous l'étang. Les Sœurs Grises, elles, le savent. Elles savent tout, pour un prix."]],
    18: [["phaena", "Pendant qu'on parlait aux Sœurs, les Effilés ont pris des créatures dans le bois. Chaque fil qu'ils coupent ici, je le sens tirer vers l'étang."]],
    20: [["clotho", "Ton rêve, la pierre qui bat, les Effilés qui marchent vers l'eau : tout se resserre autour de l'étang. Et ma sœur s'en mêle, maintenant."]],
    31: [["clotho", "Résumons. Sept Sceaux retiennent Kronar. Le premier, sous l'étang, tient grâce à toi. Le deuxième est sous les Monts du Nord, et là-haut, tout brûle."]],
    38: [["clotho", "Derrière ces portes, Héphaïstos a disparu et le feu tire vers le bas. Le deuxième Sceau est quelque part en dessous. On descend."]],
    45: [["phaena", "Le fil d'or qui tenait Argès descendait plus bas que la Forge. On le suit. Là où il mène, il y a le Sceau, et peut-être Héphaïstos."]],
    52: [["clotho", "Talos est tombé. En bas, les Portes du Tartare, et derrière elles, le deuxième Sceau. Atropos y sera. Campé aussi."]],
    61: [["clotho", "Deux Sceaux tiennent. Le troisième dort sous les Îles du Couchant, et pour y aller, il faut traverser toute la mer. Les Effilés y sont déjà."]],
    68: [["glaucos", "Pour atteindre le troisième Sceau, il faut passer le détroit de Scylla. Et la seule qui sait comment, c'est Circé, sur cette île."]],
    75: [["glaucos", "Circé a parlé : le troisième Sceau est derrière le détroit. Scylla à gauche, Charybde à droite. Il n'y a pas d'autre route."]],
    82: [["clotho", "Le phare qu'on a vu du fond de Charybde n'existait pas hier. C'est ma sœur qui l'a dressé. Le troisième Sceau est tout près, et elle le surveille."]],
    88: [["clotho", "Le phare est éteint, mais en s'éteignant, il a réveillé ce qui dort sous le rocher d'Andromède : Kétos, sur le troisième Sceau."]]
  };

  const etape = (jc, nomRencontre) => { const j = JOURS[jc]; return j && j.etapes ? j.etapes[nomRencontre] || null : null; };
  const enjeu = jc => (JOURS[jc] && JOURS[jc].enjeu) || null;

  const Recit = { JOURS, FINS_CHAPITRE, REVERS, AVANT, etape, enjeu };
  if (typeof module !== 'undefined' && module.exports) module.exports = Recit; else racine.Recit = Recit;
})(typeof window !== 'undefined' ? window : this);
