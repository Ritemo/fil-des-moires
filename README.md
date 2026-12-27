# 🧵 Le Fil des Moires

Jeu d'aventure au tour par tour avec **une épreuve par jour**, inspiré du *Tiers Âge*, de Pokémon et de la mythologie grecque. Projet personnel, 100 % gratuit.

**Phase actuelle : 1 terminée : cartes, XP, drachmes, Collection, Don des Moires, Offrande du jour, série douce, Route de la Tapisserie, épreuves générées (Hydre, Cyclope, Chimère, Sirène).** Les graphismes sont provisoires (des emojis).

## Comment ça marche

```
data.js     le contenu : héros, ennemis, épreuve, conseils de Clotho
engine.js   les règles du combat (file d'initiative, affinités, Gloire, Hubris...)
app.js      l'interface sur téléphone
index.html  la page, avec son style
sync.js     la sauvegarde commune entre appareils
tapisserie.js le dessin de la Tapisserie
progression.js cartes, niveaux, XP, drachmes, Don des Moires, Offrande, série, Route, Voies, Serments, créatures liées, Codex
chant1.js    le Chant I écrit : 30 jours, scènes, répliques de fin, choix et leurs conséquences
chant2.js    le Chant II écrit : « La Forge sous la Montagne », jours 31 à 60 du récit
epreuves.js  l'épreuve du jour (Chant I, Chant II, puis des épreuves générées en attendant le Chant III)
sauvegarde/ le script Google Apps Script de sauvegarde
voix.js     les voix : fichiers pré-enregistrés (art/voix/), sinon la synthèse vocale de l'appareil
outils/     repliques.js (liste des répliques) et voix.py (enregistrement), utilisés par le robot Voix
son.js      le son : bruitages et ambiances, synthétisés en direct (aucun fichier audio)
emojis.js   remplace les emojis par les images 3D de art/e/ (même rendu sur tous les appareils)
art/e/      les émoticônes 3D Fluent Emoji de Microsoft (licence MIT, voir LICENCE-fluentui-emoji.txt)
sw.js       le cache hors ligne (changer VERSION à chaque modification)
tests/      les tests et la simulation d'équilibrage
```

Le hasard de l'épreuve du jour dépend de la date : recharger la page ne change rien. Une seule tentative compte par jour. Le mode Écho permet ensuite de rejouer sans récompense.

À partir du jour 4, l'Errant peut **Lier** une créature affaiblie (moins de 35 % de PV, hors Gardien). Une créature liée rejoint la Collection et peut remplacer Kelos dans la Préparation. Le **Chant I** (« Les Vals d'Aelwen ») dure 30 jours en quatre chapitres. Chaque jour commence par une courte scène et se termine par une réplique ; certains jours se terminent par un choix définitif qui change la suite. La **Chronique** (sur l'accueil) garde le récit de chaque jour. Si l'Hydre éveillée n'est pas vaincue au jour 30, la finale revient le lendemain.

Une carte au **niveau 5** peut **évoluer** une fois (300 drachmes) : nouveau nom, nouvelle illustration, un effet en plus. Les évolutions sont dans `EVOLUTIONS` (data.js).

L'accueil est organisé en **onglets** en bas de l'écran : Trésors (Offrande, choix en attente, Route), Cartes, Épreuve, Tapisserie (avec la Chronique) et Codex. Les Réglages sont sous l'icône ⚙️ du bandeau.

Le **Codex** liste les créatures croisées, vaincues et liées ; chaque spécimen vaincu rend le lien suivant un peu plus facile.

## Mise en ligne (sans savoir coder)

1. Sur GitHub, créer un dépôt public `fil-des-moires` sur le compte Ritemo.
2. *Add file > Upload files* : déposer tous les fichiers de ce dossier.
3. *Settings > Pages* : source `main`, dossier `/ (root)`, puis *Save*.
4. Le jeu est disponible à l'adresse `https://ritemo.github.io/fil-des-moires/`. Sur le téléphone, menu du navigateur, puis *Ajouter à l'écran d'accueil*.

## Sauvegarde commune (téléphone + ordinateur)

La partie est enregistrée dans un fichier de ton Google Drive (`fil-des-moires-sauvegarde.json`), via un petit script Google gratuit et privé.

1. Ouvrir [script.google.com](https://script.google.com) (connecté à ton compte Google), puis *Nouveau projet*. Le renommer « Fil des Moires sauvegarde ».
2. Effacer le contenu de `Code.gs` et coller celui du fichier `sauvegarde/Code.gs` de ce dépôt. Enregistrer.
3. *Paramètres du projet* (roue dentée) > *Propriétés du script* > *Ajouter* : nom `CLE`, valeur : une clé secrète de ton choix (par exemple trois mots au hasard). Enregistrer.
4. *Déployer* > *Nouveau déploiement* > type *Application Web*. « Exécuter en tant que » : **moi**. « Qui a accès » : **Tout le monde**. Déployer, puis autoriser l'accès à ton Drive.
5. Copier l'**URL de l'application Web** (elle se termine par `/exec`).
6. Dans le jeu, sur chaque appareil : en bas de l'accueil, *Configurer*, coller l'adresse et la clé, puis *Tester et enregistrer*.

Le jeu garde toujours la version la plus récente. Sans réseau, il continue en local et se resynchronise au retour.
Si un jour tu modifies le script, il faut *Déployer* > *Gérer les déploiements* > modifier > *Nouvelle version*, sinon l'ancienne version reste en ligne.

### Inviter un autre joueur (partie séparée)

Chaque invité a sa propre partie, sauvegardée dans le même script mais dans un fichier séparé (`fil-des-moires-<prénom>.json`). Les parties sont indépendantes : chacun joue les jours qu'il veut.

1. (Une seule fois) Mettre à jour le script avec la dernière version de `sauvegarde/Code.gs`, puis *Déployer* > *Gérer les déploiements* > modifier > *Nouvelle version*. L'adresse ne change pas.
2. Dans le jeu : *Réglages* (⚙️) > *Inviter un joueur*, saisir son prénom. Le jeu affiche une clé et un lien.
3. Dans le script : *Propriétés du script* > *Ajouter* `CLE_PRENOM` (ex. `CLE_JULIE`) avec la clé affichée.
4. Envoyer le lien à l'invité : il l'ouvre une fois sur chacun de ses appareils, et sa partie est sauvegardée.

### Classement

Onglet *Tapisserie* > 🏆 : la progression de tous les joueurs du même script (nom, jour, étoiles, victoires parfaites, mini-tapisserie). Chacun choisit son nom dans les *Réglages*. Nécessite la dernière version de `sauvegarde/Code.gs` (Nouvelle version du déploiement).

**Sans script** : la même fenêtre propose un transfert manuel par code à copier-coller.

## Gestes courants

- **Changer l'équilibrage** : modifier les chiffres dans `data.js` (PV, attaque, puissance des compétences), puis lancer `node tests/simulation.js` pour vérifier les taux de victoire.
- **Tester plusieurs fois le même jour** : bouton « Réinitialiser (tests) » en bas de l'accueil.
- **Après une modification** : augmenter `VERSION` dans `sw.js`.

## Illustrations

Les personnages, créatures et cartes utilisent les émoticônes 3D **Fluent Emoji** de Microsoft (licence MIT, libres d'utilisation). Pour ajouter un emoji : déposer son image 3D (256 px, réduite à 160 px) dans `art/e/` sous le nom de son code Unicode (ex. `1f409.png` pour 🐉) et l'ajouter à la table de `emojis.js`. Un emoji sans image reste affiché en texte.

## Voix de l'histoire

Le robot **Voix** (GitHub Actions, `.github/workflows/voix.yml`) enregistre chaque réplique de l'histoire avec une voix neuronale par personnage (service de lecture à voix haute de Microsoft Edge, via `edge-tts`, gratuit et sans clé). Il se lance tout seul quand `chant1.js` ou `chant2.js` change, ou à la main : onglet *Actions* > *Voix* > *Run workflow*. Les fichiers vont dans `art/voix/` ; seules les répliques nouvelles ou modifiées sont enregistrées. Les voix de chaque personnage se règlent dans `outils/voix.py`. Si un fichier manque, le jeu utilise la voix de l'appareil.

## Rattrapage des jours manqués

Une épreuve par jour, mais un oubli ne pénalise pas : chaque jour manqué donne droit à une épreuve de rattrapage (5 au maximum en réserve). Le joueur en retard sur l'autre (d'après le classement du script) peut jouer jusqu'à 5 épreuves par jour tant qu'il est derrière (`MAX_PAR_JOUR` dans app.js). Avec du retard, le bouton « ⚡ Express » joue l'histoire du jour et seulement sa dernière rencontre (2 étoiles au plus). La réserve est calculée à la fin de la première épreuve jouée après l'absence ; l'accueil propose alors « Rattraper un jour ».

## Le monde : Moires, penchant, Oracle, fragments, Hermès, fêtes, hauts faits

- **Les trois Moires** se partagent le monde : Clotho (épreuves, liens, expéditions, forge), Lachésis (Oracle, Arène, Titan, hauts faits, penchant), Atropos (libération des créatures, et plus tard la Chimère).
- **Penchant** : les choix du Chant (10 points) et les activités (1 point : assaut sur le Titan ou victoire dans l'Arène pour l'Honneur, expédition pour la Ruse, bonne réponse à l'Oracle pour la Piété) donnent un penchant dominant, avec une faveur (+5 % PV, +5 % critique ou +10 % soins) et des répliques propres au jour 30 (condition `dominante=honneur`).
- **Présage de la Pythie** : une bonne réponse à l'Oracle révèle la faiblesse du gardien de la prochaine épreuve, et toute l'équipe commence cette épreuve avec un coup critique.
- **Fragments de la Tapisserie** : 3 séries de 4 (expéditions 30 %, Titan à 50 et 100 %, Oracle toutes les 7 bonnes réponses, Hermès). Une série complète révèle une page du mythe, dite par une Moire. À lire dans le Codex.
- **Le Marchand Hermès** (Agora) : 4 articles par semaine, renouvelés le lundi, chacun achetable une fois.
- **Fêtes** : tous les 9 jours, 2 jours de fête communs à tous (Panathénées : Arène doublée ; Dionysies : expéditions plus riches ; Nuit de Séléné : Oracle doublé).
- **Hauts faits** : 14 exploits (Codex), avec des titres à afficher dans le classement (script version 11).

## Décors et effets de combat

- **Décors** : peintures du domaine public (Wikimedia Commons) dans `art/decor/`, téléchargées par le robot « Décors » (`outils/decors.py`, lancement manuel) : Chichkine (forêt, chapitre I), Friedrich (abbaye en ruine, chapitre II ; voyageur au-dessus de la mer de nuages, chapitre III et Titan), Böcklin (L'Île des morts, chapitre IV), von Klenze (l'Acropole, Agora et Arène). Pour en changer, modifier la liste dans `outils/decors.py` et relancer le robot.
- **Effets de combat** : projectiles aux couleurs de l'affinité (entaille pour l'airain et la roc), onde de choc, tampon CRITIQUE, éclair d'écran, ralenti sur le coup final. Désactivés si le téléphone demande de réduire les animations.
- **Aujourd'hui** : la ligne de pastilles en haut de l'accueil résume ce qui reste à faire dans la journée.

## L'Enclos de Chiron (créatures liées)

On peut lier plusieurs fois la même espèce. Chaque créature liée a sa fiche dans l'Enclos (onglet Cartes, 10 places) : un surnom modifiable, un trait tiré au hasard (Vif, Robuste, Féroce, Placide, Fidèle) qui la rend un peu différente, sa date de liaison. Une seule créature accompagne l'équipe (choix dans l'Enclos ou pendant la Préparation). On peut libérer une créature. Enclos plein : une nouvelle liaison renforce seulement les cartes de l'espèce.

## L'Agora (activités du jour)

L'onglet Agora (ancien onglet Trésors) réunit, en plus de l'Offrande et de la Route de la Tapisserie, des activités qui s'ouvrent une par une (fichier `activites.js`) :

| Activité | Ouverture | Principe |
|---|---|---|
| 🔮 Oracle de Delphes | après le jour 3 | une énigme mythologique par jour, la même pour tous ; drachmes et éclats d'oracle |
| 🏟️ Arène des ombres | après le jour 4 | un duel par jour contre l'ombre d'un autre joueur (son équipe, pilotée par l'ordinateur) ; trophées et ligues |
| ⚒️ Forge d'Héphaïstos (et son Atelier) | après le jour 4 | des talismans (3 niveaux) fabriqués avec les matériaux ; chaque personnage (l'Errant, Phaéna, Kelos et chaque créature de l'Enclos) peut en porter un, qui ne renforce que lui quand il combat. L'Atelier transforme les matériaux (airain en perle, olivier en éclat), affûte une carte (+2 doublons, 3 fois par jour) et envoie des colis |
| 🗺️ Expéditions | après le jour 5 | jusqu'à 3 créatures (Kelos et l'Enclos) explorent en même temps pour 2, 4 ou 8 heures ; plus c'est long, plus le butin est riche ; le lieu du jour (⭐, le même pour tous) double le butin |
| 🗿 Titan de la semaine | après le jour 6 | un boss commun du lundi au dimanche ; un assaut de 12 actions par jour, les dégâts de tous s'additionnent ; récompenses à 25, 50, 75 et 100 % |
| 🌀 Labyrinthe des Échos | après le jour 7 | descente de salle en salle, PV conservés, un bienfait au choix entre les salles ; rejouable, seule la meilleure profondeur du jour est récompensée |
| 🎲 Astragales d'Hermès | après le jour 4 | jeu d'osselets contre Hermès, mise de 10 drachmes, 10 parties par jour |

L'Arène et le Titan lisent les autres joueurs dans le classement du script de sauvegarde (version 7 ou plus). La version 18 du script garde une copie de secours de chaque partie par jour (7 jours, dossier « fil-des-moires-secours » du Drive), restaurable depuis Réglages > Copies de secours. Le jeu prévient le joueur principal quand le script n'est pas à jour. La version 17 envoie un rappel plus doux à un joueur absent depuis 2 jours (épreuves rattrapables, où en sont les autres). La version 16 transporte les colis de matériaux entre tisserands et les infos du Titan de la semaine passée. La version 15 évite les messages et réactions en double dans le Corbeau. La version 13 ajoute la profondeur du Labyrinthe au classement, la version 14 les talismans portés par chaque héros (pour les ombres de l'Arène ; avec un script plus ancien, l'ombre ne porte que le talisman de l'Errant). Sans sauvegarde commune, on affronte sa propre ombre et on combat le Titan seul.

## Le Corbeau d'Hermès (messagerie)

L'icône 🐦‍⬛ du bandeau ouvre une messagerie entre les joueurs qui partagent la sauvegarde commune : messages libres, présages rapides en un appui, réactions (👏 ⚔️ 🔥 😮) sur les annonces d'épreuves. Les 200 derniers messages sont gardés dans `fil-des-moires-messagerie.json` (Drive). Chaque message prévient les autres joueurs par ntfy (option dans Réglages, Rappel du matin). Nécessite le script en version 9.

## Annonce des exploits

Quand un joueur termine son épreuve, le script de sauvegarde envoie une notification ntfy aux autres joueurs qui ont activé le Rappel du matin (« 🧵 Marion a tissé le jour 4 », avec ses étoiles). Chacun peut la couper dans Réglages, Rappel du matin. Après avoir collé le script, lancer une fois la fonction `testerNotification` depuis l'éditeur Apps Script pour autoriser l'envoi.

## Rappel du matin et robot « Envoi »

Chaque matin vers 8 h (heure de Paris), le script de sauvegarde envoie à chaque joueur qui a activé le rappel le titre et le Présage de sa prochaine épreuve, sauf s'il a déjà joué. Mise en place, une seule fois : dans l'éditeur Apps Script, choisir la fonction `installerRappel` et cliquer sur Exécuter.

ntfy refuse souvent les messages venant de Google (erreur 429 : les serveurs de Google sont partagés par des milliers de scripts). Dans ce cas, le script dépose le message dans une boîte d'envoi et réveille le robot GitHub « Envoi » (`.github/workflows/envoi.yml`), qui l'expédie aussitôt. Pour cela, le script a besoin d'un jeton GitHub :

1. Sur GitHub : photo de profil > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token.
2. Nom « Fil des Moires », expiration la plus longue possible, Repository access : Only select repositories > fil-des-moires, Permissions : Actions > Read and write. Générer et copier le jeton.
3. Dans Apps Script : Paramètres du projet > Propriétés du script > ajouter `GITHUB_JETON` avec le jeton.
4. Lancer la fonction `testerRobot` depuis l'éditeur : une notification de test doit arriver.

Vérification : `<adresse du script>/exec?version=1` affiche le journal des derniers envois (200 = envoyé directement, « confié au robot » puis « robot réveillé -> 204 » = passé par GitHub). Quand le jeton expire, le journal affiche « robot réveillé -> 401 » : en générer un nouveau.

## Variété des ennemis

Quatre bêtes et esprits supplémentaires peuvent surgir dans les épreuves : l'Oiseau du Stymphale (Airain) et la Biche de Cérynie (Lumière, elle soigne ses alliés), que l'on peut lier, la Lampade (Flamme, nymphe d'Hécate) et le Gégénès aux six bras (Roc, lent et solide). Chaque jour sans Gardien, une ou deux rencontres peuvent remplacer un ennemi habituel par l'une de ces bêtes, selon la région du chapitre ; le tirage dépend seulement du numéro du jour, donc tous les tisserands affrontent les mêmes. Un jour de chasse aux créatures, seules des bêtes qu'on peut lier apparaissent. Le message d'avant l'épreuve annonce la « rencontre inattendue ».

## Profondeur pour la suite : Éveil, butin, lien

- **Éveil** : une carte au maximum peut gagner jusqu'à 3 étoiles (+6 % de puissance chacune), contre des exemplaires, des éclats et des perles. Les doublons et les matériaux gardent donc un usage.
- **Emplacements** : l'Errant porte 6 cartes une fois sa deuxième Voie choisie ; Phaéna et Kelos 5 après le Sceau de Maïa. Avec plus de 4 cartes, les boutons du combat passent sur trois colonnes.
- **Butin** (fichier `butin.js`) : chaque personnage porte un talisman (forgé), une **arme** et une **parure** (trouvées). Un coffre à chaque épreuve gagnée, aux salles 5 et 10 du Labyrinthe, à 50 % et 100 % du Titan. Cinq raretés ; dans une même rareté, chaque valeur est tirée entre 75 % et 125 % (la fiche dit si le tirage est faible, moyen, bon ou excellent), et chaque type d'objet a sa statistique principale (hache et glaive : attaque ; arc et dague : critique ; cape et sandales : vitesse ; anneau et couronne : soins ; bracelet et ceinture : PV) : commun (un bonus), peu commun (un bonus plus fort), rare (deux bonus), épique (deux bonus et un effet : vol de vie, étourdissement ou épines), légendaire (six objets uniques, deux par héros, avec un effet à eux, dont la Coupe d'Hébé qui relève Phaéna une fois par épreuve). Au moins un épique tous les 12 coffres, un légendaire au plus tard au 40e. Sac de 30 objets ; on vend ce qui ne sert pas (Cartes, onglet Équipement). Les ennemis s'adaptent : ils reprennent la moitié de la force que l'arme et la parure donnent à l'équipe (`COMPENSATION_BUTIN` dans progression.js). Le butin aide donc un peu, sans rendre les Gardiens faciles ; un joueur qui n'équipe rien n'est pas pénalisé.
- Le **barda** (objets à usage unique, version 1.34.0) a été retiré : les stocks ont été remboursés en matériaux, et trois coffres de bienvenue ont été offerts.
- **Hermès rachète les matériaux** en trop (jusqu'à 150 drachmes par jour).
- **Lien des créatures** : chaque victoire avec une créature active fait monter son lien (5 niveaux, +5 % de PV et d'attaque par niveau).
- **Astragales** : après le lancer, on peut relancer jusqu'à 2 osselets avant que Hermès ne joue.
- **Journée légère** : l'accueil ne montre plus qu'une liste « Aujourd'hui » de ce qui attend vraiment (épreuve, offrande, expédition de retour, défi réussi, messages). L'Agora est un bonus, sans compteur.

## Jouer à deux

- **Semaine dernière** : les paliers du Titan et le défi commun de la semaine passée restent réclamables toute la semaine suivante (encadré en haut de l'Agora).
- **Huile et armes aiguisées** : 10 olivier avant une descente au Labyrinthe pour commencer avec un bienfait ; 12 airain avant un assaut sur le Titan pour +15 % de dégâts. Une fois les 5 talismans au niveau 3, les expéditions rapportent un quart de matériaux en moins.
- **Défi compté par le Corbeau** : les étoiles des autres sont lues dans le classement et, en complément, dans leurs annonces du Corbeau.
- **Aujourd'hui** (accueil) : rappelle les assauts manquants pour la récompense commune du Titan et l'avancée du défi de la semaine.
- **Colis** : depuis l'Atelier de la Forge, on envoie des matériaux à un autre tisserand ; il les récupère dans le Corbeau.

- **Défi de la semaine** (en haut de l'Agora) : un objectif commun du lundi au dimanche, qui change chaque semaine (étoiles, épreuves parfaites, victoires, Titan à 75 %). Une fois atteint, chacun réclame 60 drachmes, 1 perle et 1 éclat.
- **Titan, tous ensemble** : si chaque tisserand fait au moins 3 assauts dans la semaine, chacun reçoit 1 perle et 40 drachmes. Quand un assaut fait tomber un palier (25, 50, 75 ou 100 %), le Corbeau prévient les autres.
- **Arène** : en plus des ombres des autres tisserands, deux champions du jour (personnages du récit), taillés à la mesure de ton équipe.

## Le Chant II : « La Forge sous la Montagne »

Au jour 26, une annonce prévient que la montagne fume au Nord. Après la victoire sur l'Hydre, une cinématique de transition (sceau, tapisserie achevée, montagne, quatrième fuseau) ouvre le Chant II ; elle se joue une seule fois.

Il commence le lendemain de la victoire sur l'Hydre éveillée (le jeu note ce jour dans `histoire.debutChant2` : si la finale a dû être rejouée, le Chant II ne saute aucun jour). Ses jours sont numérotés 31 à 60 dans le récit (`jc`), et ses choix sont gardés sous `j41`, `j48` et `j57`.

- Chapitres : V Les Cendres du Nord, VI Les Forges éteintes, VII Le Labyrinthe de lave, VIII Les Portes du Tartare.
- Gardiens : la Chimère des Forges (jour 37), Argès (44), Lysandre à la lame d'étoile (48), Talos (51), Campé la Geôlière (60, en deux phases : ses Chaînes la protègent, puis elle enrage).
- Nouveaux ennemis : Salamandre, Chien de cendre et Automate de bronze (on peut les lier), Kère (esprit de mort, elle boit la vie), Chaîne du Tartare.
- Nouveau personnage : Cédalion, l'apprenti d'Héphaïstos. Invités de passage selon les choix : Brontès (jours 42 à 44), Ismène, l'ancienne Lysandre (jours 58 et 60).
- Règle d'environnement : la **Chaleur des Forges** (toutes les 9 actions, brûle tout le monde sauf l'Onde et la Flamme), sur six épreuves.
- Une deuxième tapisserie (motif : Campé, fond de lave) ; celle du Chant I reste dans la Chronique. Quatre fragments « Le premier Errant » (disponibles après le Sceau de Maïa) et deux hauts faits.
- Décors : quatre peintures du domaine public téléchargées par le robot Décors (`outils/decors.py`, il les cherche sur Wikimedia Commons).
- Si Campé n'est pas vaincue au jour 60 du récit, la finale revient chaque jour (un peu plus facile à chaque tentative). Ensuite, des épreuves générées avec les ennemis des Forges, en attendant le Chant III.

## Le visage et le nom de la Chimère (version 1.45.2)

- **Portrait composé** (app.js, portraitChimere) : le corps au centre, la tête dans un médaillon cousu de fil d'or, les pattes en bas, la queue à droite, et l'attribut qui l'habille (ailes ou plumes de bronze, cornes, bois d'or, flammes, carapace, écorce et feuilles, bulles, notes, rouage, croc). Le halo prend la couleur de l'affinité de la tête. Visible en combat, à la préparation, dans l'Enclos, dans l'aperçu de l'Antre et à la naissance.
- **Nom automatique** (progression.js, nomChimere) : la tête donne le début, le corps la fin, l'attribut l'épithète. Exemples : Pyrotragos aux ailes de tempête (tête de salamandre, corps de satyre, ailes de harpie), Cynosaure aux crocs de cendre, Thalassocarcine à la voix des profondeurs, Architragos à l'écorce (même espèce pour la tête et le corps). On peut toujours lui donner un autre nom.
- L'Enclos montre la Chimère en tête, avec ses cinq parties et un bouton pour la mettre dans l'équipe. Les cases de l'Enclos affichent le lien sur 8 et le renfort.

## Enclos à portée de main, conseils d'Échidna (version 1.45.1)

- **Raccourcis sur l'accueil** : « 🐾 L'Enclos » (nombre de créatures, renfort en cours) et « 🐉 Chimère » (sang de Titan réuni, ou « prête à forger ! » en violet).
- **Utile maintenant** signale les paliers du Titan à réclamer, une Chimère prête à forger et l'absence de renfort.
- **Conseils d'Échidna** dans l'Antre : on choisit un but (Robuste, Dévastatrice, Soigneuse, Rapide, ou Contre le prochain Gardien) et Échidna remplit les cinq parties avec les meilleures créatures possibles parmi les siennes (progression.js, suggestionChimere). Elle garde si possible la créature d'équipe et le renfort. Contre le Gardien, elle dit si aucune créature ne le frappe là où il est faible, et laquelle capturer.
- Chaque choix de partie affiche ce que la créature apporterait (attaque, PV et défense, vitesse et carte, Fureur, pouvoir).

## Créatures utiles : renfort, lien, conseil, Chimère (version 1.45.0)

- **Renfort** : une créature liée (autre que celle de l'équipe) accompagne l'équipe sans prendre de place. Elle n'est pas dans la file et ne peut pas être visée : elle intervient seule toutes les 4 actions de tes héros, avec le don de son espèce (engine.js, DONS) : Dryade soigne l'équipe (6 % des PV, plus 0,6 % par niveau de lien), Automate pose deux boucliers, Crabe protège et efface une marque, Sirène marque tous les ennemis d'Onde, Harpie donne de l'énergie, Satyre affaiblit, Salamandre brûle, Chien de cendre mord deux fois, Stymphalide frappe tous les ennemis, Biche fait régénérer l'équipe, Néréide soigne et efface les marques. Choix à la préparation (ligne « Renfort ») ou dans la fiche de la créature (Enclos). Une petite tuile montre le compte à rebours en combat.
- **Lien** : niveau 8 au lieu de 5, paliers à 2, 4, 7, 10, 14, 19 et 25 victoires (en équipe ou en renfort), +5 % de PV et d'attaque par niveau. Au niveau 5, l'espèce apprend sa **carte de lien** (onze nouvelles cartes, une par espèce : Bacchanale, Œil du cyclone, Appel des abysses, Étreinte des racines, Souffle de braise, Curée, Marteau d'Héphaïstos, Piqué de bronze, Flèche de lune, Source vive, Raz de corail).
- **Conseil du jour** à la préparation : pour chaque créature (et Kelos), ▲ contre combien d'ennemis du jour elle est efficace, ▼ combien lui résistent, et les combos qu'elle forme avec les cartes de l'Errant et de Phaéna. Une ligne résume le meilleur choix.
- **La Chimère** (Antre d'Échidna, dans l'Enclos) : après le premier Sceau, 5 sangs de Titan et 150 drachmes, on sacrifie cinq créatures liées. Tête : affinité et meilleure attaque. Corps : PV, défense et trait. Pattes : vitesse et une carte. Queue : une carte et l'affinité de la Fureur hybride (attaque de zone propre à la Chimère). Attribut : un pouvoir de l'espèce (Ailes, Cornes, Carapace, Écorce…). Les liens sacrifiés lui donnent jusqu'à +30 %. Elle prend la place de Kelos, avec une petite animation de naissance. Ses cartes suivent le niveau des cartes des espèces sacrifiées.
- **Sang de Titan** : 1 à chaque palier du Titan de la semaine (2 au dernier), et 1 après chaque Gardien vaincu.
- **Équilibrage** (outils/equilibrage.js, options RENFORT=espèce et CHIMERE=jour) : avec un renfort, les ennemis sont un peu plus forts (5 %, plus 0,6 % par niveau de lien) et les Gardiens ont 12 % de PV en plus. Le renfort reste un vrai gain (de 1 à 6 points de victoires selon l'espèce, plus contre les Gardiens les plus durs). Une Chimère faite de créatures de niveau 1 fait un peu mieux que Kelos au Chant II.

## Interludes animés aux moments charnières (version 1.44.0)

- Nouveau fichier **interludes.js** : de courtes transitions animées au format « stories » (comme le film de Carton Plein) : barres de progression, scène animée en SVG et CSS, bulle du personnage qui parle. Toucher à droite pour avancer, à gauche pour revenir, appui long pour mettre en pause, « Passer » pour fermer. Les voix lisent les bulles si elles sont activées.
- **Ouverture de chapitre** : carte-titre sur le décor du chapitre (bois, ruines, Effilés, étang, Nord, Forge, lave, Tartare, mer, île de Circé, détroit, phare), fin du chapitre précédent avec le nombre de jours tenus, répliques d'ouverture, puis la quête. Remplace la fenêtre d'ouverture (toujours lisible par « ↺ Le chapitre »).
- **Entrée d'un Gardien** : il surgit sur le décor du chapitre, avec son nom et l'étape du récit.
- **Sceau tenu** : la pierre d'étoile et ses chaînes, le tampon « Sceau tenu », puis les sept Sceaux avec ceux déjà tenus. Après Kétos, le fil du premier Errant remonte des abysses.
- **Révélations** (une seule fois) avant la scène des jours 20 (les ciseaux dans le ciel), 22 (ce qui dort sous l'étang), 31 (le quatrième fuseau), 46 (la statue sans visage), 55 (Atropos) et 86 (le sommet du phare).
- Les robots de test ne voient pas les interludes (sauf window.INTERLUDE_TEST).

## Récit resserré, défaites qui comptent, bêtes à leur place (version 1.43.0)

- **Jours 10 à 12 et 19 réécrits** pour faire avancer l'enquête : Phaéna voit la pierre d'étoile sous l'étang (jour 11), la mosaïque des thermes montre sept étoiles sur une bête enchaînée et quelqu'un l'a grattée, Dionysos a vu les hommes en gris rôder autour de la bibliothèque (jour 12, ce qui mène à l'incendie du jour 13), l'Errant rêve du nom de Maïa avant qu'on le lui dise (jour 19). « Ce que tu sais » suit.
- **Défaites qui comptent chaque jour** : recit.js, REVERS. Après une défaite, la scène du lendemain s'ouvre sur ce qu'elle a coûté (un berger perdu, la moitié des chants brûlés, une voile déchirée…), et le « Précédemment » le raconte.
- **Scènes un peu plus longues là où il fallait** : recit.js, AVANT. Seize jours charnières commencent par un rappel de où l'on va et pourquoi (début de chapitre, arrivée d'un nouveau lieu).
- **Bêtes surprises à leur place** : la variété (epreuves.js) ne met une sirène ou un crabe que près de l'eau, une biche que dans un bois ou un jardin, un oiseau du Stymphale que sur un chemin, un col ou un rocher, une lampade que près du feu ou de la nuit, un géant que dans la pierre.

## Le récit dans les combats (version 1.42.0)

- Nouveau fichier **recit.js** : pour chacun des 90 jours, un **enjeu** (pourquoi ce jour compte pour la quête du chapitre) et, pour chacune des 240 rencontres, une **étape** (ce que ce combat accomplit dans l'histoire). Un test (tests/recit.js) vérifie qu'aucune rencontre n'en manque.
- L'enjeu s'affiche sur l'accueil (🎯 Enjeu) et en dernière ligne de la scène du jour. L'étape s'affiche avant chaque rencontre (« Étape 1 sur 3 »), sous le nom de la rencontre pendant le combat et dans le journal.
- **Fins de chapitre** : quand un nouveau chapitre s'ouvre, on lit d'abord comment s'est terminé le précédent, avec le nombre de jours tenus. Deux versions selon que l'Errant a tenu au moins les deux tiers des jours, ou non : les défaites comptent dans le récit.
- Enjeux posés plus tôt : dès le jour 1, Clotho dit pourquoi elle a filé l'Errant. Les quêtes des chapitres I à III disent où l'on va (l'étang noir) et pourquoi.
- Scènes plus lisibles : chaque réplique reste affichée le temps de la lire (environ 45 ms par lettre, entre 1,6 et 4,5 secondes). « Passer » affiche tout d'un coup.

## Combat épuré, entraînement, revanche, voyage (version 1.41.0)

- **Écran de combat allégé** : l'affinité devient une pastille sur l'emoji, les PV s'affichent dans la barre, le rôle et les faiblesses passent en petits coins, les états tiennent sur une ligne (au-delà de 4 : « +n »). Les annonces ennemies tiennent sur une ligne : 🎯 cible et dégâts, 💥 et l'icône de la réaction en cas de combo, ⚠️ et le nom pour un grand coup.
- **Fiche en combat** : toucher une carte (ou appui long pendant qu'on vise) ouvre sa fiche (affinité, faiblesses, résistances, rôle, états expliqués, prochain coup et combo annoncé).
- **Entraînement 🎯** (remplace le bouton Écho, sous l'épreuve) : quatre leçons courtes et sans risque (réactions, parer un combo, interrompre un grand coup, rôles ennemis), 40 drachmes à la première réussite. L'Écho y est toujours.
- **Après une défaite** : un indice précis de Clotho (ce que l'adversaire craint, avec tes cartes qui conviennent, ce qu'il résiste, comment l'interrompre). Contre un Gardien, soutien pour la revanche : +8 % de PV et d'attaque par défaite (16 % au plus), jusqu'à la victoire.
- **Les Gardiens parlent** pendant le combat : en entrant, à la deuxième phase, quand ils faiblissent (data.js, PAROLES_GARDIENS).
- **Le fil du voyage** sur l'accueil : les jours autour d'aujourd'hui (✓, ✕, Gardiens) et le prochain Gardien.
- **Épuration de l'Agora** : le Labyrinthe disparaît (son coffre passe à l'Arène, un par victoire) et les osselets d'Hermès rejoignent la tuile d'Hermès. L'Agora passe de 8 à 6 tuiles. Le code du Labyrinthe reste dans activites.js, en sommeil.

## Combos ennemis (version 1.40.0)

- Les ennemis se coordonnent : l'un pose une marque sur un héros, un autre vient la faire réagir. Quand un combo se prépare, l'annonce de l'ennemi devient violette (💥 et le nom de la réaction).
- Parade : se mettre en garde efface la marque du héros protégé (et amortit le coup). On peut aussi étourdir l'ennemi ou l'abattre avant qu'il joue.
- Plusieurs ennemis ordinaires ont reçu une deuxième affinité pour rendre ces combos possibles : Kère (Aile de nuit, Vent), Chien de cendre (Croc de braise, Flamme), Automate (Poing d'éclair, Foudre), Néréide (Embrun, Vent), Oiseau du Stymphale (Piqué du ciel, Vent), Pirate (Paquet de mer, Onde). Le Chant I garde ses ennemis simples.
- Équilibrage (outils/equilibrage.js, 120 parties) : Chant I inchangé (environ 90 %), Chant II inchangé (environ 70 %), Chant III un peu plus dur (78 % vers 74 %). La pente de difficulté après le jour 30 est légèrement relevée.

## Combos visibles et animations (version 1.39.1)

- Pendant ton tour, un bouton de compétence entouré de violet indique qu'elle déclencherait une réaction sur un ennemi marqué (le nom de la réaction est écrit dessous).
- La roue ☯️ affiche « Tes combos aujourd'hui » : les paires de cartes de ton équipe qui se combinent (exemple : Coup de torche puis Serres donne Brasier).
- La fiche d'une carte liste ses combos avec les autres cartes de l'équipe.
- Chaque réaction a sa propre animation (éclairs, flammes, colonne de feu, brume, rochers, pétrification, pétales, éclipse, tourbillon, fissure).

## Combats : réactions, états, rôles, Gardiens en deux phases (version 1.39.0)

- **Marques et réactions** (`engine.js`, `MARQUES` et `REACTIONS`) : un coup d'affinité (pas l'Airain) marque sa cible pendant 2 de ses tours ; un coup d'une autre affinité qui forme une paire déclenche une réaction. Dix réactions : Électrocution (Onde + Foudre), Brasier (Flamme + Vent), Incendie (Sylve + Flamme), Vapeur (Onde + Flamme), Éboulement (Roc + Vent), Pétrification (Roc + Sylve), Floraison (Onde + Sylve), Éclipse (Lumière + Ombre), Tempête (Foudre + Vent), Fracture (Roc + Foudre). Les ennemis aussi peuvent en déclencher.
- **États** : Poison (une part du coup, chaque tour, cumulable), Affaibli (-25 % d'attaque), Garde brisée (-40 % de défense), Régénération.
- **Cartes des héros** : Charge lourde et Coup de bouclier passent en Roc, Serres en Vent ; Colère d'Arès brise la garde, Cri perçant affaiblit, Ronces empoisonnent, le Baume régénère.
- **Rôles des ennemis** : protecteur (provocation : les coups simples doivent le viser ; automate, crabe, Gégénès, chaînes de Campé), voleur d'énergie (Effilé, harpie). Les ennemis visent mieux : ils préfèrent une cible qu'ils peuvent faire réagir et évitent celle qu'une Garde protège.
- **Gardiens** : à mi-vie, deuxième phase (`phase2` dans `data.js` : rage, bouclier, régénération ou renforts). Étourdir un ennemi qui prépare une grande attaque (⚠️) l'interrompt (+25 de Gloire).
- **Lisibilité** : roue ☯️ en combat (cycles et réactions), faiblesses (vert) et résistances (rouge) sur chaque ennemi, marque visible sur la carte, aperçu « ⚡ Électrocution » sur la cible quand le coup choisi déclenche une réaction, bilan en fin d'épreuve (dégâts de chacun, réactions, interruptions, un conseil).
- **Effets visuels** : anneau aux deux couleurs, symbole géant et voile coloré pour chaque réaction, aura rouge et écran qui rougit en deuxième phase, cartes teintées de leur affinité, créatures qui respirent.
- **Équilibrage** : `node outils/equilibrage.js 16 100` simule 16 campagnes de 100 jours (`REEL=1` : talismans et butin). Les jours ordinaires restent autour de 78 % de victoires, comme avant ; chaque Gardien a été réglé pour rester proche de sa difficulté précédente.

## Utile maintenant

Sur l'accueil, sous le bouton de l'épreuve, un encadré « Utile maintenant » montre au plus trois actions qui font vraiment progresser, chacune avec son bouton : un choix de Voie ou de Serment en attente, des emplacements de butin vides (« Équiper le meilleur » en un geste), des cartes à améliorer ou à éveiller, le Titan de la semaine pas encore frappé, des réserves qui débordent. La pastille de l'onglet Cartes ne s'allume que si un personnage de l'équipe a un emplacement vide alors qu'un objet l'attend.

- **Éveil** : les exemplaires qui manquent se paient en drachmes (60 chacun).
- **Colis** : on peut y mettre jusqu'à 500 drachmes (script en version 19).

## La trame de fond (fichier `quete.js`)

Pour que l'histoire se suive d'un jour à l'autre :
- **Ta quête**, sur l'accueil : l'objectif du chapitre, le prochain Gardien (« dans 3 jours »), et deux liens : « Ce que tu sais » (une phrase apprise par jour tissé, du plus récent au plus ancien, chapitre par chapitre) et « Le chapitre » (relire l'ouverture).
- **Ouverture de chapitre** : une fois par chapitre, à l'accueil, Clotho (ou un compagnon) dit ce qui s'est passé, où l'on va et pourquoi. Un joueur déjà en cours de chapitre la voit à la mise à jour.
- **Demain…** : en fin d'épreuve (et sur l'accueil quand le jour est fait), le titre et le présage du jour suivant.
- Les scènes des jours 23 à 30 du Chant I relient davantage les combats à la trame (le Sceau, Kronar, Atropos, l'Hydre).

Pour modifier un objectif, une ouverture ou un indice : `quete.js` (CHAPITRES, INDICES ; clé = jour du Chant, de 1 à 90).

## Difficulté des Chants II et III

Réglée par simulation avec une équipe réaliste (talismans au niveau 3, butin équipé, cartes améliorées) : environ 80 à 85 % de victoires les jours ordinaires, 35 à 60 % au premier essai contre la plupart des Gardiens (quelques-uns, comme Talos, Triton ou Charybde, restent plus faciles), autour de 40 % contre Campé et 75 % contre Kétos. Une finale ratée s'adoucit de 8 % à chaque nouvel essai (jusqu'à -45 %), pour qu'elle ne devienne jamais impossible. Réglages : `DURCI2`, `GARDE2`, `DURCI3`, `GARDE3` dans `epreuves.js`.

## Le Chant III : « Les Îles du Couchant »

Après la victoire sur Campé (jour 60 du Chant), le Chant III commence le lendemain (`histoire.debutChant3`), dans `chant3.js` : 30 jours (61 à 90), quatre chapitres (IX Le Port des fileuses, X L'Île de Circé, XI Les Écueils, XII Le Phare d'Atropos).

- **La Marée** (`maree: true` sur une épreuve) : toutes les 8 actions, la mer monte ou descend. Marée haute, les coups d'Onde font 25 % de plus, des deux côtés.
- **Ennemis** : Néréide troublée et Crabe de Carcinos (on peut les lier), Marin changé en pourceau, Pirate tyrrhénien. **Gardiens** : Triton, Circé (Métamorphose et Philtre), Scylla (six gueules), Charybde (Tourbillon), et en finale **Kétos**, qui plonge à marée haute et s'échoue à marée basse.
- **Invités** : Glaucos, le pêcheur devenu dieu marin (jours 63 à 79, puis jusqu'à Charybde selon le choix du jour 79) ; Ismène (Lysandre) au chapitre XII si on lui a rendu son nom au Chant II. Avec un invité, les ennemis sont renforcés d'autant.
- **Choix** : j71 (le vin de Circé), j79 (le sort de Scylla), j86 (le marché d'Atropos sur le fil de Phaéna). Le prix d'Hermès (choix « ruse » du jour 57) est réclamé au jour 72.
- Troisième tapisserie (motif : Kétos sur une mer au couchant), Chronique du Chant III, cinématique de transition après Campé, annonce au jour 56.
- Décors : quatre peintures du domaine public ajoutées à `outils/decors.py` (Le Lorrain, Waterhouse, Aïvazovski, Turner) ; lancer le robot « Décors » à la main (onglet Actions) pour les télécharger.
- Après Kétos, en attendant le Chant IV : épreuves générées dans les Îles du Couchant.

## Feuille de route (idées pour les saisons suivantes)

- Saison 2 ou 3 : Voie secondaire complète (avec son passif, ou un passif réduit), au lieu des deux seules cartes données au niveau 10.
- Saison 2 ou 3 : avec deux Voies maîtrisées, un emplacement d'attaques porté de 4 à 6 cartes par héros (vérifier l'équilibrage et l'affichage du combat).
- Fait en 1.45.0 (voir plus haut) : la Chimère sur mesure. Recueillir du sang de Titan (Titan de la semaine) et, au bout d'un moment, forger sa propre créature à partir des créatures liées : une tête, un corps, des pattes, une queue et un attribut en plus (ailes, cornes...). Chaque morceau apporte une capacité de la créature d'origine (ex. Vol avec les ailes de la chauve-souris, Battement de queue avec la queue du griffon). Les créatures utilisées sont sacrifiées : on perd ces alliés, mais la Chimère reprend leur force : chaque sacrifice lui donne des bonus selon le niveau des cartes de la créature sacrifiée. On peut lier plusieurs exemplaires d'une même créature (plusieurs satyres...), dans la limite de 10 liaisons.
- Saison 3 : combos secrets de la Chimère (ex. tête de manticore + ailes d'aigle = dragon).
- Chant III à écrire avant le jour 60 du récit (le prix caché du chemin d'Hermès, choix `j57=ruse`, y sera révélé).
