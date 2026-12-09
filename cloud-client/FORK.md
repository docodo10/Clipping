# Notes de fork

Ce dossier contient une copie modifiée d'[OpenNOW](https://github.com/OpenCloudGaming/OpenNOW), un client open source pour GeForce NOW publié sous licence MIT (voir `LICENSE`, © 2025 Zortos). Ce projet n'est affilié ni à l'équipe OpenNOW ni à NVIDIA.

C'est un projet séparé du site situé à la racine du dépôt. Les deux ne partagent aucun fichier.

## Version d'origine

| | |
|---|---|
| Dépôt | `OpenCloudGaming/OpenNOW`, branche `main` |
| Commit | `f9f59c83fee5919725d3b57e1e556502853cce89` |
| Version | 1.0.6 (28 novembre 2026) |
| Méthode | `git subtree` en mode instantané (`--squash`), préfixe `cloud-client/` |

## Récupérer les mises à jour d'OpenNOW

Depuis la racine du dépôt :

```sh
git subtree pull --prefix=cloud-client --squash \
  https://github.com/OpenCloudGaming/OpenNOW.git main
```

La commande fusionne leurs changements dans `cloud-client/`. S'il y a des conflits, ils ne peuvent toucher que les fichiers listés dans « Modifications » ci-dessous. Après la fusion, mettre à jour le tableau « Version d'origine ».

Pourquoi c'est important : quand NVIDIA modifie son protocole, l'équipe OpenNOW corrige en général vite. Rester synchronisé évite de refaire ce travail.

## Règles pour limiter les conflits

1. Le nouveau code va dans de **nouveaux fichiers** (nouveaux modules Rust, nouveaux fichiers QML).
2. Une modification dans un fichier d'origine doit être la plus petite possible, et être notée dans le tableau ci-dessous.
3. Ne pas renommer ni déplacer les fichiers d'origine.
4. Ne pas reformater les fichiers d'origine.

## Modifications par rapport à l'origine

Dans le code, chaque modification d'un fichier d'origine contient le mot « fork » : un commentaire `Fork:`, un appel à `fork::…`, ou le motif d'un test ignoré. La commande `grep -rni "fork" native/opennow-core opennow-qt --include=*.rs --include=*.toml --include=*.qml --include=*.cpp --include=*.h --include=*.txt --include=*.cmake` les retrouve toutes, à deux exceptions près : les lignes QML qui ne font que lire `bugReports.available`, et les fichiers de langue (du JSON, sans commentaire possible), où les textes du fork sont rangés dans leurs propres groupes.

Nouveaux fichiers :

| Fichier | Rôle |
|---|---|
| `PLAN.md`, `FORK.md`, `CLAUDE.md` | Documentation du fork |
| `native/opennow-core/src/fork.rs` | Politique du fork : dit si les services d'OpenNOW peuvent être utilisés, et porte les messages affichés quand ils sont refusés |
| `native/opennow-core/src/fork_tests.rs` | Tests du fork à l'intérieur du cœur |
| `native/opennow-core/tests/fork_policy.rs` | Tests du fork sur le vrai programme `opennow-core`, avec surveillance du réseau |
| `native/opennow-core/src/doctor/` | Docteur réseau, côté cœur : la mesure (`mod.rs`), le ping du routeur (`icmp.rs`), la recherche du routeur et du type de liaison (`route.rs`), la mesure des serveurs (`http.rs`) et les règles qui désignent le coupable (`analysis.rs`). Boîte noire, côté cœur : la surveillance du routeur pendant une partie et les requêtes de l'interface (`session.rs`), les règles qui disent d'où venait chaque saccade (`review.rs`) |
| `opennow-qt/qml/fork/NetworkDoctor.qml` | Docteur réseau, côté interface : lance un test, suit sa progression, garde le dernier rapport |
| `opennow-qt/qml/fork/NetworkDoctorPanel.qml` | Le panneau « Docteur réseau » de la page Paramètres → Réseau : transforme le rapport en phrases et en conseils |
| `opennow-qt/qml/fork/SessionBlackBox.qml` | Boîte noire, côté interface : garde les mesures d'une partie, les remet au cœur à la fin, garde le dernier résumé et le met en phrases |
| `opennow-qt/qml/fork/SessionBlackBoxCard.qml` | La carte « Saccades » de l'écran de fin de partie |
| `opennow-qt/qml/fork/SessionBlackBoxPanel.qml` | Le panneau « Dernière partie » de la page Paramètres → Réseau |
| `opennow-qt/src/fork/FrameCadence.h`, `.cpp` | Chronomètre les images du flux à leur arrivée dans l'interface et note chaque arrêt de l'image. S'enregistre tout seul auprès de QML, sans toucher aux fichiers d'origine |
| `opennow-qt/qml/fork/Performance.qml` | Options de performance, les règles : ce que chaque mode règle selon l'écran et l'abonnement, l'application d'un mode et son annulation |
| `opennow-qt/qml/fork/PerformancePanel.qml` | Le panneau « Performance » en haut de la page Paramètres → Flux : les cinq modes et les deux interrupteurs du fork |
| `opennow-qt/src/fork/PerformanceBoost.h`, `.cpp` | Les deux interrupteurs du fork : priorité haute pendant le jeu (Windows) et synchro verticale coupée. Gardés dans leur propre fichier, `fork-performance.ini`, car les réglages d'OpenNOW refusent les clés qu'ils ne connaissent pas |
| `opennow-qt/cmake/Fork.cmake` | Tout ce que le fork ajoute à la fabrication de l'interface : ses fichiers QML, ses sources C++, ses tests |
| `opennow-qt/src/acceptance/ForkAcceptance.cpp` | Lance le test d'interface d'une fonction du fork : `--smoke-fork <Nom>` exécute `tests/Fork<Nom>Acceptance.qml` |
| `opennow-qt/tests/ForkNetworkDoctorAcceptance.qml` | Test d'interface du docteur réseau, avec un faux cœur |
| `opennow-qt/tests/ForkSessionBlackBoxAcceptance.qml` | Test d'interface de la boîte noire, avec un faux cœur et un faux flux |
| `opennow-qt/tests/ForkPerformanceAcceptance.qml` | Test d'interface des options de performance : fait tourner l'objet de réglages d'OpenNOW lui-même avec de faux abonnements (gratuit, Performance, Ultimate) et plusieurs écrans |
| `opennow-qt/tests/fork_boost_selftest.cpp` | Petit programme qui monte puis rend sa propre priorité et regarde ce que le système répond. Le workflow le lance sur une vraie machine Windows |

Fichiers d'origine modifiés (tous dans `native/opennow-core/`) :

| Fichier | Modification | Raison |
|---|---|---|
| `Cargo.toml` | Option `upstream-services`, désactivée par défaut | Permet de relancer les tests d'origine sur le comportement d'origine |
| `Cargo.toml` | Trois fonctions de plus pour `windows-sys` (`IpHelper`, `Ndis`, `WinSock`) | Le docteur réseau interroge Windows pour le ping, la route et la carte réseau |
| `src/lib.rs` | Déclare le module `fork` | |
| `src/main.rs` | Refuse le proxy communautaire, les retours et les rapports de bugs ; n'enregistre aucune statistique ; déclare `fork_tests` | Coupure des services d'OpenNOW |
| `src/main.rs` | Déclare le module `doctor`, la requête `doctor.run` et les requêtes `doctor.session.*` | Docteur réseau et boîte noire |
| `src/reports.rs` | Plus d'adresse de rapports par défaut ; nouvelle fonction `available()` | Idem |
| `src/settings.rs` | Le réglage `automaticBugReports` vaut toujours `disabled` quand aucun service de rapports n'existe | L'interface n'annonce pas des rapports qui ne peuvent pas partir |
| `src/settings_rpc.rs` | La réponse `settings.get` porte un champ `reportingAvailable` | L'interface sait qu'il n'y a pas de service de rapports |
| `src/update_apply/mod.rs` | `external_update_message()` répond aussi pour un fork | Réutilise le mode « mises à jour gérées ailleurs » déjà prévu pour Flatpak |
| `src/updater.rs` | `updateSource` vaut `none` pour un fork | Ne pas se déclarer « Flatpak » sous Windows |
| `src/proxy.rs`, `src/community.rs` | L'hôte du proxy communautaire est refusé comme proxy de session | Même une adresse enregistrée par OpenNOW ne doit pas être utilisée |
| `src/updater.rs`, `src/update_apply/tests.rs`, `src/settings.rs` | 18 tests d'origine ignorés sans l'option `upstream-services` | Ils vérifient le comportement que le fork coupe |

Fichiers d'origine modifiés dans `opennow-qt/qml/` :

| Fichier | Modification | Raison |
|---|---|---|
| `state/settings/SettingsState.qml`, `state/reporting/BugReportState.qml`, `state/ShellStore.qml` | Lisent `reportingAvailable` et l'exposent sous `ShellStore.bugReports.available` | Une seule source pour toute l'interface |
| `desktop/auth/DesktopSignInScreen.qml` | La carte « Usage & bug reports » est masquée sans service de rapports | Ne pas proposer un choix sans effet |
| `desktop/settings/pages/DesktopSettingsAccountPage.qml`, `screens/SettingsScreen.qml` | Le réglage « Usage & bug reports » est masqué sans service de rapports | Idem |
| `desktop/settings/DesktopSettingsScreen.qml`, `desktop/onboarding/DesktopOnboardingScreen.qml` | Les liens « Report an issue » et « Report a bug » sont masqués sans service de rapports | Ils mènent au suivi de bugs d'OpenNOW |
| `desktop/settings/pages/DesktopSettingsNetworkPage.qml` | Deux lignes : affichent `NetworkDoctorPanel` puis `SessionBlackBoxPanel` sous le panneau « Connection » | Docteur réseau et boîte noire |
| `desktop/settings/pages/DesktopSettingsStreamPage.qml` | Une ligne : affiche `PerformancePanel` tout en haut de la page | Options de performance : c'est la première page des paramètres, les modes y règlent les lignes juste en dessous |
| `overlays/SessionReportOverlay.qml` | Une ligne : affiche `SessionBlackBoxCard` sous la durée de la partie | Boîte noire : le résumé des saccades à la fin d'une partie |
| `Main.qml` | Deux propriétés qui lisent `SessionBlackBox.phase` et `Performance.playing` | Réveillent la boîte noire et les options de performance au démarrage : sans cela elles ne seraient créées qu'à l'ouverture de leur page, et n'agiraient pas pendant une partie |

Autres fichiers d'origine modifiés :

| Fichier | Modification | Raison |
|---|---|---|
| `opennow-qt/CMakeLists.txt` | Une ligne : inclut `cmake/Fork.cmake` | Les listes du fork restent hors des listes d'OpenNOW |
| `opennow-qt/src/acceptance/AcceptanceSession.h`, `opennow-qt/src/acceptance/SmokeAcceptance.cpp` | Déclarent et appellent `startForkWorkload()` pour l'option `--smoke-fork` | Tests d'interface du fork |
| `opennow-qt/src/streaming/rendering/StreamPresentation.cpp` | Deux lignes : un `#include`, et pendant un flux la synchro verticale est coupée quand l'interrupteur du fork le demande | Option « Synchro verticale coupée ». Le reste du fichier (recréation de la chaîne d'affichage, file d'une seule image, retour en arrière en cas d'échec) est celui d'OpenNOW, déjà utilisé pour G-Sync |
| `locales/en.json`, `locales/fr.json` | Trois groupes, `networkDoctor`, `sessionBlackBox` et `performance`, insérés juste avant le groupe `common` | Textes du docteur réseau, de la boîte noire et des options de performance, en anglais (langue source) et en français. Un test d'origine exige que chaque texte de l'interface figure dans `en.json` |

## Docteur réseau

Première fonction propre au fork (pilier « Zéro lag », L1 du plan). Elle se trouve dans Paramètres → Réseau.

Un test dure 20 ou 60 secondes. Pendant ce temps le cœur mesure trois choses à la fois :

- le **routeur** de la maison : un ping toutes les 100 ms ;
- le **serveur de jeu** utilisé (la région choisie, ou la plus rapide en mode automatique) : une requête toutes les 250 ms sur une connexion gardée ouverte ;
- un **deuxième serveur**, qui sert de témoin : même mesure.

Le coupable se déduit de qui a ralenti en même temps : le routeur aussi → le réseau de la maison ; les deux serveurs mais pas le routeur → la ligne internet ; un seul serveur → ce serveur. Quand une mesure manque (routeur muet, un seul serveur), le rapport le dit au lieu de deviner : causes `home_or_line`, `line_or_server`, `unknown`.

Ce que le test contacte : le routeur de la maison (une adresse privée uniquement) et les régions de streaming que l'application interroge déjà avec « Ping regions ». Rien d'autre. Les mesures ne passent pas par le proxy éventuel, puisque le flux du jeu n'y passe pas non plus. Rien n'est enregistré ni envoyé : le rapport reste à l'écran, et le bouton « Copier le rapport » le met dans le presse-papiers si l'utilisateur veut le transmettre.

La distance du serveur est jugée à part de sa régularité : un serveur stable mais lointain (plus de 40 ms de temps de réponse) est affiché « Loin », et le test propose un serveur plus proche s'il en a trouvé un.

Les seuils (une réponse est « en retard » à 30 ms au-dessus de la médiane, notes « Bon / Moyen / Mauvais », distance à 40 et 80 ms) sont des valeurs de départ raisonnées, pas encore réglées sur des mesures réelles. Ils sont tous dans `analysis.rs`. Pour les régler, le rapport copié contient le détail utile : pour chaque cible, les réponses arrivées plus de 10 ms après la médiane ou jamais arrivées (à quel moment du test, en combien de temps), et le temps de réponse de chaque région.

Arrêter un test puis en relancer un tout de suite fonctionne : le test arrêté s'interrompt en 50 ms environ, et le suivant attend qu'il ait fini au lieu d'être refusé.

## Boîte noire

Deuxième partie de L1. Le docteur réseau teste la connexion avant de jouer ; la boîte noire regarde ce qui se passe pendant une partie, sans rien changer à la façon dont le jeu est diffusé.

Pendant une partie :

- l'interface chronomètre l'arrivée de chaque image. Quand aucune image n'arrive pendant deux images et demie (et au moins 50 ms), c'est un **arrêt de l'image** : ce que le joueur appelle une saccade ;
- l'interface garde une ligne par seconde avec ce que le flux mesure déjà (images par seconde, ping, paquets perdus, temps de décodage) ;
- l'interface se chronomètre aussi elle-même : toutes les 10 ms, elle note qu'elle tourne encore. Si elle est restée muette 35 ms ou plus, elle était **bloquée** (ordinateur trop occupé, autre programme gourmand, ouverture d'un menu) et aucune image ne pouvait être affichée, quoi que fasse le réseau. Chaque arrêt de l'image est gardé avec le temps pendant lequel l'interface était bloquée. OpenNOW se chronomètre de la même façon, avec les mêmes valeurs, pour son journal (`gui-stall`) ;
- le cœur envoie un ping au **routeur de la maison** dix fois par seconde. C'est la seule chose contactée, et seulement si c'est une adresse privée. Aucun serveur n'est sondé pendant le jeu.

Trois moments ne sont pas jugés, pour ne pas inventer de saccade :

- les **deux premières secondes** d'un flux, qui n'a pas encore son rythme ;
- tout ce qui se passe quand l'application **n'est pas au premier plan** (une autre fenêtre est devant, ou l'application est réduite) : le joueur ne regarde pas l'image ;
- la **fin de la partie** : un arrêt qui se termine dans la dernière demi-seconde du flux, ou après. Le signal écouté (`frameAvailable`) sert aussi à OpenNOW pour redessiner l'écran sans nouvelle image quand un flux démarre ou s'arrête ; sans cette règle, chaque partie se terminerait par une fausse saccade.

Une coupure suivie d'une reconnexion dans la même partie, elle, est comptée en entier : l'image était vraiment figée.

À la fin, l'interface remet ses mesures au cœur, qui regroupe les arrêts rapprochés en incidents et cherche la source de chacun :

- l'interface de l'application était bloquée pendant au moins la moitié de l'arrêt → **cet ordinateur**, quoi qu'ait fait le routeur. Un ordinateur trop occupé pour faire tourner l'interface ne peut pas afficher d'image, et ses pings reviennent en retard pour la même raison : sans cette règle, il ferait accuser à tort le réseau de la maison. Elle passe donc avant toutes les autres ;
- le routeur a répondu en retard (ou pas du tout) au même moment → **réseau de la maison**. Mais seulement s'il a été en retard **plus que d'habitude** : certains routeurs répondent mal aux pings pendant toute la partie, quoi que fasse le réseau (ils en ignorent une partie, ou les traitent en dernier). Le cœur calcule donc la chance de trouver autant de réponses en retard autour de l'arrêt par simple hasard, vu la part de réponses en retard sur toute la partie ; au-dessus de 10 % (`LUCK_LIMIT` dans `review.rs`), le routeur n'est pas accusé. L'incident est alors classé « ailleurs » si presque tous les pings sont quand même revenus à temps autour de lui (au plus un sur vingt en retard, `MOSTLY_ON_TIME`), et « inconnu » sinon ;
- le routeur a répondu à temps → **ailleurs** : la ligne internet, le serveur, le jeu ou cet ordinateur. Pendant une partie on ne peut pas les départager : le conseil renvoie alors au test du docteur réseau ;
- l'ordinateur n'arrivait pas à décoder assez vite (au moins 30 images jetées par le décodeur en 5 secondes, le signal qu'utilise déjà OpenNOW) et le réseau était calme → **cet ordinateur** aussi. Le premier conseil dépend de ce qui domine : « fermez les autres programmes » pour une interface bloquée, « allégez le flux » pour un décodage trop lent ;
- le routeur n'a pas pu être surveillé (routeur muet, VPN, ping interdit) → **inconnu**, dit tel quel ;
- une longue série de petits arrêts sur un réseau calme (écran de chargement, menu à peu d'images) n'est pas comptée comme saccade.

Le résumé s'affiche dans l'écran de fin de partie et reste dans Paramètres → Réseau → « Dernière partie », avec un bouton « Copier le rapport ». Une partie de moins d'une minute n'est pas jugée.

Ce qui est gardé : uniquement le résumé de la dernière partie, dans le fichier `doctor-last-session.json` du dossier de données de l'application (celui des réglages). Il est remplacé à chaque partie. Il contient le nom du jeu, l'heure de fin, les chiffres ci-dessus et l'adresse privée du routeur. Rien n'est envoyé où que ce soit.

Requêtes du cœur (`session.rs`) : `doctor.session.start` au début (lance les pings), `doctor.session.feed` et `doctor.session.finish` à la fin (remise des mesures par morceaux de 2 000 lignes au plus, puis résumé), `doctor.session.last` à la première ouverture de la page Réseau (relit le dernier résumé). Rien n'est demandé au cœur au démarrage de l'application, et rien n'est échangé entre l'interface et le cœur pendant la partie elle-même.

Limites connues :

- les seuils (longueur d'un arrêt, « rare » ou « fréquent », part du temps figé) sont des valeurs de départ raisonnées, comme ceux du docteur réseau. Ils sont dans `review.rs`. Le rapport copié liste chaque incident pour pouvoir les régler ;
- un ping toutes les 100 ms peut passer à côté d'une coupure Wi-Fi très courte : l'incident est alors classé « ailleurs » ;
- un routeur qui ignore une partie des pings est quand même noté « mauvais » dans la ligne « Réseau à la maison pendant la partie », et par le docteur réseau avant la partie : seule l'accusation incident par incident est protégée. Le rapport copié donne le nombre de pings perdus et, pour chaque incident, combien de réponses étaient en retard sur combien (`r=… (3/13)`) ;
- l'interface et le cœur ont chacun leur horloge. Elles sont calées au début de la partie, à quelques millisecondes près en général ; l'écart possible est mesuré, écrit dans le rapport copié (« clocks within … ms ») et ajouté à la marge de 150 ms utilisée pour rapprocher une saccade d'un ping en retard ;
- si l'image se fige et que la partie se termine sans qu'une image revienne, ce dernier arrêt n'est pas noté (c'est la règle de fin de partie ci-dessus). Même chose pour un arrêt encore en cours quand on change de fenêtre ;
- la boîte noire mesure l'arrivée des images dans l'interface, pas leur affichage par l'écran : une image prête mais montrée en retard par la carte graphique n'est pas vue ;
- un blocage de l'interface est vu, mais pas sa raison : un autre programme, l'ordinateur lui-même, ou l'application (l'ouverture d'un menu par exemple). Tout est classé « cet ordinateur ». Le rapport copié donne le temps de blocage de chaque incident (`ui=…`) et le total (« interface stuck … ms »), ce qui permet de repérer un défaut de l'application ;
- la sonde de l'interface ne tourne que pendant une partie. Elle réveille l'interface cent fois par seconde, comme celle d'OpenNOW qui tourne déjà pendant le jeu ;
- le mode console (plein écran à la manette) n'affiche pas encore la carte de fin de partie ; le résumé est fait quand même et se lit dans les paramètres du mode bureau.

## Options de performance

En haut de la page Paramètres → Flux, un panneau « Performance » : cinq modes à choisir en un clic, et deux interrupteurs propres au fork.

### Les modes

Un mode écrit les réglages de flux d'OpenNOW (ceux des lignes juste en dessous) exactement comme la page le fait à la main. Il ne choisit que parmi les résolutions et les nombres d'images par seconde que la page propose pour l'abonnement du joueur : **il ne peut pas demander plus que ce que l'abonnement permet**. Les réglages s'appliquent à la prochaine partie.

| Mode | Résolution | Images par seconde | Débit demandé | Aussi |
|---|---|---|---|---|
| Compétitif | La plus grande proposée jusqu'à 1 200 lignes, celle qui permet le plus d'images par seconde | Le plus possible, sans dépasser ce que l'écran affiche (120 si l'écran n'est pas connu) | 15 à 60 Mbit/s | Reflex et G-Sync demandés, le serveur peut baisser l'image plutôt que le rythme, couleur 8 bits, HDR, mise à l'échelle et génération d'images coupés, **synchro verticale coupée** |
| Équilibré | Celle de l'écran, jusqu'à 1 440 lignes | Jusqu'à 120, sans dépasser l'écran (60 si l'écran n'est pas connu) | 20 à 75 Mbit/s | Le serveur peut baisser l'image plutôt que le rythme |
| Plus belle image | Celle de l'écran | 60 | 35 à 100 Mbit/s | Le serveur ne baisse jamais l'image, mise à l'échelle FSR 1 activée |
| Connexion faible | Jusqu'à 720 lignes | 60 | 10 Mbit/s | Le serveur peut baisser l'image plutôt que le rythme, couleur 8 bits, HDR coupé, mise à l'échelle FSR 1 activée |
| PC lent | Jusqu'à 720 lignes | 60 | 15 Mbit/s | Couleur 8 bits, HDR, mise à l'échelle et génération d'images coupés |

Règles :

- la résolution retenue tient dans l'écran et, quand c'est possible, a sa forme (16:9, 16:10, 21:9…). La taille de l'écran est lue en vrais pixels ; reconstruite à partir d'unités mises à l'échelle, elle peut être fausse de quelques pixels, d'où une tolérance de 4 ;
- le débit suit la quantité d'image envoyée par seconde, en cinq paliers (jusqu'à 720p60, 1080p60, 1440p60 ou 1080p120, 4K60 ou 1440p120, au-delà). Un plafond plus bas fait des images plus petites, qui arrivent et se décodent plus vite ; un plafond plus haut fait des images plus fines. Les valeurs sont dans `Performance.qml` (`bitrates`) ;
- un mode ne touche pas à ce qu'il ne liste pas : le codec, la couleur 10 bits et le HDR en modes Équilibré et Plus belle image (OpenNOW prévient lui-même que le 10 bits peut faire saccader certains PC), la région, le son ;
- 360 images par seconde restent verrouillées sur la page Flux tant que l'ordinateur n'est pas reconnu capable : un mode ne les choisit pas non plus ;
- seul le mode Compétitif active la ligne « Reflex low latency » de la page Flux (`enableCloudGsync`), qui demande au serveur Reflex et G-Sync. Les autres modes la laissent comme le joueur l'a mise : à partir de 120 images par seconde OpenNOW demande déjà Reflex de lui-même, et l'effet de G-Sync demandé au serveur sur un écran sans rafraîchissement variable n'a pas pu être vérifié ;
- le mode affiché comme « activé » est celui dont tous les réglages correspondent. Dès qu'un réglage est changé à la main, plus aucun mode n'est affiché : ce sont les réglages du joueur ;
- « Annuler » remet exactement ce que le dernier mode a changé, tant que ce mode est encore en place. Il n'est gardé que jusqu'à la fermeture de l'application.

### Priorité haute pendant le jeu (Windows)

Pendant un flux, et seulement pendant, l'application demande à Windows :

- la classe de priorité « haute » pour son processus (`SetPriorityClass`) ;
- de ne plus ralentir ses fils pour économiser l'énergie, et de garder ses minuteries précises même fenêtre cachée (`SetProcessInformation`, `ProcessPowerThrottling`) ;
- de servir son travail sur la carte graphique avant celui des autres programmes (`D3DKMTSetProcessSchedulingPriorityClass`, cherchée par son nom dans `gdi32.dll`).

À la fin du flux tout est remis comme avant : la classe de priorité d'origine (si personne ne l'a changée entre-temps), la gestion d'énergie rendue à Windows, la priorité graphique d'origine. Un processus que son propriétaire a déjà placé en priorité haute ou temps réel n'est pas touché. Ce que Windows a accepté est écrit dans le journal (« Fork performance boost on: priority=… power=… graphics=… »).

OpenNOW monte déjà la priorité de son fil vidéo (« au-dessus de la normale ») et règle la minuterie à 1 ms. L'interrupteur ajoute la priorité du processus entier, donc aussi du réseau, du décodage et de l'affichage, face aux autres programmes.

### Synchro verticale coupée (Windows, expérimental)

D'origine, une image du jeu attend le prochain rafraîchissement de l'écran avant d'être montrée, sauf en G-Sync plein écran avec une carte NVIDIA. Avec l'interrupteur, pendant un flux, chaque image est montrée dès qu'elle est prête : jusqu'à un rafraîchissement d'attente en moins (16,7 ms sur un écran 60 Hz, 8 ms en moyenne), et l'image peut se déchirer. Le changement se fait à chaud, pendant une partie.

Le fork ne fait que demander ce mode : c'est le code d'OpenNOW qui recrée la chaîne d'affichage, garde une file d'une seule image, et revient à la synchro verticale si la recréation échoue. Hors d'un flux, l'interface garde sa synchro verticale.

Le choix est lu par `StreamPresentation.cpp` dans un simple drapeau, défini par l'en-tête `PerformanceBoost.h` seul. C'est voulu : ce fichier d'OpenNOW est aussi compilé dans un de leurs tests (`opennow-streamvideo-tests`), qui ne contient aucun fichier du fork. Tout ce qu'un fichier d'origine lit du fork doit donc tenir dans un en-tête, sinon la fabrication Windows échoue à l'édition de liens (le cas ne se voit pas sous Linux, où ce passage n'est pas compilé).

### Limites connues

- les valeurs des modes (débits, plafonds de lignes) sont des valeurs de départ raisonnées, pas le résultat de mesures sur de vraies parties ;
- la synchro verticale coupée n'a pas pu être essayée sur une vraie machine Windows avec un vrai flux : le code est compilé pour Windows par le workflow, mais son effet à l'écran reste à vérifier par l'utilisateur. D'où la mention « Expérimental » ;
- elle agit sur l'affichage dans la fenêtre de l'application (Direct3D 11), le seul chemin que cette interface utilise pour jouer. Dans une fenêtre qui n'est pas en plein écran, Windows compose l'image lui-même : elle ne se déchire pas et le gain est plus petit ;
- la priorité haute est vérifiée pour de vrai par `fork-boost-selftest` sur la machine Windows du workflow, mais son effet sur la fluidité dépend de ce qui tourne à côté du jeu : sur un PC qui ne fait rien d'autre, elle ne change rien ;
- la priorité graphique n'est demandée que si Windows la propose ; son absence n'empêche pas le reste ;
- le panneau n'existe qu'en mode bureau. Le mode console (plein écran à la manette) n'a pas encore ces options, mais les deux interrupteurs, une fois activés en mode bureau, agissent aussi quand on joue en mode console ;
- les deux interrupteurs sont gardés à part des réglages d'OpenNOW : « Réinitialiser les paramètres » ne les remet pas à zéro.

## Liens avec l'infrastructure d'OpenNOW

Un fork ne doit pas utiliser les serveurs de l'équipe d'origine : ses rapports de bugs pollueraient leurs données, leurs mises à jour le remplaceraient par OpenNOW, et leur proxy est à leur charge.

| Service | Emplacement | État |
|---|---|---|
| Rapports de bugs, retours et statistiques d'usage | `src/reports.rs`, `src/analytics.rs` | Coupé : rien n'est collecté ni envoyé |
| Mises à jour | `src/updater.rs`, `src/update_apply/` | Coupé : l'application ne cherche, ne télécharge et n'installe aucune mise à jour |
| Proxy communautaire | `src/community.rs`, `src/proxy.rs` | Coupé : ni attribution d'un accès, ni utilisation de leur serveur |
| Statut Discord | `src/discord.rs` (`CLIENT_ID`) | À remplacer quand le nom du projet sera choisi. Désactivé par défaut, comme à l'origine |
| Liens « signaler un problème » de l'interface | `opennow-qt/qml/` | Masqués. À remplacer par le suivi de bugs du projet quand il en aura un |

Ce qui reste utilisé, volontairement :

- les serveurs de NVIDIA, sans lesquels rien ne fonctionne ;
- les services tiers publics : files d'attente de PrintedWaste, images de Steam ;
- l'API publique de GitHub pour afficher la liste des contributeurs d'OpenNOW. C'est le crédit dû à l'équipe d'origine.

### Comment la coupure fonctionne

Tout ce qui pourrait joindre un service d'OpenNOW consulte d'abord `src/fork.rs`. La constante `UPSTREAM_SERVICES` y est fausse, sauf si le cœur est compilé avec l'option `upstream-services`. Cette option n'existe que pour les tests : elle ne doit jamais être activée dans un paquet distribué.

La variable d'environnement `OPENNOW_REPORTS_API`, prévue par OpenNOW, garde son rôle : si elle désigne un serveur, les rapports y sont envoyés. Sans elle, il n'y a pas de service de rapports.

### Limite connue

Tant que l'application porte encore le nom « OpenNOW », elle utilise le même dossier de données et les mêmes identifiants enregistrés qu'un OpenNOW installé sur le même ordinateur. Les deux partagent donc leurs réglages et leur connexion. En particulier, ce fork enregistre `automaticBugReports = disabled` dans ce dossier commun. Cette limite disparaîtra quand le projet aura son propre nom.

## Vérifier

Depuis `native/opennow-core/` :

```sh
cargo test                               # comportement du fork
cargo test --features upstream-services  # tests d'origine, comportement d'origine
```

Les deux doivent passer. Les tests de `tests/fork_policy.rs` lancent le vrai programme derrière un faux proxy qui note chaque serveur demandé : le test échoue si le cœur tente de joindre quoi que ce soit.

L'interface a ses propres tests, lancés par `ctest` depuis le dossier de fabrication (Qt 6.8 requis). Ceux du fork portent un nom en `qml-fork-…`, plus `fork-boost-selftest` pour la priorité haute :

```sh
ctest -R fork --output-on-failure
```

Plusieurs tests d'OpenNOW remplacent le moteur de flux (`NativeStreamRuntime`) par un faux qui n'a pas toutes ses propriétés, et échouent au moindre avertissement QML : le code du fork qui lit ce moteur doit accepter une propriété absente. Il faut donc lancer toute la suite (`ctest`), pas seulement les tests du fork.

## Fabrication

Les workflows d'origine sont dans `cloud-client/.github/workflows/`. GitHub ne lit que le dossier `.github/` de la racine du dépôt, donc ils sont inactifs.

Le workflow de ce fork est `.github/workflows/cloud-client-windows.yml`, à la racine du dépôt. Il reprend la recette Windows de `qt-build.yml` et se déclenche à chaque modification de `cloud-client/` (sauf les fichiers `.md`). Il produit un artefact contenant l'application prête à lancer (`bin\OpenNOW.exe`).

Différences volontaires avec la recette d'origine :

- machines standard de GitHub (`windows-2025`) au lieu des machines Blacksmith ;
- cache Rust par `Swatinem/rust-cache`, car l'action d'origine cherche ses scripts à la racine du dépôt ;
- pas d'installateur `setup.exe` pour l'instant : seulement le paquet portable ;
- les tests d'OpenNOW ne sont pas lancés. Un second travail, « Network doctor on Windows », exécute les tests du docteur réseau et de la boîte noire sur une vraie machine Windows : c'est le seul endroit où leur code Windows (ping, route, carte réseau) tourne réellement avant d'arriver chez l'utilisateur. Il est séparé du paquet : s'il échoue, le paquet est quand même produit. Dans le travail du paquet, après l'envoi de l'artefact, `fork-boost-selftest` monte puis rend la priorité de son propre processus et vérifie ce que Windows répond : un refus marque la fabrication comme échouée sans retenir le paquet.
