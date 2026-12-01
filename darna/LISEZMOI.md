# Darna · دارنا

Darna est une plateforme tunisienne de location courte durée. Le projet contient l’**application mobile**, le **site web**, le **back-office admin** et un **serveur central** qui les relie.

## Lancer Darna

### Mode complet : avec le serveur central (recommandé)
Installe **Node.js 22.13 ou plus récent** depuis https://nodejs.org. Aucun autre paquet n’est nécessaire.

- Windows : double-clique sur `lancer-darna.bat`.
- Mac / Linux : ouvre un terminal dans ce dossier et tape `sh lancer-darna.sh` (ou `npm start`).

Ouvre ensuite http://localhost:8080. Les réservations, annonces, messages et réglages sont enregistrés par le serveur dans `server/darna.db` (SQLite). Tous les appareils connectés au même serveur voient les mêmes données en direct.

**Comptes de démo** (mot de passe : `darna2027`)

| Compte | Rôle | Accès |
|---|---|---|
| amine@darna.tn, clara@darna.tn | Voyageur | App et site |
| selma@darna.tn, karim@darna.tn | Hôte | App et site, mode hôte |
| admin@darna.tn | Admin | Tout le back-office |
| support@darna.tn | Support | Réservations, litiges, messages |
| finance@darna.tn | Finance | Paiements, versements, frais, exports |
| moderation@darna.tn | Modération | Annonces et vérification d’identité |
| editeur@darna.tn | Éditeur | Bannière et codes promo |

Sur ton téléphone : connecte-le au même Wi-Fi que le PC et ouvre `http://ADRESSE-IP-DU-PC:8080/app.html`.

### Mode démo locale : sans serveur
Double-clique sur `web.html` (le site), `app.html` (l’application) ou `admin.html` (le back-office). Tout fonctionne, mais les données restent dans ce navigateur et ne sont pas partagées entre appareils.

## Ce que fait le serveur central

- **Comptes et sessions** : mots de passe chiffrés (scrypt), cookie de session HttpOnly, limite de tentatives de connexion.
- **Permissions vérifiées côté serveur pour chaque action.** Un voyageur ne voit que ses réservations. Un hôte ne gère que ses annonces. Chaque rôle de l’équipe n’accède qu’à ses outils.
- **Pas de double réservation.** Chaque nuit réservée est une ligne en base avec une clé unique (logement + nuit). Deux personnes qui réservent les mêmes dates en même temps : la deuxième est refusée.
- **Blocage des dates pendant le paiement** : les dates sont réservées 10 minutes pour le voyageur qui paie.
- **Prix calculés par le serveur** (le prix envoyé par l’app est ignoré), avec les frais, la réduction longue durée, le prix du week-end et les codes promo (avec limite d’utilisations).
- **Grand livre financier** : chaque paiement, remboursement et versement est lié à une réservation et a un numéro de transaction.
- **Journal d’audit** : chaque action de l’équipe et des hôtes est enregistrée.
- **Temps réel** : les changements arrivent dans toutes les apps ouvertes (Server-Sent Events).
- **Exports CSV** réels : réservations, grand livre, journal d’audit.
- **Expiration automatique** des demandes sans réponse de l’hôte sous 24 h.

## Vérification d’identité et badge bleu

- Chaque voyageur et chaque hôte a un **profil complet** : photo, téléphone, date de naissance, n° de CIN, adresse, ville de résidence, ville d’origine, langues, présentation.
- Dans l’app (Profil › « Vérifie ton identité ») et sur le site (menu › « Mon profil & vérification »), l’utilisateur envoie sa **CIN recto et verso, un selfie avec la pièce**, et pour les hôtes un **justificatif de domicile** et un **titre de propriété ou contrat**.
- Les pièces d’identité sont **privées** : seuls le propriétaire, la modération et l’admin peuvent les ouvrir. Le support voit le statut, pas les documents. Les autres utilisateurs ne voient qu’un profil public.
- Dans **Admin › Utilisateurs & KYC**, l’équipe ouvre le profil, regarde chaque document en grand (zoom, rotation), valide ou refuse chaque pièce, puis : **Valider l’identité** (badge bleu), **Demander des documents** (message envoyé dans l’app), **En examen**, **Refuser** (avec motif), **Suspendre**. Elle peut aussi modifier le profil, ajouter des notes internes, voir l’historique, les réservations, les annonces, les messages et la localisation sur la carte.
- **Un hôte sans badge bleu ne peut pas publier d’annonce** (réglable dans Admin › Paramètres › Réservations).

## Modération des annonces

Admin › Annonces : aperçu complet (photos, description, équipements, hôte, contrôles qualité), puis **Accepter et publier**, **Mettre en vérification** avec une date limite, **Demander des modifications** avec un délai, **Refuser** avec un motif, **Éditer** l’annonce (texte, prix, capacité, équipements, photos), **Mettre en pause**. L’hôte voit le statut, la date limite et les messages dans son mode hôte, peut répondre et renvoyer l’annonce après correction. Ce qui est accepté apparaît aussitôt dans l’app et sur le site.

## Contrôle de l’app et du site depuis l’admin

- **Contenu & popup** : popup avec photo ou vidéo (envoi de fichier), titre, texte, bouton (catégorie, annonce ou lien https), affichage sur l’app, le site ou les deux, aperçu en direct téléphone et ordinateur. Bannière, haut de la page d’accueil du site, intro animée et slogan.
- **Paramètres** : logo (envoi d’image), nom, couleurs de la marque, activation de chaque fonctionnalité (expériences, Darna AI, carte, avis, messagerie, inscriptions, codes promo, réservation instantanée), maintenance séparée pour l’app et le site, règles de réservation, frais, moyens de paiement.
- **Support client et litiges** : envoi de fichiers (photo, PDF, vidéo) et de liens, réponses rapides, statut des conversations, priorité, assignation, délai (SLA) et décision avec montant remboursé.
- **Paiements & versements** : flux de trésorerie, soldes par hôte, lot de versements, rapprochement réservations/transactions, grand livre filtrable.

## Carte, monde et météo réelle

- La carte montre maintenant **le monde entier** autour de la Tunisie (Natural Earth, domaine public), la Tunisie restant mise en valeur (contour orange lumineux quand on dézoome). Bouton globe : vol animé vers le monde, puis retour sur la Tunisie.
- **Intro animée** à l’ouverture : la caméra descend de la Méditerranée vers la Tunisie pendant que la côte se dessine, puis les prix apparaissent.
- **Météo réelle** (bouton soleil) via Open-Meteo, service gratuit sans clé : température, soleil, nuages qui passent, pluie qui tombe, orages, pour 16 villes, sur la carte de l’app, du site, de l’admin et des pages des villes. Un clic sur une ville donne le détail.
- **Prévisions sur 7 jours** sur chaque logement (app, site, pages Google) et chaque page de ville.
- Si le service météo est injoignable, une estimation saisonnière s’affiche, clairement indiquée comme telle.
- `shared/world.js` est généré par `tools/build-world.js` à partir des paquets npm `world-atlas` et `topojson-client`.

## Photos des logements et des hôtels

- Dans l’app (mode hôte › Annonces › Photos), dans l’assistant d’ajout et dans l’admin (Annonces › Éditer) : **ajouter** (plusieurs photos d’un coup, depuis le téléphone ou la galerie Darna), **supprimer**, **réordonner en glissant**, **choisir la couverture**.
- Les grandes photos sont **réduites et compressées** avant l’envoi (1 800 px maximum).
- Le serveur vérifie que seul l’hôte de l’annonce (ou la modération) peut modifier ses photos, et refuse les références dangereuses.
- Nouveaux types : « Hôtel / maison d’hôtes » et « Chambre d’hôtes ».

## Pages d’aide, d’information et référencement (SEO)

- **31 pages** comme sur les grandes plateformes, adaptées à la Tunisie : Centre d’aide (avec recherche), Assistance sécurité (197, 198, 190), Darna Protect, Lutte contre la discrimination, Assistance handicap, Options d’annulation, Problème de voisinage, Paiements ; Mettez votre logement / hôtel / expérience / service sur Darna, Darna Protect hôtes, Ressources, Community Center, Hébergement responsable, Cours gratuit, Co-hôte, Parrainage ; À propos, Édition été 2026, Newsroom, Carrières, Investisseurs, Cartes cadeaux, Séjours d’urgence, Application ; Conditions, Confidentialité, Cookies, Mentions légales.
- Le contenu est écrit une seule fois dans `shared/pages.js` et s’affiche dans le **site**, dans l’**app** (Profil › Aide & informations) et dans les **pages statiques** pour Google.
- **Formulaires réels** : sécurité, voisinage (même sans compte), hôtels, expériences, services, co-hôte, parrainage, presse, candidatures, investisseurs, séjours d’urgence. Tout arrive dans **Admin › Demandes** (prise en charge, notes, réponse par e-mail ou dans l’app). Limite de 10 envois par heure et par adresse IP.
- **Cartes cadeaux réelles** : achat de 50 à 1 000 DT, code unique à usage unique, visible seulement par l’acheteur, utilisable au paiement par n’importe qui.
- **Pages pour les moteurs de recherche** (générées par `npm run build:seo`) : `info/…` (31 pages + plan du site), `location-vacances/…` (35 villes + index des destinations, avec prix moyens, choses à faire, saison, aéroport, carte, FAQ) et `logement/…` (une page par logement). Chaque page a son titre, sa description, l’URL canonique, Open Graph, et des données structurées (Organization, BreadcrumbList, FAQPage, TouristDestination, VacationRental avec note et prix).
- `sitemap.xml` et `robots.txt` sont générés (l’admin et l’API sont exclus). L’adresse du site se règle avec `DARNA_SITE=https://ton-domaine.tn npm run build:seo`.
- Pour viser la première place sur Google, il faudra en plus : un vrai nom de domaine, déclarer le sitemap dans Google Search Console, une fiche Google Business, des avis réels, des liens depuis des sites tunisiens, et des versions en arabe et en anglais des pages.

## Nouveautés v12

- **Nouveau logo** inspiré de la porte de Sidi Bou Saïd : arc outrepassé aux claveaux noirs et blancs, porte bleue cloutée et heurtoirs. Au survol, la porte s’entrouvre sur une lumière chaude. Icônes de l’app (`img/icon-192.png`, `img/icon-512.png`) et `img/logo.svg` régénérés.
- **Intro animée** (app et site, une fois par visite) : l’arc se dessine, les claveaux se mettent en place, la porte s’ouvre sur la lumière, le nom s’écrit, puis le logo vole jusqu’à sa place dans l’en-tête. Désactivable dans Admin › Contenu › Intro.
- **Barre des univers** : quand on descend, les icônes se rétractent et disparaissent ; quand on remonte, elles reviennent une par une. Le fond de l’onglet actif se déplace comme un liquide (il s’étire sur les deux onglets puis se pose), à la manière de la Dynamic Island. Nouvelles icônes tunisiennes : maison de Sidi Bou Saïd à coupole bleue et bougainvillier, riad-hôtel à coupole dorée et arcades.
- **Comme sur Airbnb** : badge « Coup de cœur voyageurs » (note ≥ 4,9 et 50 avis), notes par catégorie (propreté, exactitude, arrivée, communication, emplacement, qualité-prix) et répartition des notes, bloc « À savoir » (règlement, sécurité, annulation avec la date limite), **listes de favoris** nommées (le cœur ouvre « Enregistrer dans une liste », pages de listes dans l’app et sur le site), **histogramme des prix** avec double curseur, **consultés récemment** sur l’accueil.
- **Admin** : **SEO & référencement** (titre, description, mots-clés, codes Google Search Console et Bing, indexation, aperçus Google et réseaux sociaux, annonces à améliorer), **Communication** (notification envoyée à tous, aux voyageurs ou aux hôtes, avec aperçu téléphone et historique), **Avis** (filtrer, masquer ou republier ; la note du logement est recalculée).
- **SEO** : une page par expérience et par service (`experience/…`, données TouristTrip et Service), **35 guides des villes en arabe** (`ar/location-vacances/…`) reliés aux versions françaises par hreflang, **sitemap avec images** : 134 adresses au total.

## Recherche, accueil et outils (v11)

- **Icônes vivantes** : chaque icône bouge doucement au repos, joue une petite scène au survol (avion autour du globe, fumée de la cheminée, étoiles de l’hôtel, nuages autour de la montgolfière, ondes de la cloche) et éclate en particules avec un petit son au clic. Un fond arrondi glisse sous l’onglet choisi.
- **Barre de recherche** façon Airbnb : la partie active se met en relief ; destination avec recherches récentes et suggestions (photos, nombre de logements), **calendrier deux mois** (survol de la période, dates passées bloquées), **dates flexibles** (± 1, 2, 3 ou 7 jours, vraiment pris en compte dans les résultats), **voyageurs** (adultes, enfants, bébés, animaux : seuls les logements « Animaux acceptés » restent).
- **Nouvel accueil du site** à la place des photos penchées : titre animé dont la destination change toute seule et allume la tuile correspondante d’une mosaïque (bento) de destinations, avec effet 3D au survol, note moyenne et accès à Darna AI.
- **Comparateur** : bouton « Comparer » sur chaque logement, jusqu’à 3, tableau côte à côte (prix, total du séjour, note, capacité, équipements), le meilleur de chaque ligne en vert.
- **Admin › Réservations › Planning 30 jours** : tous les logements en ligne sur 30 jours, réservations confirmées, en attente et jours bloqués, taux d’occupation ; un clic ouvre la réservation.

## Univers : Tout voir, Logements, Hôtels, Expériences, Services

- En haut du site et de l’app, une barre avec des **icônes illustrées animées** (globe, maison, hôtel, montgolfière, cloche de service) permet de passer d’un univers à l’autre avec une transition animée.
- **Hôtels** : hôtels de charme et maisons d’hôtes (type « Hôtel… », « Maison d’hôtes », « Chambre d’hôtes »).
- **Services** (nouveau) : chef à domicile, transfert aéroport, photographe, hammam, ménage, voiture livrée. Réservables comme les expériences.
- **Admin › Expériences & services** : ajouter, modifier (photo, prix, unité, durée, places par jour, hôte) et masquer chaque élément ; c’est visible tout de suite dans l’app et sur le site.
- Site : grande barre de recherche Destination · Dates · Voyageurs, lumière qui suit la souris sur l’accueil, boutons « aimantés », transitions entre les pages.
- App : changement d’univers animé avec vibration, bandeau par univers, fiche service avec prestataire vérifié.
- Admin : menu repliable, notifications, transitions entre les sections.

## Trois pages séparées

Il n’y a plus de page « suite » ni de barre pour passer d’une application à l’autre :
- `web.html` : le site (c’est aussi l’adresse d’accueil, `/` y redirige) ;
- `app.html` : l’application, en plein écran sur téléphone, et seule au centre de l’écran, en forme de téléphone, sur ordinateur ;
- `admin.html` : le back-office, réservé à l’équipe (non référencé par Google).

Les trois partagent toujours les mêmes données en direct quand le serveur tourne.

## Les fichiers

| Fichier / dossier | Rôle |
|---|---|
| `server/server.js` | Serveur central : API, base SQLite, sessions, permissions, temps réel, exports |
| `shared/domain.js` | Règles métier : réservation, annulation, prix, remboursements, litiges, droits. Le même code tourne sur le serveur et en mode local. |
| `shared/seed.js` | Données de départ, 24 gouvernorats, comptes de démo |
| `shared/store.js` | Lien entre les apps et le serveur (ou stockage local si pas de serveur) |
| `shared/ui.js` | Composants communs : badge bleu, formulaire de vérification, popup, maintenance, pièces jointes |
| `shared/pages.js`, `shared/pages.css`, `shared/site.js` | Pages d’aide et d’information, guides des villes, pages statiques |
| `tools/build-seo.js` | Génère les pages pour Google, `sitemap.xml` et `robots.txt` |
| `shared/docs.js` | Vrais fichiers : facture PDF, calendrier .ics, CSV, lien Google Maps |
| `shared/fx.js`, `shared/core.css`, `shared/geo.js` | Animations, carte de la Tunisie, design system |
| `index.html` | Redirige vers le site (`web.html`) |
| `app.html` + `app/` | Application mobile (installable sur téléphone) |
| `web.html` + `web/` | Site web |
| `admin.html` + `admin/` | Back-office |

Pour remettre les données de départ : Admin › Paramètres › « Réinitialiser toutes les données » (compte admin).

## Pas encore fait

- Paiement réel : il faut un contrat avec un prestataire (ClicToPay, Flouci, D17) et ses clés d’API. Aujourd’hui le paiement est simulé mais enregistré dans le grand livre.
- Notifications push et e-mails : il faut un service d’envoi (Firebase, e-mail transactionnel).
- Lecture automatique des pièces d’identité et comparaison du visage : il faut un service spécialisé (aujourd’hui la vérification est faite par l’équipe).
- Fichiers envoyés : stockés sur le disque du serveur (`server/uploads/`). En production, il faut un stockage sauvegardé.
- Double authentification (MFA) pour l’équipe, CMS avec brouillons et versions, synchronisation iCal avec Airbnb et Booking, co-hôtes, regroupement des pins sur la carte.
- Pour la production : base PostgreSQL, hébergement HTTPS, sauvegardes.
