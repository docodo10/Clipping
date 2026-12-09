# Plan directeur — nom de code « Cockpit » (provisoire)

> Version 1 — 8 décembre 2026
> Base technique : OpenNOW 1.0.6 (licence MIT, © 2025 Zortos)
> Emplacement : dossier `cloud-client/` du dépôt Clipping. Projet séparé du site situé à la racine.
> Machine de test : PC Windows

---

## 1. La vision en une phrase

**Les autres clients te laissent jouer. Celui-ci te donne les commandes de tout.**

Un client de cloud gaming où chaque élément se règle, se mesure, s'automatise et se pilote : l'image, le réseau, les manettes, le son, les clips, et même l'application elle-même, par raccourci, par téléphone, par la voix ou par une IA. Un cockpit, pas une télécommande.

---

## 2. Les règles du jeu

### Ce qui est réellement impossible (décidé sur les serveurs de NVIDIA)

Aucun logiciel côté joueur ne peut changer :

- la puissance de la carte graphique louée ;
- la résolution et le nombre d'images par seconde maximum de ton abonnement ;
- la durée des sessions et la file d'attente ;
- la liste des jeux disponibles.

### Ce qu'on ne fera jamais

- **Contourner les limites de l'abonnement** (durée de session, file d'attente, anti-inactivité, qualité réservée aux forfaits supérieurs). C'est du vol de service : compte banni, et illégal.
- **Tricher** : pas de visée automatique, pas de macro anti-recul, pas d'IA qui joue à ta place.
- **Se faire passer pour NVIDIA** : pas de marque « GeForce NOW » ou « NVIDIA » dans le nom ou le logo.

### Ce qu'il faut savoir

- Il faut ton propre compte GeForce NOW.
- Le logiciel n'est ni affilié à NVIDIA ni approuvé par NVIDIA. Un client non officiel comporte un risque : NVIDIA peut changer son protocole ou sanctionner un compte.
- On garde la licence MIT et le crédit à OpenNOW (obligatoire, et c'est la moindre des choses).

---

## 3. Ce que la base OpenNOW fait déjà

On ne refait rien de tout ça, on construit par-dessus.

| Domaine | Déjà présent |
|---|---|
| Image | Agrandissement FSR 1, netteté, saturation, contraste, vibrance, grain, HDR, génération d'images (expérimentale) |
| Réseau | Comparateur de serveurs avec ping et temps d'attente, statistiques en direct, rapport de session avec score |
| Capture | Tampon de replay, sauvegarde de clips, enregistrement MKV, captures d'écran |
| Entrées | Zones mortes, vibrations, gyroscope, joysticks de vol, éditeur de raccourcis |
| Interface | Mode bureau et mode console (manette), palette de commandes, collections, favoris, comptes multiples avec code PIN |
| Intégrations | Statut Discord, Steam Deck, Playnite |

---

## 4. Les sept piliers

**Légende**

- ✅ **Faisable** : on sait comment le faire, c'est du travail.
- 🧪 **Expérimental** : faisable en principe, mais le résultat dépend de tests sur de vraies sessions.
- 🌙 **Pari fou** : peut-être impossible à rendre propre. On essaie en mode laboratoire.

### Pilier 1 — Le Cockpit : tout se pilote

| N° | Fonction | Ce que tu verras | État |
|---|---|---|---|
| C1 | **Bus d'actions** | Chaque fonction de l'app devient une « action » avec un nom. On la déclenche par raccourci clavier, bouton de manette, palette (Ctrl+K), voix, téléphone ou script. C'est la fondation de tout le reste. | ✅ |
| C2 | **Profils par jeu** | Tes réglages (image, son, manette, raccourcis, affichage) s'enregistrent par jeu et s'appliquent tout seuls au lancement. | ✅ |
| C3 | **Scènes** | Des ambiances complètes que tu changes en une touche pendant le jeu : Compétitif, Cinéma, Wi-Fi faible, Économie de données. | ✅ |
| C4 | **Affichage sur mesure** | Tu composes ton tableau de bord : widgets (latence, débit, pertes, temps de session restant, batterie de manette, horloge), taille, position, plusieurs dispositions. Possibilité de le sortir sur un deuxième écran. | ✅ |
| C5 | **Automatisations « si… alors… »** | Exemples : « si les pertes de paquets dépassent 3 %, passer en scène Wi-Fi faible » ; « si la session expire dans 10 minutes, m'avertir et sauvegarder un clip ». | ✅ |
| C6 | **Télécommande téléphone** | Tu scannes un QR code : ton téléphone devient un panneau de contrôle tactile (scènes, volume, clip, statistiques) sur ton réseau local. | ✅ |
| C7 | **Réglages à chaud** | Tout ce qui se passe côté joueur change en direct. Pour ce qui dépend du serveur (résolution, codec, images par seconde), un « redémarrage express » relance le flux de la même session en quelques secondes. | 🧪 |
| C8 | **Plugins** | De petits scripts pour ajouter tes propres widgets, actions et intégrations (Stream Deck, domotique). | 🧪 |

### Pilier 2 — L'image : au-delà du flux reçu

| N° | Fonction | Ce que tu verras | État |
|---|---|---|---|
| I1 | **Laboratoire d'image** | Vue avant/après en écran partagé pour régler en voyant la différence. Préréglages enregistrés par jeu. | ✅ |
| I2 | **Filtres avancés** | Import de profils de couleur (LUT), anti-bandes et anti-blocs (les défauts typiques de la vidéo compressée), modes daltonisme, style rétro. | ✅ |
| I3 | **Netteté adaptative** | La netteté s'ajuste seule selon la qualité du flux : quand le débit chute, l'image compense. | ✅ |
| I4 | **Score de qualité en direct** | L'app mesure le flou et les blocs de l'image reçue et affiche une note en temps réel. | 🧪 |
| I5 | **Réparation IA de la compression** | Un petit réseau de neurones sur ta carte graphique « nettoie » la vidéo compressée. | 🧪 |
| I6 | **HDR automatique** | Convertit un flux standard en HDR sur un écran HDR. | 🧪 |
| I7 | **Génération d'images stable** | Fiabiliser sous Windows la génération d'images, encore expérimentale dans OpenNOW. | 🧪 |

### Pilier 3 — Zéro lag

| N° | Fonction | Ce que tu verras | État |
|---|---|---|---|
| L1 | **Docteur réseau** | Une « boîte noire » enregistre chaque micro-coupure et t'explique la cause probable en clair : ton Wi-Fi, ta box, ton fournisseur ou le serveur. Elle teste en continu ta box **et** le serveur pour savoir où ça coince. | ✅ |
| L2 | **Auto-réglage** | Un test d'une minute mesure ce que ton PC décode le mieux et ce que ta connexion supporte, puis choisit les meilleurs réglages. | ✅ |
| L3 | **Serveur intelligent** | Historique des files d'attente et des pings, « meilleur moment pour jouer », choix automatique du meilleur serveur. | ✅ |
| L4 | **Mesure de latence réelle** | L'app compare tes mouvements de souris ou de stick au mouvement de l'image, et calcule ta vraie latence de bout en bout, en continu, sans matériel de mesure. À ma connaissance, aucun client ne le propose. | 🧪 |
| L5 | **« Warp »** | Juste avant l'affichage, l'image est légèrement décalée selon ton dernier mouvement de souris, comme dans les casques de réalité virtuelle. La caméra paraît plus réactive. Ne vaut que pour la rotation de caméra ; risque de défauts visuels sur les bords et l'interface du jeu. | 🌙 |

### Pilier 4 — Création : clips, replays, direct

| N° | Fonction | Ce que tu verras | État |
|---|---|---|---|
| V1 | **Temps forts automatiques** | L'app repère seule les moments intenses en croisant trois signaux qu'elle est seule à posséder : les vibrations que le jeu envoie à ta manette (explosions, impacts), les pics de son et l'intensité de tes touches. Elle pose des marqueurs et peut sauver les clips toute seule. | 🧪 |
| V2 | **Frise de session** | Une ligne du temps de ta partie avec les marqueurs. Un clic = un clip. | ✅ |
| V3 | **Éditeur express** | Couper, recadrer en vertical 9:16, exporter pour TikTok, Shorts ou Reels. | ✅ |
| V4 | **Piste d'entrées** | Tes touches et tes sticks sont enregistrés avec la vidéo. Tu peux ajouter après coup un affichage manette ou clavier (tutoriels, speedruns). | ✅ |
| V5 | **Retour en arrière** | Revoir les dernières minutes en incrustation pendant que le jeu continue. | 🧪 |
| V6 | **Direct intégré** | Diffuser sur Twitch, YouTube ou Kick sans logiciel supplémentaire. | 🧪 |
| V7 | **Récap de session** | À la fin : montage automatique des meilleurs moments et statistiques. | 🧪 |

### Pilier 5 — Copilote IA

| N° | Fonction | Ce que tu verras | État |
|---|---|---|---|
| A1 | **Assistant en jeu** | Une touche (ou ta voix) : tu poses une question sur ce que tu vois (« où est la sortie ? »). L'IA regarde une capture et répond en incrustation. | ✅ |
| A2 | **L'IA pilote l'app** | « Améliore mon image », « fais un clip », « pourquoi ça lag ? ». L'IA utilise le bus d'actions (C1) et le docteur réseau (L1). | ✅ |
| A3 | **Traduction d'écran** | Une touche traduit les textes d'un jeu non traduit. | ✅ |
| A4 | **Sous-titres en direct** | Sous-titres automatiques, traduits si besoin, du son du jeu. Calculés sur ton PC. | 🧪 |
| A5 | **Commandes vocales** | Piloter l'app sans les mains. | 🧪 |

Règle fixe : l'IA aide et pilote l'application, elle ne joue jamais à ta place.

### Pilier 6 — Jouer ensemble

| N° | Fonction | Ce que tu verras | État |
|---|---|---|---|
| E1 | **Lien spectateur** | Un ami regarde ta partie en direct avec très peu de délai. | 🧪 |
| E2 | **Passe la manette** | Un ami devient la manette n° 2 depuis chez lui, pour les jeux en coopération locale. Point à vérifier avant : les conditions d'utilisation de NVIDIA sur le partage de session. | 🌙 |

### Pilier 7 — Partout, tout

| N° | Fonction | Ce que tu verras | État |
|---|---|---|---|
| P1 | **Son sur mesure** | Égaliseur, mode nuit (moins fort sans perdre les dialogues), son spatial au casque. | ✅ |
| P2 | **Accessibilité** | Remappage complet clavier, souris et manette ; jeu à une main ; loupe ; daltonisme. | ✅ |
| P3 | **Lumières synchronisées** | Tes lumières (Philips Hue, rubans LED, Razer Chroma) suivent les couleurs du jeu. | 🧪 |
| P4 | **Ton propre PC dans l'app** | Jouer aussi sur ton PC à distance (via Sunshine) depuis la même application. Gros chantier ; attention aux licences des bibliothèques existantes. | 🌙 |
| P5 | **Autres services cloud** | Xbox Cloud et autres. Chaque service demande son propre travail ; incertain. | 🌙 |

---

## 5. Feuille de route

Une phase = plusieurs séances de travail. Le rythme dépend surtout de la vitesse des tests sur ta machine.

| Phase | Contenu | Résultat pour toi |
|---|---|---|
| **0 — Fondations** | Import d'OpenNOW dans `cloud-client/` ; coupure des liens avec les serveurs de l'équipe OpenNOW ; fabrication automatique de la version Windows ; nom et logo. | Tu installes ta version et tu joues avec. |
| **1 — Cockpit v1** | C1 bus d'actions, C2 profils par jeu, C3 scènes, C4 affichage sur mesure. | Tout se déclenche en une touche, chaque jeu a ses réglages. |
| **2 — Image** | I1 laboratoire, I2 filtres avancés, I3 netteté adaptative. | Tu règles l'image en voyant l'avant/après. |
| **3 — Réseau** | L1 docteur réseau, L2 auto-réglage, L3 serveur intelligent. | L'app t'explique tes lags et se règle seule. |
| **4 — Création** | V2 frise, V1 temps forts, V4 piste d'entrées, V3 éditeur. | Tes meilleurs moments sont repérés et prêts à publier. |
| **5 — IA** | A1 assistant, A2 pilotage, A3 traduction. | Tu parles à ton jeu. |
| **6 — Contrôle étendu** | C5 automatisations, C6 télécommande, P1 son, P2 accessibilité. | L'app réagit seule et se pilote depuis ton téléphone. |
| **7 — Laboratoire** | L4, L5, V5, V6, I5, E1, E2, P3, P4… | Les paris fous, un par un. |

L'ordre peut changer : dis-moi ce qui t'intéresse le plus et on avance ça.

### Où on en est

- **Phase 0** : faite, sauf le nom et le logo.
- **Phase 3** (commencée en premier, à ta demande) : L1 docteur réseau, livré en deux parties.
  - Le **test avant de jouer**, dans Paramètres → Réseau.
  - La **boîte noire**, qui surveille pendant que tu joues : à la fin d'une partie elle dit combien de fois l'image s'est figée et d'où ça venait (ton réseau à la maison, ailleurs, ou ton PC). Le résumé reste dans Paramètres → Réseau → « Dernière partie ».
  - Reste à faire : régler les seuils avec de vraies mesures (les rapports copiés depuis l'app servent à ça). Ensuite L2 (auto-réglage) et L3 (serveur intelligent).
- **Options de performance** (à ta demande : des réglages qui font tourner le jeu mieux, pas des outils de mesure). Dans Paramètres → Flux, tout en haut :
  - **cinq modes en un clic** : Compétitif, Équilibré, Plus belle image, Connexion faible, PC lent. Chacun règle la résolution, les images par seconde, le débit et quelques interrupteurs, selon ton écran et ce que ton abonnement permet. C'est la première version des scènes (C3) : elles règlent la prochaine partie, pas encore la partie en cours ;
  - **Priorité haute pendant le jeu** (Windows) : pendant une partie, Windows sert l'application avant tes autres programmes ;
  - **Synchro verticale coupée** (Windows, expérimental) : chaque image s'affiche dès qu'elle est prête, sans attendre l'écran.
  - Reste à faire : tes essais en vraie partie pour ajuster les valeurs des modes ; les mêmes options en mode console (manette) ; le changement de mode pendant une partie (C7).
- **Priorité pour la suite** : des options qui améliorent la performance. Les outils de diagnostic (suite du docteur réseau) passent après.

---

## 6. Comment on travaille

1. **Je code une fonction à la fois**, dans des fichiers séparés du code d'OpenNOW.
2. **Je compile et teste le cœur** (la partie Rust) dans ma session.
3. **GitHub fabrique la version Windows** (un fichier ZIP à télécharger).
4. **Tu testes sur une vraie session** avec ton compte, et tu me dis ce qui marche ou non.
5. On corrige, puis on passe à la fonction suivante.

Pourquoi des fichiers séparés : quand NVIDIA modifie son protocole, l'équipe OpenNOW corrige vite. En gardant notre code à part, on récupère leurs correctifs sans tout casser.

---

## 7. Coûts et risques

| Sujet | Détail |
|---|---|
| Dépôt public | Le dépôt Clipping est public : le code du logiciel est visible de tous. En contrepartie, la fabrication Windows sur les machines standard de GitHub est gratuite. Si le projet passe un jour dans un dépôt privé, un quota mensuel s'appliquera. |
| IA (pilier 5) | Les fonctions IA utilisent une clé d'API payante à l'usage. Elles sont optionnelles. |
| NVIDIA | Changement de protocole ou sanction de compte possibles, comme pour tout client non officiel. |
| Dépendance à OpenNOW | Si leur projet s'arrête, il faudra maintenir seuls la partie protocole, la plus difficile. |
| Tests | Je ne peux pas lancer de session GeForce NOW ni de carte graphique Windows depuis ma session. Sans tes tests, rien n'est validé. |

---

## 8. Annexe technique (pour les sessions de développement)

Tous les chemins ci-dessous sont relatifs à `cloud-client/`. L'origine du code, la procédure de synchronisation et la liste des modifications sont dans `FORK.md`.

### Architecture de la base

- `opennow-qt/` : interface Qt Quick. QML dans `qml/`, C++ dans `src/`, shaders dans `shaders/`.
- `native/opennow-core/` : processus Rust séparé (comptes, catalogue, réglages, sessions). Dialogue avec Qt en JSON ligne par ligne sur l'entrée/sortie standard, protocole version 6 (`docs/core-protocol.md`).
- `native/opennow-streamer/` : moteur de flux Rust chargé dans le processus Qt par une interface C versionnée ; protocole de commandes version 8.

### Points d'accroche repérés

| Besoin | Emplacement |
|---|---|
| Palette de commandes existante | `opennow-qt/qml/desktop/shell/DesktopCommandPalette.qml` |
| Communication entre instances, lien `opennow://` | `opennow-qt/src/app/SingleInstance.cpp`, `ApplicationStartup.cpp` |
| Lecture d'une image depuis la carte graphique | `opennow-qt/src/streaming/rendering/StreamFrameSnapshot.h` |
| Chaîne de shaders vidéo | `opennow-qt/shaders/streamvideo.frag`, `fsr_easu.frag`, `fsr_rcas.frag`, `framegen_*.frag` |
| Tampon de replay (`publish`, `snapshot`) | `native/opennow-streamer/crates/opennow-streamer-platform/src/replay.rs` |
| Enregistrement | `…/opennow-streamer-platform/src/recording.rs` |
| Vibrations reçues du serveur | `…/opennow-streamer-transport/src/nvst.rs` (module `nvst_haptics`) |
| Entrées envoyées au serveur | `…/opennow-streamer-transport/src/nvst_input.rs` |
| Réglages | `native/opennow-core/src/settings.rs` |
| Files d'attente et tests réseau | `native/opennow-core/src/queue_servers.rs`, `network_test.rs` |

### Liens à couper avec l'infrastructure d'OpenNOW (phase 0)

| Service | Emplacement | Constante |
|---|---|---|
| Mises à jour | `native/opennow-core/src/updater.rs` | `RELEASES_URL`, `RELEASES_PAGE`, `RELEASE_ASSET_PREFIX` |
| Rapports de bugs et télémétrie | `native/opennow-core/src/reports.rs` | `DEFAULT_REPORTS_API` |
| Proxy communautaire | `native/opennow-core/src/community.rs` | `PROVISION_URL`, `COMMUNITY_PROXY_HOST` |
| Statut Discord | `native/opennow-core/src/discord.rs` | `CLIENT_ID` |

Les services tiers publics (files d'attente PrintedWaste) peuvent rester.

### Fabrication

Les workflows d'OpenNOW sont dans `cloud-client/.github/workflows/`. GitHub ne lit que le dossier `.github/` de la racine du dépôt : ils sont donc inactifs, et ils demandent de toute façon des machines Blacksmith indisponibles ici. La recette Windows est dans `qt-build.yml` : Qt 6.8.3 (`win64_msvc2022_64`, modules `qtmultimedia` et `qtshadertools`), Rust stable, LLVM, SDL 3.2.20, CMake avec Ninja Multi-Config, puis CPack en ZIP. Elle est reprise dans un workflow unique à la racine du dépôt, sur les machines Windows de GitHub.

### Synchronisation avec OpenNOW

Le code est importé par `git subtree` en mode instantané (`--squash`). La commande de mise à jour est dans `FORK.md`. Limiter au strict minimum les modifications dans les fichiers d'origine.
