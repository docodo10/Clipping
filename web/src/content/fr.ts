import { SITE_NAME as N } from "@/lib/site";
import type { Dict } from "./types";

// Les espaces insécables (avant « : », « ? », dans « 48 h », « 29 $ ») sont saisis tels quels.
export const fr: Dict = {
  lang: "fr",
  meta: {
    title: `${N} : pilotez votre jeu Roblox depuis Discord`,
    description: `${N} est un bot Discord pour les studios Roblox. Créez des codes, programmez des événements, publiez des stats en direct et traitez les signalements par commandes slash, sans modifier le code du jeu.`,
    ogTitle: "Pilotez votre jeu Roblox depuis votre serveur Discord",
  },
  nav: {
    features: "Fonctions",
    howItWorks: "Fonctionnement",
    pricing: "Tarifs",
    faq: "FAQ",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    skip: "Aller au contenu",
    otherLanguage: "English",
    home: `Accueil ${N}`,
    closeAnnouncement: "Fermer le bandeau",
  },
  cta: { primary: "Ajouter à Discord", secondary: "Voir comment ça marche", contact: "Nous contacter" },
  announce: "Codes, événements, stats et bans, directement depuis Discord.",
  hero: {
    titleLines: ["Pilotez votre jeu {roblox}", "depuis votre serveur {discord}"],
    sub: "Codes, événements, stats et modération en commandes slash. Sans toucher au code du jeu.",
    srDemo:
      "Démonstration : quelqu’un tape /code create NOEL 500 gems 48h dans un salon Discord. Le bot confirme, le code NOEL passe à « actif » dans le panneau du jeu et son compteur d’utilisations monte.",
    demo: {
      channel: "game-ops",
      demoTag: "Démo",
      earlierAuthor: "maya",
      earlierTime: "il y a 4 min",
      earlierText: "La mise à jour est sortie. Des gemmes pour tous ce soir ?",
      you: "theo",
      justNow: "à l’instant",
      bot: "Bot",
      botActive: (code) => `Le code ${code} est actif en jeu.`,
      botAnnounced: "Annoncé dans #annonces.",
      composerPlaceholder: "Message dans #game-ops",
      panelTitle: "En jeu · Codes",
      noCode: "Aucun code actif",
      creating: "Création",
      active: "Actif",
      reward: "500 gemmes",
      expires: "reste 48 h",
      usesLabel: "Utilisations de NOEL",
      usesSince: "depuis sa mise en ligne",
      allServers: "Actif dans tous les serveurs",
    },
  },
  strip: {
    titleLines: ["Un seul bot,", "quatre fonctions"],
    tiles: [
      { id: "codes", label: "Codes" },
      { id: "events", label: "Événements" },
      { id: "stats", label: "Stats" },
      { id: "moderation", label: "Signalements" },
    ],
  },
  features: [
    {
      id: "codes",
      title: "Des codes *actifs* aussitôt",
      body: "Créez un code depuis Discord et les joueurs l’utilisent tout de suite. L’annonce part seule et vous voyez combien de fois il a servi.",
      command: "/code create NOEL 500 gems 48h",
      items: ["Actif tout de suite", "Annonce automatique", "Compteur d’utilisations", "Expiration"],
    },
    {
      id: "events",
      title: "Des événements *à l’heure* dite",
      body: "Programmez un événement en toutes lettres. Il s’active à l’heure prévue dans tous les serveurs du jeu, même si personne de l’équipe n’est connecté.",
      command: "/event double-xp saturday 3pm",
      items: ["Heure en toutes lettres", "Départ à l’heure", "Tous les serveurs"],
    },
    {
      id: "stats",
      title: "Des *stats en direct* dans un salon",
      body: "Choisissez un salon et le bot le tient à jour : joueurs connectés, records et mises à jour du jeu, sans que personne ne poste à la main.",
      items: ["Joueurs connectés", "Records", "Mises à jour"],
    },
    {
      id: "moderation",
      title: "Signalements et *bans* depuis Discord",
      body: "Un signalement fait en jeu ouvre un fil Discord avec les détails. Vos modérateurs en discutent sur place, et un ban lancé depuis Discord s’applique dans le jeu.",
      items: ["Signalements depuis le jeu", "Un fil par signalement", "Ban depuis Discord"],
    },
  ],
  mocks: {
    example: "Exemple",
    justNow: "à l’instant",
    bot: "Bot",
    codes: {
      channel: "annonces",
      text: "Nouveau code : NOEL. 500 gemmes pour chaque joueur, valable 48 heures.",
      hint: "À utiliser dans le menu Codes du jeu.",
      uses: "128 utilisations",
      ends: "Fin dans 47 h",
    },
    events: { title: "Serveurs à 15 h", server: "Serveur", on: "Double XP actif" },
    stats: {
      channel: "stats-live",
      edited: "mis à jour à l’instant",
      tiles: [
        ["Joueurs connectés", "1 204"],
        ["Pic du jour", "2 310"],
        ["Record absolu", "8 512"],
        ["Dernière mise à jour", "v1.4"],
      ],
    },
    moderation: {
      thread: "Fil · RPT-214",
      botTime: "14 h 11",
      newReport: "Nouveau signalement venu du jeu",
      fields: [
        ["Signalé", "Player_4821"],
        ["Motif", "Triche"],
        ["Serveur", "07"],
        ["Auteur", "Player_1290"],
      ],
      mod: "maya",
      modTime: "14 h 14",
      modReply: "J’ai vu le replay. Je bannis.",
      banned: "maya a banni Player_4821 depuis Discord. Le ban s’applique en jeu.",
    },
  },
  how: {
    title: "En place en *quatre étapes*",
    intro: "Vous le faites une seule fois. Ensuite, votre équipe pilote le jeu depuis Discord.",
    steps: [
      { label: "Étape 1", title: "Ajoutez le bot", body: "Invitez le bot sur votre serveur Discord avec le bouton Ajouter à Discord." },
      { label: "Étape 2", title: "Connectez le jeu", body: "Reliez votre jeu par Roblox Open Cloud, l’API officielle de Roblox." },
      { label: "Étape 3", title: "Posez le module", body: "Placez le module dans le jeu avec Roblox Studio, puis publiez." },
      { label: "Étape 4", title: "Lancez une commande", body: "Tapez /code create dans Discord et utilisez le code dans votre jeu." },
    ],
  },
  pricing: {
    title: "Choisissez une *offre*",
    intro: "Commencez gratuitement avec un jeu. Passez à l’offre supérieure quand votre équipe a besoin des codes, des événements et de la modération.",
    plans: [
      {
        name: "Free",
        price: "0 $",
        note: "Pour un jeu",
        items: ["1 jeu", "Stats en direct"],
        primaryLabel: "Ajouter à Discord",
        primaryHref: "invite",
      },
      {
        name: "Pro",
        featured: true,
        price: "29 $",
        per: "par mois",
        note: "Facturé chaque mois",
        items: ["Tout Free", "Codes", "Événements", "Signalements et modération"],
        primaryLabel: "Ajouter à Discord",
        primaryHref: "invite",
      },
      {
        name: "Studio",
        price: "99 $",
        per: "par mois",
        note: "Facturé chaque mois",
        items: ["Tout Pro", "Bot au nom de votre studio"],
        primaryLabel: "Ajouter à Discord",
        primaryHref: "invite",
      },
      {
        name: "Sur mesure",
        price: "Sur devis",
        note: "Parlons-en",
        items: ["Tout Studio"],
        primaryLabel: "Nous contacter",
        primaryHref: "contact",
      },
    ],
    footnote: "Prix en dollars américains, hors taxes.",
  },
  faq: {
    title: "Questions *fréquentes*",
    items: [
      {
        q: "Faut-il modifier le code de mon jeu ?",
        a: `Vous ajoutez le module ${N} au jeu une seule fois, dans Roblox Studio. Ensuite, codes, événements et bans partent de Discord, sans autre modification du code.`,
      },
      {
        q: `Comment ${N} se connecte-t-il à mon jeu ?`,
        a: "Par Roblox Open Cloud, l’API officielle que Roblox fournit aux outils qui agissent sur un jeu depuis l’extérieur.",
      },
      {
        q: "De quoi ai-je besoin pour démarrer ?",
        a: "Un serveur Discord où vous pouvez ajouter des bots, et un jeu Roblox que vous pouvez modifier dans Roblox Studio. Vous créez vous-même la clé Open Cloud sur Roblox, avec seulement les droits que vous choisissez.",
      },
      {
        q: "Puis-je l’enlever ensuite ?",
        a: "Oui. Retirez le bot de votre serveur, supprimez la clé sur Roblox et enlevez le module du jeu.",
      },
      {
        q: "Que comprend l’offre Free ?",
        a: "Un jeu et les stats en direct, gratuitement.",
      },
      {
        q: "Le bot peut-il porter le nom de mon studio ?",
        a: "Oui. Avec l’offre Studio, le bot fonctionne au nom de votre studio.",
      },
      {
        q: `${N} est-il fait par Roblox ou Discord ?`,
        a: `Non. ${N} est un produit indépendant, sans lien avec Roblox Corporation ni Discord Inc.`,
      },
    ],
  },
  closing: {
    title: "Prêt à piloter votre jeu depuis Discord ?",
    body: "Ajoutez le bot, connectez votre jeu et lancez votre première commande. L’offre Free couvre un jeu.",
  },
  footer: {
    tagline: "Un bot Discord qui permet aux studios Roblox de piloter leur jeu depuis Discord.",
    product: "Produit",
    legal: "Mentions",
    language: "Langue",
    terms: "Conditions",
    privacy: "Confidentialité",
    notAffiliated: "Not affiliated with Roblox Corporation or Discord Inc.",
    rights: `© 2026 ${N}`,
  },
  legal: {
    draft: "Gabarit provisoire. À faire relire par un juriste avant publication.",
    updated: "Dernière mise à jour : [date]",
    terms: {
      title: "Conditions d’utilisation",
      sections: [
        {
          heading: "1. Qui sommes-nous",
          paragraphs: [
            `Ces conditions encadrent l’utilisation de ${N}, un bot Discord et un site exploités par [raison sociale], [adresse] (« nous »).`,
          ],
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
        {
          heading: "6. Disponibilité et responsabilité",
          paragraphs: ["[Niveau de service, limites de responsabilité et garanties à définir.]"],
        },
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
        {
          heading: "1. Responsable du traitement",
          paragraphs: [`[Raison sociale], [adresse], est responsable des données traitées par ${N}.`],
        },
        {
          heading: "2. Données traitées",
          paragraphs: [
            "Données Discord : identifiants de serveur, de salon et d’utilisateur nécessaires aux commandes.",
            "Données Roblox : identifiants d’expérience, identifiants des joueurs cités dans les signalements et bans, et les statistiques que vous choisissez de publier.",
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
          paragraphs: ["Nous partageons des données avec Discord et Roblox dans la seule mesure nécessaire à vos commandes, et avec [hébergeur et prestataire de paiement]."],
        },
        {
          heading: "6. Vos droits",
          paragraphs: ["Vous pouvez demander l’accès, la rectification ou la suppression de vos données à [adresse e-mail de contact]. [Droits prévus par la loi applicable à lister.]"],
        },
        {
          heading: "7. Site web",
          paragraphs: ["Ce site ne dépose aucun cookie publicitaire ni de mesure d’audience. [À mettre à jour si une mesure d’audience est ajoutée.]"],
        },
      ],
    },
  },
};
