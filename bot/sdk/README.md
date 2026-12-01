# Extensions Brickops : vos programmes branchés sur le bot

Le bot ouvre une **API d'extensions** pour les programmes qui tournent sur la même machine : scripts Python, programmes Rust, ou tout langage qui parle HTTP.
Ils lisent l'état du jeu, reçoivent les événements en direct et agissent comme un admin (codes, événements, annonces, bans, config, messages Discord).

- **Locale seulement** : l'API écoute sur `127.0.0.1:8081`. Le reverse proxy ne la publie pas, donc seuls les programmes de la machine l'atteignent.
- **Protégée par une clé** : `Authorization: Bearer <BRICKOPS_KEY>`. La clé est distincte du token Discord, que vos scripts ne voient jamais.
- **Mêmes règles que Discord** : chaque action passe par les mêmes contrôles que la commande slash.
  Elle est notée dans `/audit` au nom du script (`X-Brickops-Client: nom`, affiché « Script \`nom\` ») et montrée au staff dans **game-ops**.
  `"quiet": true` évite la carte dans game-ops ; `"announce": false` évite l'annonce aux joueurs (codes, événements).

## Sur le serveur (installé avec `deploy/install.sh`)

```bash
brickops scripts                    # vos scripts, et ceux fournis avec le bot
brickops enable milestones          # code promo automatique à chaque palier de joueurs
brickops enable daily-report        # rapport du jour dans game-ops
brickops enable market-watch        # vos concurrents : joueurs, mises à jour, comparatif chaque semaine
brickops add alerts python3 alerts.py   # le vôtre, lancé depuis son dossier
brickops logs milestones            # son journal
brickops restart milestones         # après avoir changé ses réglages
brickops disable milestones         # l'arrêter et le retirer
brickops key                        # la clé de l'API
```

`enable` copie le script dans `~/brickops-scripts/`. C'est votre copie : changez ses réglages en haut du fichier, puis `brickops restart <nom>`.
Une mise à jour du bot ne l'écrase jamais.

Chaque script tourne comme un service : il démarre avec la machine, redémarre en cas de panne et tourne sous votre utilisateur, pas en root.
Il reçoit `BRICKOPS_URL` et `BRICKOPS_KEY` de `/etc/brickops-ext.env`.
Pour lancer un script à la main, votre utilisateur doit être dans le groupe `brickops-ext` (l'installation l'y ajoute) : reconnectez-vous une fois après l'installation.

Les dossiers des scripts sont compris dans la sauvegarde quotidienne (`brickops backups`, `brickops restore <fichier>`).

## Python (`sdk/python/brickops.py`)

Un seul fichier, bibliothèque standard seulement : rien à installer.

```python
from brickops import Brickops

bot = Brickops(name="mon-script")   # lit BRICKOPS_URL et BRICKOPS_KEY, ou /etc/brickops-ext.env

print(bot.stats()["online"], "joueurs en ligne")
bot.create_code("PARTY", "500 coins", duration="1d")
bot.set_config("xp_multiplier", 2)
bot.message("Maintenance tonight at 22:00", channel="announcements")

@bot.on("report.new")
def signalement(event):
    bot.message(f"Report against {event['data']['reportedName']}")

bot.run()   # écoute en continu, se reconnecte tout seul et reprend là où il en était
```

Lecture : `guilds()`, `overview()`, `stats()`, `servers()`, `codes()`, `game_events()`, `bans()`, `errors()`, `audit(limit)`, `config()`, `player(nom)`.
Actions : `create_code`, `end_code`, `create_event`, `start_event`, `end_event`, `cancel_event`, `announce`, `kick`, `ban`, `unban`, `restart`, `set_config`, `remove_config`, `message`.
Événements : `events(types=…, after=…)` (générateur), ou `@bot.on(…)` puis `bot.run()`.
Un refus lève `BrickopsError`, avec `code` (`refused`, `not_connected`, `unauthorized`…), `message` et `hint`.

Exemples dans `examples/python/` : `listen.py`, `milestones.py`, `daily_report.py`, `market_watch.py`.

## Rust (`sdk/rust/`)

```toml
[dependencies]
brickops = { path = "/opt/brickops/bot/sdk/rust" }
```

```rust
use brickops::Brickops;

let bot = Brickops::from_env("mon-programme")?;
bot.create_code("PARTY", "500 coins", Some("1d"))?;
for event in bot.events(&["ban", "report.*"]) {
    let e = event?;
    println!("{} {}", e.kind, e.data);
}
```

Exemples : `cargo run --release --example listen`, `report_watch` (prévient le staff au 3e signalement du même joueur en une heure), `announce -- "Double XP!"`.
Rust ne s'installe pas avec le bot : `curl https://sh.rustup.rs -sSf | sh` sur la machine, si vous en voulez.
Sur une machine à 1 Go de mémoire, la première compilation prend quelques minutes.

## Événements

Chaque événement : `{"seq", "at", "guildId", "type", "data"}`. `seq` croît : passez `after=<seq>` pour reprendre après une coupure.
Le bot garde les 500 derniers.

| `type` | Quand | `data` |
|---|---|---|
| `code.create`, `code.end`, `event.schedule`, `event.start`, `event.end`, `event.cancel`, `ban`, `unban`, `kick`, `announce`, `restart`, `config.set`, `config.remove`, `game.connect`, `module.key`, `studio.pair`, `studio.unpair`, `studio.update`, `errors.clear`, `message` | Une action (Discord, Studio ou script) : le journal `/audit` | `by` (identifiant Discord, `studio` ou `api:nom`), `detail` |
| `report.new` | Un signalement arrive du jeu | `id`, `reportedName`, `reportedId`, `reporterName`, `reporterId`, `reason`, `comment`, `jobId` |
| `report.repeat` | Le même joueur est signalé à nouveau (moins de 30 min) | idem, `id` du premier signalement |
| `error.new` | Une erreur du jeu jamais vue | `id`, `text`, `script`, `count`, `version` |
| `server.start` | Un serveur de jeu démarre | `placeVersion`, `jobId` |
| `players` | Relevé des joueurs (chaque minute) | `online`, `peakToday`, `record` |

Filtre : `types=code.create,ban` ou `types=code.*`.

## Routes

Toutes sous `http://127.0.0.1:8081`, avec la clé. `<g>` : identifiant du serveur Discord, ou `default` s'il n'y en a qu'un.
Réponse : `{"ok": true, …}`, ou `{"ok": false, "error", "message", "hint"}` avec le statut HTTP (400 refusé, 401 clé, 404 inconnu, 409 jeu pas connecté).

| Méthode | Route | Corps / paramètres |
|---|---|---|
| GET | `/v1/guilds` | |
| GET | `/v1/guilds/<g>` | Tout : stats, serveurs, codes actifs, événements à venir, config |
| GET | `/v1/guilds/<g>/stats` · `/servers` · `/codes` · `/events` · `/bans` · `/errors` · `/config` | |
| GET | `/v1/guilds/<g>/audit?limit=50` | |
| GET | `/v1/guilds/<g>/player/<nom>` | |
| POST | `/v1/guilds/<g>/codes` | `code`, `reward`, `duration?`, `announce?`, `quiet?` |
| DELETE | `/v1/guilds/<g>/codes/<code>` | |
| POST | `/v1/guilds/<g>/events` | `name`, `when` (« now », « friday 20:00 »…), `duration?`, `announce?`, `quiet?` |
| POST | `/v1/guilds/<g>/events/<id>/start` · `/end` · `/cancel` | |
| POST | `/v1/guilds/<g>/announce` | `message` |
| POST | `/v1/guilds/<g>/kick` | `player`, `reason?` |
| POST | `/v1/guilds/<g>/ban` | `player`, `duration` (« 7d », « perm »…), `reason` |
| POST | `/v1/guilds/<g>/unban` | `player` |
| POST | `/v1/guilds/<g>/restart` | `scope` : `old` ou `all` |
| PUT | `/v1/guilds/<g>/config/<clé>` | `value` : texte, nombre ou booléen |
| DELETE | `/v1/guilds/<g>/config/<clé>` | |
| POST | `/v1/guilds/<g>/message` | `text`, `channel?` : `ops` (défaut), `announcements`, `stats`, `reports`, `dev`, ou l'identifiant d'un salon du serveur |
| GET | `/v1/events?after=0&guild=<g>&types=…` | Les événements gardés, en JSON |
| GET | `/v1/events/stream?guild=<g>&types=…&after=…` | En direct (Server-Sent Events) ; sans `after`, seulement les nouveaux |

Les messages postés par un script ne font sonner aucune mention (`@everyone` compris).

Ailleurs que sur un serveur installé avec le script (Railway, ordinateur) : la clé est créée au premier démarrage dans le dossier des données (`ext-key`),
ou fixée par `BRICKOPS_KEY` ; `API_PORT=off` coupe l'API.
