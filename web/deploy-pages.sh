#!/usr/bin/env bash
# Publie le site sur GitHub Pages : construit out/ puis le copie dans le dossier brickops/ de la branche gh-pages.
# Le reste de gh-pages (l'autre site, à la racine) n'est pas touché.
set -euo pipefail
cd "$(dirname "$0")"
BASE=/Clipping/brickops
rm -rf out
NEXT_PUBLIC_BASE_PATH=$BASE NEXT_PUBLIC_SITE_URL="https://docodo10.github.io$BASE" npx next build
git fetch -q origin gh-pages
TMP=$(mktemp -d)
git worktree add -q --detach "$TMP" origin/gh-pages
rm -rf "$TMP/brickops"
cp -r out "$TMP/brickops"
git -C "$TMP" add -A brickops
git -C "$TMP" commit -q -m "Publish the Brickops site" || echo "Rien de nouveau à publier."
git -C "$TMP" push -q origin HEAD:gh-pages
git worktree remove --force "$TMP"
echo "En ligne (après une minute) : https://docodo10.github.io$BASE/"
