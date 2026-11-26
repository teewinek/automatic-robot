# Darna · دارنا

**« Tounes, kima f’darek. »** : la plateforme tunisienne de location courte durée (type Airbnb), avec la carte de toute la Tunisie.

*Darna* veut dire « notre maison ». Sur Darna, on loue une dar, une villa, un houch, une ghorfa ou une tente, de Tabarka à Tataouine, et on paie en dinars.

## Maquettes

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
