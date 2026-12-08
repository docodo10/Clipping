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
| `native/opennow-core/src/doctor/` | Docteur réseau, côté cœur : la mesure (`mod.rs`), le ping du routeur (`icmp.rs`), la recherche du routeur et du type de liaison (`route.rs`), la mesure des serveurs (`http.rs`) et les règles qui désignent le coupable (`analysis.rs`) |
| `opennow-qt/qml/fork/NetworkDoctor.qml` | Docteur réseau, côté interface : lance un test, suit sa progression, garde le dernier rapport |
| `opennow-qt/qml/fork/NetworkDoctorPanel.qml` | Le panneau « Docteur réseau » de la page Paramètres → Réseau : transforme le rapport en phrases et en conseils |
| `opennow-qt/cmake/Fork.cmake` | Tout ce que le fork ajoute à la fabrication de l'interface : ses fichiers QML, ses sources C++, ses tests |
| `opennow-qt/src/acceptance/ForkAcceptance.cpp` | Lance le test d'interface d'une fonction du fork : `--smoke-fork <Nom>` exécute `tests/Fork<Nom>Acceptance.qml` |
| `opennow-qt/tests/ForkNetworkDoctorAcceptance.qml` | Test d'interface du docteur réseau, avec un faux cœur |

Fichiers d'origine modifiés (tous dans `native/opennow-core/`) :

| Fichier | Modification | Raison |
|---|---|---|
| `Cargo.toml` | Option `upstream-services`, désactivée par défaut | Permet de relancer les tests d'origine sur le comportement d'origine |
| `Cargo.toml` | Trois fonctions de plus pour `windows-sys` (`IpHelper`, `Ndis`, `WinSock`) | Le docteur réseau interroge Windows pour le ping, la route et la carte réseau |
| `src/lib.rs` | Déclare le module `fork` | |
| `src/main.rs` | Refuse le proxy communautaire, les retours et les rapports de bugs ; n'enregistre aucune statistique ; déclare `fork_tests` | Coupure des services d'OpenNOW |
| `src/main.rs` | Déclare le module `doctor` et la requête `doctor.run` | Docteur réseau |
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
| `desktop/settings/pages/DesktopSettingsNetworkPage.qml` | Une ligne : affiche `NetworkDoctorPanel` sous le panneau « Connection » | Docteur réseau |

Autres fichiers d'origine modifiés :

| Fichier | Modification | Raison |
|---|---|---|
| `opennow-qt/CMakeLists.txt` | Une ligne : inclut `cmake/Fork.cmake` | Les listes du fork restent hors des listes d'OpenNOW |
| `opennow-qt/src/acceptance/AcceptanceSession.h`, `opennow-qt/src/acceptance/SmokeAcceptance.cpp` | Déclarent et appellent `startForkWorkload()` pour l'option `--smoke-fork` | Tests d'interface du fork |
| `locales/en.json`, `locales/fr.json` | Un groupe `networkDoctor`, inséré juste avant le groupe `common` | Textes du docteur réseau, en anglais (langue source) et en français. Un test d'origine exige que chaque texte de l'interface figure dans `en.json` |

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

Reste à faire pour L1 : la « boîte noire » qui tourne pendant le jeu et note chaque micro-coupure.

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

L'interface a ses propres tests, lancés par `ctest` depuis le dossier de fabrication (Qt 6.8 requis). Ceux du fork portent un nom en `qml-fork-…` :

```sh
ctest -R qml-fork --output-on-failure
```

## Fabrication

Les workflows d'origine sont dans `cloud-client/.github/workflows/`. GitHub ne lit que le dossier `.github/` de la racine du dépôt, donc ils sont inactifs.

Le workflow de ce fork est `.github/workflows/cloud-client-windows.yml`, à la racine du dépôt. Il reprend la recette Windows de `qt-build.yml` et se déclenche à chaque modification de `cloud-client/` (sauf les fichiers `.md`). Il produit un artefact contenant l'application prête à lancer (`bin\OpenNOW.exe`).

Différences volontaires avec la recette d'origine :

- machines standard de GitHub (`windows-2025`) au lieu des machines Blacksmith ;
- cache Rust par `Swatinem/rust-cache`, car l'action d'origine cherche ses scripts à la racine du dépôt ;
- pas d'installateur `setup.exe` pour l'instant : seulement le paquet portable ;
- les tests d'OpenNOW ne sont pas lancés. Un second travail, « Network doctor on Windows », exécute les tests du docteur réseau sur une vraie machine Windows : c'est le seul endroit où son code Windows (ping, route, carte réseau) tourne réellement avant d'arriver chez l'utilisateur. Il est séparé du paquet : s'il échoue, le paquet est quand même produit.
