import { SITE_NAME as N } from "@/lib/site";
import { en } from "./en";
import type { Dict } from "./types";

/** Le bot parle anglais : la démo et les noms de commandes restent en anglais. */
export const fr: Dict = {
  lang: "fr",
  meta: {
    title: `${N} : codes promo, événements et bans pour votre jeu Roblox, depuis Discord`,
    description: `${N} est un bot Discord pour les studios Roblox. Créez des codes, programmez des événements, publiez les stats en direct et traitez signalements et bans par commandes, sans retoucher le code du jeu à chaque fois.`,
    ogTitle: "Codes promo, événements et bans pour votre jeu Roblox, depuis Discord",
  },
  nav: {
    features: "Fonctions",
    commands: "Commandes",
    setup: "Installation",
    pricing: "Tarifs",
    faq: "FAQ",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    skip: "Aller au contenu",
    otherLanguage: "English",
    home: `Accueil ${N}`,
  },
  cta: {
    primary: "Ajouter à Discord",
    short: "Ajouter",
    more: "Autres façons de commencer",
    inviteHint: "Inviter le bot sur votre serveur",
    contact: "Nous écrire",
    contactHint: "Questions, offres, aide à l’installation",
    learnMore: "Voir l’installation",
  },
  hero: {
    badge: "Aucune mise à jour du jeu à publier",
    titleLines: ["Codes promo, événements et bans", "pour votre jeu Roblox, depuis Discord."],
    srDemo:
      "Démo : dans un salon Discord, theo lance /code create pour le code XMAS, 500 gemmes pendant 48 heures. Le bot répond par une carte indiquant que XMAS est en ligne. En jeu, le code devient actif dans tous les serveurs et son compteur d’utilisations grimpe.",
    demo: en.hero.demo,
  },
  intro: {
    label: `Pourquoi ${N}`,
    paragraphs: [
      {
        lead: "Le live ops ne devrait pas exiger une mise à jour du jeu.",
        body: "Un code promo, un événement du week-end, un ban : de petites tâches qui obligent encore à ouvrir Studio, modifier un script et republier.",
      },
      {
        lead: `${N} en fait des commandes slash.`,
        body: "Ajoutez un module au jeu, une seule fois. Ensuite, votre équipe crée des codes, programme des événements, suit le nombre de joueurs et traite les signalements depuis votre serveur Discord.",
      },
    ],
  },
  jobs: {
    label: "Tout le live ops",
    titleLines: ["Codes, événements, stats et bans,", "une commande chacun."],
    iconsLabel: "Icônes des tâches gérées par le bot : codes, événements, stats, signalements, bans et plus",
    body: "Aucune intégration à développer, aucun tableau de bord à apprendre. Le bot rejoint votre jeu par Roblox Open Cloud, l’API officielle, et publie tout dans les salons que votre équipe lit déjà.",
    cards: [
      { title: "Codes promo", body: "Un code marche dans tous les serveurs dès sa création. L’annonce se publie seule et le compteur d’utilisations se tient à jour." },
      { title: "Événements", body: "Écrivez l’heure en toutes lettres. Chaque serveur allume puis éteint l’événement lui-même, même si le bot est hors ligne à ce moment-là." },
      { title: "Stats en direct", body: "Un panneau mis à jour chaque minute : joueurs connectés, pic du jour et record depuis que le bot suit votre jeu." },
    ],
    ill: {
      ...en.jobs.ill,
      reward: "500 gems",
      events: [
        { name: "Double XP", state: "sam. 15 h", live: "En cours" },
        { name: "Soldes du week-end", state: "dim. 18 h", live: "En cours" },
        { name: "Boss rush", state: "lun. 20 h", live: "En cours" },
      ],
      ends: "Fin dans 2 jours",
      uses: "Utilisations",
      statsLabel: "Joueurs connectés",
      statsNote: "Exemple",
    },
  },
  commands: {
    title: ["Chaque commande ", "tient en une ligne", "."],
    body: "Tapez-les dans n’importe quel salon visible par votre équipe. Les commandes sont réservées aux membres ayant Gérer le serveur, les expulsions à Expulser des membres et les bans à Bannir des membres.",
    tabsLabel: "Commandes par fonction",
    tabs: [
      {
        id: "codes",
        label: "Codes",
        rows: [
          { name: "/code create", example: "code:XMAS reward:500 gems duration:48h", result: "Immédiat" },
          { name: "/code list", example: "Codes actifs, puis terminés avec leurs utilisations", result: "En direct" },
          { name: "/code end", example: "code:XMAS · refusé en jeu aussitôt", result: "Immédiat" },
        ],
      },
      {
        id: "events",
        label: "Événements",
        rows: [
          { name: "/event create", example: "name:Double XP when:samedi 15h duration:2h", result: "À l’heure" },
          { name: "Start now", example: "Bouton sur la carte de l’événement, ou End now", result: "1 clic" },
          { name: "/announce", example: "message:Double XP starts now!", result: "Immédiat" },
        ],
      },
      {
        id: "players",
        label: "Joueurs",
        rows: [
          { name: "/stats panel", example: "Connectés, pic du jour, record, dernières 24 h", result: "1 min" },
          { name: "/player", example: "name:Speedy_8 · compte, signalements, ban", result: "Fiche" },
          { name: "/kick", example: "player:Speedy_8 reason:AFK farming", result: "Immédiat" },
          { name: "/ban", example: "player:Speedy_8 duration:7d reason:Exploiting", result: "Partout" },
        ],
      },
      {
        id: "servers",
        label: "Serveurs",
        rows: [
          { name: "/servers", example: "Chaque serveur en ligne, ses joueurs, sa version", result: "En direct" },
          { name: "/restart", example: "servers:Outdated · les joueurs passent sur des serveurs neufs", result: "10 s" },
          { name: "/config set", example: "key:xp_multiplier value:2", result: "Immédiat" },
          { name: "/errors", example: "Erreurs de script des serveurs, regroupées", result: "En direct" },
        ],
      },
      {
        id: "setup",
        label: "Réglages",
        rows: [
          { name: "/template", example: "4 catégories, 11 salons et un rôle Staff", result: "Une fois" },
          { name: "/setup", example: "Connecter le jeu, choisir les salons", result: "Une fois" },
          { name: "/studio", example: "Relier Roblox Studio par un code à usage unique", result: "Une fois" },
          { name: "/status", example: "Vérifie la clé, le module et les salons", result: "Toujours" },
        ],
      },
    ],
  },
  reports: {
    title: ["Les ", "signalements", " arrivent là où sont vos modérateurs."],
    body: "Un joueur tape /report dans le chat du jeu. Roblox filtre le texte, le bot ouvre un fil dans votre salon des signalements, et vos modérateurs agissent avec les boutons de la carte.",
    inGame: "En jeu · chat",
    chat: en.reports.chat,
    thread: en.reports.thread,
    threadTitle: en.reports.threadTitle,
    threadFields: en.reports.threadFields,
    buttons: en.reports.buttons,
  },
  moderation: {
    label: "Modération",
    title: ["Des bans qui touchent ", "tous les serveurs", "."],
    body: "Bannissez depuis Discord et le ban s’applique à toute l’expérience par l’API de bans officielle de Roblox. Le joueur voit le motif que vous avez écrit, et chaque ban est noté avec un bouton Unban.",
    cards: [
      { title: "Des signalements avec le contexte", body: "Chaque signalement ouvre un fil. Ceux qui visent le même joueur en moins de 30 minutes vont dans le même fil." },
      { title: "Bannir depuis le signalement", body: "Le bouton Ban du signalement, ou /ban avec une durée comme 1d, 7d ou perm." },
      { title: "Débannir en un clic", body: "Le journal garde qui a banni qui, pourquoi et jusqu’à quand. Débannissez depuis le journal ou avec /unban." },
    ],
    ill: en.moderation.ill,
    module: {
      title: "Le module en jeu",
      muted: "Un script. Collez-le, ou laissez le plugin Studio l’installer.",
      items: [
        {
          title: "Il marche même quand le bot est hors ligne",
          body: "Les événements sont enregistrés dans les data stores du jeu. Chaque serveur les lance et les arrête à l’heure lui-même.",
        },
        {
          title: "Vos clés restent privées",
          body: "Votre clé Open Cloud est stockée chiffrée. Studio se relie par un code à usage unique, et seule l’empreinte de son jeton est conservée.",
        },
        {
          title: "Chaque action est notée",
          body: "/audit montre qui a créé un code, banni un joueur, redémarré les serveurs ou changé un réglage.",
        },
      ],
      file: en.moderation.module.file,
    },
  },
  dev: {
    label: "Pour les développeurs",
    title: ["Pensé pour ", "ceux qui construisent", " le jeu."],
    body: "Ajustez des valeurs sans publier, voyez les erreurs de script au moment où elles arrivent, et gardez Roblox Studio relié à votre serveur Discord.",
    cards: [
      { title: "Config en direct", body: "Changez un nombre, un interrupteur ou un texte depuis Discord. Le jeu le lit comme un attribut, en quelques secondes dans tous les serveurs." },
      { title: "Erreurs du jeu", body: "Les erreurs de script de vos serveurs arrivent dans votre salon de développement, regroupées et comptées, avec le script et la trace." },
      { title: "Plugin Studio", body: "Reliez Studio par un code à usage unique. Installez le module en un clic, voyez vos codes et serveurs, publiez vos notes de mise à jour." },
    ],
    ill: en.dev.ill,
  },
  setup: {
    label: "Installation",
    title: ["", "Installez", " une fois. Ensuite, tapez."],
    body: "Quatre étapes, faites une seule fois par la personne qui gère le serveur et le jeu.",
    steps: [
      { title: "Ajoutez le bot", body: "Invitez-le avec Ajouter à Discord. Il vous accueille avec un bouton Start setup." },
      { title: "Construisez le serveur", body: "Un clic crée les salons, le rôle Staff et les permissions, et y branche le bot." },
      { title: "Connectez le jeu", body: "Collez le lien du jeu et une clé Open Cloud. Un bouton ouvre la page qui crée la clé." },
      { title: "Ajoutez le module", body: "Collez un script dans ServerScriptService, ou laissez le plugin Studio l’installer. Puis publiez." },
    ],
  },
  banner: { titleLines: ["Votre jeu, piloté depuis Discord.", "Commencez par une commande."] },
  pricing: {
    titleLines: ["Commencez gratuitement.", "Évoluez avec votre équipe."],
    intro: "Commencez gratuitement avec un jeu. Passez à l’offre au-dessus quand votre équipe a besoin des codes, des événements et de la modération.",
    plans: [
      { name: "Free", tagline: "Pour un jeu", price: "0 $", per: "/toujours", items: ["1 jeu", "Stats en direct"] },
      {
        name: "Pro",
        tagline: "Pour un jeu en ligne",
        price: "29 $",
        per: "/mois",
        featured: true,
        items: ["Tout Free", "Codes", "Événements", "Signalements et modération"],
      },
      { name: "Studio", tagline: "Pour un studio", price: "99 $", per: "/mois", items: ["Tout Pro", "Le bot au nom de votre studio"] },
    ],
    custom: {
      kicker: "Sur mesure",
      title: "Plusieurs jeux ou une équipe plus grande ?",
      body: "Dites-nous ce que vous faites tourner, on prépare une offre adaptée.",
      items: ["Tout Studio", "Prix sur demande"],
    },
    footnote: "Prix en dollars américains, hors taxes. Les offres payantes sont facturées chaque mois.",
  },
  faq: {
    label: "FAQ",
    title: "Questions fréquentes",
    items: [
      {
        q: "Faut-il modifier le code de mon jeu ?",
        a: `Vous ajoutez le module ${N} au jeu une seule fois, dans Roblox Studio. Ensuite, codes, événements et bans partent de Discord, sans autre modification du code.`,
      },
      {
        q: `Comment ${N} se connecte-t-il à mon jeu ?`,
        a: "Par Roblox Open Cloud, l’API officielle que Roblox fournit aux outils qui agissent sur un jeu depuis l’extérieur.",
      },
      {
        q: "De quoi ai-je besoin pour démarrer ?",
        a: "Un serveur Discord où vous pouvez ajouter des bots, et un jeu Roblox que vous pouvez modifier dans Roblox Studio. Vous créez vous-même la clé Open Cloud sur Roblox, avec seulement les droits que vous choisissez.",
      },
      { q: "Puis-je l’enlever ensuite ?", a: "Oui. Retirez le bot de votre serveur, supprimez la clé sur Roblox et enlevez le module du jeu." },
      {
        q: "Est-ce que ça marche avec Roblox Studio ?",
        a: "Oui. Un plugin Studio se relie à votre serveur Discord par un code à usage unique. Il installe le module pour vous, affiche vos codes, événements, réglages et serveurs, et publie vos notes de mise à jour sur Discord.",
      },
      {
        q: "Comment mes clés sont-elles protégées ?",
        a: "Votre clé Open Cloud est stockée chiffrée et essayée avant d’être enregistrée. Le jeton Studio n’est montré qu’une fois et seule son empreinte est conservée. Les deux se remplacent ou se révoquent depuis Discord, et /audit liste chaque action sensible.",
      },
      { q: "Que comprend l’offre Free ?", a: "Un jeu et les stats en direct, gratuitement." },
      { q: "Le bot peut-il porter le nom de mon studio ?", a: "Oui. Avec l’offre Studio, le bot fonctionne au nom de votre studio." },
      { q: `${N} est-il fait par Roblox ou Discord ?`, a: `Non. ${N} est un produit indépendant, sans lien avec Roblox Corporation ni Discord Inc.` },
    ],
  },
  footer: {
    product: "Produit",
    resources: "Aide",
    legal: "Mentions",
    language: "Langue",
    support: "Nous écrire",
    terms: "Conditions d’utilisation",
    privacy: "Politique de confidentialité",
    notAffiliated: "Sans lien avec Roblox Corporation ni Discord Inc.",
    credits: "Icônes Streamline, CC BY 4.0",
    rights: `© 2026 ${N}`,
  },
  legal: {
    draft: "Gabarit provisoire. À faire relire par un juriste avant publication.",
    updated: "Dernière mise à jour : [date]",
    terms: {
      title: "Conditions d’utilisation",
      sections: [
        {
          heading: "1. Qui sommes-nous",
          paragraphs: [`Ces conditions encadrent l’utilisation de ${N}, un bot Discord et un site exploités par [raison sociale], [adresse] (« nous »).`],
        },
        {
          heading: "2. Le service",
          paragraphs: [
            `${N} relie un serveur Discord à un jeu Roblox par Roblox Open Cloud. Il permet de créer des codes, de programmer des événements, de publier des statistiques et de traiter signalements et bans depuis Discord.`,
            `${N} n’est affilié ni à Roblox Corporation ni à Discord Inc. Votre usage de Roblox et de Discord reste soumis à leurs propres conditions.`,
          ],
        },
        {
          heading: "3. Votre compte et votre jeu",
          paragraphs: [
            "Vous devez détenir les droits nécessaires pour gérer le serveur Discord et l’expérience Roblox que vous connectez.",
            "Vous êtes responsable des commandes lancées depuis votre serveur, y compris les codes, récompenses et bans.",
          ],
        },
        {
          heading: "4. Offres et paiement",
          paragraphs: ["Les offres payantes sont facturées d’avance pour chaque période. [Conditions de remboursement et de résiliation à définir.]"],
        },
        {
          heading: "5. Usage acceptable",
          paragraphs: [
            "Vous ne pouvez pas utiliser le service pour enfreindre les règles de Roblox ou de Discord, harceler des joueurs ou collecter des données sans autorisation.",
          ],
        },
        { heading: "6. Disponibilité et responsabilité", paragraphs: ["[Niveau de service, limites de responsabilité et garanties à définir.]"] },
        {
          heading: "7. Modifications et résiliation",
          paragraphs: ["[Comment nous annonçons les modifications de ces conditions, et comment chaque partie peut mettre fin au contrat.]"],
        },
        { heading: "8. Droit applicable", paragraphs: ["[Droit applicable et tribunaux compétents.]"] },
        { heading: "9. Contact", paragraphs: ["[Adresse e-mail de contact]"] },
      ],
    },
    privacy: {
      title: "Politique de confidentialité",
      sections: [
        { heading: "1. Responsable du traitement", paragraphs: [`[Raison sociale], [adresse], est responsable des données traitées par ${N}.`] },
        {
          heading: "2. Données traitées",
          paragraphs: [
            "Données Discord : identifiants de serveur, de salon et d’utilisateur nécessaires aux commandes.",
            "Données Roblox : identifiants d’expérience, identifiants des joueurs cités dans les signalements et bans, et les statistiques que vous choisissez de publier.",
            "Données de facturation des offres payantes, traitées par [prestataire de paiement].",
          ],
        },
        {
          heading: "3. Finalités",
          paragraphs: ["Fournir le service demandé, facturer les offres payantes et sécuriser le service. [Bases légales à confirmer.]"],
        },
        { heading: "4. Durée de conservation", paragraphs: ["[Durée de conservation de chaque catégorie de données.]"] },
        {
          heading: "5. Partage",
          paragraphs: [
            "Nous partageons des données avec Discord et Roblox dans la seule mesure nécessaire à vos commandes, et avec [hébergeur et prestataire de paiement].",
          ],
        },
        {
          heading: "6. Vos droits",
          paragraphs: [
            "Vous pouvez demander l’accès, la rectification ou la suppression de vos données à [adresse e-mail de contact]. [Droits prévus par la loi applicable à lister.]",
          ],
        },
        {
          heading: "7. Site web",
          paragraphs: ["Ce site ne dépose aucun cookie publicitaire ni de mesure d’audience. [À mettre à jour si une mesure d’audience est ajoutée.]"],
        },
      ],
    },
  },
};
