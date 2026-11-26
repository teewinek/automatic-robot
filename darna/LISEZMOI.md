# Darna · دارنا

Prototype complet de Darna, la plateforme tunisienne de location courte durée : **application mobile**, **site web** et **back-office admin**, reliés en direct.

## Lancer le projet

**Le plus simple :** double-clique sur `index.html`. Tout fonctionne dans le navigateur, sans installation.

**Recommandé (synchro entre onglets, installation sur téléphone, mode hors ligne) :** lance un petit serveur local.
- Windows : double-clique sur `lancer-darna.bat`
- Mac / Linux : ouvre un terminal dans ce dossier et tape `sh lancer-darna.sh`

Puis ouvre http://localhost:8080 dans le navigateur. Il faut que Python soit installé (python.org).

Pour l’essayer sur ton téléphone : lance le serveur sur ton PC, connecte le téléphone au même Wi-Fi et ouvre `http://ADRESSE-IP-DU-PC:8080/app.html`. Ensuite, dans le profil de l’app, touche « Installer l’app sur mon téléphone ».

## Les fichiers

| Fichier / dossier | Rôle |
|---|---|
| `index.html` | Accueil de la suite : intro animée, accès aux 3 applications, activité en direct |
| `app.html` + `app/` | Application mobile (plein écran sur téléphone, installable) |
| `web.html` + `web/` | Site web |
| `admin.html` + `admin/` | Back-office admin |
| `shared/core.css` | Design system : couleurs, typographie, boutons, animations |
| `shared/store.js` | Données partagées par les 3 applications (sauvegardées dans le navigateur, synchronisées entre onglets) |
| `shared/fx.js` | Icônes, animations, carte interactive de la Tunisie |
| `shared/geo.js` | Contour de la Tunisie (Natural Earth, domaine public) |
| `manifest.webmanifest`, `sw.js` | Installation sur téléphone et fonctionnement hors ligne |
| `img/` | Photos et icônes |

## Comment les 3 applications sont reliées

- Une **réservation** faite dans l’app ou sur le site apparaît tout de suite dans l’admin et dans le mode hôte.
- Une **annonce** ajoutée dans le mode hôte de l’app passe en modération dans l’admin, puis est publiée dans l’app et sur le site.
- Les **expériences** (dromadaire à Douz, poterie à Djerba…) se réservent dans l’app ou sur le site et se gèrent dans l’admin.
- Les **messages au support** et les **litiges** de l’app sont traités dans l’admin ; la réponse revient en notification.
- Les **codes promo**, les **frais**, les **moyens de paiement** et la **bannière** modifiés dans l’admin s’appliquent immédiatement.

Pour revenir aux données de départ : Admin › Paramètres › « Réinitialiser toutes les données ».

## Limites du prototype

- Les données sont stockées dans le navigateur (localStorage) : elles ne sont pas partagées entre deux appareils. Pour une vraie mise en production, il faut un serveur et une base de données.
- Les paiements (carte, D17, Flouci) sont simulés.
- Les données (prix, hôtes, chiffres) sont fictives.
