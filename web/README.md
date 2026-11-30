# Brickops — site vitrine

Site du bot Discord qui pilote un jeu Roblox. Next.js 16 (App Router), TypeScript, sans Tailwind à la compilation :
la feuille de style vient du template fourni, telle quelle.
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
| `NEXT_PUBLIC_CONTACT_URL` | Lien « Contact us » (menu des boutons, offre Sur mesure, pied de page). |

## Pages

- `/` (anglais, langue par défaut) et `/fr` : accueil.
- `/pricing` et `/fr/pricing` : offres et FAQ.
- `/terms`, `/privacy`, `/fr/terms`, `/fr/privacy` : gabarits juridiques marqués « à faire relire ».

Chaque langue a sa mise en page racine (`src/app/(en)` et `src/app/(fr)`) pour que `<html lang>` soit juste sans redirection.
La démo et les noms de commandes restent en anglais sur la version française, comme le bot.

## Le template et ce qui a été ajouté

Le site est construit sur le template fourni (copie statique de aside.com, Next.js + Tailwind 4 compilé).

- **Repris tel quel** : la feuille de style compilée (`public/template/aside.css`, identique octet pour octet) et les
  chaînes de classes du balisage : hero en carte arrondie, barre collante qui apparaît au défilement, intro en deux
  colonnes, cellules bordées, rangées de cartes qui défilent au doigt, onglets avec indicateur, panneaux superposés,
  section en deux parties avec panneau sombre, page de tarifs, bandeau final, pied de page.
  Les chaînes longues (boutons, onglets) sont extraites automatiquement dans `src/components/template/classes.ts`.
- **Ajouté** (`src/app/site.css`, classes `bx-…`) : couleurs du logo appliquées aux variables du template, ciel du
  hero et nuages en dégradés, démo Discord animée, nuage d'icônes, illustrations des cartes, apparitions au défilement,
  menus, FAQ en accordéon.
- **Laissé de côté** : la police propriétaire du template (remplacée par Inter, axe optique), ses images (ciel, icônes
  d'apps, bannière), ses logos, son code JavaScript, ses chiffres et les traceurs du dossier `ext/`.

Une classe utilisée dans un composant doit exister dans `aside.css` ou `site.css` : sinon elle n'a aucun effet.

## Design

- **Couleurs** du logo : cyan `#00C8FF`, bleu `#3D6CFF`, violet `#5A33FB`, marine `#0B0D1F` (texte et boutons).
  Le bleu des liens est `#3A4FF5` (contraste AA sur blanc).
- **Polices** : Geist (texte), Geist Mono (commandes), Inter (titres).
- **Logo** : `public/brand/lockup.png` (icône sur sa tuile marine + mot en marine), généré depuis le logo fourni.
- **Icônes** : Streamline Core Solid (CC BY 4.0), les mêmes que les emojis du bot ; mention dans le pied de page.
- **Animations** (transform et opacité seulement) : entrée du hero, démo en boucle (commande tapée, carte du bot,
  code actif dans tous les serveurs, compteur), nuages qui dérivent, apparitions au défilement, lettres une à une,
  onglets, prix, FAQ. Les boucles s'arrêtent hors écran. Avec `prefers-reduced-motion`, tout s'arrête et la démo
  affiche son état final. Sans JavaScript, tout le contenu reste visible.
- **Images de partage** : générées avec Inter et Geist Mono (`src/assets/*.ttf`, licence OFL), sans logo tiers.

## Structure

```
public/template/aside.css            feuille du template (ne pas modifier)
src/app/site.css                     ajouts : couleurs du logo, illustrations, animations
src/components/template/             classes, pictos et blocs de mise en page du template
src/components/HomePage.tsx          sections de l'accueil
src/components/HeroDemo.tsx          démo animée du hero
src/components/Illustrations.tsx     illustrations des cartes
src/components/PricingPage.tsx       page des tarifs
src/content/en.ts, fr.ts             tous les textes
```

## À valider avant la mise en ligne

- Nom de marque (`SITE_NAME`) et lien d'invitation (`NEXT_PUBLIC_DISCORD_INVITE_URL`).
- Contenu des offres Pro, Studio et Sur mesure : la répartition codes / événements / modération dans Pro est une hypothèse.
- Les chiffres et pseudos des maquettes (128 utilisations, 1 204 joueurs, Speedy_8…) sont des exemples d'interface.
- Conditions et politique de confidentialité : gabarits à compléter et à faire relire par un juriste.
