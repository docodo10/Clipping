"""
Brickops : client Python de l'API d'extensions du bot. Bibliothèque standard seulement, rien à installer (Python 3.8+).

    from brickops import Brickops

    bot = Brickops(name="mon-script")       # lit BRICKOPS_URL et BRICKOPS_KEY, ou /etc/brickops-ext.env
    print(bot.stats()["online"], "joueurs en ligne")
    bot.create_code("PARTY", "500 coins", duration="1d")

    @bot.on("report.new")
    def nouveau_signalement(event):
        bot.message(f"Report against {event['data']['reportedName']}")

    bot.run()                                # écoute les événements, se reconnecte tout seul

Chaque action est notée dans /audit au nom du script (« Script `mon-script` ») et montrée au staff dans game-ops.
Référence complète : bot/sdk/README.md.
"""

from __future__ import annotations

import json
import os
import socket
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable, Dict, Iterable, Iterator, List, Optional

__all__ = ["Brickops", "BrickopsError"]
__version__ = "1.0.0"

CONFIG_FILE = "/etc/brickops-ext.env"


class BrickopsError(Exception):
    """Refus ou panne de l'API. `code` : unauthorized, refused, not_connected, unknown_guild, bad_request…"""

    def __init__(self, status: int, code: str, message: Optional[str] = None, hint: Optional[str] = None):
        super().__init__(f"{code} ({status}){': ' + message if message else ''}{' · ' + hint if hint else ''}")
        self.status = status
        self.code = code
        self.message = message
        self.hint = hint


def _config_file() -> Dict[str, str]:
    try:
        with open(CONFIG_FILE, encoding="utf-8") as f:
            pairs = (line.strip().split("=", 1) for line in f if "=" in line and not line.lstrip().startswith("#"))
            return {k.strip(): v.strip() for k, v in pairs}
    except OSError:
        return {}


class Brickops:
    """Client de l'API. `guild` : identifiant du serveur Discord, ou « default » quand le bot n'en gère qu'un."""

    def __init__(
        self,
        url: Optional[str] = None,
        key: Optional[str] = None,
        name: str = "python",
        guild: str = "default",
        timeout: float = 20,
    ):
        file = _config_file()
        self.url = (url or os.environ.get("BRICKOPS_URL") or file.get("BRICKOPS_URL") or "http://127.0.0.1:8081").rstrip("/")
        self.key = key or os.environ.get("BRICKOPS_KEY") or file.get("BRICKOPS_KEY")
        if not self.key:
            raise BrickopsError(
                0,
                "no_key",
                "Clé introuvable : BRICKOPS_KEY, ou /etc/brickops-ext.env.",
                "Sur le serveur : `brickops key`, ou reconnectez-vous après l'installation (groupe brickops-ext).",
            )
        self.name = name
        self.guild = guild
        self.timeout = timeout
        self._handlers: List[tuple] = []

    # ———————————————————————————————————————— Appels

    def _headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
            "X-Brickops-Client": self.name,
            "User-Agent": f"brickops-python/{__version__}",
        }

    def request(self, method: str, path: str, body: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Appel brut : request("GET", "/v1/guilds"). Renvoie la réponse JSON, lève BrickopsError en cas de refus."""
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.url + path, data=data, method=method, headers=self._headers())
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as res:
                return json.loads(res.read() or b"{}")
        except urllib.error.HTTPError as err:
            try:
                payload = json.loads(err.read() or b"{}")
            except ValueError:
                payload = {}
            raise BrickopsError(err.code, payload.get("error", "http_error"), payload.get("message"), payload.get("hint")) from None
        except (urllib.error.URLError, socket.timeout, ConnectionError) as err:
            raise BrickopsError(0, "unreachable", f"Bot injoignable à {self.url} ({err})", "Le bot tourne-t-il ? `brickops status`") from None

    def _g(self, path: str = "") -> str:
        return f"/v1/guilds/{urllib.parse.quote(self.guild)}{path}"

    # ———————————————————————————————————————— Lecture

    def guilds(self) -> List[Dict[str, Any]]:
        """Serveurs Discord gérés par le bot."""
        return self.request("GET", "/v1/guilds")["guilds"]

    def overview(self) -> Dict[str, Any]:
        """Tout d'un coup : serveur, stats, serveurs de jeu, codes actifs, événements à venir, config."""
        return self.request("GET", self._g())

    def stats(self) -> Optional[Dict[str, Any]]:
        """online, peakToday, record, history (pics des 24 dernières heures), version, updatedAt."""
        return self.request("GET", self._g("/stats"))["stats"]

    def servers(self) -> Dict[str, Any]:
        """Serveurs de jeu en ligne : list, players, latest, outdated."""
        return self.request("GET", self._g("/servers"))["servers"]

    def codes(self) -> List[Dict[str, Any]]:
        return self.request("GET", self._g("/codes"))["codes"]

    def game_events(self) -> List[Dict[str, Any]]:
        """Événements du jeu (programmés, en cours, finis)."""
        return self.request("GET", self._g("/events"))["events"]

    def bans(self) -> List[Dict[str, Any]]:
        return self.request("GET", self._g("/bans"))["bans"]

    def errors(self) -> List[Dict[str, Any]]:
        """Erreurs du jeu, regroupées et comptées."""
        return self.request("GET", self._g("/errors"))["errors"]

    def audit(self, limit: int = 50) -> List[Dict[str, Any]]:
        return self.request("GET", self._g(f"/audit?limit={int(limit)}"))["audit"]

    def config(self) -> Dict[str, Any]:
        return self.request("GET", self._g("/config"))["config"]

    def player(self, name: str) -> Dict[str, Any]:
        """Fiche d'un joueur : compte Roblox, ban en cours, signalements reçus."""
        return self.request("GET", self._g("/player/" + urllib.parse.quote(name)))["player"]

    # ———————————————————————————————————————— Actions (mêmes contrôles que les commandes Discord)

    def create_code(self, code: str, reward: str, duration: Optional[str] = None, announce: bool = True, quiet: bool = False) -> Dict[str, Any]:
        """Code promo dans le jeu. duration : « 2h », « 3d »… (sans : pas de fin). announce=False : pas d'annonce aux joueurs."""
        body = {"code": code, "reward": reward, "duration": duration, "announce": announce, "quiet": quiet}
        return self.request("POST", self._g("/codes"), body)["code"]

    def end_code(self, code: str) -> Dict[str, Any]:
        return self.request("DELETE", self._g("/codes/" + urllib.parse.quote(code)))["code"]

    def create_event(self, name: str, when: str, duration: Optional[str] = None, announce: bool = True, quiet: bool = False) -> Dict[str, Any]:
        """Événement du jeu. when : « now », « tomorrow 6pm », « friday 20:00 »… (fuseau du serveur Discord). duration : « 1h »."""
        body = {"name": name, "when": when, "duration": duration, "announce": announce, "quiet": quiet}
        return self.request("POST", self._g("/events"), body)["event"]

    def start_event(self, event_id: str) -> Dict[str, Any]:
        return self.request("POST", self._g(f"/events/{event_id}/start"), {})["event"]

    def end_event(self, event_id: str) -> Dict[str, Any]:
        return self.request("POST", self._g(f"/events/{event_id}/end"), {})["event"]

    def cancel_event(self, event_id: str) -> Dict[str, Any]:
        return self.request("POST", self._g(f"/events/{event_id}/cancel"), {})["event"]

    def announce(self, message: str, quiet: bool = False) -> str:
        """Message affiché à tous les joueurs, dans tous les serveurs (filtré par Roblox)."""
        return self.request("POST", self._g("/announce"), {"message": message, "quiet": quiet})["message"]

    def kick(self, player: str, reason: Optional[str] = None, quiet: bool = False) -> Dict[str, Any]:
        return self.request("POST", self._g("/kick"), {"player": player, "reason": reason, "quiet": quiet})["player"]

    def ban(self, player: str, duration: str, reason: str, quiet: bool = False) -> Dict[str, Any]:
        """Ban dans toute l'expérience. duration : « 7d », « perm »… reason : montrée au joueur."""
        return self.request("POST", self._g("/ban"), {"player": player, "duration": duration, "reason": reason, "quiet": quiet})["ban"]

    def unban(self, player: str) -> Dict[str, Any]:
        return self.request("POST", self._g("/unban"), {"player": player})["ban"]

    def restart(self, scope: str = "old", quiet: bool = False) -> str:
        """Redémarrage en douceur : « old » (serveurs en retard d'une version) ou « all »."""
        return self.request("POST", self._g("/restart"), {"scope": scope, "quiet": quiet})["scope"]

    def set_config(self, key: str, value: Any, quiet: bool = False) -> Dict[str, Any]:
        """Config en direct, lue par le jeu sans le republier. value : texte, nombre ou booléen."""
        return self.request("PUT", self._g("/config/" + urllib.parse.quote(key)), {"value": value, "quiet": quiet})

    def remove_config(self, key: str) -> Dict[str, Any]:
        return self.request("DELETE", self._g("/config/" + urllib.parse.quote(key)))

    def message(self, text: str, channel: str = "ops") -> Dict[str, Any]:
        """Message dans Discord. channel : « ops », « announcements », « stats », « reports », « dev » ou l'identifiant d'un salon."""
        return self.request("POST", self._g("/message"), {"text": text, "channel": channel})["message"]

    # ———————————————————————————————————————— Événements en direct

    def events(self, types: Optional[Iterable[str]] = None, after: Optional[int] = None, all_guilds: bool = False) -> Iterator[Dict[str, Any]]:
        """
        Événements au fil de l'eau : {"seq", "at", "guildId", "type", "data"}. Ne s'arrête jamais : se reconnecte tout seul
        et reprend là où il en était (les 500 derniers événements sont gardés par le bot).
        types : « code.create », « ban », « report.new », « error.new », « server.start », « players », ou « code.* ».
        """
        params = {}
        if types:
            params["types"] = ",".join(types)
        if not all_guilds:
            params["guild"] = self.guild
        last = after
        delay = 1.0
        while True:
            query = dict(params, **({"after": str(last)} if last is not None else {}))
            req = urllib.request.Request(f"{self.url}/v1/events/stream?{urllib.parse.urlencode(query)}", headers=self._headers())
            try:
                # Le bot envoie une ligne de vie toutes les 25 s : 60 s sans rien, la connexion est morte.
                with urllib.request.urlopen(req, timeout=60) as res:
                    delay = 1.0
                    fields: Dict[str, str] = {}
                    for raw in res:
                        line = raw.decode("utf-8").rstrip("\r\n")
                        if not line:
                            if "data" in fields:
                                event = json.loads(fields["data"])
                                last = event["seq"]
                                yield event
                            fields = {}
                        elif not line.startswith(":") and ": " in line:
                            k, v = line.split(": ", 1)
                            fields[k] = v
            except urllib.error.HTTPError as err:
                if err.code in (400, 401, 404):
                    raise BrickopsError(err.code, "stream_refused", err.read().decode("utf-8", "replace")[:200]) from None
            except (urllib.error.URLError, socket.timeout, ConnectionError, OSError):
                pass
            time.sleep(delay)
            delay = min(delay * 2, 30)

    def on(self, *types: str) -> Callable[[Callable[[Dict[str, Any]], Any]], Callable[[Dict[str, Any]], Any]]:
        """Décorateur : @bot.on("report.new", "ban") puis bot.run(). Sans type : tous les événements."""

        def register(fn: Callable[[Dict[str, Any]], Any]):
            self._handlers.append((types, fn))
            return fn

        return register

    def run(self) -> None:
        """Écoute les événements et appelle les fonctions décorées par @bot.on. Une erreur dans l'une n'arrête pas le script."""
        wanted = sorted({t for types, _ in self._handlers for t in types}) if all(types for types, _ in self._handlers) else None
        print(f"[{self.name}] à l'écoute de {', '.join(wanted) if wanted else 'tous les événements'}", flush=True)
        try:
            self._dispatch(wanted)
        except KeyboardInterrupt:
            print(f"[{self.name}] arrêté", flush=True)

    def _dispatch(self, wanted: Optional[List[str]]) -> None:
        for event in self.events(types=wanted):
            for types, fn in self._handlers:
                if types and not any(event["type"] == t or (t.endswith(".*") and event["type"].startswith(t[:-1])) for t in types):
                    continue
                try:
                    fn(event)
                except BrickopsError as err:
                    print(f"[{self.name}] {event['type']} : {err}", flush=True)
                except Exception as err:  # noqa: BLE001 : un gestionnaire en panne ne doit pas couper l'écoute
                    print(f"[{self.name}] {event['type']} : {type(err).__name__}: {err}", flush=True)
