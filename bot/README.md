<p><img src="assets/brand/logo-dark.png" alt="brickops" width="360"></p>

# Bot Discord pour studios Roblox

Le bot pilote un jeu Roblox depuis Discord, sans toucher au code du jeu, une fois un module posé :

| Commande | Ce qui se passe |
| --- | --- |
| `/code create code:XMAS reward:500 gems duration:48h` | Le code marche tout de suite dans tous les serveurs. L'annonce part dans le salon choisi et le compteur d'utilisations se met à jour seul. |
| `/code list`, `/code end` | Codes actifs et terminés. Un code terminé est refusé en jeu immédiatement. |
| `/event create name:Double XP when:saturday 3pm duration:2h` | L'événement s'allume à l'heure dite dans tous les serveurs, puis s'éteint. Boutons *Start now*, *Cancel*, *End now*. |
| `/stats panel` | Panneau de stats en direct (joueurs connectés, pic du jour, record, 24 h), mis à jour chaque minute. |
| Signalement en jeu (`/report Pseudo motif`) | Un message dans le salon des signalements, avec un fil pour en discuter et les boutons *Ban*, *Dismiss*, *Roblox profile* et *Join server*. |
| `/ban player duration reason`, `/unban` | Ban dans toute l'expérience (Open Cloud, User Restrictions), journal avec bouton *Unban*. |
| `/template` | Le bot construit le serveur tout seul : 4 catégories, 11 salons, un rôle Staff et les permissions. Il se branche ensuite sur ses salons (annonces, stats, signalements). |
| `/announce message` | Un message s'affiche à l'écran de tous les joueurs, dans tous les serveurs. Roblox filtre le texte pour chaque joueur. |
| `/kick player reason` | Sort un joueur du serveur où il se trouve. Il peut revenir : pour l'en empêcher, c'est `/ban`. |
| `/player name` | Fiche d'un joueur : compte Roblox, date de création, signalements reçus ici, ban en cours. |
| `/servers` | Serveurs en ligne, joueurs, version de chacun. Signale ceux restés sur une ancienne version. |
| `/restart servers` | Redémarrage en douceur : les joueurs sont prévenus 10 secondes avant, puis envoyés dans des serveurs neufs sur la dernière version. |
| `/config set key value`, `/config list`, `/config remove` | Configuration en direct : le jeu lit `ReplicatedStorage.LiveOps.Config:GetAttribute("xp_multiplier")`, sans mise à jour à publier. |
| `/errors` | Erreurs de script des serveurs en ligne, regroupées et comptées. Chaque nouvelle erreur est publiée dans le salon de développement. |
| `/studio` | Relie Roblox Studio au serveur Discord (plugin, code à usage unique). |
| `/webhooks` | Webhooks Roblox : adresse et secret pour le Creator Dashboard (demandes d'effacement des données, abonnements…). |
| `/status` | Bilan : la clé marche-t-elle (essais réels), le module répond-il, le bot peut-il écrire dans ses salons, Studio est-il relié. |
| `/audit` | Journal : qui a créé un code, banni, redémarré les serveurs, changé un réglage. |
| `/setup`, `/help` | Connexion du jeu, choix des salons, liste des commandes. |

L'interface est en anglais : messages, commandes, cartes et textes en jeu.
Une date tapée en français (« samedi 15h ») est quand même comprise.

## Démarrer

Il faut Node 22 ou plus récent.

1. **Application Discord.** Sur <https://discord.com/developers/applications>, créez une application, puis notez son *Application ID* et le *token* du bot.
   Aucun privilège n'est nécessaire (pas de *Message Content*). Avatar de l'application : `assets/brand/avatar.png` (1024 px).
   Lien d'invitation : `https://discord.com/oauth2/authorize?client_id=<APP_ID>&scope=bot+applications.commands&permissions=309506182160`.
   Ce lien donne les permissions *View Channels*, *Send Messages*, *Send Messages in Threads*, *Create Public Threads*, *Attach Files* et *Read Message History*.
   Il donne aussi *Manage Channels* et *Manage Roles*, qui ne servent qu'à `/template`.
2. **Configuration.** `cp .env.example .env` puis remplissez :
   - `DISCORD_TOKEN`, `DISCORD_APP_ID` ;
   - `BOT_SECRET` (32 caractères ou plus, par exemple `openssl rand -base64 48`) ;
   - `PUBLIC_URL` ;
   - `DEV_GUILD_ID` pour tester.

   ⚠️ Ne changez jamais `BOT_SECRET` une fois des jeux connectés : il déchiffre leurs clés.
3. **Installation et emojis.**
   ```bash
   npm install
   npm run emojis:sync          # envoie les 72 emojis dans l'application Discord (une fois, puis à chaque changement)
   npm run commands:register    # commandes slash : tout de suite sur DEV_GUILD_ID, sinon partout (jusqu'à 1 h)
   npm start                    # ou npm run dev pendant le développement
   ```

### Hébergement

- **Adresse publique en HTTPS.** Le module en jeu appelle le bot en HTTP (signalements, démarrage des serveurs).
  Le serveur HTTP écoute sur `HTTP_PORT` (8080 par défaut). Mettez-le derrière une adresse HTTPS publique et renseignez-la dans `PUBLIC_URL`.
  Ça peut être un reverse proxy, Railway, Fly.io, Render… En local, un tunnel suffit (`cloudflared tunnel --url http://localhost:8080`).
  Derrière un reverse proxy sur la même machine, `HTTP_HOST=127.0.0.1` le rend injoignable de l'extérieur.
  `GET /health` répond `{"ok":true}`.
- **Données.** Elles sont écrites dans `DATA_DIR` (par défaut `./data`), un fichier JSON par serveur Discord.
  Elles contiennent les clés Open Cloud chiffrées en AES-256-GCM et les clés des modules. En production, utilisez un volume persistant.
  Ce stockage suffit pour lancer et tester. Au-delà de quelques centaines de serveurs, passez à une vraie base de données (Postgres, par exemple) : tout l'accès passe par `src/store.ts`.
- **Une seule instance à la fois.** Le planificateur et le stockage sont en mémoire.

### En ligne 24 h/24 sur Railway

Tout est prêt dans le dépôt : `Dockerfile`, `railway.json` (contrôle de santé sur `/health`, redémarrage en cas de panne),
identifiants des emojis (`assets/emoji-ids.json`). Les commandes slash se mettent à jour toutes seules au démarrage
quand le code change : il n'y a rien à relancer à la main.

1. **Projet.** Sur [railway.com](https://railway.com) : *New Project › Deploy from GitHub repo*, puis ce dépôt.
   Dans le service : la branche du bot, et *Settings › Root Directory* sur `bot`. Railway lit `railway.json` et construit le `Dockerfile`.
   (Si le fichier n'est pas détecté : *Settings › Config-as-code* sur `bot/railway.json`.)
2. **Volume.** *Add Volume*, monté sur `/data`. Sans volume, les réglages des serveurs disparaissent à chaque déploiement.
3. **Adresse publique.** *Settings › Networking › Generate Domain*. Le bot la lit tout seul (`RAILWAY_PUBLIC_DOMAIN`).
4. **Une seule variable** (*Variables*) : `DISCORD_TOKEN`, le token du bot (portail développeur › *Bot* › *Reset Token*).

   Le reste se règle tout seul : l'identifiant de l'application se lit dans le token, `BOT_SECRET` est créé au premier
   démarrage et gardé sur le volume (fichier `bot-secret`), `DATA_DIR` vaut `/data` et le port vient de Railway.
   Render (`RENDER_EXTERNAL_URL`) et Fly.io (`FLY_APP_NAME`) sont reconnus de la même façon.

Au démarrage, le journal doit afficher `Connecté : … · 72 emojis`, et `/status` dans Discord doit être vert pour l'adresse publique.

Ensuite, dans Discord : le bot poste un message de bienvenue à son arrivée. *Start setup* (ou `/setup`) ouvre l'assistant en trois étapes :
**Build my server** (salons, rôle Staff, permissions, en un clic), **Connect** (le lien du jeu et une clé Open Cloud, avec un bouton
qui ouvre la page de création de clé), **Get module** (ou le plugin Studio, qui l'installe tout seul). *Check everything* lance `/status`.

**Ailleurs que sur Railway** : l'image tourne telle quelle sur Fly.io, Render ou un serveur avec Docker
(`docker build -t brickops-bot . && docker run -v brickops-data:/data -p 8080:8080 --env-file .env brickops-bot`).
Une seule instance à la fois.

### En ligne 24 h/24 sur un VPS gratuit

Une machine Linux gratuite suffit : le bot prend peu de mémoire. Le script `deploy/install.sh` fait toute l'installation.

1. **Créer la machine** (compte à votre nom ; une carte bancaire est demandée pour vérifier l'identité).
   - *Google Cloud, offre Always Free* : *Compute Engine › VM instances › Create instance*.
     - Région `us-west1`, `us-central1` ou `us-east1`, type `e2-micro`.
     - Disque de démarrage : Ubuntu 24.04 LTS ou Debian 12, en **Standard persistent disk** (30 Go au plus) : c'est le type de disque compris dans l'offre.
     - Pare-feu : cochez *Allow HTTP traffic* et *Allow HTTPS traffic*.
   - *Oracle Cloud, offre Always Free* : une instance avec l'image **Ubuntu**. Dans la *Security List* du réseau,
     ajoutez deux règles d'entrée TCP depuis `0.0.0.0/0`, ports 80 et 443 (le script ouvre ensuite le pare-feu de la machine).
2. **Se connecter** : bouton *SSH* dans la console Google, ou `ssh ubuntu@<ip>` chez Oracle.
3. **Installer**, en une commande :

   ```bash
   curl -fsSL https://raw.githubusercontent.com/docodo10/Clipping/claude/gracious-ptolemy-7vfxrp/bot/deploy/install.sh | sudo bash
   ```

   Le script demande le token (rien ne s'affiche pendant la saisie), le vérifie auprès de Discord, puis :
   - installe Node 22 (empreinte SHA-256 vérifiée), le bot dans `/opt/brickops`, et 1 Go d'échange sur les machines à 1 Go de mémoire ;
   - garde le token dans `/etc/brickops.env` (root seul) et les données dans `/var/lib/brickops` (le bot seul) ;
   - lance un service systemd qui démarre avec la machine, redémarre en cas de panne, tourne sous un utilisateur sans droits
     et n'écrit que dans son dossier de données ;
   - donne une adresse HTTPS gratuite, `https://<ip-avec-tirets>.sslip.io`, avec Caddy (dépôt officiel, clé vérifiée)
     et un certificat automatique. Le bot n'écoute qu'en local, derrière Caddy. Le script vérifie enfin que l'adresse répond.

   Options : `BRICKOPS_DOMAIN=bot.example.com` pour votre propre nom de domaine (déjà pointé vers la machine),
   `BRICKOPS_HTTPS=0` pour ne pas ouvrir d'adresse publique. Exemple : `curl … | sudo BRICKOPS_DOMAIN=bot.example.com bash`.
4. **Ensuite**, sur la machine : `brickops status`, `brickops logs`, `brickops restart`, `brickops update` (dernière version du code),
   `brickops token` (changer le token). Dans Discord : `/setup`.

Ce qu'un serveur à vous permet en plus d'un hébergeur de bot classique :
- **Vos programmes à côté du bot, 24 h/24.** Une API d'extensions locale (`127.0.0.1:8081`, protégée par une clé) leur donne l'état du jeu,
  les événements en direct et les actions d'un admin. SDK Python (rien à installer) et Rust, exemples, référence : [`sdk/README.md`](sdk/README.md).
  - `brickops enable milestones` : un code promo automatique à chaque palier de joueurs.
  - `brickops enable daily-report` : un rapport du jour dans game-ops.
  - `brickops enable market-watch` : les joueurs de vos concurrents, gardés sur le disque, leurs mises à jour, un comparatif chaque semaine.
  - `brickops add <nom> <commande>` : le vôtre.
- **Relire toute l'interface** : `brickops ui-test` poste chaque écran du bot, numéroté (52 aujourd'hui), dans le salon `ui-test`
  (ou celui que vous nommez : `brickops ui-test design`). `brickops ui-test ui-test 07 12` ne reposte que ceux-là.
  Leurs boutons ne font rien : un clic répond « aperçu seulement », pour ne jamais toucher au vrai jeu. Le même catalogue sert à l'aperçu local (`npm run preview`).
- **Webhooks Roblox** (`/webhooks`) : l'adresse et le secret à coller dans *Creator Dashboard › Webhooks*.
  Chaque notification est vérifiée (signature HMAC-SHA256, moins de 10 minutes) : personne ne peut en forger.
  Une **demande d'effacement des données** d'un joueur (*Right to Erasure Request*) arrive dans game-ops avec ce qu'il reste à faire dans le jeu ;
  le bot retire de lui-même ce joueur de ses signalements, de ses bans et du journal. Les autres notifications (abonnements, remboursements…)
  sont montrées telles que Roblox les envoie et transmises aux scripts (`roblox.<type>`).
- **Une sauvegarde chaque jour** des données du bot et des dossiers des scripts, 14 gardées dans `/var/backups/brickops`.
  `brickops backup` en fait une tout de suite ; `brickops restore <fichier>` y revient, en mettant les données actuelles de côté.

L'adresse sslip.io suit l'IP de la machine : laissez la machine allumée. Si l'IP change, `brickops update` recalcule
l'adresse ; reprenez alors le module (*Get module*), ou mettez-le à jour avec le plugin Studio.

**Venir d'un autre hébergement** : sur la nouvelle machine, le bot repart sans données. *Build my server* reprend les salons
et le rôle Staff qu'il avait créés, d'après leur nom, sans doublon. Il reste à refaire *Connect* et à reprendre le module.
Pour tout garder, copiez plutôt l'ancien dossier de données, `bot-secret` compris :
`sudo systemctl stop brickops`, copie dans `/var/lib/brickops`, `sudo chown -R brickops: /var/lib/brickops`, `brickops restart`.

### Avant l'hébergement

Le bot peut tourner sans adresse publique (sur un ordinateur, par exemple). Dans ce cas, *Get module* donne quand même le module :
codes, événements, annonces, expulsions, redémarrages et config en direct marchent, parce qu'ils passent par Open Cloud.
Signalements, `/servers`, `/errors` et le plugin Studio attendent l'adresse : il suffit de reprendre le module une fois le bot hébergé.

## Ce que fait un studio

1. **`/setup` › Connect.**
   - Saisir l'identifiant de l'expérience.
   - Saisir une clé API **Open Cloud**, créée sur le Creator Dashboard (*Open Cloud › API Keys*), limitée à cette expérience, avec :
     - **Messaging Service** : publish ;
     - **Data Stores** : lecture, création et modification d'entrées ;
     - **User Restrictions** : écriture (bans).
   - Dans *Accepted IP Addresses* de la clé, autoriser l'IP du bot (ou `0.0.0.0/0`).

   Le bot essaie la clé (un message de test, une écriture dans `LiveOps_Meta`) avant de l'enregistrer, chiffrée.
2. **Get module.** Le bot envoie `LiveOps.server.luau`, déjà rempli avec l'adresse du bot et la clé privée du serveur Discord. Ensuite, dans Roblox Studio :
   - ajouter un *Script* dans *ServerScriptService* et y coller le fichier ;
   - activer *Game Settings › Security › Allow HTTP Requests* ;
   - publier.

   L'étape se valide au démarrage d'un serveur. *New key* change la clé si le fichier a circulé.
3. **Salons.** Annonces, stats en direct, signalements (texte ou forum), puis le fuseau horaire des événements.

### Le modèle de serveur (`/template`)

`/template` montre le serveur tel qu'il sera créé, avec le style des noms au choix :
`📢｜announcements`, `📢・announcements`, `┃announcements` ou `announcements`.
Les salons textuels de Discord refusent le `|` du clavier : le bot utilise ses équivalents larges.
Les noms de salons n'acceptent que les emojis standards, pas les emojis du bot.

- **INFORMATION** (lecture seule) : `rules`, `announcements` (codes et événements), `live-stats` (panneau de stats).
- **COMMUNITY** : `general`, `media`, `suggestions`, `bug-reports`.
- **STAFF** (visible par le rôle Staff seulement) : `staff-chat`, `game-ops` (pour lancer les commandes), `reports` (signalements du jeu).
- **VOICE** : `Lounge`.

Ce que fait le bot :

- Il crée le rôle **Staff** et le donne à la personne qui lance la commande.
- Il ne touche qu'aux salons qu'il a créés. Relancer `/template` recrée ceux qui manquent et renomme les siens dans le nouveau style.
- Discord limite les renommages à deux par salon toutes les 10 minutes. Au-delà, le bot le signale et il suffit de relancer plus tard.
- S'il lui manque *Manage Channels* ou *Manage Roles*, il affiche un bouton qui les lui donne sur ce serveur.

Le rôle Staff ouvre les salons privés, pas les commandes : celles-ci restent réservées à *Manage Server* et *Ban Members*, sauf réglage dans *Server Settings › Integrations*.

### Le module en jeu (`roblox/LiveOps.server.luau`)

Pour un jeu de test : ajoutez aussi `roblox/TestGame.server.luau` dans ServerScriptService. Il crée les `leaderstats` Gems et Coins
(les codes « 500 gems » s'y ajoutent), affiche événements, récompenses et config en direct dans la console du serveur (F9 › Server),
et pose une brique rouge qui provoque une erreur de script, pour essayer `/errors`. À ne pas mettre dans un vrai jeu.

- **Codes.** Le joueur tape `/code XMAS` dans le chat. Un menu *Codes* existant peut appeler `ReplicatedStorage.LiveOps.Redeem:InvokeServer("XMAS")`.
  - Un code ne sert qu'une fois par joueur.
  - Le compteur est tenu dans le data store `LiveOps_CodeUses`.
  - Par défaut, « 500 gems » ajoute 500 à `leaderstats.Gems`.
  - Pour une autre économie : brancher `ServerStorage.LiveOps.GrantReward` et passer `customRewards = true` en haut du fichier.
- **Événements.** Le bot écrit le programme dans le data store `LiveOps_Events`. Chaque serveur l'allume et l'éteint lui-même à l'heure dite, **même si le bot est hors ligne à ce moment-là**.
  - Pendant l'événement, l'attribut `ReplicatedStorage.LiveOps` `event_double_xp` vaut l'heure de fin. Le jeu le lit pour doubler l'XP.
  - Les signaux `EventStarted` et `EventEnded` sont aussi disponibles.
- **Signalements.** `/report Pseudo motif` dans le chat, ou `ServerStorage.LiveOps.Report:Invoke(...)` depuis l'interface du jeu.
  - Limite : un signalement par minute et par joueur. Le bot limite aussi par serveur.
  - Le texte des joueurs est filtré par Roblox avant l'envoi.
  - Plusieurs signalements du même joueur en 30 minutes vont dans le même fil.
- **Messages à l'écran.** Les joueurs voient de petits bandeaux (« Code XMAS redeemed: 500 gems », « Double XP is live! »), désactivables avec `toasts = false`.

Les noms partagés avec le bot (data stores `LiveOps_*`, sujets `liveops.*`) ne dépendent pas du nom du produit.

### Roblox Studio (`roblox/BrickopsStudio.lua`)

`/studio` › *Get plugin* envoie le plugin, à déposer dans le dossier des plugins de Studio. Il ne contient aucun secret.

- **Appairage.** *Pair Studio* affiche un code de 8 caractères, valable 10 minutes et une seule fois. On le tape dans le plugin.
- **Install or update the game module.** Le plugin crée ou met à jour `ServerScriptService.LiveOps` avec le module déjà rempli. Plus de copier-coller.
- **Tableau de bord.** Codes actifs, événements, configuration en direct, serveurs en ligne, pendant qu'on construit.
- **Update notes.** Un texte écrit dans Studio est publié dans le salon de développement, avec le numéro de version.

Le salon de développement se choisit dans `/studio`. Les nouvelles erreurs du jeu y arrivent aussi.

### Sécurité

- **Clé Open Cloud** chiffrée en AES-256-GCM, essayée avant d'être enregistrée. `/status` la réessaie et rappelle de la renouveler après 90 jours.
- **Jeton Studio** : seule son empreinte SHA-256 est stockée. Il n'est montré qu'une fois, au plugin, et *Unpair* le révoque.
- **Code d'appairage** : usage unique, 10 minutes, 10 essais par minute et par adresse au plus.
- **Clé du module** comparée en temps constant, remplaçable (*New key*).
- **Limites de débit** par adresse et par serveur sur chaque appel du jeu et de Studio.
- **Journal** (`/audit`) des 200 dernières actions sensibles.
- **Texte venu de l'extérieur** : filtré par Roblox avant d'être montré aux joueurs ; échappé avant d'être publié dans Discord, où les mentions ne notifient personne.
- **Permissions** : *Manage Server* pour les réglages et le live ops, *Kick Members* pour `/kick`, *Ban Members* pour les bans. Les boutons revérifient la permission de la personne qui clique.

### Stats en direct

- **Joueurs connectés et date de mise à jour.** Ils viennent de l'API publique de Roblox (`games.roblox.com`), relevée chaque minute. Il n'y a rien à installer pour ça.
- **Version (« v214 »).** Elle vient du module, au démarrage des serveurs.
- **Pic du jour et record.** Ils sont comptés à partir du moment où le bot suit le jeu. Le record n'est donc pas le record historique du jeu.

## Développer

```bash
npm run typecheck   # TypeScript strict
npm test            # parcours complet simulé : Discord et Roblox factices, 30 étapes
npm run preview     # aperçu de chaque message dans une maquette de Discord → previews/out/*.png
npm run emojis:build  # régénère les emojis à partir de assets/icons (SVG Streamline)
```

- **Textes.** Tous dans `src/i18n.ts`.
- **Couleurs.** Dans `src/ui/theme.ts`.
- **Vues.** Les messages sont construits en composants V2 de Discord dans `src/views/`. Chacun est contrôlé contre les limites de Discord : 40 composants, 4 000 caractères, 5 boutons par rangée…
- **Police.** Discord impose la sienne dans le texte. La police choisie (Geist) apparaît dans les cartes image générées par `src/ui/cards.ts`.
- **Sous-titres.** Ils décrivent l'action et ne portent aucune marque.

### Ce qui n'a pas encore été vérifié en conditions réelles

- **Le bot.** Il n'a pas encore tourné sur un vrai serveur Discord : il faut un token.
  Le test simule les appels de discord.js et d'Open Cloud tels que documentés.
- **Le module Luau et le plugin Studio.** Ils n'ont été ni exécutés ni analysés par l'outil officiel Luau : ils ont été relus à la main.
  Premier essai conseillé : une place de test, avec *Enable Studio Access to API Services* activé.
  À vérifier en priorité : le redémarrage en douceur (`/restart`), qui téléporte les joueurs, et l'écriture du script par le plugin.
- **Ce qui demande une adresse publique.** Signalements, `/servers`, `/errors` et Studio passent par des appels du jeu ou de Studio vers le bot :
  sans `PUBLIC_URL`, ils restent éteints. `/announce`, `/kick`, `/restart` et `/config` partent du bot et marchent sans.

## Crédits

Voir [CREDITS.md](CREDITS.md). Les icônes Streamline sont sous licence CC BY 4.0 : la mention doit apparaître quelque part de visible pour les utilisateurs, par exemple sur le site ou dans la description du bot.
