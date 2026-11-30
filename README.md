# Darna · دارنا

**« Tounes, kima f’darek. »** : la plateforme tunisienne de location courte durée (type Airbnb), avec la carte de toute la Tunisie.

*Darna* veut dire « notre maison ». Sur Darna, on loue une dar, une villa, un houch, une ghorfa ou une tente, de Tabarka à Tataouine, et on paie en dinars.

## Darna Suite (v3) : 3 applications reliées

Dossier `darna/`. Ouvre `darna/web.html` (le site), `darna/app.html` (l’app) ou `darna/admin.html` (l’admin), chacune séparément, ou lance le serveur (voir `darna/LISEZMOI.md`) :

| Fichier | Application |
|---|---|
| `index.html` | Redirige vers le site |
| `app.html` + `app/` | Application mobile (plein écran sur téléphone) |
| `web.html` + `web/` | Site web darna.tn |
| `admin.html` + `admin/` | Back-office admin |
| `shared/` | Design system (`core.css`), animations et carte (`fx.js`), données partagées (`store.js`), contour de la Tunisie (`geo.js`) |

Les trois apps lisent et écrivent le même `Store` (stocké dans le navigateur et diffusé en direct entre onglets). Par exemple :
- une réservation faite dans l’app ou sur le site apparaît tout de suite dans l’admin et dans le mode hôte ;
- une annonce ajoutée dans le mode hôte arrive dans la modération admin, puis est publiée dans l’app et sur le site une fois approuvée ;
- les messages au support et les litiges ouverts dans l’app sont traités dans l’admin, et la réponse revient en notification ;
- les codes promo, les frais, les moyens de paiement et la bannière modifiés dans l’admin s’appliquent immédiatement au paiement et à l’accueil.

## Prototype interactif (v2)

Ouvre `prototype/index.html` dans un navigateur (aucune installation nécessaire). Sur téléphone, l’app s’affiche en plein écran. Les liens `#app`, `#web` et `#admin` ouvrent directement chaque vue.

- **Intro animée** : la carte de la Tunisie se dessine, les villes s’allument, la porte de Sidi Bou Saïd s’ouvre, puis le logo s’écrit lettre par lettre. L’écran se referme ensuite en cercle.
- **App mobile** : onboarding avec cartes photo animées, catégories avec soulignement animé, chargement en squelette, carrousels de photos (glisser), cœur qui éclate, carte de la Tunisie (déplacer, zoomer, pincer, toucher un prix), recherche (destination, calendrier, voyageurs), filtres en direct, annonce avec photo qui s’agrandit depuis la carte et effet parallaxe, réservation (calcul du prix, carte bancaire qui se retourne, D17, Flouci, paiement en 3 fois), écran de succès avec pétales de jasmin, voyages, favoris, chat avec réponse de l’hôte, mode hôte, interface en arabe (RTL).
- **Site web** : hero animé, recherche, grille d’annonces, carte où les prix s’allument au survol, page annonce avec réservation et calcul du prix, estimation des revenus pour les hôtes.
- **Admin** : chiffres qui défilent, graphiques animés, modération des annonces (approuver/refuser), KYC, réservations (recherche et filtres), versements, litiges, carte de chaleur, paramètres, mode sombre.

Contour de la carte : Natural Earth 1:10m (domaine public, via `world-atlas`). Les photos ont été découpées dans l’image de référence fournie. Les données sont fictives.

## Maquettes (v1)

Ouvrir `design/index.html` dans un navigateur pour voir la version animée. Les photos PNG (@2x) sont dans `design/screens/`.

| Groupe | Écrans |
|---|---|
| Charte | `00-brand-charte` |
| App mobile (14) | splash, onboarding, accueil, carte Tunisie, filtres, annonce, paiement, voyages, messages, favoris, profil, mode hôte, ajout d’annonce, expériences |
| Site web (5) | accueil, recherche + carte, annonce, réservation/paiement, calendrier hôte |
| Admin (8) | tableau de bord, annonces/modération, utilisateurs & KYC, réservations, paiements & versements, litiges & support, analytique & carte, paramètres |

## Charte graphique

**Logo** : une porte de Sidi Bou Saïd (arche blanche, porte bleue, clous dorés) et le mot-symbole `darna.` avec un point rouge harissa.

| Couleur | Hex | Usage |
|---|---|---|
| Bleu Sidi Bou | `#0A4FA3` | Primaire, marque |
| Méditerranée | `#1B8FD6` | Secondaire, liens |
| Harissa | `#E63946` | Bouton d’action (Réserver) |
| Sahara | `#F2B33D` | Accent, badges |
| Olivier | `#4F7A3A` | Succès |
| Jasmin | `#FFFBF3` | Fond |
| Encre | `#0E1B2C` | Texte |

**Typographie** : Plus Jakarta Sans (latin) et Tajawal (arabe, interface RTL complète).

**Motion** : ressort `cubic-bezier(.2,.8,.2,1)` en 320 ms, apparition des prix sur la carte en « pop » successifs, transition d’élément partagé entre la carte et l’annonce, cœur des favoris avec des pétales de jasmin (Lottie).

## Fonctionnalités prévues

- Carte interactive de la Tunisie (24 gouvernorats) avec les prix en direct, et recherche quand on déplace la carte
- Catégories locales : bord de mer, dars et médinas, Sahara, îles, ksour, oasis
- Paiement en TND : carte (ClicToPay/SMT), D17, Flouci, virement, paiement en 3 fois
- Vérification d’identité (CIN/passeport) et badges « Dar certifiée » et « Superhôte »
- Darna AI : planificateur de voyage, prix intelligent pour les hôtes, traduction des messages
- Darna Cover : protection voyageur et hôte
- Mode hôte : revenus, calendrier, synchronisation iCal, assistant de création d’annonce
- Expériences locales : désert, artisanat, cuisine
- Interface FR / عربي / EN
- Admin : modération assistée par IA, KYC, versements groupés avec 2FA, litiges avec délais de traitement (SLA), carte de chaleur, commissions, taxe de séjour, facturation électronique
