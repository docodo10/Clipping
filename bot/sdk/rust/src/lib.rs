//! Brickops : client Rust de l'API d'extensions du bot.
//!
//! ```no_run
//! use brickops::Brickops;
//!
//! let bot = Brickops::from_env("mon-programme")?; // BRICKOPS_URL et BRICKOPS_KEY, ou /etc/brickops-ext.env
//! println!("{} joueurs en ligne", bot.stats()?["online"]);
//! bot.create_code("PARTY", "500 coins", Some("1d"))?;
//! for event in bot.events(&["report.new"]) {
//!     let event = event?;
//!     bot.message(&format!("New report against {}", event.data["reportedName"]), "ops")?;
//! }
//! # Ok::<(), brickops::Error>(())
//! ```
//!
//! Chaque action est notée dans /audit au nom du programme et montrée au staff dans game-ops.
//! Référence des routes : `bot/sdk/README.md`.

use serde::Deserialize;
use serde_json::{json, Value};
use std::fmt;
use std::io::{BufRead, BufReader};
use std::time::Duration;

const CONFIG_FILE: &str = "/etc/brickops-ext.env";

/// Refus de l'API (`code` : unauthorized, refused, not_connected, unknown_guild…), bot injoignable, ou clé introuvable.
#[derive(Debug)]
pub enum Error {
    Api { status: u16, code: String, message: Option<String>, hint: Option<String> },
    Unreachable(String),
    Config(String),
}

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Error::Api { status, code, message, hint } => {
                write!(f, "{code} ({status})")?;
                if let Some(m) = message {
                    write!(f, ": {m}")?;
                }
                if let Some(h) = hint {
                    write!(f, " · {h}")?;
                }
                Ok(())
            }
            Error::Unreachable(m) => write!(f, "bot injoignable : {m}"),
            Error::Config(m) => write!(f, "{m}"),
        }
    }
}

impl std::error::Error for Error {}

pub type Result<T> = std::result::Result<T, Error>;

/// Un événement du bot : action d'un admin (« code.create », « ban »…), « report.new », « error.new », « server.start », « players ».
#[derive(Debug, Clone, Deserialize)]
pub struct Event {
    pub seq: u64,
    pub at: u64,
    #[serde(rename = "guildId")]
    pub guild_id: String,
    #[serde(rename = "type")]
    pub kind: String,
    pub data: Value,
}

/// Client de l'API. `guild` : identifiant du serveur Discord, ou « default » quand le bot n'en gère qu'un.
pub struct Brickops {
    url: String,
    key: String,
    name: String,
    guild: String,
    agent: ureq::Agent,
    /// Flux d'événements : le bot envoie une ligne de vie toutes les 25 s, donc 60 s sans rien veut dire connexion morte.
    stream_agent: ureq::Agent,
}

fn config_file() -> Vec<(String, String)> {
    std::fs::read_to_string(CONFIG_FILE)
        .map(|s| {
            s.lines()
                .filter(|l| !l.trim_start().starts_with('#'))
                .filter_map(|l| l.split_once('=').map(|(k, v)| (k.trim().to_string(), v.trim().to_string())))
                .collect()
        })
        .unwrap_or_default()
}

fn setting(name: &str, file: &[(String, String)]) -> Option<String> {
    std::env::var(name).ok().filter(|v| !v.is_empty()).or_else(|| file.iter().find(|(k, _)| k == name).map(|(_, v)| v.clone()))
}

/// Encode un morceau de chemin (nom de code, clé de config, nom de joueur).
fn segment(s: &str) -> String {
    s.bytes()
        .map(|b| match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => (b as char).to_string(),
            _ => format!("%{b:02X}"),
        })
        .collect()
}

impl Brickops {
    pub fn new(url: &str, key: &str, name: &str) -> Self {
        let agent = ureq::AgentBuilder::new().timeout_connect(Duration::from_secs(5)).build();
        let stream_agent = ureq::AgentBuilder::new().timeout_connect(Duration::from_secs(5)).timeout_read(Duration::from_secs(60)).build();
        Brickops { url: url.trim_end_matches('/').to_string(), key: key.to_string(), name: name.to_string(), guild: "default".into(), agent, stream_agent }
    }

    /// Lit BRICKOPS_URL et BRICKOPS_KEY dans l'environnement, sinon dans /etc/brickops-ext.env.
    pub fn from_env(name: &str) -> Result<Self> {
        let file = config_file();
        let url = setting("BRICKOPS_URL", &file).unwrap_or_else(|| "http://127.0.0.1:8081".into());
        let key = setting("BRICKOPS_KEY", &file).ok_or_else(|| {
            Error::Config("Clé introuvable : BRICKOPS_KEY, ou /etc/brickops-ext.env (sur le serveur : `brickops key`).".into())
        })?;
        Ok(Self::new(&url, &key, name))
    }

    /// Serveur Discord visé (par défaut « default »).
    pub fn guild(mut self, id: &str) -> Self {
        self.guild = id.to_string();
        self
    }

    fn g(&self, path: &str) -> String {
        format!("/v1/guilds/{}{}", segment(&self.guild), path)
    }

    /// Appel brut : `request("GET", "/v1/guilds", None)`. Renvoie la réponse JSON.
    pub fn request(&self, method: &str, path: &str, body: Option<Value>) -> Result<Value> {
        let req = self
            .agent
            .request(method, &format!("{}{}", self.url, path))
            .timeout(Duration::from_secs(20))
            .set("Authorization", &format!("Bearer {}", self.key))
            .set("X-Brickops-Client", &self.name)
            .set("User-Agent", concat!("brickops-rust/", env!("CARGO_PKG_VERSION")));
        let res = match body {
            Some(b) => req.send_json(b),
            None => req.call(),
        };
        match res {
            Ok(r) => r.into_json().map_err(|e| Error::Unreachable(e.to_string())),
            Err(ureq::Error::Status(status, r)) => {
                let v: Value = r.into_json().unwrap_or(Value::Null);
                let s = |k: &str| v.get(k).and_then(Value::as_str).map(String::from);
                Err(Error::Api { status, code: s("error").unwrap_or_else(|| "http_error".into()), message: s("message"), hint: s("hint") })
            }
            Err(e) => Err(Error::Unreachable(format!("{} ({e})", self.url))),
        }
    }

    fn get(&self, path: &str, field: &str) -> Result<Value> {
        Ok(self.request("GET", &self.g(path), None)?[field].take())
    }

    fn act(&self, method: &str, path: &str, body: Value, field: &str) -> Result<Value> {
        Ok(self.request(method, &self.g(path), Some(body))?[field].take())
    }

    // ———————————————————————————————————————— Lecture

    /// Serveurs Discord gérés par le bot.
    pub fn guilds(&self) -> Result<Value> {
        Ok(self.request("GET", "/v1/guilds", None)?["guilds"].take())
    }
    /// Tout d'un coup : serveur, stats, serveurs de jeu, codes actifs, événements à venir, config.
    pub fn overview(&self) -> Result<Value> {
        self.request("GET", &self.g(""), None)
    }
    /// online, peakToday, record, history, version, updatedAt.
    pub fn stats(&self) -> Result<Value> {
        self.get("/stats", "stats")
    }
    pub fn servers(&self) -> Result<Value> {
        self.get("/servers", "servers")
    }
    pub fn codes(&self) -> Result<Value> {
        self.get("/codes", "codes")
    }
    pub fn game_events(&self) -> Result<Value> {
        self.get("/events", "events")
    }
    pub fn bans(&self) -> Result<Value> {
        self.get("/bans", "bans")
    }
    pub fn errors(&self) -> Result<Value> {
        self.get("/errors", "errors")
    }
    pub fn audit(&self, limit: u32) -> Result<Value> {
        self.get(&format!("/audit?limit={limit}"), "audit")
    }
    pub fn config(&self) -> Result<Value> {
        self.get("/config", "config")
    }
    pub fn player(&self, name: &str) -> Result<Value> {
        self.get(&format!("/player/{}", segment(name)), "player")
    }

    // ———————————————————————————————————————— Actions (mêmes contrôles que les commandes Discord)

    /// Code promo dans le jeu, annoncé aux joueurs. `duration` : « 2h », « 3d »… (None : pas de fin).
    pub fn create_code(&self, code: &str, reward: &str, duration: Option<&str>) -> Result<Value> {
        self.act("POST", "/codes", json!({ "code": code, "reward": reward, "duration": duration }), "code")
    }
    pub fn end_code(&self, code: &str) -> Result<Value> {
        Ok(self.request("DELETE", &self.g(&format!("/codes/{}", segment(code))), None)?["code"].take())
    }
    /// Événement du jeu. `when` : « now », « tomorrow 6pm », « friday 20:00 »… `duration` : « 1h » par défaut.
    pub fn create_event(&self, name: &str, when: &str, duration: Option<&str>) -> Result<Value> {
        self.act("POST", "/events", json!({ "name": name, "when": when, "duration": duration }), "event")
    }
    /// `action` : « start », « end » ou « cancel ».
    pub fn event_action(&self, event_id: &str, action: &str) -> Result<Value> {
        self.act("POST", &format!("/events/{}/{}", segment(event_id), segment(action)), json!({}), "event")
    }
    /// Message affiché à tous les joueurs, dans tous les serveurs (filtré par Roblox).
    pub fn announce(&self, message: &str) -> Result<Value> {
        self.act("POST", "/announce", json!({ "message": message }), "message")
    }
    pub fn kick(&self, player: &str, reason: Option<&str>) -> Result<Value> {
        self.act("POST", "/kick", json!({ "player": player, "reason": reason }), "player")
    }
    /// Ban dans toute l'expérience. `duration` : « 7d », « perm »… `reason` : montrée au joueur.
    pub fn ban(&self, player: &str, duration: &str, reason: &str) -> Result<Value> {
        self.act("POST", "/ban", json!({ "player": player, "duration": duration, "reason": reason }), "ban")
    }
    pub fn unban(&self, player: &str) -> Result<Value> {
        self.act("POST", "/unban", json!({ "player": player }), "ban")
    }
    /// Redémarrage en douceur : « old » (serveurs en retard) ou « all ».
    pub fn restart(&self, scope: &str) -> Result<Value> {
        self.act("POST", "/restart", json!({ "scope": scope }), "scope")
    }
    /// Config en direct, lue par le jeu sans le republier. `value` : texte, nombre ou booléen (`json!(2)`, `json!(true)`…).
    pub fn set_config(&self, key: &str, value: Value) -> Result<Value> {
        self.request("PUT", &self.g(&format!("/config/{}", segment(key))), Some(json!({ "value": value })))
    }
    pub fn remove_config(&self, key: &str) -> Result<Value> {
        self.request("DELETE", &self.g(&format!("/config/{}", segment(key))), None)
    }
    /// Message dans Discord. `channel` : « ops », « announcements », « stats », « reports », « dev » ou l'identifiant d'un salon.
    pub fn message(&self, text: &str, channel: &str) -> Result<Value> {
        self.act("POST", "/message", json!({ "text": text, "channel": channel }), "message")
    }

    // ———————————————————————————————————————— Événements en direct

    /// Événements au fil de l'eau (`&[]` : tous ; « code.* » accepté). L'itérateur ne s'arrête jamais :
    /// il se reconnecte tout seul et reprend là où il en était. Il ne renvoie une erreur que si l'API refuse le flux.
    pub fn events(&self, types: &[&str]) -> Events<'_> {
        Events { bot: self, types: types.join(","), last: None, lines: None, delay: 1 }
    }
}

/// Itérateur d'événements renvoyé par [`Brickops::events`].
pub struct Events<'a> {
    bot: &'a Brickops,
    types: String,
    last: Option<u64>,
    lines: Option<std::io::Lines<BufReader<Box<dyn std::io::Read + Send + Sync + 'static>>>>,
    delay: u64,
}

impl Events<'_> {
    fn connect(&mut self) -> Result<()> {
        let mut url = format!("{}/v1/events/stream?guild={}", self.bot.url, segment(&self.bot.guild));
        if !self.types.is_empty() {
            url.push_str(&format!("&types={}", segment(&self.types)));
        }
        if let Some(last) = self.last {
            url.push_str(&format!("&after={last}"));
        }
        let res = self
            .bot
            .stream_agent
            .get(&url)
            .set("Authorization", &format!("Bearer {}", self.bot.key))
            .set("X-Brickops-Client", &self.bot.name)
            .call();
        match res {
            Ok(r) => {
                self.lines = Some(BufReader::new(r.into_reader()).lines());
                self.delay = 1;
                Ok(())
            }
            Err(ureq::Error::Status(status @ (400 | 401 | 404), _)) => {
                Err(Error::Api { status, code: "stream_refused".into(), message: None, hint: None })
            }
            Err(e) => Err(Error::Unreachable(e.to_string())),
        }
    }
}

impl Iterator for Events<'_> {
    type Item = Result<Event>;

    fn next(&mut self) -> Option<Self::Item> {
        let mut data = String::new();
        loop {
            if self.lines.is_none() {
                match self.connect() {
                    Ok(()) => {}
                    Err(e @ Error::Api { .. }) => return Some(Err(e)),
                    Err(_) => {
                        std::thread::sleep(Duration::from_secs(self.delay));
                        self.delay = (self.delay * 2).min(30);
                        continue;
                    }
                }
            }
            match self.lines.as_mut().and_then(|l| l.next()) {
                Some(Ok(line)) if line.is_empty() => {
                    if !data.is_empty() {
                        match serde_json::from_str::<Event>(&data) {
                            Ok(event) => {
                                self.last = Some(event.seq);
                                return Some(Ok(event));
                            }
                            Err(_) => data.clear(),
                        }
                    }
                }
                Some(Ok(line)) => {
                    if let Some(d) = line.strip_prefix("data: ") {
                        data = d.to_string();
                    }
                }
                // Coupure : on se reconnecte et on reprend après le dernier événement reçu.
                _ => {
                    self.lines = None;
                    data.clear();
                }
            }
        }
    }
}
