# WantedClips — site vitrine

Landing page statique d'un clipper IA pour GTA 6, construite **sur le code des deux sites fournis** :

- **Opus** (page `clips-generator`) : squelette de la page — barre d'annonce, navbar, hero avec la boîte à lien, carrousel de démo, bandeau défilant, cartes « modèles IA », cartes de fonctionnalités, FAQ, CTA final et footer. Le balisage, les classes et la feuille de style Webflow sont repris tels quels.
- **Restream** (page `lp/clips`) : sections « Fonctionnement » et « Éditeur », insérées dans `#wb-main` avec leurs deux feuilles de style d'origine (elles sont déjà isolées sous cet identifiant).

Seul le contenu change : textes, visuels GTA 6, marque.

## Voir le site en local

```bash
python3 -m http.server 4173
# puis ouvrir http://localhost:4173
```

Un serveur est nécessaire (polices et vidéos ne se chargent pas en `file://`). Pour la mise en ligne, n'importe quel hébergement statique convient : envoyer le dossier tel quel.

## Site en ligne

Le site est publié avec GitHub Pages depuis la branche `gh-pages` : https://docodo10.github.io/Clipping/

Cette branche ne contient que les fichiers du site (`index.html`, `assets/`, `favicon.svg`, `.nojekyll`). Pour publier une mise à jour, reporter ces fichiers sur `gh-pages` et pousser :

```bash
git checkout gh-pages
git checkout claude/lucid-meitner-rb9ott -- index.html assets favicon.svg .nojekyll
git commit -m "Update site" && git push origin gh-pages
```

Le fichier `.nojekyll` est indispensable : sans lui, GitHub Pages ignore le dossier `assets/restream/_next/`.

## Structure

```
index.html                 la page (texte français, attributs data-i18n)
assets/opus/               fichiers d'origine d'Opus : CSS Webflow, police Geist, Swiper, vidéo de fond du CTA
assets/restream/           fichiers d'origine de Restream : 2 CSS, polices, icônes des fonctionnalités
assets/css/site.css        liaison uniquement : ce que les sites faisaient en JavaScript + la fenêtre d'accès anticipé
assets/js/main.js          comportement : carrousels, FAQ, menu mobile, boîte à lien, langue
assets/js/strings.js       textes anglais
assets/media/fr|en/        visuels GTA placés dans les emplacements d'origine (images + boucles vidéo)
assets/media/moment-*.webp vignettes du bandeau défilant
tools/illustrations/       source des visuels (voir plus bas)
```

Les feuilles de style d'Opus et de Restream ne sont pas modifiées. Tout ajustement va dans `assets/css/site.css`.

## Brancher la boîte à lien

En haut de `assets/js/main.js` :

```js
const CONFIG = {
  appUrl: '',            // quand l'app existe : redirige vers `${appUrl}?source=<lien collé>`
  waitlistEndpoint: '',  // en attendant : reçoit { email, source, lang } en POST JSON
};
```

Tant que les deux sont vides, la page est en mode démo : rien n'est envoyé nulle part et la fenêtre d'accès anticipé l'indique au visiteur.

## Langues

Le français est dans `index.html`, l'anglais dans `assets/js/strings.js` (mêmes clés `data-i18n`). La langue suit celle du navigateur ; `?lang=fr` ou `?lang=en` la force, et le sélecteur du footer mémorise le choix. Les visuels contenant du texte existent dans les deux langues (`assets/media/fr` et `assets/media/en`).

## Refaire les visuels

Les illustrations (slides du carrousel, cartes, schéma « Fonctionnement », capture de l'éditeur) sont des maquettes HTML rendues en images et en vidéos aux dimensions exactes des emplacements d'origine.

```bash
# 1. remplacer les images de tools/illustrations/img et tools/illustrations/clips par tes captures
# 2. servir le dossier, puis lancer le rendu (Node + Playwright + ffmpeg)
python3 -m http.server 4190 --directory tools/illustrations &
node tools/illustrations/render.js assets/media/fr fr
node tools/illustrations/render.js assets/media/en en
```

## Ce qui a été retiré du code d'origine

- Les scripts de suivi et widgets tiers (Google Tag Manager, HubSpot, Clarity, Intercom, Cookiebot, pixels publicitaires) : ils enverraient les données des visiteurs vers les comptes des sites d'origine.
- Les logos d'entreprises clientes, les photos et noms de créateurs, les témoignages et les badges de certification : ils appartiennent à des tiers et ne s'appliquent pas à ce produit.
- Les liens vers opus.pro et restream.io.

## À valider avant la mise en ligne

- **Nom de marque** : « WantedClips » est provisoire (chercher `WantedClips` et `wantedclips`).
- **Affirmations produit** (langues, délais, plateformes) : valeurs d'exemple à ajuster au produit réel.
- **Images du jeu** : ce sont des captures officielles de Rockstar Games, utilisées comme substituts. Remplace-les par tes propres captures et vérifie que l'usage commercial respecte la politique de Rockstar sur le contenu protégé.
- **Lien « Connexion »** : présent dans la navbar mais masqué tant que `CONFIG.appUrl` est vide (pas de compte sans application).
- **Réseaux sociaux du footer** : retirés, faute de comptes à relier. À remettre quand ils existent.
- **Adresse publique** : `og:image`, `og:url` et le lien canonique pointent vers `https://docodo10.github.io/Clipping/`. À changer dans `index.html` si le site passe sur un autre domaine.

## Crédits

Images du jeu © Rockstar Games. WantedClips n'est affilié ni à Rockstar Games ni à Take-Two Interactive.
