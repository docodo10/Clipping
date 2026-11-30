# Codes et événements ouvrent un créneau Roblox étroit

L'idée est bonne, mais pour un marché plus petit et plus précis qu'il n'y paraît. Ce qui se vend, c'est un outil de « live-ops » (piloter un jeu en direct) qui lance des **codes promo et des événements programmés depuis Discord**. Il s'adresse aux **1 000 à 2 000 jeux Roblox qui gagnent déjà de l'argent et ont une équipe de modération sur Discord**. Un « bot Discord Roblox » de plus ne trouverait pas sa place. L'idée ne copie ni ForgeGUI, qui génère des images et des modèles 3D par IA, ni Bloxlink, qui vérifie les comptes des membres d'un serveur : aucun des deux ne fait l'une des cinq fonctions prévues. Les vrais rivaux sont Zyntex, Technified, une dizaine de bots gratuits de bannissement, les outils faits maison et surtout Roblox lui-même. Roblox a livré en 2025–2026 les briques natives : une API de bannissement et des Configs programmables. Les cinq fonctions sont réalisables sur les API officielles. Le risque majeur est ailleurs, dans les règles : Roblox interdit depuis début 2026 de mentionner Discord dans un jeu et voit d'un mauvais œil les récompenses liées à Discord. Le marché payant vaut environ **4 à 7 M$ de revenu annuel si tous les clients possibles achetaient**, et **0,3 à 1 M$ de revenu récurrent annuel atteignable en 3 à 5 ans** (estimations à ±50 %). De quoi faire vivre une petite équipe autofinancée, pas de quoi justifier une levée de fonds classique. Les prix de 29 $ et 99 $ tiennent pour les jeux au-dessus d'environ 500 joueurs simultanés. Il faut pour cela laisser bannissements, stats et signalements simples dans l'offre gratuite, et faire payer les codes et les événements. Trois validations passent avant tout développement :
- une réponse écrite de Roblox sur la conformité ;
- 20 à 30 entretiens avec des jeux de 500 à 10 000 joueurs simultanés ;
- un état des lieux réel de Zyntex et de BloxControl.

## Un marché de 1,7 Md$ versés aux créateurs, dont seuls 1 000 à 2 000 jeux peuvent payer

Trois abréviations reviennent dans ce rapport :

| Abréviation | Sens |
|---|---|
| CCU | Nombre de joueurs connectés en même temps |
| DevEx | Programme par lequel Roblox convertit en dollars les Robux gagnés par les créateurs |
| ARR | Revenu récurrent annuel |

### 2026 est une année de plateau pour Roblox

Roblox reste une plateforme géante. En 2025, ses réservations (l'argent dépensé par les joueurs) ont atteint **6,79 Md$, en hausse de 55 %**, avec 127 millions d'utilisateurs actifs par jour en moyenne ([Roblox, lettre T4 2025](https://www.sec.gov/Archives/edgar/data/1315098/000131509826000009/ex991-q42025shareholder.htm) ; [Roblox, rapport annuel 2025](https://www.sec.gov/Archives/edgar/data/1315098/000131509826000024/rblx-20251231.htm)).

Au troisième trimestre 2026, l'effet des grands succès de 2025 retombe :
- **138 millions d'utilisateurs par jour, en baisse de 9 % sur un an** ;
- **1,70 Md$ de réservations, en baisse de 12 %** ;
- une prévision de −10 % à −15 % pour le quatrième trimestre ([Roblox, lettre T3 2026](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf)).

Sur l'année entière, les réservations devraient finir entre 6,9 et 7,0 Md$, à peu près au niveau de 2025. Ce chiffre est un calcul : neuf premiers mois plus la prévision du quatrième trimestre.

### Les paiements aux créateurs continuent de croître

Pour un outil vendu aux développeurs, l'indicateur utile n'est pas le nombre de joueurs. C'est l'argent que touchent les créateurs via DevEx. Ce montant a beaucoup augmenté :

| Période | Paiements DevEx |
|---|---|
| 2023 | **741 M$** |
| 2024 | **923 M$** |
| 2025 | **1,50 Md$** |
| Neuf premiers mois de 2026 | **1,19 Md$ (+16 %)** |

Sources : [TipRanks/TheFly](https://www.tipranks.com/news/the-fly/roblox-paid-out-740-8m-to-over-12000-game-creators-in-2023-up-19-y-y) ; [Roblox, lettre T4 2025](https://www.sec.gov/Archives/edgar/data/1315098/000131509826000009/ex991-q42025shareholder.htm) ; [Roblox, lettre T3 2026](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf).

Les paiements montent en 2026 alors que les réservations stagnent, pour deux raisons :
- Roblox a relevé le taux de conversion des Robux en septembre 2025 ;
- depuis juin 2026, ce taux est majoré de 42 % pour les dépenses des adultes américains dont l'âge a été vérifié ([Roblox, lettre T3 2026](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf)).

Roblox annonce environ **1,7 Md$ versés aux créateurs sur douze mois** ([Dexerto, RDC 2026](https://www.dexerto.com/roblox/robloxs-top-creators-average-65-7-million-a-year-but-most-make-far-less-3408675/)).

### Cet argent est très concentré

Plus de **42 000 créateurs** ont reçu des paiements DevEx sur les douze mois à fin juin 2026. Mais le créateur médian n'a touché qu'**environ 1 500 $ sur l'année**, et 83 % des créateurs américains travaillent seuls plutôt qu'en studio ([Roblox, newsroom sept. 2026](https://about.roblox.com/newsroom/2026/09/global-impact-of-creation-on-roblox)).

À l'autre bout, voici les revenus moyens des comptes les mieux payés ([Dexerto](https://www.dexerto.com/roblox/robloxs-top-creators-average-65-7-million-a-year-but-most-make-far-less-3408675/)) :

| Groupe de comptes | Revenu moyen par compte |
|---|---|
| 10 premiers | **65,7 M$** |
| 100 premiers | 10,8 M$ |
| 1 000 premiers | 1,4 M$ |

Les 1 000 premiers comptes captent donc environ 83 % des paiements. Ce pourcentage est un calcul fait à partir de ces moyennes.

### Seuls quelques milliers de jeux sont de vraies entreprises

Le catalogue compte plus de 14 millions d'expériences actives ([Roblox, rapport annuel 2025](https://www.sec.gov/Archives/edgar/data/1315098/000131509826000024/rblx-20251231.htm)). Peu d'entre elles ont une audience réelle. Une estimation tierce, dont la méthode n'est pas publiée, trouve seulement ([RoWatcher](https://rowatcher.com/news/roblox-hit-12-million-concurrent-players-where-are-they-all-playing)) :
- **environ 1 370 jeux à plus de 1 000 joueurs simultanés** ;
- **112 jeux à plus de 10 000** ;
- **12 jeux à plus de 100 000**.

Naavik compte de son côté plus de 1 500 créateurs dont un jeu dépasse un million d'utilisateurs par mois ([Naavik, State of UGC Games 2026](https://naavik.co/deep-dives/the-state-of-ugc-games-2026/)). Trois sources indépendantes donnent le même ordre de grandeur : **1 000 à 2 000 jeux ou équipes fonctionnent comme de vraies entreprises**. C'est le cœur de cible des offres payantes.

### Des studios petits, et des jeux qui meurent vite

Les studios professionnels existent, mais ce sont de petites entreprises à l'échelle du jeu vidéo :
- Gamefam a levé 25 M$ en 2022 ([PocketGamer.biz](https://www.pocketgamer.biz/gamefam-raises-25-million-for-roblox-games/)) ;
- Versework a levé 2,7 M$ en 2026 ([PR Newswire](https://www.prnewswire.com/news-releases/versework-asias-largest-roblox-studio-enters-official-roblox-incubator-and-raises-2-7m-from-altos-ventures-302804978.html)) ;
- Super League, pourtant cotée en Bourse, n'a fait que 11,3 M$ de chiffre d'affaires en 2025 ([FinanzNachrichten](https://www.finanznachrichten.de/nachrichten-2026-03/68059399-super-league-enterprise-super-league-reports-fourth-quarter-and-full-year-2025-financial-results-completes-business-transformation-and-advances-path-399.htm)).

Trois tendances comptent pour le projet :
- **Le haut du classement se consolide.** Sept des quinze jeux les plus rentables de juin 2025 avaient été rachetés ([Techmeme, d'après Bloomberg](https://www.techmeme.com/250712/p6)).
- **Le milieu de tableau grossit.** Les 10 premiers jeux ne pèsent plus qu'environ 20 % des heures jouées, contre 30 % trois ans plus tôt ([Roblox, lettre T2 2026](https://www.sec.gov/Archives/edgar/data/0001315098/000162828026051059/ex991-robloxq22026earnin.htm)).
- **Les jeux se renouvellent très vite.** Environ 40 % des 100 jeux les plus recommandés ont moins de trois mois ([Roblox, lettre T3 2026](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf)).

Pour un SaaS, cela veut dire un flux constant de nouveaux clients possibles, mais aussi des clients qui disparaissent avec leur jeu.

### Discord est déjà l'outil communautaire des jeux Roblox

Discord sert d'outil communautaire à l'écosystème Roblox :
- Bloxlink est installé sur environ 1,65 million de serveurs ([BotBoard](https://www.botboard.gg/bots/bloxlink)) ;
- certains serveurs de fans dépassent 700 000 membres ([Discord, serveur Eclipse](https://discord.com/servers/eclipse-or-blox-fruits-trading-server-and-grow-a-1038285058299154442)) ;
- Roblox a fermé son propre concurrent de Discord, Guilded, fin 2025, pour miser sur ses « Communities » intégrées ([DevForum, Guilded et Communities](https://devforum.roblox.com/t/update-on-guilded-and-communities/3966775)).

Aucune donnée ne dit quelle part des jeux rentables a un serveur Discord officiel avec une équipe. C'est une hypothèse forte, mais elle n'est pas vérifiée.

### Le marché payant tient en un tableau

| Segment (paiements DevEx par compte et par an) | Nombre estimé de comptes | Offre adaptée | Revenu annuel si 100 % achetaient |
|---|---|---|---|
| 10 premiers (65,7 M$ en moyenne) | 10 | Sur mesure, ou outil fait maison | 60 à 240 k$ |
| Rangs 11 à 100 (~4,7 M$ en moyenne) | 90 | Studio, puis sur mesure | 0,1 à 0,5 M$ |
| Rangs 101 à ~1 500 (de 100 k$ à plus de 1 M$) | 1 000 à 1 900 | Studio à 99 $ | ~1,7 M$ |
| De 10 k$ à 100 k$ | 4 000 à 8 000 | Pro à 29 $ | ~2,1 M$ |
| Moins de 10 k$ | 32 000 à 40 000 | Gratuit, un peu de Pro | ~0,25 M$ si 2 % passent au payant |
| Créateurs hors DevEx | Centaines de milliers à millions | Gratuit | ~0 |

Ces chiffres sont des estimations à ±50 %. Elles sont modélisées à partir des moyennes et de la médiane publiées par Roblox, qui ne publie pas la répartition complète des revenus ([Dexerto](https://www.dexerto.com/roblox/robloxs-top-creators-average-65-7-million-a-year-but-most-make-far-less-3408675/) ; [Roblox, newsroom sept. 2026](https://about.roblox.com/newsroom/2026/09/global-impact-of-creation-on-roblox)).

Si tous les clients possibles achetaient, le revenu annuel atteindrait **4 à 5 M$**, et jusqu'à environ 7 M$ avec davantage de contrats sur mesure. Personne n'atteint 100 %. Voici une hypothèse réaliste à 3–5 ans :

| Groupe visé | Part conquise | Clients | Revenu annuel |
|---|---|---|---|
| Comptes à plus de 100 k$ par an | 10 à 15 % | 150 à 250 clients Studio | 0,18 à 0,30 M$ |
| Comptes entre 10 k$ et 100 k$ par an | 5 à 10 % | 300 à 600 clients Pro | 0,10 à 0,21 M$ |
| Grands comptes | Quelques contrats | Sur mesure | Complément |
| **Total** | | | **0,3 à 1 M$** |

Un recoupement « par le haut » donne le même ordre de grandeur. Aucune étude ne mesure ce que les créateurs Roblox dépensent en outils tiers. Supposons qu'ils y consacrent 0,5 à 1 % de leurs paiements :
- tous outils confondus, cela ferait 8 à 17 M$ par an ;
- un créneau qui en prendrait 10 à 30 % pèserait 1 à 5 M$.

C'est cohérent avec le calcul « par le bas ». Le marché est réel, mais il est petit.

## ForgeGUI et Bloxlink ne font pas ce produit ; Zyntex, les bots gratuits et Roblox le font en partie

### ForgeGUI fabrique des images, pas des opérations de jeu

Le reproche « ça copie ForgeGUI et Blox » ne tient pas sur les fonctions.

ForgeGUI est une plateforme d'IA qui génère des éléments graphiques pour les jeux : interfaces, icônes, miniatures, modèles 3D et bouts de code. Elle les importe ensuite dans Roblox Studio. Son site ne mentionne ni bot Discord, ni codes promo, ni événements, ni bannissements ([ForgeGUI](https://forgegui.com/)). ForgeGUI produit des éléments au moment où l'on construit le jeu ; le produit étudié pilote un jeu déjà en ligne.

Le seul point commun visible est la grille tarifaire. Un article publié par un concurrent de ForgeGUI rapporte, pour août–septembre 2026, les paliers Free / Starter / Pro / **Studio à 99,90 $ par mois** ([Nilo](https://www.nilo.io/articles/forgegui-pricing-plans-credits)). C'est très proche du Free / Pro / Studio à 99 $ prévu, et c'est sans doute ce qui a déclenché la remarque.

Mieux vaut ne pas ressembler davantage à ForgeGUI, pour deux raisons :
- ses chiffres d'utilisateurs se contredisent : « 1M+ » développeurs sur son site, 180 000 à 195 000 dans sa propre annonce sur le forum officiel ;
- cette annonce a reçu des réponses surtout négatives (« spam », « scam ») ([DevForum, ForgeGUI](https://devforum.roblox.com/t/forgegui-ai-roblox-scripting-tool-feature/4734535)).

Renommer le palier « Studio » ou changer son prix d'ancrage coûte peu et désamorce la comparaison.

### Bloxlink vérifie des membres et fixe le prix de référence des bots

Bloxlink relie le compte Discord d'un membre à son compte Roblox et lui attribue des rôles selon son rang dans un groupe. Il est présent sur environ **1,65 million de serveurs** ([BotBoard](https://www.botboard.gg/bots/bloxlink)). Sa version payante coûtait 5,99 $ ou 9,99 $ par mois selon une FAQ officielle non datée ([wiki Bloxlink](https://github.com/bloxlink/wiki/blob/master/bloxlink/faq.md)).

Ses équivalents ne touchent pas non plus au jeu :
- RoVer se dit « complètement gratuit » et revendique un demi-million de serveurs ([rover.link](https://rover.link/)) ;
- RoWifi revendique plus de 100 000 serveurs ([rowifi.xyz](https://rowifi.xyz/)).

Aucun ne pousse de code, d'événement ou de bannissement dans un jeu en cours. Ce sont des compléments. Le produit peut même s'appuyer sur eux, par exemple pour réserver un code aux membres vérifiés.

Leur vrai effet sur le projet est ailleurs. Ils fixent à **0 à 10 $ par mois** le prix que les communautés Roblox associent à « un bot Discord ».

Si « Blox » désignait un autre outil, la critique devient plus juste :
- **BloxControl** est le produit le plus proche du projet ;
- **blox.report** couvre signalements et bannissements.

### Les concurrents directs sont petits, gratuits ou fragiles

Plusieurs outils agissent déjà sur des jeux en ligne. Aucun ne couvre tout le produit.

**Zyntex** (lancé en août 2025) est le plus proche d'un SaaS sérieux ([DevForum, Zyntex](https://devforum.roblox.com/t/zyntex-the-real-time-roblox-dashboard-for-moderation-logs-and-metrics/3854072)) :
- un tableau de bord en temps réel, un bot Discord qui modère et déclenche des événements, et un module open source ;
- un prix de **19 $ et 59 $ par mois** ;
- la programmation d'actions et la marque blanche figuraient seulement sur sa feuille de route en août 2025 ;
- des utilisateurs jugeaient déjà 19 $ trop cher pour les petits jeux.

**Technified** (lancé en mai 2026) est gratuit ([DevForum, Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430)) :
- il fait bannissements, annonces et liste des serveurs ;
- depuis novembre 2026, il reçoit aussi des signalements sur Discord, en version expérimentale ;
- il ne comptait qu'environ 60 serveurs en juin 2026.

**blox.report** gère signalements, appels et bannissements via l'API de Roblox. Il est gratuit, ou coûte 7,99 $ par mois ([blox.report](https://blox.report/pricing)).

**BloxControl** est le seul produit trouvé qui proposait exactement des codes promo et des événements en direct via un bot Discord public. Sa documentation renvoyait une erreur 404 le 30 novembre 2026 ([docs BloxControl](https://8bitoe.github.io/bloxcontrol/docs)).

Autour d'eux gravitent :
- une dizaine de bots gratuits de bannissement ou de stats, comme RoMod, Ro-Tracker ou RoPulse ([discordbotlist, RoMod](https://discordbotlist.com/bots/ro-mod) ; [DevForum, RoPulse](https://devforum.roblox.com/t/free-ropulse-%E2%80%93-advanced-roblox-%E2%86%94-discord-management-bot-verification-ranks-stats-more/4533734)) ;
- ReAdmin, un outil d'administration à distance facturé 8 $ par mois plus 0,0008 $ par joueur simultané suivi ([DevForum, ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977)).

Beaucoup d'outils de ce créneau ont disparu :
- Bloxadmin (10 $ par mois, marque blanche sur demande) est arrêté et renvoie vers Zyntex ([DevForum, Bloxadmin](https://devforum.roblox.com/t/bloxadmin-manage-and-moderate-your-game-with-ease/2487335)) ;
- BloxBan a fermé après avoir servi 827 jeux ([DevForum, BloxBan](https://devforum.roblox.com/t/web-panel-800-games-bloxban-better-way-to-create-track-more-your-bans/1711377)).

La demande existe, mais faire durer un produit payant ici est difficile.

| Produit | Codes promo | Événements programmés | Stats dans un salon | Signalements vers Discord | Ban depuis Discord | Bot au nom du studio | Prix |
|---|---|---|---|---|---|---|---|
| ForgeGUI | – | – | – | – | – | – | Gratuit à ~200 $/mois (sources tierces) |
| Bloxlink | – | – | – | – | – | Partiel | 5,99 à 9,99 $/mois (non daté) |
| Zyntex | – | Partiel (feuille de route) | Partiel (web) | – | Oui | Feuille de route | 0 / 19 / 59 $ |
| Technified | – | – | Partiel | Expérimental | Oui | – | Gratuit |
| blox.report | – | – | – | Oui | Oui | Partiel (logo) | 0 / 7,99 $ |
| BloxControl | Oui | Oui | ? | ? | ? | ? | Inconnu, docs hors ligne |
| RoPulse | – | – | Oui | – | – | – | Gratuit + premium |
| Roblox natif | – | Oui, via l'API Configs, sans Discord | Tableau de bord créateur | – | Oui, via l'API | – | Gratuit |
| **Produit étudié** | Oui | Oui | Oui | Oui | Oui | Oui | 0 / 29 / 99 $ / sur mesure |

Un « – » veut dire « non trouvé dans les pages consultées », pas « absence certaine ». Les sources sont celles citées plus haut.

### Les substituts indirects pèsent plus lourd que les concurrents directs

Roblox a livré en un an les briques des événements programmés :
- **novembre 2025 : les Configs.** Elles changent des valeurs du jeu sans redémarrer les serveurs, en environ cinq minutes. Les « événements en direct » font partie des usages cités ([DevForum, Configs](https://devforum.roblox.com/t/live-now-use-configs-and-experiments-to-grow-your-game-faster/4051385)).
- **mars 2026 : l'API Configs.** Elle permet de programmer un changement à une date et une heure précises dans tous les serveurs ([DevForum, API Configs](https://devforum.roblox.com/t/programmatically-update-configs-the-open-cloud-configs-api/4509549)).
- **août 2026 : des configs par segment de joueurs** ([Roblox newsroom](https://about.roblox.com/newsroom/2026/08/optimize-testing-live-updates-roblox-analytics-experimentation-platform)).

Le mécanisme des événements programmés est donc déjà natif et gratuit. Ce qui manque, c'est la commande Discord, l'annonce et la confirmation que l'événement est actif partout. L'API officielle de bannissement existe aussi ([Creator Hub, bannissements](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks)). En revanche, **aucun système natif de codes promo avec compteur d'utilisations n'a été trouvé**.

Les autres substituts :
- **Les systèmes d'administration gratuits** comme HD Admin et Adonis couvrent bannissements et annonces dans le jeu, mais pas depuis Discord ([DevForum, quel admin choisir](https://devforum.roblox.com/t/what-admin-should-i-use/746549/19)).
- **L'outil fait maison** est le principal rival chez les studios qui ont un scripteur. Le forum officiel est rempli de tutoriels Discord-vers-Roblox, jusqu'à des architectures complètes publiées en 2025 ([DevForum, bot de bannissement 2025](https://devforum.roblox.com/t/discord-to-roblox-ban-bot/3963114)).

### Le créneau libre : codes avec compteur et événements depuis Discord

En résumé, l'offre se répartit ainsi :
- **gratuit ou banal** : bannissements, stats et annonces ;
- **en partie couvert** : signalements vers Discord ;
- **le moins servi** : **codes promo avec compteur et événements programmés depuis Discord**.

Aucun produit trouvé ne réunit les cinq fonctions avec une marque blanche. Réponse possible au cofondateur : « ForgeGUI fabrique des images, Bloxlink vérifie des membres ; nous faisons tourner le jeu en direct. Nos vrais rivaux sont Zyntex, Technified, l'outil fait maison et Roblox lui-même. »

## Les cinq fonctions passent par les API officielles, mais Roblox éloigne les joueurs de Discord

### Trois fonctions sur cinq demandent un contournement technique

Tout ce dont le produit a besoin existe dans Open Cloud, l'ensemble d'API officielles de Roblox, ou dans le moteur du jeu.

| Fonction | Faisable ? | Comment | Limite à connaître |
|---|---|---|---|
| `/code create` | Oui, aujourd'hui | Codes stockés dans un Data Store (API stable). Le jeu vérifie et décompte les utilisations en une seule opération sûre. Un message demande aux serveurs de rafraîchir la liste. | Les Data Stores via Open Cloud ont des quotas par univers, partagés avec le jeu. |
| `/event` programmé | Oui, avec contournement | Horaire enregistré dans un Data Store ou via l'API Configs, puis relu par chaque serveur. Un message instantané sert seulement à accélérer. | La messagerie ne garantit pas la livraison : 1 Ko par message, et elle peut répondre « OK » sans livrer. |
| Stats en direct | Oui, avec contournement | Le module envoie régulièrement au serveur du SaaS le nombre de joueurs et les records. | Roblox n'a pas d'API officielle « joueurs connectés maintenant », seulement un pic par minute en version bêta. |
| Signalement vers un fil Discord | Oui, aujourd'hui | Le module envoie au serveur du SaaS, qui écrit sur Discord. | 500 requêtes HTTP par minute et par serveur de jeu. Ne jamais appeler Discord directement depuis Roblox. |
| `/ban` | Oui, aujourd'hui | API de restriction des joueurs : ban temporaire ou définitif, avec une raison privée et une raison affichée. | API en version bêta. 10 modifications par seconde et par univers. Détection des comptes secondaires jugée peu fiable. |
| Bot au nom du studio | Oui, selon la pratique du marché | Le client crée son application Discord et confie son jeton. | Aucune règle Discord explicite. La facturation doit se faire hors de Discord. |

Les limites ci-dessus viennent de la documentation officielle et des retours de développeurs :
- **Messagerie.** Elle plafonne à 1 024 caractères par message et ne garantit pas la livraison ([guide Messaging](https://create.roblox.com/docs/cloud/guides/usage-messaging.md)). Des développeurs signalent des réponses « OK » sans livraison ([DevForum, Messaging](https://devforum.roblox.com/t/announcing-messaging-service-api-for-open-cloud/1863229/14)).
- **Stockage.** Les Data Stores v2 et les Memory Stores sont marqués stables ([référence Storage](https://create.roblox.com/docs/cloud/reference/features/storage.md)). L'ancienne version est limitée à 300 lectures et 300 écritures par minute et par univers ([throttling](https://create.roblox.com/docs/cloud/guides/data-stores/throttling.md)).
- **Stats.** Il n'existe pas de mesure « joueurs simultanés en direct », seulement un pic par minute en version bêta ([métriques Analytics](https://create.roblox.com/docs/cloud/guides/analytics/metrics.md)).
- **Bannissement.** L'API est en version bêta ([référence bannissements](https://create.roblox.com/docs/cloud/reference/features/bans-and-blocks.md)). Des développeurs disent n'avoir jamais vu fonctionner la détection des comptes secondaires ([DevForum, Ban API](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740?page=25)).
- **Exécution de code à distance.** Elle ne sert à rien pour piloter un jeu en direct, car elle tourne sur une copie isolée du jeu ([référence Luau Execution](https://create.roblox.com/docs/cloud/reference/features/luau-execution.md)).

Un point reste à tester. Un membre de l'équipe Roblox affirme qu'un bannissement fait via Open Cloud expulse aussi les joueurs déjà connectés ([DevForum, Ban API](https://devforum.roblox.com/t/introducing-the-ban-api-and-alt-account-detection/3039740)). La documentation ne le dit pas. Il faut donc prévoir une expulsion par le module.

### Clés API ou OAuth : deux façons d'accéder aux jeux des clients

| Voie | Fonctionnement | Avantage | Inconvénient |
|---|---|---|---|
| Clé API | Chaque studio génère une clé limitée à son univers et la colle dans le tableau de bord. | Rapide. Les quotas sont comptés par propriétaire de clé, donc un client ne consomme pas ceux d'un autre ([limites Open Cloud](https://create.roblox.com/docs/cloud/reference/rate-limits)). | Le SaaS doit stocker des secrets de clients. |
| Application OAuth 2.0 | Le studio autorise l'application du SaaS. | Plus propre. | Limitée à 10 utilisateurs avant un examen par Roblox ([enregistrement OAuth](https://create.roblox.com/docs/cloud/auth/oauth2-registration.md)). |

L'examen OAuth demande :
- une vidéo de démonstration d'une minute ;
- une justification des droits demandés ;
- des droits qui relèvent tous d'une seule catégorie.

Si le produit relie aussi des comptes Discord à des comptes Roblox, il faudra probablement une deuxième application, examinée à part.

### Côté Discord, peu d'obstacles techniques

- **Permissions.** Un bot qui n'utilise que des commandes slash n'a besoin d'aucune permission privilégiée. Depuis le 10 juin 2026, l'examen de ces permissions ne se déclenche qu'à partir de 10 000 utilisateurs uniques ([Discord, intents privilégiés](https://docs.discord.com/developers/gateway/getting-started-with-privileged-intent-review.md)).
- **Débit.** La limite globale est de 50 requêtes par seconde ([Discord, limites](https://docs.discord.com/developers/topics/rate-limits.md)).
- **Marque blanche.** D'autres bots la pratiquent déjà : le client crée l'application et confie son jeton ([Tickets bot](https://docs.ticketsbot.net/premium/whitelabel-setup-guide)). Chaque bot client ajoute une connexion à gérer. Ces bots ne peuvent pas être vendus via la boutique intégrée de Discord ([Discord, monétisation](https://docs.discord.com/developers/monetization/enabling-monetization.md)).

### Risques de plateforme : les règles pèsent plus que la technique

Le danger principal ne vient pas des API, qui s'enrichissent. Il vient de la direction prise par Roblox.

**Discord est de moins en moins visible dans Roblox.**
- Depuis début 2026, il est **interdit d'afficher des liens ou des pseudos de réseaux sociaux dans un jeu**. Tout autre affichage de lien était déjà interdit ([DevForum, annonce de nov. 2025](https://devforum.roblox.com/t/age-checks-to-access-chat-studio-team-create-and-links-on-roblox/4079702)).
- Les liens sociaux sur la page d'un jeu ne sont visibles que par les utilisateurs de 16 ans et plus dont l'âge a été vérifié ([Aide Roblox](https://en.help.roblox.com/hc/en-us/articles/360000910966-Social-Media-Links-for-Experiences-Communities)).
- Les règles interdisent de créer des expériences « uniquement pour diriger les utilisateurs hors de Roblox » ([Règles de conduite](https://en.help.roblox.com/hc/en-us/articles/203313410-Roblox-Rules-of-Conduct)).

**Les récompenses liées à Discord sont en zone grise.**
- Roblox n'a jamais tranché explicitement. Les développeurs y voient une incitation à quitter la plateforme ([DevForum, récompenses Discord](https://devforum.roblox.com/t/is-awarding-the-player-with-in-game-rewards-for-joinning-a-discord-group-allowed/1814996)).
- Un fil de fin 2025 sur les codes obtenus via Discord est resté sans réponse de Roblox ([DevForum, codes via Discord](https://devforum.roblox.com/t/giving-ingame-rewards-through-discord/4026625)).
- En novembre 2024, un jeu a été retiré deux minutes après sa publication : son code de webhook Discord avait été pris pour une redirection hors du site. Il a été rétabli en appel ([DevForum](https://devforum.roblox.com/t/using-httpservice-for-discord-webhooks-gets-flagged-as-redirecting-users-off-website-and-closes-down-your-game/3252497)).

Deux conséquences pour le produit :
- L'annonce automatique des codes doit se faire sur Discord et sur les espaces de Roblox (page du jeu, panneau d'actualités dans le jeu), **sans jamais mentionner Discord dans le jeu**.
- Il faut se vendre comme « piloter son jeu depuis le Discord de l'équipe », et non comme « faire grossir son Discord grâce au jeu ».

**Les signalements contiennent des données de mineurs.** Ils transportent des pseudos et parfois des extraits de chat de mineurs : 35 % des utilisateurs quotidiens ont moins de 13 ans ([Roblox, fév. 2026](https://about.roblox.com/ko/newsroom/2026/02/moving-beyond-self-reported-age)). Les principes de gestion des données publiés par Roblox en avril 2026 ([DevForum, Data Stewardship](https://devforum.roblox.com/t/roblox-data-stewardship-principles-cookie-based-api-update/4579220)) :
- imposent de passer par les canaux officiels ;
- interdisent de suivre ou de profiler les utilisateurs ;
- rendent le créateur responsable des données qu'il collecte.

Il faut donc collecter le minimum, fixer une durée de conservation et faire relire le tout par un juriste. Le RGPD et la loi américaine COPPA n'ont pas été étudiés ici.

**Roblox peut changer ses API ou les copier.**
- Une partie des API utilisées est en version bêta, et Roblox a déjà retiré un droit d'accès à des clés existantes pendant une bêta ([DevForum, Luau Execution](https://devforum.roblox.com/t/beta-open-cloud-engine-api-for-executing-luau/3172185)).
- Surtout, Roblox livre vite les briques que le produit revend : trois versions des Configs en neuf mois, des « Communities » avec bannissements et annonces ([DevForum, Communities](https://devforum.roblox.com/t/introducing-roblox-communities/3268307)), et ses propres agents d'analyse ([Roblox, lettre T3 2026](https://s27.q4cdn.com/984876518/files/content_files/Q3-2026-Earnings-Shareholder-Letter.pdf)).
- Un écran de programmation dans le Creator Hub suffirait à rendre banale la fonction événements.

**Côté Discord, le risque est plus faible.**
- Discord a bloqué vers 2021 les webhooks envoyés depuis les serveurs Roblox ([DevForum, proxy webhooks](https://devforum.roblox.com/t/what-is-a-proxy-why-do-we-need-it-for-discord-webhooks-now/1499581)). Faire tout passer par le serveur du SaaS évite ce problème.
- La politique développeur de Discord interdit de contourner les limites d'API ([Discord, Developer Policy](https://support-dev.discord.com/hc/articles/8563934450327)). On ne peut donc pas multiplier les bots en marque blanche dans le seul but d'obtenir plus de débit.

## Le client qui paie : un jeu en croissance avec des modérateurs sur Discord

### Six segments, dont deux hors d'atteinte

| Segment | Profil | Discord avec équipe ? | Peut installer le module ? | Intérêt pour le produit |
|---|---|---|---|---|
| Solo, loisir | La majorité des créateurs ; revenu médian ~1 500 $/an | Discord souvent, équipe rarement | Oui | Gratuit (stats) |
| Petite équipe (2 à 10) | Jeu vivant, revenus modestes | Parfois | Oui | Fort pour les codes ; Pro au-delà d'environ 500 CCU |
| Jeu en croissance | Centaines de CCU et plus, modérateurs bénévoles ou payés | Oui | Oui | **Cœur de cible** : codes, événements, signalements, bans |
| Studio pro ou de marques | Gamefam, Super League… ; dizaines à centaines d'entreprises | Oui, parfois géré par la marque | Oui, après revue de sécurité | Studio ou sur mesure ; exige fiabilité et traçabilité |
| Communautés de jeu de rôle type ER:LC | Serveurs privés dans le jeu d'un autre studio | Oui, grosses équipes | **Non** | Hors cible (déjà servies par Melonly, ERM) |
| Clans et groupes de fans | Gestion de rangs | Oui | Non | Hors cible |

Les communautés de jeu de rôle comme ER:LC montrent qu'il existe un vrai marché payant de bots Discord pour gérer des équipes. ERM est présent sur 27 800 serveurs ([discordbotlist, ERM](https://discordbotlist.com/bots/erm)). Ces communautés ne possèdent pas le jeu dans lequel elles jouent : elles passent par l'API de l'éditeur du jeu ([Melonly, ER:LC](https://docs.melonly.xyz/docs/Dashboard/erlc)). Elles ne peuvent donc pas installer le module.

Les clans et groupes cherchent surtout à gérer des rangs. Des bots gratuits comme RoControl le font déjà ([DevForum, RoControl](https://devforum.roblox.com/t/rocontrol-free-discord-bot-for-roblox-group-management/4817212)).

### Cinq personas, un seul payeur

**1. Le propriétaire ou développeur principal décide et paie.** C'est lui qui contrôle l'expérience et peut créer les clés Open Cloud. Dans les jeux qui rapportent, c'est souvent un adulte : en 2023, plus de 90 % des 1 000 expériences les plus jouées appartenaient à des développeurs de 18 ans et plus ([GameSpot](https://gamespot.com/articles/roblox-boss-talks-teens-making-money-on-the-game-disputes-exploitation-claims/1100-6522420/) ; [PSU](https://www.psu.com/news/roblox-either-cant-defend-itself-on-questions-of-its-alleged-exploitation-of-child-labour-or-doesnt-want-to)). Mais l'ensemble des créateurs est jeune : environ 75 % ont moins de 24 ans ([USENIX Security 2026](https://www.usenix.org/system/files/conference/usenixsecurity26/sec26_prepub_song-qiurong.pdf)).

**2. Le scripteur filtre l'achat.** Il peut construire lui-même la plomberie Data Store et messagerie. C'est lui qui dira « je peux le faire moi-même », et il le dit parfois pour apprendre : « I want to make it myself, so I can learn with it » ([DevForum, 2025](https://devforum.roblox.com/t/discord-to-roblox-ban-bot/3963114)).

**3. Le community manager gagne le plus en confort.** Il publie les codes, organise les concours et les événements. Il est celui qui profite le plus de pouvoir agir sans ouvrir Studio.

**4. Les modérateurs utilisent l'outil tous les jours, sans le payer.** Ce sont souvent des adolescents bénévoles. Ils demandent des permissions par niveau : un admin bannit, un modérateur ne fait qu'expulser ([DevForum, ban bot 2020](https://devforum.roblox.com/t/v2-discord-to-roblox-ban-bot-100-free-end-user-friendly-stable/553411)). Les outils concurrents ajoutent des journaux d'audit qui indiquent qui a fait quoi et quand ([DevForum, RoControl](https://devforum.roblox.com/t/rocontrol-free-discord-bot-for-roblox-group-management/4817212)).

**5. Le producteur d'un studio de marques achète comme une entreprise.** Il organise des événements datés, du type FIFA. Il exige fiabilité, traçabilité et revue de sécurité, et l'achat passe par un service achats.

Une étude qualitative auprès de 18 jeunes créateurs de 14 à 19 ans montre à quoi ressemble ce public ([Choi, Choi & Seering, CHI 2025](https://arxiv.org/html/2502.18120v1)) :
- 17 sur 18 utilisent Discord ;
- les arnaques y sont fréquentes ;
- les parents se méfient souvent.

Les adolescents sont des utilisateurs, rarement des acheteurs.

### Les problèmes : la modération fait mal, les codes et les événements font perdre du temps

**Les tricheurs sont la douleur la plus forte.** En 2022, un jeu d'environ 200 joueurs simultanés recensait :
- 15 638 tickets Discord signalant des tricheurs ;
- 4 845 demandes de levée de bannissement ;
- environ 27 000 bannissements.

Son développeur disait n'avoir « jamais vu » le bouton de signalement de Roblox produire le moindre effet ([DevForum, 2022](https://devforum.roblox.com/t/developers-are-not-equipped-to-deal-with-exploiters/1770356)). La plainte revient en septembre 2026, avec une proposition : transmettre les signalements aux modérateurs autorisés du jeu ([DevForum, 2026](https://devforum.roblox.com/t/more-moderation-on-exploiters/4903294)). Le jeu à succès The Forge n'accepte les signalements de tricheurs que via son Discord officiel ([Roonby](https://roonby.com/2025/12/10/how-to-file-an-exploit-report-in-the-forge-roblox/)). Des scripts de signalement se vendent même sur BuiltByBit ([BuiltByBit](https://builtbybit.com/resources/roblox-player-report-system.86088/updates)).

**Les codes promo sont un besoin fréquent mais peu douloureux.** Dès 2019, des développeurs demandaient comment ajouter des codes « sans arrêter les serveurs » ([DevForum, 2019](https://devforum.roblox.com/t/live-redeemable-codes/274442)). En 2021, un tutoriel stockait les codes dans le nom d'un webhook Discord pour pouvoir les modifier depuis Discord ([DevForum, 2021](https://devforum.roblox.com/t/how-to-make-a-discord-roblox-codes-for-redeem-codes-gui/1536640)). Un outil promettait de ne « même plus toucher à Roblox Studio » pour ajouter des codes ([DevForum, BlueJay](https://devforum.roblox.com/t/bluejay-twitter-codes-made-easy/1361197)).

**Les événements en direct n'ont eu de solution native qu'en 2025.** En 2023, à la question de lancer un « double argent » dans tous les serveurs, un développeur répondait « je ne suis pas sûr que ce soit possible » ([DevForum, 2023](https://devforum.roblox.com/t/2389624)). Les Configs ont réglé l'interrupteur en novembre 2025. Elles n'ont réglé ni la programmation, ni l'annonce, ni l'accès pour les non-développeurs. Lors du lancement de la gestion des serveurs en septembre 2025, une demande récurrente des développeurs était un planificateur de redémarrages ([DevForum, Server Management](https://devforum.roblox.com/t/introducing-server-management/3941907)).

**Les stats sont déjà banales.** RoLive offre depuis 2021 un salon de stats gratuit, « pas un essai » ([DevForum, RoLive](https://devforum.roblox.com/t/rolive-a-roblox-game-group-stats-tracking-discord-bot/1237679)).

Ce qu'on en tire :
- La modération est la douleur la plus forte, mais elle est banalisée : elle sert d'appât.
- Les codes et les événements sont ce qui distingue le produit : c'est là qu'on fait payer.
- La valeur vendue, c'est le temps gagné par l'équipe non technique et le fait d'avoir tout dans un seul outil.

### Une volonté de payer réelle, mais concentrée en haut du classement

Pour le créateur médian, les prix prévus pèsent lourd :

| Offre | Coût annuel | Part du revenu DevEx médian (~1 500 $) |
|---|---|---|
| Pro à 29 $/mois | 348 $ | **23 %** |
| Studio à 99 $/mois | 1 188 $ | **79 %** |

Le créateur médian ne paiera donc pas.

Les signes de paiement existent pourtant :
- Hyra a choisi d'être payant uniquement, pour ne garder que les utilisateurs sérieux ([Hyra](https://docs.hyra.io/good-to-know/billing/why-does-hyra-cost-money)).
- ReAdmin est devenu payant en novembre 2023. Le passage a été critiqué, et ReAdmin a baissé son prix de 12 $ à 8 $ ([DevForum, ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977)).
- GameAnalytics vend sa version Pro 99 $ par mois aux studios indépendants ([GameAnalytics](https://gameanalytics.com/indie-program)). Une ligne de budget à 99 $ pour un outil de développeur existe donc chez les studios.

Les objections attendues sont connues :
- **Confier une clé avec droits d'écriture à un tiers.** Roblox recommande de restreindre les clés par adresse IP ([Roblox, clés API](https://create.roblox.com/docs/cloud/auth/api-keys)). Les éditeurs rassurent en promettant de ne jamais demander de mot de passe ([DevForum, RoControl](https://devforum.roblox.com/t/rocontrol-free-discord-bot-for-roblox-group-management/4817212)).
- **Les alternatives gratuites.**
- **La culture du fait maison.**
- **La peur des portes dérobées dans le code de tiers.**
- **Le manque de fiabilité des bots amateurs.**

Enfin, les jeunes créateurs n'ont pas de carte bancaire. Payer un SaaS en Robux n'a aucune voie autorisée connue, et un développeur avertit que cela « pourrait enfreindre les règles » ([DevForum](https://devforum.roblox.com/t/2520383)).

## 29 $ et 99 $ se défendent au-dessus d'environ 500 joueurs simultanés

### Les prix de référence du marché

| Outil | Prix |
|---|---|
| Bloxlink | 5,99 à 9,99 $/mois |
| blox.report | 7,99 $/mois |
| ReAdmin | 8 $/mois + un supplément par joueur suivi |
| MEE6 (bot Discord généraliste) | 11,99 $/mois ([VibeBot](https://www.vibebot.gg/blog/mee6-pricing-explained)) |
| Zyntex | 19 $ et 59 $/mois |
| GameAnalytics Pro (studios indépendants) | 99 $/mois |

Aucun outil pour développeurs Roblox n'a été trouvé avec une entrée à 29 $. Si l'offre Pro est perçue comme un « bot de modération », elle paraîtra **3 à 5 fois trop chère**. Elle doit être vendue comme un outil qui fait gagner de l'argent : codes, événements, pics de joueurs.

### Ce que pèse l'abonnement selon la taille du jeu

| CCU moyen | Gains mensuels estimés (jeu correctement monétisé) | 29 $ en % des gains | 99 $ en % des gains |
|---|---|---|---|
| 100 | 460 à 1 025 $ | 2,8 à 6,3 % | 9,7 à 21,5 % |
| 500 | 2 300 à 5 125 $ | 0,6 à 1,3 % | 1,9 à 4,3 % |
| 1 000 | 4 600 à 10 250 $ | 0,3 à 0,6 % | 1,0 à 2,2 % |
| 10 000 | 46 000 à 102 500 $ | moins de 0,07 % | moins de 0,22 % |

Les gains mensuels sont une fourchette entre deux estimations :
- un estimateur public qui repose sur des hypothèses, soit environ 4,60 $ par joueur simultané et par mois ([Rodex](https://rodex.gg/tools/game-earnings-estimator?mode=ccu&ccu=1000)) ;
- la moyenne de la plateforme, environ 8 à 10 $ par joueur simultané et par mois, calculée à partir des paiements DevEx et des heures jouées du troisième trimestre 2026.

Un jeu mal monétisé gagne 50 à 100 fois moins. Un jeu de 60 à 78 joueurs simultanés rapportait environ 25 000 Robux par an, soit à peu près 95 $ ([DevForum](https://devforum.roblox.com/t/my-game-with-a-60-78-ccu-yearly-average-generates-25k-robux-a-year/3560194)). Pour ces jeux-là, 29 $ par mois dépasse le revenu total en dessous de 300 à 600 joueurs simultanés.

### Ce qu'il faut changer dans la grille prévue

- **Gratuit.** Des stats seules ne font pas venir : des bots gratuits en offrent depuis 2021. L'offre gratuite doit aussi inclure des bannissements et des signalements de base, que les concurrents donnent déjà. Elle peut limiter le nombre de codes par mois.
- **Pro à 29 $.** Le prix tient pour les jeux monétisés au-delà d'environ 500 joueurs simultanés. Il manque un palier d'entrée vers **9 à 12 $**. Sans lui, les jeux de 100 à 500 joueurs simultanés iront vers les outils gratuits.
- **Studio à 99 $.** Le montant n'est pas le problème : c'est environ 0,15 % du revenu moyen d'un compte du top 1 000. Le problème est le contenu. Un « bot au nom du studio » vaut environ 10 $ sur le marché : c'est le prix de Bloxlink Pro ([wiki Bloxlink](https://github.com/bloxlink/wiki/blob/master/bloxlink/faq.md)). Le palier doit regrouper plusieurs jeux, des comptes et rôles d'équipe, un journal d'audit, une API et un support prioritaire.
- **Sur mesure.** Il vise les 100 premiers comptes (10,8 M$ de revenu moyen) à partir de 300 $ par mois.
- **Unité de prix.** Le plus simple est le pic de joueurs simultanés plus le nombre de jeux. ReAdmin pratique déjà un prix lié au nombre de joueurs. Il faut éviter tout pourcentage sur les revenus : les développeurs voient déjà Roblox en garder la majorité.

### La grille proposée

| Offre | Prix | Pour qui | Contenu |
|---|---|---|---|
| Gratuit | 0 $ | 1 jeu, loisir | Stats en direct, signalements vers des fils, bannissements de base, 2 à 3 codes par mois |
| Indie (à tester) | 9 à 12 $/mois | 1 jeu, jusqu'à ~500 CCU en pic | Codes illimités avec compteur, événements simples |
| Pro | 29 $/mois | 1 à 3 jeux, jusqu'à 2 000–5 000 CCU | Codes et annonces, événements programmés, alertes de stats, rôles de modération |
| Studio | 99 $/mois | 5 jeux et plus, jusqu'à 20–25 k CCU | Plusieurs jeux, comptes et rôles d'équipe, journal d'audit, API, bot au nom du studio, support prioritaire |
| Sur mesure | 300 $/mois et plus | Top 100 à 1 000 | Engagement de disponibilité, durée de conservation des données au choix, hébergement dédié, revue de sécurité |

Les seuils de joueurs simultanés sont des jugements tirés du tableau précédent. Ce ne sont pas des données de marché.

### La facturation

- **Abonnements annuels.** Proposer environ deux mois offerts.
- **Essai.** Ouvrir automatiquement un essai aux jeux au-dessus d'un seuil de joueurs ; blox.report offre déjà 30 jours aux gros jeux ([blox.report](https://blox.report/pricing)).
- **Licence transférable.** Permettre de passer la licence d'un jeu à l'autre, puisque les jeux meurent vite.
- **Marchand officiel.** Encaisser via un « merchant of record » comme Paddle, environ 5 % + 0,50 $ par transaction. Il gère la TVA et les litiges de paiement ([Checkoutpage](https://checkoutpage.com/blog/paddle-pricing)).
- **Boutique Discord.** Elle est ouverte aux entreprises de l'UE, avec une commission de 15 % sur le premier million de dollars puis 30 % ([Discord, blog 2024](https://discord.com/blog/feast-your-moniteyes-on-todays-exciting-developer-updates)). Une règle de 2024 interdit d'y vendre plus cher qu'ailleurs : à vérifier avant de s'en servir.
- **Robux.** Ne pas les accepter.

## Le DevForum fait connaître, la prospection directe fait vendre

**Le lancement passe par le forum officiel des développeurs.** Bloxlink, RoLive, ReAdmin, Technified et d'autres ont tous démarré dans la rubrique « Community Resources » ([DevForum, Bloxlink](https://devforum.roblox.com/t/bloxlink-a-roblox-discord-bot/758400) ; [DevForum, ReAdmin](https://devforum.roblox.com/t/readmin-manage-your-games-staff-activity-more/3046977)). Un message ne suffit pas : Technified n'avait que 60 serveurs un mois après le sien ([DevForum, Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430)).

**Les annuaires de bots complètent la visibilité.** top.gg, DiscordBotList et l'annuaire d'applications de Discord. Ce dernier offre une page de vente aux applications payantes ([Discord, monétisation](https://docs.discord.com/developers/platform/app-monetization)).

**Les grands serveurs de développeurs donnent accès à l'audience.**
- HiddenDevs : environ 287 000 membres ([Discord, HiddenDevs](https://discord.com/servers/hiddendevs-roblox-211228845771063296)) ;
- Roblox Developers : 86 014 membres ([Discord, Roblox Developers](https://discord.com/servers/roblox-developers-489424959270158356)).

**Les vidéos tutoriels font vendre.** Pour le plugin ScriptMate, c'est la série YouTube elle-même qui a poussé les gens à l'acheter ([DevForum, Plugin Pros](https://devforum.roblox.com/t/plugin-pros-a-creator-spotlight-roundtable-with-elttob-prepsure-and-jotslo/2937749)). Sponsoriser un youtubeur de tutoriels coûte peu : une estimation tierce place GnomeCode autour de 57 à 114 $ par vidéo ([SponsorRadar](https://sponsorradar.com/channels/gnomecode)). Une bonne vidéo serait du type « lancer un événement double XP dans tous ses serveurs en une commande ».

**Le référencement Google est déjà occupé.** Des éditeurs de bots publient des articles « meilleurs bots Discord pour Roblox » ([PeakBot](https://peakbot.pro/blog/best-discord-bots-for-roblox-servers-2026)).

**La prospection directe fera l'essentiel du chiffre d'affaires.** Le segment payant ne compte que 1 000 à 2 000 jeux. On peut les lister à partir des données publiques de joueurs simultanés : RoStats suit 77 322 jeux publics ([RoStats](https://rostats.io/platform)). On les contacte ensuite via leur Discord et leurs community managers. À 1 188 $ par an et par client Studio, un démarchage personnalisé se justifie.

**Deux raccourcis ont fait leurs preuves ailleurs :**
- **Se concentrer sur un seul type de jeu.** ERM a atteint 27 800 serveurs en servant le seul jeu ER:LC ([discordbotlist, ERM](https://discordbotlist.com/bots/erm)). Les simulateurs, qui réunissent 40 % des joueurs suivis par RoStats et vivent de codes et d'événements, seraient une bonne cible.
- **S'appuyer sur un outil déjà installé.** Technified fonctionne avec le système d'administration Adonis ([DevForum, Technified](https://devforum.roblox.com/t/technified-a-free-all-in-one-system-for-roblox-discord-communities/4639430)).

**La conférence des développeurs Roblox n'est pas un canal.** La RDC est sur invitation ([Roblox, RDC](https://create.roblox.com/docs/en-us/creator-programs/rdc)).

**Le message doit éviter « encore un bot Roblox ».** Il doit plutôt dire : « lancez un code ou un événement dans tous vos serveurs en une commande, sans ouvrir Studio, sur les API officielles de Roblox, avec un module open source ».

## Verdict : un bon SaaS autofinancé, si six validations passent

### Les risques classés par gravité

| Rang | Risque | Pourquoi il est sérieux | Parade |
|---|---|---|---|
| 1 | Règles de Roblox sur Discord et la sortie de la plateforme | Mentions de Discord interdites dans le jeu ; codes « venus de Discord » en zone grise ; un jeu déjà retiré pour du code de webhook | Réponse écrite de Roblox ; zéro mention de Discord dans le jeu ; codes publiés aussi sur la page du jeu ; positionnement « outil d'équipe » |
| 2 | Roblox intègre la fonction en natif | Configs programmables (mars 2026), API de bannissement, Communities | Vendre le flux de travail (non-développeurs, annonces, compteurs, audit) ; s'appuyer sur les briques de Roblox au lieu de les concurrencer |
| 3 | Concurrents gratuits et outils faits maison | Bans, stats et annonces gratuits partout ; tutoriels abondants | Offre gratuite généreuse ; faire payer codes et événements ; viser les équipes sans scripteur dédié |
| 4 | Marché étroit et jeux éphémères | 1 000 à 2 000 vrais payeurs ; 40 % des jeux les plus recommandés ont moins de 3 mois | Licence transférable entre jeux ; viser les studios à plusieurs jeux ; abonnements annuels |
| 5 | Confiance (clés API, module tiers) | Clés d'écriture confiées à un tiers ; peur des portes dérobées | Clés limitées à un univers et restreintes par IP, ou OAuth ; module open source et lisible ; journal d'audit |
| 6 | API en bêta et fiabilité | Bannissements en bêta ; messagerie sans garantie ; droits qui peuvent être retirés | Couche d'abstraction ; état enregistré et relu par les serveurs ; solution de repli dans le jeu |
| 7 | Données de mineurs | Signalements avec pseudos et chat ; principes de données d'avril 2026 | Collecte minimale, durée de conservation, politique de confidentialité, avis juridique |
| 8 | Paiement et conjoncture | Mineurs sans carte bancaire ; réservations Roblox −12 % au T3 2026 | Facturer l'entité studio via un marchand officiel ; pas de Robux |

### Pour qui et à quel prix

**C'est une bonne idée comme petite entreprise rentable, pas comme startup financée pour une croissance forte.**

**Le cœur de cible :**
- des équipes indépendantes de 2 à 15 personnes ;
- un jeu en ligne au-delà d'environ 500 joueurs simultanés ;
- un Discord avec des modérateurs ;
- des codes ou des événements chaque semaine.

**La deuxième cible** : les studios à plusieurs jeux, en offre Studio ou sur mesure.

**Hors cible :**
- les créateurs solo de loisir, qui resteront en gratuit ;
- les communautés de jeu de rôle sur le jeu d'un autre ;
- les clans.

**Prix :**
- une offre gratuite généreuse ;
- un palier d'entrée à 9–12 $ à tester ;
- Pro à 29 $ limité par la taille du jeu ;
- Studio à 99 $ centré sur plusieurs jeux et l'équipe plutôt que sur le nom du bot ;
- du sur-mesure à partir de 300 $.

### Les validations à faire en premier

| Ordre | Question | Comment la tester | Seuil indicatif pour continuer |
|---|---|---|---|
| 1 | Roblox accepte-t-il un service payant qui utilise Open Cloud pour le compte de créateurs, et des codes diffusés surtout sur Discord ? | Question écrite au support créateurs ou sur le DevForum ; lecture complète de la politique Roblox sur les applications tierces | Aucune objection écrite, ou des règles claires et applicables |
| 2 | Les jeux en croissance ont-ils ce problème, et paieraient-ils ? | 20 à 30 entretiens avec des jeux de 500 à 10 000 CCU qui ont un Discord avec modérateurs, repérés via les données publiques | Au moins un tiers lance des codes ou des événements chaque semaine et veut un pilote ; 5 engagements payants |
| 3 | Quelle part des jeux rentables a un Discord officiel avec une équipe ? | Échantillon des 500 premiers jeux : liens sociaux, taille et rôles des serveurs | Une majorité a un serveur officiel actif |
| 4 | Zyntex et BloxControl ont-ils déjà livré codes, programmation et marque blanche ? | Créer des comptes, tester, lire les notes de version | Aucun produit ne couvre codes et événements depuis Discord |
| 5 | La technique tient-elle en conditions réelles ? | Prototype : événement programmé via l'API Configs comparé à un Data Store ; stats envoyées par le module ; ban avec expulsion immédiate ; taux de livraison de la messagerie | L'événement est actif dans 100 % des serveurs à la minute prévue |
| 6 | Quel prix d'entrée ? | Page de vente avec paliers par CCU ; comparer 29 $ et une entrée à 9–12 $ | Taux de clic et de précommande par palier |

Les seuils sont des propositions de ce rapport, pas des normes du marché.

Les validations 1 et 2 passent avant tout développement. La 3 et la 4 se font en parallèle, en quelques jours.

## Conclusion

Le débat « copie ou pas » est le mauvais débat. Dans ce créneau, les mécanismes sont gratuits et fournis par Roblox, donc l'originalité ne protège rien. Ce qui se vend, c'est un geste : un community manager ou un modérateur, qui n'ouvre jamais Studio, lance un code, un événement ou un bannissement en une commande, et en garde la trace. Le produit doit donc se juger sur une seule mesure : le nombre d'actions live-ops que les équipes déclenchent chaque semaine. Son vrai concurrent est la feuille de route de Roblox. Trois versions des Configs en neuf mois montrent que la fenêtre se compte en trimestres, pas en années. Le produit doit s'installer comme la couche Discord au-dessus des briques de Roblox, pas comme leur remplaçant.

Côté argent, un plafond réaliste d'environ 1 M$ de revenu annuel en fait une bonne petite entreprise. Pour viser plus grand, il faudrait élargir la cible. D'autres acteurs du secteur visent déjà Roblox et Fortnite à la fois, comme le fonds créateurs de Gamefam ([games.gg](https://games.gg/news/gamefam-5m-fund-ugc/)) ou ForgeGUI ([ForgeGUI](https://forgegui.com/)), mais cette piste n'a pas été étudiée ici. Le test le moins cher et le plus décisif tient en une question écrite à Roblox et vingt conversations avec des équipes de jeux. Il vaut plus qu'un mois de code, car il tranche les deux inconnues que ce rapport ne peut pas lever : la conformité et la volonté de payer.
