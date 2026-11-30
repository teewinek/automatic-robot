/* Darna — reference data and demo seed. Used by the browser (local mode) and by server/server.js. */
(function (root) {
  const KEY = 'darna.v7', VERSION = 7;
  const proj = (lon, lat) => [(lon - 5.5) * 83, (38.5 - lat) * 100];
  const CITIES = {
    'Tunis': [10.18, 36.80], 'Sidi Bou Saïd': [10.34, 36.87], 'La Marsa': [10.32, 36.88], 'Carthage': [10.33, 36.85], 'Bizerte': [9.87, 37.27],
    'Tabarka': [8.76, 36.95], 'Aïn Draham': [8.69, 36.78], 'Hammamet': [10.61, 36.40], 'Nabeul': [10.73, 36.45], 'Kélibia': [11.09, 36.85],
    'Sousse': [10.64, 35.83], 'Monastir': [10.83, 35.76], 'Mahdia': [11.06, 35.50], 'Kairouan': [10.10, 35.68], 'El Jem': [10.71, 35.30],
    'Sfax': [10.76, 34.74], 'Gabès': [10.10, 33.88], 'Djerba': [10.86, 33.81], 'Matmata': [9.97, 33.54], 'Douz': [9.02, 33.46],
    'Tozeur': [8.13, 33.92], 'Tataouine': [10.45, 32.93], 'Gafsa': [8.78, 34.42], 'Le Kef': [8.71, 36.18], 'Kerkennah': [11.25, 34.70],
    'Ariana': [10.19, 36.86], 'Ben Arous': [10.22, 36.75], 'La Manouba': [10.10, 36.81], 'Zaghouan': [10.14, 36.40], 'Béja': [9.18, 36.73], 'Siliana': [9.37, 36.08], 'Kasserine': [8.84, 35.17], 'Sidi Bouzid': [9.48, 35.04], 'Médenine': [10.50, 33.35], 'Kébili': [8.97, 33.70],   };
  const GOV = { 'Ariana': 'Ariana', 'Ben Arous': 'Ben Arous', 'La Manouba': 'La Manouba', 'Zaghouan': 'Zaghouan', 'Béja': 'Béja', 'Siliana': 'Siliana', 'Kasserine': 'Kasserine', 'Sidi Bouzid': 'Sidi Bouzid', 'Médenine': 'Médenine', 'Kébili': 'Kébili', 'Tunis': 'Tunis', 'Sidi Bou Saïd': 'Tunis', 'La Marsa': 'Tunis', 'Carthage': 'Tunis', 'Bizerte': 'Bizerte', 'Tabarka': 'Jendouba', 'Aïn Draham': 'Jendouba', 'Hammamet': 'Nabeul', 'Nabeul': 'Nabeul', 'Kélibia': 'Nabeul', 'Sousse': 'Sousse', 'Monastir': 'Monastir', 'Mahdia': 'Mahdia', 'Kairouan': 'Kairouan', 'El Jem': 'Mahdia', 'Sfax': 'Sfax', 'Gabès': 'Gabès', 'Djerba': 'Médenine', 'Matmata': 'Gabès', 'Douz': 'Kébili', 'Tozeur': 'Tozeur', 'Tataouine': 'Tataouine', 'Gafsa': 'Gafsa', 'Le Kef': 'Le Kef', 'Kerkennah': 'Sfax' };
  const HOSTS = {
    selma: { name: 'Selma Trabelsi', short: 'Selma', av: '#F2B33D', since: 2019, superhost: true, langs: 'arabe, français, anglais', resp: '1 h' },
    karim: { name: 'Karim Ben Youssef', short: 'Karim', av: '#0B5FA5', since: 2021, superhost: true, langs: 'arabe, français, italien', resp: '30 min' },
    leila: { name: 'Leila Mansouri', short: 'Leila', av: '#E0607E', since: 2020, superhost: false, langs: 'arabe, français', resp: '2 h' },
    hedi: { name: 'Hédi Jaziri', short: 'Hédi', av: '#2E9E6A', since: 2022, superhost: true, langs: 'arabe, allemand, français', resp: '1 h' },
    moncef: { name: 'Moncef Gharbi', short: 'Moncef', av: '#F07F2D', since: 2018, superhost: true, langs: 'arabe, français, anglais', resp: '20 min' }
  };
  const AMEN = { mer: ['wave', 'Vue sur la mer'], wifi: ['wifi', 'Wi-Fi fibre'], clim: ['snow', 'Climatisation'], dej: ['cup', 'Petit-déjeuner tunisien'], parking: ['car', 'Parking gratuit'], auto: ['key', 'Arrivée autonome'], piscine: ['pool', 'Piscine privée'], bbq: ['flame', 'Barbecue'], hammam: ['bath', 'Hammam'], chem: ['flame', 'Cheminée'], famille: ['users', 'Adapté aux familles'], plage: ['island', 'Accès plage'], animaux: ['heart', 'Animaux acceptés'] };
  const CATS = [['all', 'grid', 'Tout'], ['mer', 'wave', 'Mer'], ['medina', 'arch', 'Médina'], ['piscine', 'pool', 'Piscine'], ['desert', 'dune', 'Désert'], ['iles', 'island', 'Îles'], ['nature', 'tree', 'Nature']];
  const PHOTOS = ['sidi-house', 'villa-pool', 'medina-patio', 'patio-big', 'hero-door', 'phone-villa', 'phone-sidi', 'left-flowers', 'ksar-flag'];
  const I = (n) => 'img/' + n + '.jpg';

  const day = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const L = (id, t, short, city, type, cat, p, r, n, g, bd, bt, host, photos, am, badge, instant, status = 'active') => ({ id, t, short, city, type, cat, p, r, n, g, bd, bt, host, photos: photos.map(I), am, badge, instant, status, clean: 60, created: day(-300 + id * 9), desc: `${short} : murs blanchis à la chaux, portes bleues cloutées et jasmin. Restaurée par des artisans locaux, à quelques minutes à pied des cafés, des souks et de la plage.`, rules: ['Arrivée après 15:00', 'Départ avant 11:00', 'Pas de fêtes'], modMsgs: status === 'pending' ? [{ at: Date.now() - 36e5, f: 'host', by: 'Hôte', t: 'Bonjour, j’ai mis 2 photos, j’en ajoute d’autres cette semaine.' }] : [], history: [{ at: Date.now() - 864e5 * 30, t: status === 'pending' ? 'Envoyée pour vérification' : 'Publiée' }], views: 400 + id * 137 % 900, reviewDeadline: status === 'pending' ? day(2) : null });

  function seed() {
    const listings = [
      L(1, 'Dar Yasmine, patio & vue sur le golfe', 'Dar Yasmine', 'Sidi Bou Saïd', 'Dar traditionnelle', ['mer', 'medina'], 320, 4.97, 214, 6, 3, 2, 'selma', ['sidi-house', 'patio-big', 'hero-door', 'left-flowers', 'medina-patio'], ['mer', 'wifi', 'clim', 'dej', 'parking', 'auto'], 'Coup de cœur', true),
      L(2, 'Villa Bleue, piscine privée & jardin', 'Villa Bleue', 'Hammamet', 'Villa entière', ['piscine', 'mer'], 450, 4.92, 128, 8, 4, 3, 'karim', ['villa-pool', 'phone-villa', 'left-flowers', 'patio-big'], ['piscine', 'wifi', 'clim', 'parking', 'bbq', 'famille'], 'Superhôte', true),
      L(3, 'Dar Essalem, patio au cœur de la médina', 'Dar Essalem', 'Tunis', 'Maison d’hôtes', ['medina'], 180, 4.87, 64, 4, 2, 1, 'leila', ['medina-patio', 'patio-big', 'sidi-house'], ['wifi', 'clim', 'dej', 'hammam'], 'Historique', false),
      L(4, 'Maison blanche vue mer à La Marsa', 'Maison vue mer', 'La Marsa', 'Appartement', ['mer'], 250, 4.89, 97, 4, 2, 1, 'selma', ['phone-sidi', 'hero-door', 'left-flowers'], ['mer', 'wifi', 'clim', 'auto', 'plage'], 'Vue mer', true),
      L(5, 'Villa des Orangers avec piscine', 'Villa des Orangers', 'Nabeul', 'Villa entière', ['piscine'], 390, 4.85, 52, 10, 5, 3, 'hedi', ['phone-villa', 'villa-pool', 'medina-patio'], ['piscine', 'wifi', 'clim', 'parking', 'bbq', 'famille'], 'Familles', false),
      L(6, 'Houch El Bahr, pieds dans l’eau', 'Houch El Bahr', 'Djerba', 'Houch djerbien', ['mer', 'iles'], 210, 4.95, 98, 5, 2, 2, 'moncef', ['left-flowers', 'sidi-house', 'villa-pool'], ['mer', 'wifi', 'clim', 'parking', 'plage'], 'Île', true),
      L(7, 'Ksar Ouled Soltane, nuit en ghorfa', 'Ksar Ouled Soltane', 'Tataouine', 'Ghorfa', ['desert'], 120, 4.93, 41, 3, 1, 1, 'hedi', ['ksar-flag', 'medina-patio'], ['dej', 'parking', 'clim'], 'Unique', true),
      L(8, 'Riad de la Palmeraie', 'Riad Palmeraie', 'Tozeur', 'Riad', ['desert', 'piscine'], 260, 4.88, 71, 6, 3, 2, 'moncef', ['patio-big', 'phone-villa', 'ksar-flag'], ['piscine', 'wifi', 'clim', 'dej'], 'Oasis', false),
      L(9, 'Studio Corniche, coucher de soleil', 'Studio Corniche', 'Sousse', 'Appartement', ['mer'], 150, 4.81, 88, 2, 1, 1, 'karim', ['hero-door', 'phone-sidi'], ['mer', 'wifi', 'clim', 'plage'], 'Nouveau', true),
      L(10, 'Dar Mahdia, terrasse sur le port', 'Dar Mahdia', 'Mahdia', 'Dar traditionnelle', ['mer', 'medina'], 230, 4.9, 59, 5, 2, 2, 'leila', ['sidi-house', 'medina-patio', 'phone-sidi'], ['mer', 'wifi', 'dej'], 'Calme', true),
      L(11, 'Chalet des Chênes, forêt de Kroumirie', 'Chalet des Chênes', 'Aïn Draham', 'Chalet', ['nature'], 160, 4.86, 33, 6, 3, 1, 'hedi', ['left-flowers', 'patio-big'], ['wifi', 'parking', 'bbq', 'chem', 'famille'], 'Nature', false),
      L(21, 'Hôtel Dar Zitouna, patio au cœur de la médina', 'Hôtel Dar Zitouna', 'Tunis', 'Hôtel de charme', ['medina'], 210, 4.89, 141, 2, 1, 1, 'leila', ['medina-patio', 'patio-big', 'hero-door'], ['wifi', 'clim', 'dej', 'auto'], 'Hôtel', true),
      L(22, 'Maison d’hôtes Les Jasmins, jardin et piscine', 'Les Jasmins', 'Hammamet', 'Maison d’hôtes', ['piscine', 'mer'], 260, 4.93, 98, 2, 1, 1, 'selma', ['villa-pool', 'left-flowers', 'phone-villa'], ['piscine', 'wifi', 'clim', 'dej', 'parking'], 'Maison d’hôtes', true),
      L(23, 'Hôtel Bleu Corail, chambres face à la mer', 'Hôtel Bleu Corail', 'Djerba', 'Hôtel de charme', ['mer', 'iles'], 190, 4.84, 76, 3, 1, 1, 'moncef', ['phone-sidi', 'sidi-house', 'villa-pool'], ['mer', 'wifi', 'clim', 'dej'], 'Hôtel', true),
      L(12, 'Villa Corail, Cap Bon', 'Villa Corail', 'Kélibia', 'Villa entière', ['piscine', 'mer'], 340, 4.91, 46, 8, 4, 2, 'karim', ['villa-pool', 'hero-door', 'phone-villa'], ['piscine', 'mer', 'wifi', 'clim', 'parking'], 'Superhôte', true),
      L(13, 'Dar Kerkennah, maison de pêcheur', 'Dar Kerkennah', 'Kerkennah', 'Maison de pêcheur', ['iles', 'mer'], 140, 0, 0, 4, 2, 1, 'moncef', ['phone-sidi', 'sidi-house'], ['mer', 'wifi', 'plage'], 'Nouveau', true, 'pending'),
      L(14, 'Appartement Lac 2, vue sur le lac', 'Appart Lac 2', 'Tunis', 'Appartement', ['nature'], 200, 0, 0, 4, 2, 1, 'leila', ['hero-door', 'medina-patio'], ['wifi', 'clim', 'parking'], 'Nouveau', true, 'pending')
    ];
    const users = [
      { id: 'u1', name: 'Amine Ben Ali', role: 'Voyageur', kyc: 'ok', match: 97, joined: '2025-01-12', city: 'Tunis' },
      { id: 'u2', name: 'Clara Martin', role: 'Voyageur', kyc: 'ok', match: 94, joined: '2026-03-02', city: 'Lyon' },
      { id: 'u3', name: 'Youssef Kammoun', role: 'Voyageur', kyc: 'pending', match: 88, joined: '2026-11-20', city: 'Sfax' },
      { id: 'u4', name: 'Marco Rossi', role: 'Voyageur', kyc: 'pending', match: 91, joined: '2026-11-22', city: 'Palerme' },
      { id: 'u5', name: 'Rania Khelifi', role: 'Voyageur', kyc: 'pending', match: 95, joined: '2026-11-24', city: 'Sousse' },
      { id: 'u6', name: 'Compte #88213', role: 'Voyageur', kyc: 'ko', match: 31, joined: '2026-11-25', city: '—' },
      ...Object.entries(HOSTS).map(([k, h], i) => ({ id: 'h-' + k, name: h.name, role: h.superhost ? 'Superhôte' : 'Hôte', kyc: k === 'hedi' ? 'pending' : 'ok', match: 96 - i, joined: h.since + '-05-01', city: '' }))
    ].map(enrich);
    const B = (code, lid, guest, s, e, guests, total, pay, status) => ({ code, lid, guest, start: day(s), end: day(e), guests, total, pay, status, created: day(Math.min(s, 0) - 3), channel: code.charCodeAt(8) % 2 ? 'app' : 'web' });
    const bookings = [
      B('DRN-48213', 1, 'u2', -2, 3, 3, 1680, 'Carte', 'confirmed'),
      B('DRN-48207', 6, 'u1', 12, 17, 2, 1098, 'D17', 'confirmed'),
      B('DRN-48199', 2, 'u3', 20, 22, 4, 980, 'Carte', 'pending'),
      B('DRN-48195', 8, 'u5', 30, 33, 2, 835, 'Flouci', 'confirmed'),
      B('DRN-48190', 7, 'u4', -40, -38, 2, 290, 'Carte', 'completed'),
      B('DRN-48188', 9, 'u1', -60, -57, 2, 495, 'Carte', 'completed'),
      B('DRN-48170', 4, 'u2', -20, -16, 2, 1100, '3× sans frais', 'cancelled')
    ];
    const threads = [
      { id: 't-selma', with: 'selma', guest: 'u1', lid: 4, msgs: [{ f: 'host', t: 'Ahla bik Amine ! Mar7ba bik. L’arrivée est possible dès 15 h.', at: day(-1) }, { f: 'guest', t: 'Merci Selma ! Il y a un parking près de la maison ?', at: day(-1) }, { f: 'host', t: 'Oui, gratuit, à 50 m. Je t’envoie la localisation.', at: day(0) }], unread: 1 },
      { id: 't-moncef', with: 'moncef', guest: 'u1', lid: 6, msgs: [{ f: 'host', t: 'Bienvenue à Djerba ! Je vous attendrai à Houmt Souk.', at: day(-2) }], unread: 1 },
      { id: 't-support', with: 'support', guest: 'u1', msgs: [{ f: 'host', t: 'Bienvenue sur Darna ! Une question ? Nous répondons 7j/7 en arabe, français et anglais.', at: day(-5) }], unread: 0 }
    ];
    const reviews = [
      { lid: 1, who: 'Sophie', from: 'France', d: 'juin 2027', r: 5, t: 'Une maison de rêve, Selma est aux petits soins. Le petit-déjeuner sur la terrasse face au golfe, inoubliable.' },
      { lid: 1, who: 'Youssef', from: 'Tunis', d: 'mai 2027', r: 5, t: 'Propre, calme et très bien située. On a tout fait à pied, même le café des Délices.' },
      { lid: 2, who: 'Marco', from: 'Italie', d: 'avril 2027', r: 5, t: 'Bellissima ! La piscine est parfaite pour les enfants et l’hôte répond vite.' },
      { lid: 6, who: 'Ines', from: 'Sousse', d: 'mars 2027', r: 4, t: 'Magnifique vue, accès direct à la plage. Le wifi est un peu lent.' }
    ];
    const disputes = [
      { id: 'LIT-2031', code: 'DRN-48213', by: 'u2', reason: 'Climatisation en panne', detail: 'La climatisation de la chambre principale ne fonctionne pas depuis l’arrivée.', status: 'open', prio: 'Urgent', at: day(-1), msgs: [] },
      { id: 'LIT-2027', code: 'DRN-48190', by: 'u4', reason: 'Caution non restituée', detail: 'La caution de 100 DT n’a pas été rendue.', status: 'open', prio: 'Normal', at: day(-6), msgs: [] }
    ];
    listings.filter(l => [2, 5, 11, 12, 22].includes(l.id)).forEach(l => l.am.push('animaux'));
    const exps = [
      { id: 1, t: 'Coucher de soleil à dos de dromadaire', city: 'Douz', dur: '3 h', p: 85, r: 4.96, n: 312, img: 'ksar-flag', host: 'moncef', cat: 'Sahara', desc: 'Balade dans les dunes du Grand Erg oriental, thé à la menthe et pain mella cuit dans le sable.' },
      { id: 2, t: 'Atelier poterie à Guellala', city: 'Djerba', dur: '2 h 30', p: 55, r: 4.9, n: 128, img: 'left-flowers', host: 'moncef', cat: 'Artisanat', desc: 'Façonne ta propre jarre avec un potier de Guellala, puis repars avec ta création.' },
      { id: 3, t: 'Couscous en famille dans la palmeraie', city: 'Tozeur', dur: '4 h', p: 70, r: 4.98, n: 204, img: 'patio-big', host: 'moncef', cat: 'Cuisine', desc: 'Marché, préparation du couscous au poisson ou à l’agneau et déjeuner chez l’habitant.' },
      { id: 4, t: 'Chéchia et souks de la médina', city: 'Tunis', dur: '2 h', p: 60, r: 4.92, n: 176, img: 'medina-patio', host: 'leila', cat: 'Culture', desc: 'Visite des souks Ech-Chaouachia et rencontre avec l’un des derniers maîtres chaouachis.' },
      { id: 5, t: 'Kayak et snorkeling à Tabarka', city: 'Tabarka', dur: '3 h', p: 95, r: 4.88, n: 87, img: 'phone-sidi', host: 'hedi', cat: 'Mer', desc: 'Pagaie le long des Aiguilles et observe le corail rouge, matériel fourni.' },
      { id: 101, kind: 'service', t: 'Chef à domicile · couscous du vendredi', city: 'Tunis', dur: '3 h', p: 140, unit: 'prestation', r: 4.97, n: 64, img: 'patio-big', host: 'leila', cat: 'Chef', desc: 'Une cuisinière vient chez toi avec le marché du jour : couscous, salade méchouia et makroudh pour 6 personnes.' },
      { id: 102, kind: 'service', t: 'Transfert aéroport Tunis-Carthage', city: 'Tunis', dur: '45 min', p: 60, unit: 'trajet', r: 4.92, n: 310, img: 'hero-door', host: 'karim', cat: 'Transfert', desc: 'Chauffeur francophone, panneau à ton nom, eau fraîche et siège bébé sur demande. Prix fixe jusqu’à 4 personnes.' },
      { id: 103, kind: 'service', t: 'Séance photo à Sidi Bou Saïd', city: 'Sidi Bou Saïd', dur: '1 h', p: 120, unit: 'séance', r: 4.98, n: 89, img: 'sidi-house', host: 'selma', cat: 'Photo', desc: '40 photos retouchées dans les ruelles bleues et blanches, livrées en 48 h.' },
      { id: 104, kind: 'service', t: 'Hammam et massage traditionnel', city: 'Hammamet', dur: '1 h 30', p: 90, unit: 'personne', r: 4.9, n: 152, img: 'villa-pool', host: 'selma', cat: 'Bien-être', desc: 'Gommage au kassa, savon noir et massage à l’huile d’argan dans un hammam privé.' },
      { id: 105, kind: 'service', t: 'Ménage et linge entre deux séjours', city: 'Djerba', dur: '2 h', p: 55, unit: 'passage', r: 4.86, n: 41, img: 'left-flowers', host: 'moncef', cat: 'Ménage', desc: 'Pour les hôtes : ménage complet, linge de lit et serviettes propres, photos de contrôle envoyées.' },
      { id: 106, kind: 'service', t: 'Location de voiture livrée au logement', city: 'Djerba', dur: '1 jour', p: 95, unit: 'jour', r: 4.81, n: 120, img: 'phone-villa', host: 'moncef', cat: 'Voiture', desc: 'Citadine climatisée livrée et reprise au logement, assurance tous risques incluse.' },
      { id: 6, t: 'Coucher de soleil sur les toits de Sidi Bou Saïd', city: 'Sidi Bou Saïd', dur: '1 h 30', p: 45, r: 4.95, n: 260, img: 'sidi-house', host: 'selma', cat: 'Culture', desc: 'Balade photo dans les ruelles bleues et blanches, puis thé aux pignons sur une terrasse privée.' }
    ];
    const promos = [{ code: 'BIENVENUE10', type: 'pct', v: 10, uses: 142, active: true }, { code: 'ETE2027', type: 'fixed', v: 50, uses: 37, active: true }];
    const settings = { serviceFee: 6, hostFee: 3, tax: 1, weekly: 8, monthly: 15, banner: 'Saison d’été : -10 % avec le code BIENVENUE10', bannerOn: true, payments: { card: true, d17: true, flouci: true, x3: true, cash: false },
      brand: { name: 'Darna', tagline: 'Tounes, kima f’darek.', taglineAr: 'دارنا · دارك في تونس', logo: null, primary: '#0B5FA5', accent: '#F07F2D', intro: true },
      features: { experiences: true, ai: true, map: true, reviews: true, chat: true, signup: true, promos: true, instantBook: true },
      maintenance: { app: false, web: false, msg: 'Darna fait peau neuve. Retour dans quelques minutes.' },
      booking: { holdMin: 10, expireH: 24, freeCancelDays: 5, kycToPublish: true },
      cms: { popup: { on: true, v: 1, title: 'Nuits dans le Sahara', text: 'Ksour, oasis et ciel étoilé : -15 % sur les séjours à Tozeur, Douz et Tataouine jusqu’à fin décembre.', media: 'img/ksar-flag.jpg', mediaType: 'image', cta: 'Voir les séjours', link: 'cat:desert', target: 'both' },
        hero: { title: 'Ta prochaine escapade en Tunisie.', subtitle: 'Dars, villas et houchs vérifiés, de Tabarka à Tataouine. Paie en dinars par carte, D17 ou Flouci.', image: 'img/hero-door.jpg' } } };
    const activity = [{ at: Date.now() - 36e5, t: 'Clara Martin a réservé Dar Yasmine', k: 'book' }, { at: Date.now() - 72e5, t: 'Nouvelle annonce à modérer : Dar Kerkennah', k: 'list' }, { at: Date.now() - 1e8, t: 'Rania Khelifi a envoyé ses documents KYC', k: 'kyc' }];
    return { v: VERSION, exps, expBookings: [{ code: 'EXP-1204', eid: 1, guest: 'u2', date: day(4), people: 2, total: 170, status: 'confirmed' }], listings, users, bookings, threads, reviews, disputes, promos, settings, activity, holds: [], ledger: [], audit: [], payouts: [], userData: { u1: { favs: [1, 6], notifs: [{ id: 1, t: 'Ton séjour à Djerba approche', d: 'Arrivée dans 12 jours à Houch El Bahr.', at: day(0), read: false, k: 'route' }, { id: 2, t: 'Code promo BIENVENUE10', d: '-10 % sur ta prochaine réservation.', at: day(-2), read: false, k: 'tag' }], prefs: blankPrefs(), points: 2340 } }, me: 'u1', hostMe: 'selma' };
  }

  /* complete demo profiles (fictional people, specimen documents) */
  function enrich(u, i) {
    const P = {
      u1: ['+216 22 345 678', 'amine@darna.tn', '1994-03-12', 'Rue de Marseille 14', 'Tunis', 'Sfax', 'Ingénieur, fan de randonnée et de vieilles médinas.', 'Arabe, français, anglais'],
      u2: ['+33 6 12 34 56 78', 'clara@darna.tn', '1990-07-02', '8 rue Mercière', 'Lyon', 'Lyon', 'Photographe, deuxième voyage en Tunisie.', 'Français, anglais'],
      u3: ['+216 98 111 222', 'youssef.k@exemple.tn', '1998-11-30', 'Route de Gremda km 4', 'Sfax', 'Kerkennah', '', 'Arabe, français'],
      u4: ['+39 333 123 4567', 'marco.r@exemple.it', '1987-05-21', 'Via Roma 12', 'Palerme', 'Palerme', '', 'Italien, anglais'],
      u5: ['+216 55 777 888', 'rania.k@exemple.tn', '2000-01-09', 'Avenue Léopold Senghor', 'Sousse', 'Monastir', 'Étudiante en architecture.', 'Arabe, français, anglais'],
      u6: ['+216 00 000 000', 'x91@exemple.com', '', '', '—', '', '', ''],
      'h-selma': ['+216 20 456 789', 'selma@darna.tn', '1982-09-15', 'Rue Habib Thameur 3', 'Sidi Bou Saïd', 'Tunis', 'Je restaure des dars depuis 2015. Mar7ba bikom !', 'Arabe, français, anglais'],
      'h-karim': ['+216 23 987 654', 'karim@darna.tn', '1979-12-01', 'Avenue de la République 40', 'Hammamet', 'Nabeul', 'Architecte, propriétaire de villas au Cap Bon.', 'Arabe, français, italien'],
      'h-leila': ['+216 52 222 333', 'leila.m@exemple.tn', '1985-04-18', 'Rue du Pacha 22', 'Tunis', 'Mahdia', 'Maison d’hôtes familiale dans la médina.', 'Arabe, français'],
      'h-hedi': ['+216 97 444 555', 'hedi.j@exemple.tn', '1990-06-06', 'Route de Tataouine', 'Tataouine', 'Médenine', '', 'Arabe, allemand, français'],
      'h-moncef': ['+216 21 666 777', 'moncef.g@exemple.tn', '1975-02-27', 'Houmt Souk', 'Djerba', 'Djerba', 'Djerbien, guide et hôte depuis 2018.', 'Arabe, français, anglais']
    }[u.id] || ['', '', '', '', u.city || '', '', '', ''];
    const city = u.city && CITIES[u.city] ? u.city : (CITIES[P[4]] ? P[4] : 'Tunis');
    const docs = u.kyc === 'none' ? [] : [['cin_recto', 'Carte d’identité · recto'], ['cin_verso', 'Carte d’identité · verso'], ['selfie', 'Selfie avec la pièce']].concat(u.id.startsWith('h-') ? [['domicile', 'Justificatif de domicile'], ['propriete', 'Titre de propriété ou contrat']] : []).map(([type, label], k) => ({ type, label, ref: 'specimen:' + type, status: u.kyc === 'ok' ? 'ok' : u.kyc === 'ko' && k === 2 ? 'ko' : 'pending', at: Date.now() - 864e5 * (5 + k) }));
    return { ...u, residence: P[4] || u.city || '', phone: P[0], email: P[1], birth: P[2], address: P[3], city, gov: GOV[city] || '', origin: P[5], bio: P[6], langs: P[7], cin: u.id === 'u6' ? '' : String(8000000 + (i * 7919) % 999999).padStart(8, '0'), avatar: null, suspended: false, kycDocs: docs, kycNotes: u.kyc === 'ko' ? [{ at: Date.now() - 864e5, by: 'Modération', t: 'Selfie illisible et visage ne correspondant pas à la pièce.' }] : [], kycHistory: [{ at: Date.now() - 864e5 * 6, t: u.kyc === 'none' ? 'Compte créé' : 'Documents envoyés' }].concat(u.kyc === 'ok' ? [{ at: Date.now() - 864e5 * 4, t: 'Identité validée · badge vérifié' }] : []), notes: [], verifiedAt: u.kyc === 'ok' ? Date.now() - 864e5 * 4 : null };
  }
  function blankPrefs() { return { lang: 'fr', cur: 'TND', theme: 'light', onboarded: false, recent: [], recentSearch: [] }; }
  const GOVS = ['Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba', 'Kairouan', 'Kasserine', 'Kébili', 'Le Kef', 'Mahdia', 'La Manouba', 'Médenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'];
  /* demo accounts for the server (password for all: darna2027) */
  const ACCOUNTS = [
    { email: 'amine@darna.tn', uid: 'u1', role: 'voyageur', hostKey: null },
    { email: 'clara@darna.tn', uid: 'u2', role: 'voyageur', hostKey: null },
    { email: 'selma@darna.tn', uid: 'h-selma', role: 'hote', hostKey: 'selma' },
    { email: 'karim@darna.tn', uid: 'h-karim', role: 'hote', hostKey: 'karim' },
    { email: 'admin@darna.tn', uid: 'staff-admin', role: 'admin', hostKey: null, name: 'Nour Hamdi' },
    { email: 'support@darna.tn', uid: 'staff-support', role: 'support', hostKey: null, name: 'Yasmine Support' },
    { email: 'finance@darna.tn', uid: 'staff-finance', role: 'finance', hostKey: null, name: 'Sami Finance' },
    { email: 'moderation@darna.tn', uid: 'staff-mod', role: 'moderation', hostKey: null, name: 'Ines Modération' },
    { email: 'editeur@darna.tn', uid: 'staff-edit', role: 'editeur', hostKey: null, name: 'Walid Éditeur' }
  ];
  const API = { VERSION, KEY, proj, CITIES, GOV, GOVS, HOSTS, AMEN, CATS, PHOTOS, I, day, seed, blankPrefs, ACCOUNTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.DarnaSeed = API;
})(typeof window !== 'undefined' ? window : globalThis);
