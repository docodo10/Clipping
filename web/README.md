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

Le design suit une référence fournie par capture (site d'un autre bot Discord) : fond bleu nuit avec lueurs
latérales et faisceaux diagonaux, bandeau d'annonce en dégradé, mots-clés en bleu dans les titres, sections
alternées avec une carte entourée de tuiles flottantes, rangée de cartes, bandeau bleu plein avant le pied de page.
Seuls la structure et le style sont repris : ni sa marque, ni ses logos, ni ses images, ni son témoignage,
ni son chiffre d'audience.

- **Couleurs** : fond `#05060c`, bleu `#0668e6` (boutons et bandeau), bouton secondaire violet sombre,
  cartes `#17171d`. Tout est vérifié pour le contraste AA.
- **Typographie** : Inter (celle de la référence) et Geist Mono pour les commandes et les chiffres.
- **Héros** : le titre porte les logos Roblox et Discord (tracés du paquet `simple-icons`, CC0) ; à droite, l'orbe
  du bot et deux cartes flottantes jouent la démo : la commande se tape dans le salon, le code passe à « Active »
  dans le panneau du jeu et le compteur monte. Vérifier les règles d'usage des deux marques avant la mise en ligne :
  https://discord.com/branding et https://en.help.roblox.com/hc/en-us/articles/115001708126
- **Carte sous le héros** : la référence y met un chiffre d'audience et des logos de serveurs. Ici, elle présente
  les quatre fonctions, sans aucun chiffre inventé. La vraie preuve sociale reste masquée (voir plus bas).
- **Animations** : entrée du héros, apparition des sections au défilement, tuiles flottantes, lueur des cartes sous
  le pointeur, survol des boutons, ouverture douce de la FAQ. Avec `prefers-reduced-motion`, tout est coupé et la
  démo affiche son état final. Sans JavaScript, tout le contenu reste visible.
- **Images de partage** : générées avec les mêmes polices (`src/assets/*.ttf`, licence OFL).

## Structure

```
src/app/(en)/…, src/app/(fr)/fr/…   pages, métadonnées et image Open Graph par langue
src/app/globals.css                 couleurs, boutons, cartes, fond et animations
src/components/                     sections de la page (Hero, Strip, FeatureSection, HowItWorks, Pricing…)
src/components/HeroDemo.tsx         la démo animée (commande tapée → code actif → compteur)
src/components/FeatureMocks.tsx     cartes d'exemple des 4 fonctions (données marquées « Example »)
src/components/Effects.tsx          apparition au défilement, lueur des cartes, lien de navigation actif
src/components/brand-marks.tsx      logos Roblox et Discord du titre
src/assets/                         polices des images de partage (Inter, Geist Mono)
src/content/en.ts, fr.ts            tous les textes
src/content/social-proof.ts         preuve sociale : vide, donc section masquée
```

## Preuve sociale

`src/content/social-proof.ts` est vide : la carte de preuve sociale sous le héros n'est pas rendue. N'y ajouter que des
studios réels, avec leur accord.

## À valider avant la mise en ligne

- Nom de marque (`SITE_NAME`).
- Contenu des offres Pro, Studio et Sur mesure : le brief ne donne que « Free = 1 jeu + stats » et « Studio = bot au
  nom du studio ». La répartition codes / événements / modération dans Pro est une hypothèse.
- Facturation (« Billed monthly ») et mention « before tax ».
- Les deux commandes affichées viennent du brief ; aucune syntaxe n'est inventée pour les stats ni les bans.
- Les chiffres des maquettes (128 utilisations, 1 204 joueurs…) sont des exemples d'interface, signalés « Demo » ou « Example ».
- Conditions et politique de confidentialité : gabarits à compléter et à faire relire par un juriste.
