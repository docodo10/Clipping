# Brickops — site vitrine

Site du bot Discord qui pilote un jeu Roblox. Next.js 16 (App Router), TypeScript, Tailwind CSS 4.
Le nom « Brickops » est provisoire : il est défini une seule fois dans `src/lib/site.ts`.

## Lancer

```bash
cd web
npm install
cp .env.example .env.local   # puis remplir les valeurs
npm run dev                  # http://localhost:3000
npm run build && npm start   # version de production
```

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_DISCORD_INVITE_URL` | Lien de tous les boutons « Add to Discord ». Sans valeur, ils pointent vers `#add-to-discord`. |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique, pour l'URL canonique, `hreflang`, Open Graph et le sitemap. |
| `NEXT_PUBLIC_CONTACT_URL` | Lien « Contact us » des offres Studio et Sur mesure (`mailto:` ou formulaire). |

## Pages

- `/` (anglais, langue par défaut) et `/fr` : accueil.
- `/terms`, `/privacy`, `/fr/terms`, `/fr/privacy` : gabarits juridiques marqués « à faire relire ».
- Le sélecteur de langue (en-tête, menu mobile, pied de page) mène à la même page dans l'autre langue.

Chaque langue a sa mise en page racine (`src/app/(en)` et `src/app/(fr)`) pour que `<html lang>` soit juste sans redirection.

## Design

La mise en page reprend la grille et les mesures de linear.app (conteneur 1344 px + 46 px, marges 32 px, tailles
et interlignages des titres), relevées en novembre 2026. Aucun fichier, texte, logo ni illustration de Linear n'est
repris. Après l'audit, l'identité a été rendue au produit (direction B) :

- **Typographie** : Archivo (titres légèrement élargis, texte en chasse normale) et Geist Mono pour les commandes.
- **Formes** : coins carrés de brique (4 px pour les boutons, 6 px pour les fenêtres), plus de pilules.
- **Couleur** : vert « plaque de base » `#4fbf73` en aplat, avec une grille discrète de 24 px derrière la démo
  du héros ; même vert pour le bouton principal. Pas de dégradé ni de halo.
- **Titre du héros** : les logos Roblox et Discord remplacent les deux noms (tracés officiels du paquet
  `simple-icons`, CC0). Ils désignent les plateformes, ils ne sont pas l'identité du site. Le nom reste lisible par
  les lecteurs d'écran. Vérifier les règles d'usage avant la mise en ligne :
  https://discord.com/branding et https://en.help.roblox.com/hc/en-us/articles/115001708126
- **Rythme** : sections de fonctions alternées (empilée, deux colonnes, deux colonnes inversées, empilée), fenêtres
  à plat sans ombre commune, plus de libellés en capitales, étapes numérotées dans des briques.
- **Accessibilité** : `#62666d` de Linear remplacé par `#7c8189` (contraste AA) ; focus en contour blanc de 2 px.
- **Animation** : seule la démo du héros bouge ; `prefers-reduced-motion` affiche son état final.
- **Images de partage** : générées avec les mêmes polices (`src/assets/*.ttf`, licence OFL).

## Structure

```
src/app/(en)/…, src/app/(fr)/fr/…   pages, métadonnées et image Open Graph par langue
src/app/globals.css                 jetons de design et classes de base
src/components/                     sections de la page (Hero, Statement, FeatureSection, Pricing…)
src/components/HeroDemo.tsx         la seule animation (commande tapée → code actif → compteur)
src/components/mocks/               maquettes des 4 fonctions (données d'exemple, marquées « Example »)
src/components/IsoFigures.tsx       figures isométriques calculées en SVG
src/components/brand-marks.tsx      logos Roblox et Discord du titre
src/assets/                         polices des images de partage (Archivo, Geist Mono)
src/content/en.ts, fr.ts            tous les textes
src/content/social-proof.ts         preuve sociale : vide, donc section masquée
```

## Preuve sociale

`src/content/social-proof.ts` est vide : la rangée de logos sous le héros n'est pas rendue. N'y ajouter que des
studios réels, avec leur accord.

## À valider avant la mise en ligne

- Nom de marque (`SITE_NAME`).
- Contenu des offres Pro, Studio et Sur mesure : le brief ne donne que « Free = 1 jeu + stats » et « Studio = bot au
  nom du studio ». La répartition codes / événements / modération dans Pro est une hypothèse.
- Facturation (« Billed monthly ») et mention « before tax ».
- Les deux commandes affichées viennent du brief ; aucune syntaxe n'est inventée pour les stats ni les bans.
- Les chiffres des maquettes (128 utilisations, 1 204 joueurs…) sont des exemples d'interface, signalés « Demo » ou « Example ».
- Conditions et politique de confidentialité : gabarits à compléter et à faire relire par un juriste.
