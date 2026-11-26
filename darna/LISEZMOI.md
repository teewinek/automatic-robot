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
Double-clique sur `index.html`. Tout fonctionne, mais les données restent dans ce navigateur et ne sont pas partagées entre appareils.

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

## Les fichiers

| Fichier / dossier | Rôle |
|---|---|
| `server/server.js` | Serveur central : API, base SQLite, sessions, permissions, temps réel, exports |
| `shared/domain.js` | Règles métier : réservation, annulation, prix, remboursements, litiges, droits. Le même code tourne sur le serveur et en mode local. |
| `shared/seed.js` | Données de départ, 24 gouvernorats, comptes de démo |
| `shared/store.js` | Lien entre les apps et le serveur (ou stockage local si pas de serveur) |
| `shared/docs.js` | Vrais fichiers : facture PDF, calendrier .ics, CSV, lien Google Maps |
| `shared/fx.js`, `shared/core.css`, `shared/geo.js` | Animations, carte de la Tunisie, design system |
| `index.html` | Accueil de la suite |
| `app.html` + `app/` | Application mobile (installable sur téléphone) |
| `web.html` + `web/` | Site web |
| `admin.html` + `admin/` | Back-office |

Pour remettre les données de départ : Admin › Paramètres › « Réinitialiser toutes les données » (compte admin).

## Pas encore fait

- Paiement réel : il faut un contrat avec un prestataire (ClicToPay, Flouci, D17) et ses clés d’API. Aujourd’hui le paiement est simulé mais enregistré dans le grand livre.
- Notifications push et e-mails : il faut un service d’envoi (Firebase, e-mail transactionnel).
- Envoi de vraies photos par les hôtes : il faut un stockage de fichiers.
- Double authentification (MFA) pour l’équipe, CMS avec brouillons et versions, synchronisation iCal avec Airbnb et Booking, co-hôtes, regroupement des pins sur la carte.
- Pour la production : base PostgreSQL, hébergement HTTPS, sauvegardes.
