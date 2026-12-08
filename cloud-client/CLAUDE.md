# cloud-client

Client de cloud gaming, fork d'OpenNOW. C'est un projet séparé du site situé à la racine du dépôt : ne jamais mélanger les deux, ni reprendre la marque ou les fonctions du site.

## À lire avant de travailler

- `PLAN.md` : la vision, les sept piliers et la feuille de route.
- `FORK.md` : la version d'origine, la commande de synchronisation et la liste des modifications.
- `AGENTS.md` : le guide de l'équipe d'origine. Ses priorités (performance, fiabilité) restent valables ici.

## Règles

- Le nouveau code va dans de nouveaux fichiers. Toute modification d'un fichier d'origine doit rester minimale et être notée dans `FORK.md`.
- Interdits : contourner les limites de l'abonnement GeForce NOW, ajouter une fonction de triche.
- Ne pas utiliser les serveurs de l'équipe OpenNOW (voir `FORK.md`).

## Vérifier son travail

- Le cœur Rust se compile et se teste sous Linux. Les deux commandes doivent passer :
  `cargo test --manifest-path native/opennow-core/Cargo.toml` (comportement du fork)
  `cargo test --manifest-path native/opennow-core/Cargo.toml --features upstream-services` (tests d'origine)
- L'application complète demande Qt 6.8 et se fabrique pour Windows par le workflow GitHub situé à la racine du dépôt.
- Une session GeForce NOW réelle ne peut pas être lancée depuis une session de développement. L'utilisateur teste lui-même sur son PC Windows : lui dire clairement ce qui a été vérifié et ce qui ne l'a pas été.

## Langue

L'utilisateur est francophone. La documentation du fork est en français ; les messages de commit sont en anglais, comme dans le reste du dépôt.
