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
npm run build                # site statique complet dans out/
./deploy-pages.sh            # publie out/ sur GitHub Pages (dossier brickops/ de la branche gh-pages)
```

En ligne : https://docodo10.github.io/Clipping/brickops/ (la racine de gh-pages garde l'autre site).

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_DISCORD_INVITE_URL` | Lien des boutons « Add to Discord ». Par défaut : l'invitation du bot (application 1577030864968089620). |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique, sous-dossier compris, pour l'URL canonique, `hreflang`, Open Graph et le sitemap. |
| `NEXT_PUBLIC_BASE_PATH` | Sous-dossier où le site est servi (`/Clipping/brickops` sur GitHub Pages). Vide à la racine d'un domaine. |
| `NEXT_PUBLIC_CONTACT_URL` | Lien « Contact us ». Sans valeur, les liens de contact sont masqués. |

## Pages

- `/` (anglais, langue par défaut) et `/fr` : accueil.
- `/pricing` et `/fr/pricing` : offres et FAQ.
- `/terms`, `/privacy`, `/fr/terms`, `/fr/privacy` : gabarits juridiques marqués « à faire relire ».

Chaque langue a sa mise en page racine (`src/app/(en)` et `src/app/(fr)`) pour que `<html lang>` soit juste sans redirection.
La démo et les noms de commandes restent en anglais sur la version française, comme le bot.

## Le template et ce qui a été ajouté

Le site est construit sur le template fourni (copie statique de aside.com, Next.js + Tailwind 4 compilé).

- **Repris tel quel** : la feuille de style compilée (`public/template/aside.css`, identique octet pour octet), la feuille
  des polices et ses fichiers (`public/template/css/fonts.css`, `public/template/media/`), le ciel du hero
  (`public/template/background.webp`), l'image du bandeau final (`public/images/bg-banner.png`, lue par `aside.css`) et les
  chaînes de classes du balisage : hero en carte arrondie, barre collante qui apparaît au défilement, intro en deux
  colonnes, cellules bordées, rangées de cartes qui défilent au doigt, onglets avec indicateur, panneaux superposés,
  section en deux parties avec panneau sombre, page de tarifs, bandeau final, pied de page, et la fenêtre de navigateur
  en verre du hero, qui sert de cadre à la démo Discord.
  Les chaînes longues (boutons, onglets) sont extraites automatiquement dans `src/components/template/classes.ts`.
- **Ajouté** (`src/app/site.css`, classes `bx-…`) : bleu du logo pour les liens de section, conversation animée
  dans la fenêtre, nuage d'icônes, illustrations des cartes, apparitions au défilement, menus, FAQ en accordéon.
- **Laissé de côté** : les icônes d'apps et les logos du template, son code JavaScript, ses chiffres et les traceurs du
  dossier `ext/`.
- **À régler avant la mise en ligne** : la police d'affichage (AsideDisplay), le ciel du hero et l'image du bandeau
  appartiennent à Aside. Il faut une licence pour les publier, ou les remplacer.

Une classe utilisée dans un composant doit exister dans `aside.css` ou `site.css` : sinon elle n'a aucun effet.

## Design

- **Couleurs** : le noir du template pour le texte et les boutons ; le bleu du logo (`#3A4FF5`, contraste AA sur blanc)
  pour les liens de section ; les couleurs du logo (cyan `#00C8FF`, bleu `#3D6CFF`, violet `#5A33FB`) dans quelques
  illustrations.
- **Polices** : celles du template (AsideDisplay pour les titres, Geist, Geist Mono).
- **Logo** : `public/brand/lockup.png` (icône sans fond, yeux remplis en noir, mot en noir), généré depuis le logo fourni.
- **Boutons** « Add to Discord » : noirs, avec le logo Discord (tracé simple-icons, CC0).
- **Icônes** : Streamline Core Solid (CC BY 4.0), les mêmes que les emojis du bot ; mention dans le pied de page.
- **Animations** (transform et opacité seulement) : entrée du hero, démo en boucle (commande tapée, carte du bot,
  compteur d'utilisations, point non lu sur #announcements), apparitions au défilement, lettres une à une,
  onglets, prix, FAQ. Les boucles s'arrêtent hors écran. Avec `prefers-reduced-motion`, tout s'arrête et la démo
  affiche son état final. Sans JavaScript, tout le contenu reste visible.
- **Images de partage** : `public/og/en.png` et `fr.png`, générées une fois avec `next/og` (voir l'historique git pour les refaire).

## Structure

```
public/template/                     feuilles, polices et ciel du template (ne pas modifier)
public/images/bg-banner.png          image du bandeau final du template
src/app/site.css                     ajouts : couleurs du logo, illustrations, animations
src/components/template/             classes, pictos et blocs de mise en page du template
src/components/HomePage.tsx          sections de l'accueil
src/components/HeroDemo.tsx          démo animée du hero, dans la fenêtre du template
src/components/Illustrations.tsx     illustrations des cartes
src/components/PricingPage.tsx       page des tarifs
src/content/en.ts, fr.ts             tous les textes
```

## À valider avant la mise en ligne

- Nom de marque (`SITE_NAME`) et lien d'invitation (`NEXT_PUBLIC_DISCORD_INVITE_URL`).
- Contenu des offres Pro, Studio et Sur mesure : la répartition codes / événements / modération dans Pro est une hypothèse.
- Les chiffres et pseudos des maquettes (128 utilisations, 1 204 joueurs, Speedy_8…) sont des exemples d'interface.
- Conditions et politique de confidentialité : gabarits à compléter et à faire relire par un juriste.
