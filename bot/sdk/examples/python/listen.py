"""
Affiche en direct tout ce qui se passe : actions des admins, signalements, erreurs du jeu, serveurs qui démarrent, joueurs en ligne.

    python3 listen.py
"""

import os
import sys
import time

# Le SDK : à côté des exemples, ou dans l'installation du serveur (quand le script a été copié par « brickops enable »).
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python"), "/opt/brickops/bot/sdk/python"]
from brickops import Brickops  # noqa: E402

bot = Brickops(name="listen")
print("Listening… (Ctrl+C to stop)", flush=True)
try:
    for event in bot.events():
        at = time.strftime("%H:%M:%S", time.localtime(event["at"] / 1000))
        print(f"{at}  {event['type']:<14} {event['data']}", flush=True)
except KeyboardInterrupt:
    pass
