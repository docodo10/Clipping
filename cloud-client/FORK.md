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

Dans le code, chaque modification d'un fichier d'origine contient le mot « fork » : un commentaire `Fork:`, un appel à `fork::…`, ou le motif d'un test ignoré. La commande `grep -rni "fork" native/opennow-core/src opennow-qt/qml` les retrouve toutes, à l'exception des lignes QML qui ne font que lire `bugReports.available`.

Nouveaux fichiers :

| Fichier | Rôle |
|---|---|
| `PLAN.md`, `FORK.md`, `CLAUDE.md` | Documentation du fork |
| `native/opennow-core/src/fork.rs` | Politique du fork : dit si les services d'OpenNOW peuvent être utilisés, et porte les messages affichés quand ils sont refusés |
| `native/opennow-core/src/fork_tests.rs` | Tests du fork à l'intérieur du cœur |
| `native/opennow-core/tests/fork_policy.rs` | Tests du fork sur le vrai programme `opennow-core`, avec surveillance du réseau |

Fichiers d'origine modifiés (tous dans `native/opennow-core/`) :

| Fichier | Modification | Raison |
|---|---|---|
| `Cargo.toml` | Option `upstream-services`, désactivée par défaut | Permet de relancer les tests d'origine sur le comportement d'origine |
| `src/lib.rs` | Déclare le module `fork` | |
| `src/main.rs` | Refuse le proxy communautaire, les retours et les rapports de bugs ; n'enregistre aucune statistique ; déclare `fork_tests` | Coupure des services d'OpenNOW |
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

## Fabrication

Les workflows d'origine sont dans `cloud-client/.github/workflows/`. GitHub ne lit que le dossier `.github/` de la racine du dépôt, donc ils sont inactifs.

Le workflow de ce fork est `.github/workflows/cloud-client-windows.yml`, à la racine du dépôt. Il reprend la recette Windows de `qt-build.yml` et se déclenche à chaque modification de `cloud-client/` (sauf les fichiers `.md`). Il produit un artefact contenant l'application prête à lancer (`bin\OpenNOW.exe`).

Différences volontaires avec la recette d'origine :

- machines standard de GitHub (`windows-2025`) au lieu des machines Blacksmith ;
- cache Rust par `Swatinem/rust-cache`, car l'action d'origine cherche ses scripts à la racine du dépôt ;
- pas de tests ni d'installateur `setup.exe` pour l'instant : seulement le paquet portable.
