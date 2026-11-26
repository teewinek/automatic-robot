/* Darna — content pages (help, trust & safety, hosting, company, legal) and city guides.
   One source used by the website, the app and tools/build-seo.js (static pages for search engines). */
(function (root) {
  const GROUPS = [
    ['assistance', 'Assistance', 'Aide, sécurité et annulation'],
    ['accueil', 'Accueil de voyageurs', 'Tout pour devenir hôte'],
    ['darna', 'Darna', 'L’entreprise et ses offres'],
    ['legal', 'Informations légales', 'Conditions et confidentialité']
  ];
  /* page: slug, g(roup), t(itle), nav (short name), d(escription for search engines), ic(on), img, k(icker), lead,
     s: sections [{ h, p: [paragraphs], l: [list], cards: [[icon, title, text]], steps: [[title, text]] }],
     faq: [[question, answer]], form: kind of request form, cta: [label, link] */
  const PAGES = [
    /* ---------- Assistance ---------- */
    { slug: 'aide', g: 'assistance', nav: 'Centre d’aide', t: 'Centre d’aide Darna', ic: 'chat', img: 'medina-patio', k: 'Assistance 7j/7',
      d: 'Centre d’aide Darna : réservation, paiement en dinars, annulation, remboursement, compte et vérification d’identité. Assistance 7j/7 en arabe, français et anglais.',
      lead: 'Trouve une réponse en quelques secondes, ou écris à notre équipe basée en Tunisie. Nous répondons 7 jours sur 7, en arabe, en français et en anglais.',
      s: [{ h: 'Les sujets les plus consultés', cards: [['calendar', 'Réserver un logement', 'Choisir ses dates, payer, recevoir la confirmation de l’hôte.'], ['card', 'Payer en dinars', 'Carte bancaire, D17, Flouci ou paiement en 3 fois.'], ['back', 'Annuler et être remboursé', 'Les conditions d’annulation et les délais de remboursement.'], ['shield', 'Vérifier mon identité', 'CIN ou passeport et selfie pour obtenir le badge bleu.'], ['home', 'Publier mon logement', 'Créer une annonce, fixer son prix, recevoir ses versements.'], ['flag', 'Signaler un problème', 'Logement non conforme, sécurité, comportement.']] },
        { h: 'Nous contacter', p: ['Dans l’app : Profil › Centre d’aide 24/7. Sur le site : menu du compte › Aide. Tu peux joindre des photos et des documents à ton message.', 'En cas d’urgence pendant un séjour, appelle d’abord les secours : Police 197, Protection civile 198, SAMU 190. Préviens-nous ensuite depuis la réservation concernée.'] }],
      faq: [['Comment réserver un logement sur Darna ?', 'Choisis une destination et des dates, ouvre une annonce puis touche « Réserver ». Les dates sont bloquées pour toi pendant le paiement. Avec la réservation instantanée, la confirmation est immédiate. Sinon, l’hôte a 24 heures pour accepter.'],
        ['Quels moyens de paiement sont acceptés ?', 'Carte bancaire (via ClicToPay), D17 de La Poste Tunisienne, Flouci, paiement en 3 fois et, chez certains hôtes, espèces à l’arrivée. Le prix est affiché en dinars tunisiens (DT).'],
        ['Quand l’hôte reçoit-il l’argent ?', 'Le paiement est conservé par Darna et versé à l’hôte après l’arrivée du voyageur. En cas de problème signalé dans les 24 heures, le versement est suspendu le temps de la médiation.'],
        ['Comment modifier les dates de mon séjour ?', 'Ouvre ta réservation › « Changer les dates ». Si le logement est libre, la différence de prix est calculée automatiquement.'],
        ['Que veut dire le badge bleu ?', 'Il signifie que Darna a vérifié la pièce d’identité et le selfie de la personne. Tous les hôtes doivent l’avoir pour publier une annonce.'],
        ['Puis-je réserver pour quelqu’un d’autre ?', 'Oui, mais indique le nom de la personne qui séjourne dans ton message à l’hôte. Tu restes responsable de la réservation.']] },
    { slug: 'securite', g: 'assistance', nav: 'Assistance sécurité', t: 'Assistance sécurité', ic: 'shield', img: 'hero-door', k: 'Ta sécurité d’abord',
      d: 'Sécurité sur Darna : identité vérifiée, paiement protégé, assistance d’urgence 24h/24 et numéros utiles en Tunisie (197, 198, 190). Conseils pour voyageurs et hôtes.',
      lead: 'Identités vérifiées, paiements protégés, messages enregistrés et une équipe joignable à toute heure. Voici comment Darna te protège, et ce que tu peux faire en cas de problème.',
      s: [{ h: 'En cas d’urgence', cards: [['alert', 'Police · 197', 'Agression, vol, menace.'], ['flame', 'Protection civile · 198', 'Incendie, accident, secours.'], ['plus', 'SAMU · 190', 'Urgence médicale.']] },
        { h: 'Ce que Darna fait pour toi', l: ['Vérification d’identité des hôtes (obligatoire) et des voyageurs (badge bleu).', 'Paiement uniquement sur Darna : ne paie jamais un hôte par virement ou en dehors de la plateforme.', 'Messages conservés pour pouvoir t’aider en cas de litige.', 'Contrôle des annonces par notre équipe avant leur mise en ligne.', 'Ligne d’assistance sécurité 24h/24 pendant les séjours.'] },
        { h: 'Conseils pour un séjour serein', l: ['Lis les avis et vérifie le badge bleu de l’hôte.', 'Garde tous les échanges dans la messagerie Darna.', 'À l’arrivée, repère les sorties, l’extincteur et le détecteur de fumée.', 'Partage ton itinéraire avec un proche.'] }],
      faq: [['Un hôte me demande de payer par virement, que faire ?', 'Refuse et signale-le depuis l’annonce (« Signaler »). Un paiement hors de Darna n’est pas protégé et constitue une violation de nos règles.'], ['Je ne me sens pas en sécurité dans le logement', 'Quitte les lieux si nécessaire, appelle le 197 en cas de danger, puis contacte-nous depuis la réservation. Nous t’aidons à te reloger.']],
      form: 'securite' },
    { slug: 'darna-protect', g: 'assistance', nav: 'Darna Protect', t: 'Darna Protect pour les voyageurs', ic: 'shield', img: 'villa-pool', k: 'Inclus dans chaque réservation',
      d: 'Darna Protect : protection incluse dans chaque réservation en Tunisie. Relogement ou remboursement si le logement ne correspond pas, annulation de l’hôte, arrivée impossible.',
      lead: 'Chaque réservation sur Darna inclut Darna Protect, sans frais supplémentaires. Si quelque chose se passe mal, nous trouvons une solution : relogement équivalent ou remboursement.',
      s: [{ h: 'Ce qui est couvert', cards: [['x', 'Annulation par l’hôte', 'Nous t’aidons à trouver un logement équivalent ou te remboursons intégralement.'], ['key', 'Arrivée impossible', 'Clés absentes, hôte injoignable : assistance immédiate et relogement.'], ['home', 'Logement non conforme', 'Moins de chambres, pas d’eau chaude, propreté : remboursement partiel ou total.'], ['clock', 'Assistance 24h/24', 'Une équipe disponible pendant tout ton séjour.']] },
        { h: 'Comment faire une demande', steps: [['Signale le problème dans les 24 heures', 'Depuis ta réservation › « Signaler un problème », avec des photos.'], ['Nous contactons l’hôte', 'Il a la possibilité de corriger rapidement la situation.'], ['Nous décidons', 'Relogement, remboursement partiel ou total, versé sur ton moyen de paiement.']] }],
      faq: [['Faut-il payer en plus pour Darna Protect ?', 'Non, c’est inclus dans le prix de chaque réservation.'], ['Quel est le délai de remboursement ?', 'Le remboursement est lancé le jour de la décision. Il apparaît sous 3 à 10 jours selon ta banque ou ton portefeuille (D17, Flouci).']] },
    { slug: 'anti-discrimination', g: 'assistance', nav: 'Lutte contre la discrimination', t: 'Lutte contre la discrimination', ic: 'users', img: 'medina-patio', k: 'Notre engagement',
      d: 'Darna s’engage contre la discrimination : chaque voyageur et chaque hôte est traité avec respect, quelle que soit son origine, sa religion, son genre ou son handicap.',
      lead: 'Darna doit être un endroit où chacun se sent le bienvenu. Hôtes et voyageurs s’engagent à se traiter avec respect, sans discrimination.',
      s: [{ h: 'Notre règle', p: ['Il est interdit de refuser une réservation, d’imposer des conditions différentes ou de tenir des propos blessants en raison de l’origine, de la nationalité, de la couleur de peau, de la religion, du genre, de l’âge, d’un handicap ou de la situation familiale.', 'Les hôtes peuvent fixer des règles valables pour tous (non-fumeur, pas de fête, nombre de personnes), mais pas cibler une catégorie de personnes.'] },
        { h: 'Ce que nous faisons', l: ['Chaque membre accepte cet engagement à l’inscription.', 'Les signalements sont examinés par une équipe dédiée sous 48 heures.', 'En cas de discrimination avérée, le compte peut être suspendu définitivement.', 'Le voyageur concerné est aidé à se reloger.'] }],
      form: 'discrimination' },
    { slug: 'accessibilite', g: 'assistance', nav: 'Assistance handicap', t: 'Accessibilité et assistance handicap', ic: 'user', img: 'patio-big', k: 'Voyager sans obstacle',
      d: 'Voyager en Tunisie avec un handicap : logements accessibles, équipements détaillés (plain-pied, douche à l’italienne, largeur de porte) et assistance dédiée sur Darna.',
      lead: 'Les hôtes peuvent décrire précisément l’accessibilité de leur logement, et notre équipe t’aide à trouver un lieu adapté.',
      s: [{ h: 'Les informations à vérifier dans une annonce', l: ['Entrée de plain-pied ou présence de marches.', 'Largeur des portes (80 cm conseillés pour un fauteuil).', 'Douche à l’italienne et barres d’appui.', 'Chambre et salle de bain au rez-de-chaussée.', 'Place de parking proche de l’entrée.'] },
        { h: 'Notre aide', p: ['Écris-nous avant de réserver : nous contactons l’hôte pour confirmer les détails, photos à l’appui. Les animaux d’assistance sont acceptés dans tous les logements.'] }],
      form: 'accessibilite' },
    { slug: 'annulation', g: 'assistance', nav: 'Options d’annulation', t: 'Options d’annulation', ic: 'back', img: 'sidi-house', k: 'Remboursements',
      d: 'Conditions d’annulation Darna : annulation gratuite jusqu’à 5 jours avant l’arrivée, remboursement partiel ensuite. Calcul du remboursement et délais en Tunisie.',
      lead: 'Avant de payer, tu vois toujours la date limite d’annulation gratuite. Le remboursement est calculé automatiquement selon la date à laquelle tu annules.',
      s: [{ h: 'Les règles par défaut', cards: [['check', 'Jusqu’à 5 jours avant', 'Remboursement intégral, frais de service inclus.'], ['clock', 'Moins de 5 jours avant', 'Remboursement de 50 % des nuits non effectuées.'], ['x', 'Après l’arrivée', 'Nuits non remboursées, sauf problème couvert par Darna Protect.']] },
        { h: 'Annuler une réservation', steps: [['Ouvre la réservation', 'Dans l’app : Voyages. Sur le site : Mes voyages.'], ['Choisis « Annuler »', 'Le montant remboursé s’affiche avant de confirmer.'], ['Reçois ton remboursement', 'Sur ton moyen de paiement, sous 3 à 10 jours.']] },
        { h: 'Circonstances exceptionnelles', p: ['Catastrophe naturelle, fermeture des frontières, décès d’un proche : contacte-nous avec un justificatif, nous examinons ta demande même hors délai.'] }],
      faq: [['L’hôte peut-il annuler ma réservation ?', 'C’est rare et pénalisé. Si cela arrive, tu es remboursé intégralement et nous t’aidons à te reloger.'], ['Je peux changer mes dates au lieu d’annuler ?', 'Oui : ouvre la réservation › « Changer les dates ». C’est souvent plus avantageux.']] },
    { slug: 'voisinage', g: 'assistance', nav: 'J’ai un problème de voisinage', t: 'Signaler un problème de voisinage', ic: 'home', img: 'left-flowers', k: 'Pour les voisins',
      d: 'Bruit, fête, stationnement : signale un problème lié à un logement Darna près de chez toi. Formulaire ouvert aux voisins, même sans compte.',
      lead: 'Tu habites à côté d’un logement Darna et quelque chose ne va pas ? Dis-le nous, même sans compte. Nous contactons l’hôte et le voyageur.',
      s: [{ h: 'Ce que tu peux signaler', l: ['Bruit excessif ou fête.', 'Stationnement gênant.', 'Déchets ou nuisances.', 'Comportement inquiétant.'] },
        { h: 'Ce qui se passe ensuite', p: ['Nous prévenons l’hôte immédiatement. Les fêtes sont interdites sur Darna : en cas de récidive, l’annonce peut être suspendue. En cas de danger, appelle la police au 197.'] }],
      form: 'voisinage' },
    { slug: 'paiements', g: 'assistance', nav: 'Paiements et remboursements', t: 'Paiements et remboursements', ic: 'card', img: 'phone-villa', k: 'En dinars tunisiens',
      d: 'Payer une location de vacances en Tunisie : carte bancaire, D17, Flouci, paiement en 3 fois. Frais de service, taxe de séjour, factures PDF et remboursements.',
      lead: 'Le prix affiché comprend tout : nuits, frais de ménage, frais de service et taxe de séjour. Aucune surprise à l’arrivée.',
      s: [{ h: 'Moyens de paiement', cards: [['card', 'Carte bancaire', 'Visa, Mastercard et cartes tunisiennes via ClicToPay.'], ['phone', 'D17 et Flouci', 'Paiement mobile en quelques secondes.'], ['calendar', 'En 3 fois', 'Sur les séjours de plus de 300 DT.']] },
        { h: 'Détail du prix', l: ['Prix des nuits (avec réduction semaine ou mois si prévue).', 'Frais de ménage fixés par l’hôte.', 'Frais de service Darna.', 'Taxe de séjour par adulte et par nuit.'] },
        { h: 'Factures', p: ['Une facture PDF est disponible pour chaque réservation, dans l’app comme sur le site.'] }] },

    /* ---------- Accueil de voyageurs ---------- */
    { slug: 'devenir-hote', g: 'accueil', nav: 'Mettez votre logement sur Darna', t: 'Mettez votre logement sur Darna', ic: 'home', img: 'patio-big', k: 'Devenir hôte',
      d: 'Louez votre dar, villa ou appartement en Tunisie sur Darna : inscription gratuite, versements en dinars, voyageurs vérifiés et Darna Protect pour les hôtes.',
      lead: 'Publie ton logement gratuitement, fixe tes prix et tes règles, reçois des voyageurs vérifiés et tes versements en dinars.',
      s: [{ h: 'Comment ça marche', steps: [['Vérifie ton identité', 'CIN, selfie et justificatif de propriété : ton badge bleu en 24 h.'], ['Crée ton annonce', 'Photos, équipements, prix : l’assistant te guide en 6 étapes.'], ['Notre équipe la vérifie', 'Elle est publiée dans l’app et sur le site dès qu’elle est validée.'], ['Accueille et sois payé', 'Le versement arrive après l’arrivée du voyageur.']] },
        { h: 'Pourquoi Darna', cards: [['cash', 'Commission transparente', 'Une seule commission sur les réservations, rien à payer pour publier.'], ['shield', 'Darna Protect hôtes', 'Protection en cas de dommages causés par un voyageur.'], ['users', 'Voyageurs vérifiés', 'Identité, avis et historique visibles avant d’accepter.'], ['chart', 'Outils de pro', 'Calendrier, prix du week-end, séjour minimum, statistiques.']] }],
      cta: ['Publier mon logement', 'app.html'] },
    { slug: 'hotels', g: 'accueil', nav: 'Mettez votre hôtel sur Darna', t: 'Hôtels, maisons d’hôtes et dars d’hôtes', ic: 'building', img: 'medina-patio', k: 'Professionnels',
      d: 'Hôteliers et maisons d’hôtes en Tunisie : publiez vos chambres sur Darna, gérez plusieurs unités, synchronisez vos calendriers et touchez une clientèle locale et internationale.',
      lead: 'Boutique-hôtels, maisons d’hôtes, dars de charme : Darna vous apporte une clientèle tunisienne et internationale, avec des outils pensés pour les professionnels.',
      s: [{ h: 'Pensé pour les pros', l: ['Plusieurs chambres ou unités sous un même établissement.', 'Facturation au nom de votre société.', 'Accès pour votre équipe avec des rôles.', 'Accompagnement par un chargé de compte.'] },
        { h: 'Conditions', p: ['Établissement déclaré et autorisé à recevoir du public. Nous vous demanderons votre registre de commerce et votre autorisation d’exploitation.'] }],
      form: 'hotel' },
    { slug: 'proposer-experience', g: 'accueil', nav: 'Proposez votre expérience', t: 'Proposez votre expérience sur Darna', ic: 'star', img: 'ksar-flag', k: 'Guides et artisans',
      d: 'Guides, artisans, cuisiniers : proposez une expérience en Tunisie sur Darna (atelier de poterie, cuisine tunisienne, randonnée, désert) et gagnez un revenu.',
      lead: 'Atelier de poterie à Nabeul, cours de cuisine à Tunis, nuit sous les étoiles à Douz : partage ton savoir-faire avec les voyageurs.',
      s: [{ h: 'Les expériences recherchées', cards: [['cup', 'Cuisine tunisienne', 'Couscous, brik, makroudh, pâtisseries.'], ['arch', 'Patrimoine', 'Médinas, sites romains, ksour.'], ['dune', 'Désert et nature', 'Méharée, oasis, randonnée.'], ['sparkle', 'Artisanat', 'Poterie, tissage, chéchia, céramique.']] },
        { h: 'Nos exigences', l: ['Expertise reconnue et autorisation si l’activité l’exige (guide agréé, par exemple).', 'Accès authentique à un lieu ou une communauté.', 'Petit groupe et accueil chaleureux.'] }],
      form: 'experience' },
    { slug: 'proposer-service', g: 'accueil', nav: 'Proposez votre service', t: 'Proposez votre service sur Darna', ic: 'sparkle', img: 'phone-sidi', k: 'Prestataires',
      d: 'Chef à domicile, photographe, transfert aéroport, ménage, massage : proposez vos services aux voyageurs Darna partout en Tunisie.',
      lead: 'Chef à domicile, transfert depuis l’aéroport, photographe, ménage : rejoins les prestataires recommandés aux voyageurs et aux hôtes Darna.',
      s: [{ h: 'Services recherchés', l: ['Transferts aéroport (Tunis-Carthage, Enfidha, Monastir, Djerba).', 'Chef ou cuisinière à domicile.', 'Ménage et blanchisserie pour les hôtes.', 'Photographie de logement et de voyage.', 'Bien-être : hammam, massage.'] }],
      form: 'service' },
    { slug: 'protect-hotes', g: 'accueil', nav: 'Darna Protect pour les hôtes', t: 'Darna Protect pour les hôtes', ic: 'shield', img: 'villa-pool', k: 'Accueillez sereinement',
      d: 'Darna Protect hôtes : vérification des voyageurs, protection en cas de dommages, assistance 24h/24 et médiation en cas de litige. Inclus gratuitement.',
      lead: 'Chaque réservation est protégée. Vérification des voyageurs, protection en cas de dommages et assistance 24h/24 : inclus, sans frais.',
      s: [{ h: 'Ce qui est inclus', cards: [['users', 'Vérification des voyageurs', 'Identité, avis, historique et motif du séjour.'], ['home', 'Protection des dommages', 'Remboursement des dégâts causés par un voyageur, après examen.'], ['flag', 'Médiation', 'Notre équipe tranche en cas de désaccord.'], ['clock', 'Assistance 24h/24', 'Pendant tous les séjours.']] },
        { h: 'Faire une demande', steps: [['Dans les 14 jours après le départ', 'Depuis la réservation, avec photos et factures.'], ['Le voyageur est contacté', 'Il peut payer directement.'], ['Darna décide', 'Et verse le montant avec ton prochain versement.']] }] },
    { slug: 'ressources-hotes', g: 'accueil', nav: 'Ressources pour les hôtes', t: 'Ressources pour les hôtes', ic: 'file', img: 'hero-door', k: 'Guides pratiques',
      d: 'Guides pour hôtes en Tunisie : fixer son prix, réussir ses photos, accueillir les voyageurs, obligations légales et taxe de séjour, devenir Superhôte.',
      lead: 'Des guides concrets pour attirer plus de voyageurs, mieux les accueillir et gagner plus.',
      s: [{ h: 'Guides', cards: [['cash', 'Fixer le bon prix', 'Compare avec les logements voisins, utilise le prix du week-end et les réductions longue durée.'], ['image', 'Réussir ses photos', 'Lumière du jour, pièces rangées, au moins 5 photos dont le patio et la vue.'], ['key', 'Arrivée autonome', 'Boîte à clés, instructions claires, message la veille.'], ['star', 'Devenir Superhôte', 'Note de 4,8 et plus, réponse en moins d’une heure, aucune annulation.']] },
        { h: 'Règles locales', p: ['Renseigne-toi auprès de ta municipalité et des autorités du tourisme sur les déclarations nécessaires pour louer à des voyageurs. Darna collecte la taxe de séjour affichée dans le prix.'] }] },
    { slug: 'communaute', g: 'accueil', nav: 'Community Center', t: 'Community Center des hôtes', ic: 'chat', img: 'medina-patio', k: 'Entraide',
      d: 'Le Community Center Darna : forum d’entraide entre hôtes tunisiens, conseils, rencontres régionales et annonces de l’équipe.',
      lead: 'Échange avec les hôtes de toute la Tunisie : conseils, retours d’expérience et rencontres près de chez toi.',
      s: [{ h: 'Ce que tu y trouves', l: ['Des discussions par région : Grand Tunis, Cap Bon, Sahel, Djerba, Sud.', 'Les annonces de l’équipe Darna sur les nouvelles fonctionnalités.', 'Des rencontres d’hôtes organisées plusieurs fois par an.', 'Des hôtes ambassadeurs pour accompagner les nouveaux.'] }],
      cta: ['Écrire à l’équipe communauté', 'app.html'] },
    { slug: 'hebergement-responsable', g: 'accueil', nav: 'Hébergement responsable', t: 'Hébergement responsable', ic: 'tree', img: 'left-flowers', k: 'Tourisme durable',
      d: 'Hébergement responsable en Tunisie : économiser l’eau, réduire les déchets, valoriser l’artisanat local et respecter les quartiers. Conseils pour hôtes et voyageurs.',
      lead: 'La Tunisie manque d’eau et ses médinas sont fragiles. Accueillir de façon responsable, c’est protéger ce qui rend nos régions uniques.',
      s: [{ h: 'Bonnes pratiques', cards: [['wave', 'Économiser l’eau', 'Réducteurs de débit, rappel aux voyageurs, linge changé sur demande.'], ['tree', 'Réduire les déchets', 'Bouteilles réutilisables, tri, produits locaux en vrac.'], ['sparkle', 'Acheter local', 'Artisanat, petit-déjeuner avec les produits du marché.'], ['users', 'Respecter le quartier', 'Calme le soir, règles affichées, pas de fêtes.']] }] },
    { slug: 'formation-hotes', g: 'accueil', nav: 'Cours gratuit pour les hôtes', t: 'Participez à un cours gratuit pour les hôtes', ic: 'play', img: 'phone-sidi', k: 'Formation',
      d: 'Formation gratuite pour devenir hôte en Tunisie : créer son annonce, fixer son prix, accueillir les voyageurs. Sessions en ligne et en présentiel.',
      lead: 'En une heure, apprends à créer une annonce qui attire, à fixer ton prix et à accueillir comme un Superhôte. Gratuit, en arabe et en français.',
      s: [{ h: 'Au programme', steps: [['Créer son annonce', 'Titre, description, photos qui donnent envie.'], ['Fixer son prix', 'Saisonnalité, week-ends, réductions.'], ['Accueillir', 'Messages types, arrivée, avis.'], ['Questions-réponses', 'Avec un hôte expérimenté.']] }],
      form: 'formation' },
    { slug: 'co-hote', g: 'accueil', nav: 'Trouver un co-hôte', t: 'Trouver un co-hôte', ic: 'users', img: 'sidi-house', k: 'Se faire aider',
      d: 'Trouvez un co-hôte en Tunisie pour gérer votre logement : accueil des voyageurs, ménage, messages et prix. Idéal pour les Tunisiens résidant à l’étranger.',
      lead: 'Tu vis loin de ton logement ou tu manques de temps ? Un co-hôte de confiance s’occupe de l’accueil, du ménage et des messages.',
      s: [{ h: 'Ce que fait un co-hôte', l: ['Accueil et remise des clés.', 'Ménage et linge entre deux séjours.', 'Réponses aux messages des voyageurs.', 'Ajustement du calendrier et des prix.'] },
        { h: 'Pour les Tunisiens à l’étranger', p: ['Ta maison familiale reste vide une partie de l’année ? Un co-hôte vérifié par Darna peut la louer pour toi et tu reçois tes revenus en dinars.'] }],
      form: 'cohote' },
    { slug: 'parrainage', g: 'accueil', nav: 'Parrainer un hôte', t: 'Parrainer un hôte', ic: 'gift', img: 'villa-pool', k: 'Parrainage',
      d: 'Parrainez un hôte sur Darna : recommandez un propriétaire en Tunisie et recevez une récompense après son premier séjour accueilli.',
      lead: 'Tu connais quelqu’un qui a une belle maison ? Recommande-le : tu reçois un bon de 100 DT dès son premier voyageur accueilli.',
      s: [{ h: 'Comment ça marche', steps: [['Recommande', 'Indique son nom et son téléphone.'], ['Nous l’accompagnons', 'Pour créer son annonce et vérifier son identité.'], ['Tu es récompensé', 'Un bon de 100 DT après son premier séjour.']] }],
      form: 'parrainage' },

    /* ---------- Darna ---------- */
    { slug: 'a-propos', g: 'darna', nav: 'À propos', t: 'À propos de Darna', ic: 'home', img: 'hero-door', k: 'دارنا · Notre maison',
      d: 'Darna (دارنا, « notre maison ») est la plateforme tunisienne de location de vacances : dars, villas et houchs vérifiés dans les 24 gouvernorats, paiement en dinars.',
      lead: 'Darna veut dire « notre maison ». Nous mettons en relation les voyageurs avec des hôtes tunisiens vérifiés, de Tabarka à Tataouine.',
      s: [{ h: 'Notre mission', p: ['Faire découvrir la Tunisie autrement, chez l’habitant, et permettre à chaque famille tunisienne de tirer un revenu de son patrimoine : dar de médina, villa du Cap Bon, houch de Djerba ou maison du Sud.'] },
        { h: 'Ce qui nous distingue', cards: [['map', '24 gouvernorats', 'Toute la Tunisie, pas seulement les côtes.'], ['card', 'Paiement local', 'En dinars, par carte, D17 ou Flouci.'], ['shield', 'Confiance', 'Identités et annonces vérifiées par notre équipe.'], ['chat', 'En derja aussi', 'Une équipe qui parle ta langue.']] }] },
    { slug: 'ete-2026', g: 'darna', nav: 'Édition été 2026', t: 'Darna Édition été 2026', ic: 'sparkle', img: 'villa-pool', k: 'Nouveautés',
      d: 'Darna Édition été 2026 : badge bleu, Darna AI pour planifier ton voyage, paiement en 3 fois, recherche sur la carte et réservation depuis l’app ou le site.',
      lead: 'Les nouveautés de l’été 2026 pour préparer les vacances en Tunisie plus simplement.',
      s: [{ h: 'Nouveautés', cards: [['shield', 'Badge bleu', 'Identité vérifiée pour les hôtes et les voyageurs.'], ['sparkle', 'Darna AI', 'Décris ton envie, on te propose un itinéraire et les logements.'], ['map', 'Recherche sur la carte', 'Déplace la carte, les résultats suivent.'], ['card', 'Paiement en 3 fois', 'Pour étaler le coût des vacances d’été.'], ['star', 'Expériences locales', 'Ateliers, cuisine et désert avec des guides tunisiens.'], ['phone', 'App installable', 'Ajoute Darna à l’écran d’accueil de ton téléphone.']] }] },
    { slug: 'newsroom', g: 'darna', nav: 'Newsroom', t: 'Newsroom Darna', ic: 'file', img: 'medina-patio', k: 'Presse',
      d: 'Espace presse de Darna : communiqués, kit média, logo et contact presse de la plateforme tunisienne de location de vacances.',
      lead: 'Communiqués, chiffres clés et ressources pour les journalistes.',
      s: [{ h: 'Communiqués récents', cards: [['shield', 'Lancement du badge bleu', 'Darna rend la vérification d’identité obligatoire pour tous les hôtes.'], ['sparkle', 'Darna AI', 'Un assistant pour organiser son voyage en Tunisie en quelques questions.'], ['map', 'Toute la Tunisie', 'Darna couvre désormais les 24 gouvernorats.']] },
        { h: 'Kit média', p: ['Logo, captures d’écran et photos libres de droits pour la presse sont disponibles sur demande via le formulaire ci-dessous.'] }],
      form: 'presse' },
    { slug: 'carrieres', g: 'darna', nav: 'Carrières', t: 'Carrières chez Darna', ic: 'users', img: 'phone-sidi', k: 'Rejoins l’équipe',
      d: 'Offres d’emploi chez Darna en Tunisie : développement, support client, modération, marketing. Rejoins une équipe qui construit le tourisme tunisien de demain.',
      lead: 'Nous construisons la plateforme de voyage de référence en Tunisie. Rejoins une équipe engagée, à Tunis ou en télétravail.',
      s: [{ h: 'Postes ouverts', cards: [['grid', 'Développeur·se full-stack', 'Tunis ou télétravail · CDI'], ['chat', 'Conseiller·ère support (arabe, français, anglais)', 'Tunis · CDI'], ['shield', 'Chargé·e de modération et vérification', 'Tunis · CDI'], ['map', 'Responsable développement hôtes · Sud', 'Djerba · CDI']] },
        { h: 'Ce que nous offrons', l: ['Mission utile pour l’économie locale.', 'Télétravail partiel.', 'Crédit voyage Darna chaque année.', 'Formation continue.'] }],
      form: 'candidature' },
    { slug: 'investisseurs', g: 'darna', nav: 'Investisseurs', t: 'Relations investisseurs', ic: 'chart', img: 'hero-door', k: 'Investisseurs',
      d: 'Relations investisseurs Darna : vision, marché du tourisme en Tunisie et contact pour les partenaires et investisseurs.',
      lead: 'Le tourisme est un secteur clé de l’économie tunisienne. Darna veut en devenir l’infrastructure numérique de confiance.',
      s: [{ h: 'Notre vision', l: ['Une plateforme locale, adaptée aux paiements et aux usages tunisiens.', 'La confiance comme avantage : identités, annonces et paiements vérifiés.', 'Une croissance portée par les hôtes de tout le pays, pas seulement les zones touristiques.'] },
        { h: 'Contact', p: ['Les documents financiers sont communiqués aux investisseurs qualifiés sur demande.'] }],
      form: 'investisseur' },
    { slug: 'cartes-cadeaux', g: 'darna', nav: 'Cartes cadeaux', t: 'Cartes cadeaux Darna', ic: 'gift', img: 'sidi-house', k: 'Offrir un séjour',
      d: 'Offrez une carte cadeau Darna de 50 à 1 000 DT, utilisable sur tous les logements et expériences en Tunisie. Envoi immédiat par message.',
      lead: 'Offre un week-end à Sidi Bou Saïd ou une nuit dans le désert. La carte est utilisable sur tous les logements et expériences.',
      s: [{ h: 'Comment ça marche', steps: [['Choisis le montant', 'De 50 à 1 000 DT.'], ['Ajoute un message', 'Il est envoyé avec le code.'], ['Le code est utilisé au paiement', 'Une seule fois, sur n’importe quel séjour.']] }],
      gift: true },
    { slug: 'sejours-urgence', g: 'darna', nav: 'Séjours d’urgence', t: 'Séjours d’urgence', ic: 'alert', img: 'left-flowers', k: 'Solidarité',
      d: 'Séjours d’urgence Darna : hébergement temporaire pour les personnes sinistrées (inondations, incendies) et les équipes de secours en Tunisie, avec des hôtes solidaires.',
      lead: 'Inondations, incendies, catastrophes : des hôtes solidaires proposent un hébergement temporaire aux familles touchées et aux équipes de secours.',
      s: [{ h: 'Pour qui', l: ['Familles dont le logement est devenu inhabitable.', 'Équipes de secours et associations sur le terrain.', 'Personnes déplacées pour des soins urgents.'] },
        { h: 'Pour les hôtes', p: ['Tu peux proposer ton logement gratuitement ou à prix réduit pendant une crise. Darna ne prend aucune commission sur ces séjours.'] }],
      form: 'urgence' },
    { slug: 'application', g: 'darna', nav: 'L’application Darna', t: 'Télécharger l’application Darna', ic: 'phone', img: 'phone-villa', k: 'Sur ton téléphone',
      d: 'L’application Darna pour réserver une location de vacances en Tunisie depuis ton téléphone : carte, messages, réservation et paiement en dinars.',
      lead: 'Réserve, discute avec ton hôte et retrouve ton itinéraire hors connexion. Installe Darna sur ton téléphone en un geste.',
      s: [{ h: 'Dans l’app', cards: [['map', 'Carte de la Tunisie', 'Tous les logements et leurs prix.'], ['chat', 'Messagerie', 'Avec l’hôte et le support, photos comprises.'], ['bell', 'Notifications', 'Confirmation, rappel d’arrivée, offres.'], ['home', 'Mode hôte', 'Gère tes annonces et tes demandes.']] }],
      cta: ['Ouvrir l’app', 'app.html'] },

    /* ---------- Légal ---------- */
    { slug: 'conditions', g: 'legal', nav: 'Conditions générales', t: 'Conditions générales d’utilisation', ic: 'file', img: 'hero-door', k: 'Légal',
      d: 'Conditions générales d’utilisation de Darna : rôle de la plateforme, obligations des hôtes et des voyageurs, paiement, annulation et règlement des litiges.',
      lead: 'Les règles qui s’appliquent à toute personne qui utilise Darna. Version de démonstration, à faire valider par un juriste avant lancement.',
      s: [{ h: '1. Rôle de Darna', p: ['Darna est une plateforme qui met en relation des hôtes et des voyageurs. L’hôte reste responsable de son logement et du respect des règles locales.'] },
        { h: '2. Comptes', p: ['Chaque utilisateur fournit des informations exactes. Les hôtes doivent vérifier leur identité avant de publier. Un compte peut être suspendu en cas de fraude ou de violation des règles.'] },
        { h: '3. Réservations et paiement', p: ['Le paiement est effectué uniquement sur Darna. Le montant est conservé jusqu’à l’arrivée puis versé à l’hôte, déduction faite de la commission.'] },
        { h: '4. Annulation', p: ['Les conditions d’annulation affichées avant le paiement s’appliquent. Voir « Options d’annulation ».'] },
        { h: '5. Litiges', p: ['Les litiges sont d’abord traités par la médiation Darna. À défaut d’accord, les tribunaux compétents de Tunis sont saisis.'] }] },
    { slug: 'confidentialite', g: 'legal', nav: 'Confidentialité', t: 'Politique de confidentialité', ic: 'lock', img: 'hero-door', k: 'Légal',
      d: 'Politique de confidentialité de Darna : données collectées, vérification d’identité, conservation des pièces d’identité, droits d’accès et de suppression.',
      lead: 'Comment Darna collecte, utilise et protège tes données personnelles. Version de démonstration, à faire valider par un juriste et selon la loi organique n° 2004-63 sur la protection des données personnelles.',
      s: [{ h: 'Données collectées', l: ['Compte : nom, e-mail, téléphone.', 'Vérification d’identité : pièce d’identité et selfie.', 'Réservations, messages et avis.', 'Données techniques : appareil, langue.'] },
        { h: 'Pièces d’identité', p: ['Elles ne sont visibles que par toi et par l’équipe de vérification. Elles ne sont jamais montrées aux autres utilisateurs, ni vendues.'] },
        { h: 'Tes droits', p: ['Tu peux demander l’accès, la correction ou la suppression de tes données depuis le centre d’aide.'] }] },
    { slug: 'cookies', g: 'legal', nav: 'Cookies', t: 'Politique relative aux cookies', ic: 'settings', img: 'hero-door', k: 'Légal',
      d: 'Cookies utilisés par Darna : cookie de session sécurisé et préférences (langue, devise, thème). Pas de publicité ciblée.',
      lead: 'Darna utilise le strict minimum.',
      s: [{ h: 'Ce que nous utilisons', l: ['Un cookie de session sécurisé pour te garder connecté.', 'Le stockage local de ton navigateur pour tes préférences : langue, devise, thème, favoris.', 'Aucun cookie publicitaire.'] }] },
    { slug: 'mentions-legales', g: 'legal', nav: 'Mentions légales', t: 'Mentions légales', ic: 'file', img: 'hero-door', k: 'Légal',
      d: 'Mentions légales du site Darna : éditeur, hébergement et contact.',
      lead: 'Informations sur l’éditeur du site. À compléter avec les informations de la société avant la mise en ligne.',
      s: [{ h: 'Éditeur', p: ['Darna · Tunis, Tunisie. Registre de commerce, matricule fiscal et adresse à compléter.'] }, { h: 'Contact', p: ['Via le centre d’aide.'] }] }
  ];

  /* ---------- city guides (location de vacances à …) ---------- */
  const AIR = { TUN: 'Tunis-Carthage', NBE: 'Enfidha-Hammamet', MIR: 'Monastir Habib-Bourguiba', DJE: 'Djerba-Zarzis', TOE: 'Tozeur-Nefta', SFA: 'Sfax-Thyna', TBJ: 'Tabarka-Aïn Draham', GAF: 'Gafsa-Ksar', GAE: 'Gabès-Matmata' };
  const G = {
    'Tunis': ['TUN', 'La capitale mêle médina classée au patrimoine mondial, souks animés et quartiers Art déco du centre-ville.', ['Flâner dans la médina et ses souks', 'Visiter la mosquée Zitouna', 'Découvrir les mosaïques du musée du Bardo', 'Prendre un thé aux pignons sur l’avenue Bourguiba'], 'Toute l’année, idéalement au printemps et en automne.'],
    'Sidi Bou Saïd': ['TUN', 'Le village bleu et blanc perché au-dessus du golfe de Tunis, ses portes cloutées et ses bougainvilliers.', ['Boire un thé au Café des Délices face à la mer', 'Monter au Café des Nattes', 'Descendre à la plage et au port de plaisance', 'Visiter le palais Ennejma Ezzahra'], 'D’avril à octobre.'],
    'La Marsa': ['TUN', 'Station balnéaire chic de la banlieue nord, avec sa corniche, ses cafés et sa longue plage.', ['Se promener sur la corniche', 'Goûter la fameuse bambalouni', 'Nager à la plage de La Marsa ou de Gammarth'], 'De mai à octobre.'],
    'Carthage': ['TUN', 'La cité antique de Didon, entre vestiges puniques et romains, face à la mer.', ['Explorer les thermes d’Antonin', 'Monter sur la colline de Byrsa', 'Voir les ports puniques', 'Assister au Festival international de Carthage en été'], 'Printemps et été.'],
    'Bizerte': ['TUN', 'La ville la plus au nord d’Afrique, son vieux port pittoresque et ses plages sauvages.', ['Se promener autour du vieux port', 'Nager à la plage de Rimel', 'Rejoindre le Cap Blanc'], 'De juin à septembre.'],
    'Tabarka': ['TBJ', 'Station verdoyante du nord-ouest, entre mer turquoise, forêts et fonds coralliens.', ['Plonger parmi les coraux', 'Visiter le fort génois', 'Voir les Aiguilles', 'Profiter des festivals d’été'], 'De mai à octobre.'],
    'Aïn Draham': ['TBJ', 'Village de montagne au cœur des forêts de chênes-lièges, frais en été et parfois enneigé en hiver.', ['Randonner en forêt', 'Observer les cerfs de Berbérie', 'Profiter des sources thermales de Hammam Bourguiba'], 'Été pour la fraîcheur, hiver pour la neige.'],
    'Hammamet': ['NBE', 'La station balnéaire star du Cap Bon : médina au bord de l’eau, jardins de jasmin et longues plages.', ['Se baigner sur les plages de Hammamet', 'Visiter la médina et son fort', 'Découvrir le Centre culturel international (Dar Sebastian)', 'Sortir à Yasmine Hammamet'], 'De mai à octobre.'],
    'Nabeul': ['NBE', 'Capitale de la poterie et de la céramique, avec son grand marché du vendredi.', ['Faire le marché du vendredi', 'Visiter les ateliers de potiers', 'Goûter la harissa et l’eau de fleur d’oranger'], 'Printemps et été.'],
    'Kélibia': ['TUN', 'Port de pêche du Cap Bon dominé par sa forteresse, avec l’une des plus belles plages du pays.', ['Monter au fort de Kélibia', 'Nager à la plage de Mansoura', 'Visiter les ruines de Kerkouane'], 'De juin à septembre.'],
    'Sousse': ['MIR', 'La perle du Sahel : médina classée, ribat et plages animées.', ['Visiter le ribat et la grande mosquée', 'Se perdre dans la médina', 'Profiter de Port El Kantaoui'], 'D’avril à octobre.'],
    'Monastir': ['MIR', 'Ville côtière élégante avec son ribat face à la mer et le mausolée Bourguiba.', ['Visiter le ribat', 'Voir le mausolée Bourguiba', 'Se baigner sur la corniche'], 'De mai à octobre.'],
    'Mahdia': ['MIR', 'Ville paisible sur une presqu’île, réputée pour ses plages de sable fin et ses tisserands.', ['Passer la Skifa el Kahla', 'Se baigner sur les plages', 'Visiter les ateliers de tissage de la soie'], 'De mai à octobre.'],
    'Kairouan': ['MIR', 'Ville sainte et cité inscrite au patrimoine mondial, célèbre pour ses tapis et ses makroudh.', ['Visiter la Grande Mosquée', 'Voir les bassins des Aghlabides', 'Goûter les makroudh', 'Acheter un tapis dans la médina'], 'Printemps et automne.'],
    'El Jem': ['MIR', 'Son amphithéâtre romain, l’un des mieux conservés au monde, est classé au patrimoine mondial.', ['Visiter l’amphithéâtre', 'Assister au festival de musique symphonique en été', 'Voir le musée et ses mosaïques'], 'Printemps et automne.'],
    'Sfax': ['SFA', 'Capitale économique du sud, avec une médina authentique et peu touristique.', ['Arpenter la médina et ses remparts', 'Goûter la chorba et le poisson', 'Prendre le bateau pour Kerkennah'], 'Toute l’année.'],
    'Kerkennah': ['SFA', 'Archipel paisible où l’on pêche encore à la charfia, à une heure de bateau de Sfax.', ['Sortir en mer avec des pêcheurs', 'Faire du vélo entre les palmiers', 'Profiter des plages tranquilles'], 'De mai à septembre.'],
    'Djerba': ['DJE', 'L’île aux rêves : houchs blancs, plages, souks de Houmt Souk et art urbain de Djerbahood.', ['Flâner à Houmt Souk', 'Visiter la synagogue de la Ghriba', 'Voir les fresques de Djerbahood à Erriadh', 'Faire de la poterie à Guellala'], 'D’avril à novembre.'],
    'Gabès': ['GAE', 'La seule oasis maritime de Méditerranée, porte du sud tunisien.', ['Se promener dans l’oasis', 'Visiter le marché aux épices', 'Partir vers Matmata'], 'Printemps et automne.'],
    'Matmata': ['GAE', 'Village berbère connu pour ses maisons troglodytes creusées dans la roche.', ['Visiter une maison troglodyte', 'Découvrir les villages berbères alentour', 'Dormir dans un hôtel troglodyte'], 'D’octobre à avril.'],
    'Douz': ['TOE', 'La porte du Sahara, point de départ des méharées et des nuits sous les étoiles.', ['Faire une balade à dos de dromadaire', 'Dormir dans un campement', 'Assister au Festival international du Sahara en hiver'], 'D’octobre à avril.'],
    'Tozeur': ['TOE', 'Oasis de briques ocre, palmeraie immense et porte des oasis de montagne.', ['Explorer la palmeraie et le vieux quartier Ouled el Hadef', 'Visiter Chebika, Tamerza et Midès', 'Traverser le Chott el Jérid', 'Voir les décors de cinéma d’Ong Jmel'], 'D’octobre à avril.'],
    'Tataouine': ['DJE', 'Terre des ksour, greniers fortifiés perchés qui ont inspiré le cinéma.', ['Visiter le ksar Ouled Soltane', 'Découvrir le village berbère de Chenini', 'Goûter les cornes de gazelle'], 'D’octobre à avril.'],
    'Gafsa': ['GAF', 'Ville du sud-ouest connue pour ses piscines romaines et son oasis.', ['Voir les piscines romaines', 'Visiter la kasbah', 'Partir vers les oasis de montagne'], 'Automne et printemps.'],
    'Le Kef': ['TUN', 'Ville perchée du nord-ouest, riche en histoire, avec sa kasbah et sa basilique.', ['Visiter la kasbah', 'Découvrir la Table de Jugurtha', 'Voir le site antique de Dougga, classé au patrimoine mondial'], 'Printemps et automne.'],
    'Zaghouan': ['TUN', 'Ville d’eau au pied du djebel Zaghouan, d’où partait l’aqueduc vers Carthage.', ['Voir le temple des Eaux', 'Randonner sur le djebel Zaghouan', 'Goûter les kaak warka'], 'Printemps.']
  };
  const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function cityGuide(city, gov) {
    const g = G[city];
    return {
      slug: slug(city), city, gov,
      t: `Location de vacances à ${city}`, k: `${gov ? 'Gouvernorat de ' + gov : 'Tunisie'}`,
      d: `Location de vacances à ${city}, Tunisie : dars, villas et appartements vérifiés, paiement en dinars, annulation flexible. ${g ? g[1].split(',')[0] + '.' : 'Réserve ton séjour sur Darna.'}`.slice(0, 158),
      lead: g ? g[1] : `Découvre ${city} et ses environs depuis un logement vérifié par Darna, chez un hôte tunisien.`,
      todo: g ? g[2] : ['Découvrir le centre et le marché', 'Goûter la cuisine locale', 'Partir à la découverte de la région'],
      season: g ? g[3] : 'Printemps et automne pour des températures douces.',
      airport: g ? `${AIR[g[0]]} (${g[0]})` : null,
      featured: !!g
    };
  }
  function cities(CITIES, GOV) { return Object.keys(CITIES).map(c => cityGuide(c, GOV[c])).sort((a, b) => (b.featured - a.featured) || a.city.localeCompare(b.city)); }
  const page = (s) => PAGES.find(p => p.slug === s);

  /* request forms (sent to the Darna team, visible in Admin › Demandes) */
  const FORMS = {
    securite: ['Signaler un problème de sécurité', 'Décris ce qui s’est passé'], discrimination: ['Signaler une discrimination', 'Décris la situation'], accessibilite: ['Demander de l’aide pour trouver un logement accessible', 'Tes besoins (fauteuil, douche, étage…)'],
    voisinage: ['Signaler un problème de voisinage', 'Adresse ou quartier, date et nature du problème'], hotel: ['Inscrire mon établissement', 'Nom de l’établissement, ville, nombre de chambres'], experience: ['Proposer mon expérience', 'Ton activité, la ville, la durée'],
    service: ['Proposer mon service', 'Ton service et les villes couvertes'], formation: ['M’inscrire au prochain cours', 'Ta ville et ta langue préférée'], cohote: ['Trouver un co-hôte', 'Ville du logement et ce dont tu as besoin'],
    parrainage: ['Recommander un hôte', 'Nom et téléphone de la personne, ville du logement'], presse: ['Contact presse', 'Ton média et ta demande'], candidature: ['Postuler', 'Le poste qui t’intéresse et un lien vers ton CV'],
    investisseur: ['Contacter les relations investisseurs', 'Ta structure et ta demande'], urgence: ['Demander un hébergement d’urgence ou proposer mon logement', 'Ta situation, la ville, le nombre de personnes']
  };

  /* shared HTML for the body of a page (used by the app, the site and the static generator) */
  function render(p, ic, opts = {}) {
    const img = (n) => (opts.base || '') + 'img/' + n + '.jpg', e = esc;
    const sec = (s) => `<section class="pg-sec rv"><h2>${e(s.h)}</h2>${(s.p || []).map(x => `<p>${e(x)}</p>`).join('')}${s.l ? `<ul class="pg-list">${s.l.map(x => `<li>${ic('check', 16)}<span>${e(x)}</span></li>`).join('')}</ul>` : ''}${s.cards ? `<div class="pg-cards">${s.cards.map(([i, t, d], k) => `<div class="pg-card" style="--d:${k * 70}ms"><span class="pg-ic">${ic(i, 22)}</span><b>${e(t)}</b><span>${e(d)}</span></div>`).join('')}</div>` : ''}${s.steps ? `<ol class="pg-steps">${s.steps.map(([t, d], k) => `<li style="--d:${k * 90}ms"><span class="pg-n">${k + 1}</span><div><b>${e(t)}</b><span>${e(d)}</span></div></li>`).join('')}</ol>` : ''}</section>`;
    const faq = p.faq && p.faq.length ? `<section class="pg-sec rv"><h2>Questions fréquentes</h2><div class="pg-faq">${p.faq.map(([q, a]) => `<details><summary>${e(q)}${ic('chev', 18)}</summary><p>${e(a)}</p></details>`).join('')}</div></section>` : '';
    const form = p.form && FORMS[p.form] ? `<section class="pg-sec rv"><h2>${e(FORMS[p.form][0])}</h2><form class="pg-form" data-req="${p.form}"><div class="pg-grid"><label class="fld"><span>Nom</span><input name="name" required maxlength="80" autocomplete="name"></label><label class="fld"><span>E-mail</span><input name="email" type="email" required maxlength="120" autocomplete="email"></label><label class="fld"><span>Téléphone (facultatif)</span><input name="phone" maxlength="30" autocomplete="tel"></label><label class="fld"><span>Ville</span><input name="city" maxlength="60"></label></div><label class="fld"><span>${e(FORMS[p.form][1])}</span><textarea name="text" rows="4" required maxlength="2000"></textarea></label><button class="btn btn-b">${ic('send', 16)} Envoyer à l’équipe Darna</button><p class="pg-small">${ic('lock', 13)} Tes informations sont utilisées uniquement pour traiter ta demande.</p></form></section>` : '';
    const gift = p.gift ? `<section class="pg-sec rv"><h2>Offrir une carte cadeau</h2><form class="pg-form" data-gift="1"><div class="pg-amounts">${[50, 100, 200, 300, 500, 1000].map((v, k) => `<label class="pg-amt"><input type="radio" name="amount" value="${v}" ${k === 1 ? 'checked' : ''}><span>${v} DT</span></label>`).join('')}</div><div class="giftcard"><span class="gc-logo">darna<i>.</i></span><b class="gc-amt" data-gc>100 DT</b><span>Carte cadeau · valable sur tous les séjours</span></div><div class="pg-grid"><label class="fld"><span>Pour (prénom)</span><input name="to" maxlength="60" required></label><label class="fld"><span>Son e-mail</span><input name="email" type="email" maxlength="120"></label></div><label class="fld"><span>Ton message</span><textarea name="msg" rows="2" maxlength="300" placeholder="Joyeux anniversaire ! Un week-end à Sidi Bou Saïd ?"></textarea></label><button class="btn btn-o">${ic('gift', 16)} Payer et recevoir le code</button></form></section>` : '';
    return `${(p.s || []).map(sec).join('')}${gift}${faq}${form}`;
  }
  /* links: static pages live in info/ and location-vacances/, relative to the site root (base) */
  const href = (base, slugOrCity, city) => city ? `${base}location-vacances/${slug(slugOrCity)}.html` : `${base}info/${slugOrCity}.html`;
  const TOP_CITIES = ['Sidi Bou Saïd', 'Hammamet', 'Djerba', 'Tunis', 'Sousse', 'Tozeur', 'Tabarka', 'Mahdia', 'Nabeul', 'Kairouan'];
  function footer(base, ic) {
    const col = (g) => `<div><h4>${esc(GROUPS.find(x => x[0] === g)[1])}</h4>${PAGES.filter(p => p.g === g && !['mentions-legales', 'cookies', 'confidentialite', 'conditions'].includes(p.slug)).map(p => `<a href="${href(base, p.slug)}">${esc(p.nav)}</a>`).join('')}</div>`;
    return `<footer class="dfoot"><div class="wrapx"><div class="cols">${col('assistance')}${col('accueil')}${col('darna')}<div><h4>Destinations</h4>${TOP_CITIES.map(c => `<a href="${href(base, c, 1)}">Location à ${esc(c)}</a>`).join('')}<a href="${base}location-vacances/" style="color:#F2B33D">Toutes les destinations ›</a></div></div>
      <div class="bottom"><span>© ${new Date().getFullYear()} Darna · دارنا · Fait en Tunisie avec ♥</span><span class="row g12 wrap"><a href="${href(base, 'confidentialite')}">Confidentialité</a> · <a href="${href(base, 'conditions')}">Conditions</a> · <a href="${href(base, 'cookies')}">Cookies</a> · <a href="${href(base, 'mentions-legales')}">Mentions légales</a> · <a href="${base}info/plan-du-site.html">Plan du site</a></span><span class="row g8">${ic('globe', 15)} Français (TN) · TND</span></div></div></footer>`;
  }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const API = { GROUPS, PAGES, FORMS, TOP_CITIES, page, slug, href, footer, cityGuide, cities, render, esc };
  if (typeof module === 'object' && module.exports) module.exports = API; else root.PAGES = API;
})(typeof window !== 'undefined' ? window : globalThis);
