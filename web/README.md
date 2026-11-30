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

Clone de la mise en page de linear.app, demandé explicitement. Les valeurs (couleurs, tailles, interlignage,
interlettrage, largeur du conteneur 1344 px + 46 px, marges 32 px, rayons, ombres des boutons) ont été
**mesurées** sur le site en novembre 2026 et réécrites dans `src/app/globals.css`. Aucun fichier, texte,
logo ni illustration de Linear n'est repris : les figures isométriques, les maquettes d'interface et la marque
sont dessinées pour ce produit.

Correspondance des sections : héros + cadre d'application → démo Discord/jeu ; phrase en deux tons + 3 figures →
promesse ; 4 sections Intake/Plan/AI/Build → codes, événements, stats, modération ; changelog → « How it works » ;
page Pricing de Linear → tarifs ; liste « Features + » → FAQ.

Écarts volontaires par rapport à Linear :

- `#62666d` (gris quaternaire, contraste 3,45:1) remplacé par `#7c8189` (5,08:1) pour tenir le niveau AA.
- Berkeley Mono (payante) remplacée par Geist Mono ; Inter avec l'axe `opsz` comme Linear.
- Pas de violet (accent et anneau de focus de Linear) : le focus est un contour blanc de 2 px.
- Pas de flèches après les liens ; « Learn more » remplacé par l'exemple de commande.
- Aucune animation d'apparition : seule la démo du héros bouge, et `prefers-reduced-motion` affiche son état final.

## Structure

```
src/app/(en)/…, src/app/(fr)/fr/…   pages, métadonnées et image Open Graph par langue
src/app/globals.css                 jetons de design et classes de base
src/components/                     sections de la page (Hero, Statement, FeatureSection, Pricing…)
src/components/HeroDemo.tsx         la seule animation (commande tapée → code actif → compteur)
src/components/mocks/               maquettes des 4 fonctions (données d'exemple, marquées « Example »)
src/components/IsoFigures.tsx       figures isométriques calculées en SVG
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
