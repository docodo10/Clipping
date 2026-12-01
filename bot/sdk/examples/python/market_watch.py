"""
Veille des jeux concurrents. Toutes les 10 minutes, le nombre de joueurs de votre jeu et des jeux que vous suivez
(API publique de Roblox), gardé sur le disque dans market.db (SQLite, à côté du script). Chaque semaine, un comparatif
dans game-ops : moyenne et pic de joueurs, évolution sur une semaine, visites gagnées. Quand un jeu suivi publie
une mise à jour, le staff est prévenu.

    python3 market_watch.py             # tourne en continu
    python3 market_watch.py --report    # envoie le comparatif tout de suite et s'arrête

Les relevés ne peuvent pas être refaits après coup : plus le script tourne longtemps, plus le comparatif est riche.
"""

import datetime as dt
import json
import os
import re
import sqlite3
import sys
import time
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

# Le SDK : à côté des exemples, ou dans l'installation du serveur (quand le script a été copié par « brickops enable »).
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python"), "/opt/brickops/bot/sdk/python"]
from brickops import Brickops, BrickopsError  # noqa: E402

# Réglages
GAMES = [
    # Liens des jeux à suivre (ou identifiants de lieu), par exemple :
    # "https://www.roblox.com/games/4924922222/Brookhaven-RP",
]
INTERVAL_MIN = 10
REPORT_DAY = "monday"
REPORT_AT = "09:00"
TIMEZONE = "UTC"  # par exemple « America/Montreal » ou « Europe/Paris »
UPDATE_ALERTS = True
DB = Path(__file__).with_name("market.db")

DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
WEEK = 7 * 86_400

bot = Brickops(name="market-watch")
db = sqlite3.connect(DB)
db.executescript(
    """
    CREATE TABLE IF NOT EXISTS games (universe INTEGER PRIMARY KEY, place INTEGER, name TEXT, mine INTEGER DEFAULT 0, updated TEXT);
    CREATE TABLE IF NOT EXISTS samples (universe INTEGER, at INTEGER, playing INTEGER, visits INTEGER, favorites INTEGER);
    CREATE INDEX IF NOT EXISTS samples_by_game ON samples (universe, at);
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
    """
)


def roblox(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "brickops-market-watch/1.0", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as res:
        return json.loads(res.read())


def place_id(entry: str) -> int:
    m = re.search(r"/games/(\d+)", entry) or re.fullmatch(r"\s*(\d+)\s*", entry)
    if not m:
        raise ValueError(f"Not a game link or place ID: {entry!r}")
    return int(m.group(1))


def track():
    """Jeux suivis : ceux de GAMES, plus le vôtre (lu dans le bot). Le lieu n'est converti en expérience qu'une fois."""
    known = {row[0] for row in db.execute("SELECT place FROM games")}
    for entry in GAMES:
        try:
            place = place_id(entry)
            if place not in known:
                universe = roblox(f"https://apis.roblox.com/universes/v1/places/{place}/universe")["universeId"]
                db.execute("INSERT OR IGNORE INTO games (universe, place) VALUES (?, ?)", (universe, place))
        except (OSError, ValueError, KeyError) as err:
            # Un jeu introuvable (ou Roblox qui demande de ralentir) n'empêche pas de relever les autres : on réessaie au tour suivant.
            print(f"{entry}: {err}", flush=True)
    try:
        game = bot.overview()["guild"]["game"]
        if game:
            db.execute("INSERT OR IGNORE INTO games (universe) VALUES (?)", (int(game["universeId"]),))
            db.execute("UPDATE games SET mine = (universe = ?)", (int(game["universeId"]),))
    except BrickopsError as err:
        print(f"Bot unreachable, your game is not tracked this round: {err}", flush=True)
    db.commit()


def sample():
    universes = [row[0] for row in db.execute("SELECT universe FROM games")]
    now = int(time.time())
    for i in range(0, len(universes), 50):
        batch = ",".join(map(str, universes[i : i + 50]))
        for g in roblox(f"https://games.roblox.com/v1/games?universeIds={batch}")["data"]:
            old = db.execute("SELECT name, updated, mine FROM games WHERE universe = ?", (g["id"],)).fetchone()
            if UPDATE_ALERTS and old and old[1] and g.get("updated") and g["updated"] != old[1] and not old[2]:
                bot.message(f"**{g['name']}** just published an update ({g['playing']:,} players online).")
            db.execute("UPDATE games SET name = ?, place = ?, updated = ? WHERE universe = ?", (g["name"], g["rootPlaceId"], g.get("updated"), g["id"]))
            db.execute(
                "INSERT INTO samples VALUES (?, ?, ?, ?, ?)",
                (g["id"], now, g["playing"], g.get("visits", 0), g.get("favoritedCount", 0)),
            )
    # Un an d'historique suffit.
    db.execute("DELETE FROM samples WHERE at < ?", (now - 400 * 86_400,))
    db.commit()


def week(universe: int, start: int, end: int):
    row = db.execute(
        "SELECT AVG(playing), MAX(playing), MAX(visits) - MIN(visits), COUNT(*) FROM samples WHERE universe = ? AND at >= ? AND at < ?",
        (universe, start, end),
    ).fetchone()
    return {"avg": row[0] or 0, "peak": row[1] or 0, "visits": row[2] or 0, "n": row[3]}


def report() -> str:
    now = int(time.time())
    rows = []
    for universe, name, mine in db.execute("SELECT universe, name, mine FROM games"):
        this, last = week(universe, now - WEEK, now), week(universe, now - 2 * WEEK, now - WEEK)
        if this["n"]:
            change = f"{(this['avg'] - last['avg']) / last['avg'] * 100:+.0f}%" if last["n"] and last["avg"] else "new"
            rows.append((this["avg"], name or str(universe), mine, this, change))
    if not rows:
        return "**Market watch**\nNo data yet: the first report comes after a few hours of tracking."
    rows.sort(key=lambda r: -r[0])
    lines = ["**Market watch** · last 7 days"]
    for rank, (_, name, mine, w, change) in enumerate(rows, 1):
        you = " (you)" if mine else ""
        lines.append(f"{rank}. **{name}**{you} · avg {w['avg']:,.0f} · peak {w['peak']:,} · {change} · +{w['visits']:,} visits")
    return "\n".join(lines)


def report_due(now: dt.datetime) -> bool:
    h, m = map(int, REPORT_AT.split(":"))
    slot = (now - dt.timedelta(days=(now.weekday() - DAYS.index(REPORT_DAY)) % 7)).replace(hour=h, minute=m, second=0, microsecond=0)
    if slot > now:
        slot -= dt.timedelta(days=7)
    row = db.execute("SELECT value FROM meta WHERE key = 'last_report'").fetchone()
    return not row or float(row[0]) < slot.timestamp()


def mark_reported():
    db.execute("INSERT OR REPLACE INTO meta VALUES ('last_report', ?)", (str(time.time()),))
    db.commit()


if "--report" in sys.argv:
    bot.message(report())
    sys.exit(0)

if not GAMES:
    print("No competitor in GAMES yet: only your game is tracked. Add game links at the top of this file.", flush=True)
zone = ZoneInfo(TIMEZONE)
# Pas de comparatif au premier lancement : il faut d'abord des relevés.
if not db.execute("SELECT 1 FROM meta WHERE key = 'last_report'").fetchone():
    mark_reported()
try:
    while True:
        try:
            track()
            sample()
            if report_due(dt.datetime.now(zone)):
                bot.message(report())
                mark_reported()
        except (OSError, ValueError, KeyError, BrickopsError) as err:
            print(f"Round skipped: {err}", flush=True)
        time.sleep(INTERVAL_MIN * 60)
except KeyboardInterrupt:
    pass
