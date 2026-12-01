"""
Paliers de joueurs : quand le jeu dépasse 100, 250, 500… joueurs en ligne, un code promo est créé pour fêter ça,
annoncé aux joueurs, et le staff est prévenu dans game-ops. Chaque palier n'est fêté qu'une fois
(mémorisé dans milestones.json, à côté du script). Au premier lancement, les paliers déjà dépassés sont ignorés.

    python3 milestones.py
"""

import json
import os
import sys
from pathlib import Path

# Le SDK : à côté des exemples, ou dans l'installation du serveur (quand le script a été copié par « brickops enable »).
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python"), "/opt/brickops/bot/sdk/python"]
from brickops import Brickops  # noqa: E402

# Réglages
MILESTONES = [100, 250, 500, 1000, 2500, 5000, 10000]
REWARD = "250 coins"
DURATION = "1d"
STATE = Path(__file__).with_name("milestones.json")

bot = Brickops(name="milestones")
done = set(json.loads(STATE.read_text())) if STATE.exists() else None


def remember():
    STATE.write_text(json.dumps(sorted(done)))


@bot.on("players")
def check(event):
    global done
    online = event["data"]["online"]
    if done is None:
        done = {m for m in MILESTONES if online >= m}
        remember()
        return
    for m in MILESTONES:
        if online >= m and m not in done:
            code = f"PLAYERS{m}"
            bot.create_code(code, REWARD, duration=DURATION)
            bot.message(f"**{online:,} players online.** New milestone: code `{code}` is live for {DURATION} ({REWARD}).")
            done.add(m)
            remember()
            print(f"Milestone {m}: code {code} created", flush=True)


bot.run()
