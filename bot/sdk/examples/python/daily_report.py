"""
Rapport du jour dans le salon game-ops : joueurs (maintenant, pic du jour, record), serveurs, codes actifs, événements à venir,
erreurs du jeu. Tous les jours à REPORT_AT, dans le fuseau TIMEZONE.

    python3 daily_report.py          # tourne en continu
    python3 daily_report.py --now    # envoie le rapport tout de suite et s'arrête
"""

import datetime as dt
import os
import sys
import time
from zoneinfo import ZoneInfo

# Le SDK : à côté des exemples, ou dans l'installation du serveur (quand le script a été copié par « brickops enable »).
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python"), "/opt/brickops/bot/sdk/python"]
from brickops import Brickops, BrickopsError  # noqa: E402

# Réglages
REPORT_AT = "20:00"
TIMEZONE = "UTC"  # par exemple « America/Montreal » ou « Europe/Paris »

bot = Brickops(name="daily-report")


def report() -> str:
    o = bot.overview()
    s = o["stats"] or {}
    servers = o["servers"]
    lines = ["**Daily report**"]
    if s:
        lines.append(f"Players online: **{s['online']:,}** · peak today {s['peakToday']:,} · record {s['record']:,}")
    lines.append(f"Game servers: {len(servers['list'])}" + (f" ({servers['outdated']} outdated)" if servers["outdated"] else ""))
    codes = sorted(o["codes"], key=lambda c: -c["uses"])
    lines.append("Active codes: " + (", ".join(f"`{c['code']}` {c['uses']:,} uses" for c in codes[:6]) if codes else "none"))
    events = sorted(o["events"], key=lambda e: e["startsAt"])
    lines.append("Next events: " + (", ".join(f"{e['name']} <t:{e['startsAt'] // 1000}:R>" for e in events[:4]) if events else "none"))
    errors = bot.errors()
    if errors:
        top = errors[0]
        lines.append(f"Game errors: {len(errors)} kinds · most recent: `{top['text'][:80]}` ×{top['count']:,}")
    return "\n".join(lines)


def next_run(now: dt.datetime) -> dt.datetime:
    h, m = map(int, REPORT_AT.split(":"))
    at = now.replace(hour=h, minute=m, second=0, microsecond=0)
    return at if at > now else at + dt.timedelta(days=1)


if "--now" in sys.argv:
    bot.message(report())
    sys.exit(0)

zone = ZoneInfo(TIMEZONE)
try:
    while True:
        at = next_run(dt.datetime.now(zone))
        print(f"Next report: {at:%Y-%m-%d %H:%M %Z}", flush=True)
        time.sleep(max(1, (at - dt.datetime.now(zone)).total_seconds()))
        try:
            bot.message(report())
        except BrickopsError as err:
            print(f"Report not sent: {err}", flush=True)
            time.sleep(60)
except KeyboardInterrupt:
    pass
