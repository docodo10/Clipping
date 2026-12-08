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

| Fichier | Modification | Raison |
|---|---|---|
| `PLAN.md`, `FORK.md`, `CLAUDE.md` | Nouveaux fichiers | Documentation du fork |

## Liens avec l'infrastructure d'OpenNOW

Un fork ne doit pas utiliser les serveurs de l'équipe d'origine : ses rapports de bugs pollueraient leurs données, et ses mises à jour le remplaceraient par OpenNOW.

| Service | Emplacement | État |
|---|---|---|
| Rapports de bugs et télémétrie | `native/opennow-core/src/reports.rs` (`DEFAULT_REPORTS_API`) | À couper |
| Mises à jour | `native/opennow-core/src/updater.rs` (`RELEASES_URL`, `RELEASES_PAGE`, `RELEASE_ASSET_PREFIX`) | À couper |
| Proxy communautaire | `native/opennow-core/src/community.rs` (`PROVISION_URL`, `COMMUNITY_PROXY_HOST`) | À couper |
| Statut Discord | `native/opennow-core/src/discord.rs` (`CLIENT_ID`) | À remplacer quand le nom du projet sera choisi |

Les services tiers publics, comme les files d'attente de PrintedWaste, restent utilisés tels quels.

## Fabrication

Les workflows d'origine sont dans `cloud-client/.github/workflows/`. GitHub ne lit que le dossier `.github/` de la racine du dépôt, donc ils sont inactifs.

Le workflow de ce fork est `.github/workflows/cloud-client-windows.yml`, à la racine du dépôt. Il reprend la recette Windows de `qt-build.yml` et se déclenche à chaque modification de `cloud-client/` (sauf les fichiers `.md`). Il produit un artefact contenant l'application prête à lancer (`bin\OpenNOW.exe`).

Différences volontaires avec la recette d'origine :

- machines standard de GitHub (`windows-2025`) au lieu des machines Blacksmith ;
- cache Rust par `Swatinem/rust-cache`, car l'action d'origine cherche ses scripts à la racine du dépôt ;
- pas de tests ni d'installateur `setup.exe` pour l'instant : seulement le paquet portable.
