/* Darna prototype — demo data (fictional hosts, demo numbers) */
(function () {
  const proj = (lon, lat) => [(lon - 5.5) * 83, (38.5 - lat) * 100];
  const CITIES = {
    'Tunis': [10.18, 36.80], 'Sidi Bou Saïd': [10.34, 36.87], 'La Marsa': [10.32, 36.88], 'Carthage': [10.33, 36.85], 'Bizerte': [9.87, 37.27],
    'Tabarka': [8.76, 36.95], 'Aïn Draham': [8.69, 36.78], 'Hammamet': [10.61, 36.40], 'Nabeul': [10.73, 36.45], 'Kélibia': [11.09, 36.85],
    'Sousse': [10.64, 35.83], 'Monastir': [10.83, 35.76], 'Mahdia': [11.06, 35.50], 'Kairouan': [10.10, 35.68], 'El Jem': [10.71, 35.30],
    'Sfax': [10.76, 34.74], 'Gabès': [10.10, 33.88], 'Djerba': [10.86, 33.81], 'Matmata': [9.97, 33.54], 'Douz': [9.02, 33.46],
    'Tozeur': [8.13, 33.92], 'Tataouine': [10.45, 32.93], 'Gafsa': [8.78, 34.42], 'Le Kef': [8.71, 36.18], 'Kerkennah': [11.25, 34.70]
  };
  const I = (n) => 'img/' + n + '.jpg';
  const HOSTS = {
    selma: { name: 'Selma', av: '#F2B33D', since: 2019, superhost: true, langs: 'Arabe, français, anglais', resp: '1 h' },
    karim: { name: 'Karim', av: '#0B5FA5', since: 2021, superhost: true, langs: 'Arabe, français, italien', resp: '30 min' },
    leila: { name: 'Leila', av: '#E0607E', since: 2020, superhost: false, langs: 'Arabe, français', resp: '2 h' },
    hedi: { name: 'Hédi', av: '#2E9E6A', since: 2022, superhost: true, langs: 'Arabe, allemand, français', resp: '1 h' },
    moncef: { name: 'Moncef', av: '#F07F2D', since: 2018, superhost: true, langs: 'Arabe, français, anglais', resp: '20 min' }
  };
  const L = [
    { id: 1, t: 'Dar Yasmine, patio & vue sur le golfe', short: 'Dar Yasmine', city: 'Sidi Bou Saïd', type: 'Dar traditionnelle', cat: ['mer', 'medina'], p: 320, r: 4.97, n: 214, g: 6, bd: 3, bt: 2, host: 'selma', photos: ['sidi-house', 'patio-big', 'hero-door', 'left-flowers', 'medina-patio'], am: ['mer', 'wifi', 'clim', 'dej', 'parking', 'auto'], badge: 'Coup de cœur', instant: true },
    { id: 2, t: 'Villa Bleue, piscine privée & jardin', short: 'Villa Bleue', city: 'Hammamet', type: 'Villa entière', cat: ['piscine', 'mer'], p: 450, r: 4.92, n: 128, g: 8, bd: 4, bt: 3, host: 'karim', photos: ['villa-pool', 'phone-villa', 'left-flowers', 'patio-big'], am: ['piscine', 'wifi', 'clim', 'parking', 'bbq', 'mer'], badge: 'Superhôte', instant: true },
    { id: 3, t: 'Dar Essalem, patio au cœur de la Médina', short: 'Dar Essalem', city: 'Tunis', type: 'Maison d’hôtes', cat: ['medina'], p: 180, r: 4.87, n: 64, g: 4, bd: 2, bt: 1, host: 'leila', photos: ['medina-patio', 'patio-big', 'sidi-house'], am: ['wifi', 'clim', 'dej', 'hammam'], badge: 'Historique', instant: false },
    { id: 4, t: 'Maison blanche vue mer, Sidi Bou Saïd', short: 'Maison vue mer', city: 'La Marsa', type: 'Appartement', cat: ['mer'], p: 250, r: 4.89, n: 97, g: 4, bd: 2, bt: 1, host: 'selma', photos: ['phone-sidi', 'hero-door', 'left-flowers'], am: ['mer', 'wifi', 'clim', 'auto'], badge: 'Vue mer', instant: true },
    { id: 5, t: 'Villa des Orangers avec piscine', short: 'Villa des Orangers', city: 'Nabeul', type: 'Villa entière', cat: ['piscine'], p: 390, r: 4.85, n: 52, g: 10, bd: 5, bt: 3, host: 'hedi', photos: ['phone-villa', 'villa-pool', 'medina-patio'], am: ['piscine', 'wifi', 'clim', 'parking', 'bbq'], badge: 'Familles', instant: false },
    { id: 6, t: 'Houch El Bahr, pieds dans l’eau', short: 'Houch El Bahr', city: 'Djerba', type: 'Houch djerbien', cat: ['mer', 'iles'], p: 210, r: 4.95, n: 98, g: 5, bd: 2, bt: 2, host: 'moncef', photos: ['left-flowers', 'sidi-house', 'villa-pool'], am: ['mer', 'wifi', 'clim', 'parking'], badge: 'Île', instant: true },
    { id: 7, t: 'Ksar Ouled Soltane, nuit en ghorfa', short: 'Ksar Ouled Soltane', city: 'Tataouine', type: 'Ghorfa', cat: ['desert'], p: 120, r: 4.93, n: 41, g: 3, bd: 1, bt: 1, host: 'hedi', photos: ['ksar-flag', 'medina-patio'], am: ['dej', 'parking', 'clim'], badge: 'Unique', instant: true },
    { id: 8, t: 'Riad de la Palmeraie', short: 'Riad Palmeraie', city: 'Tozeur', type: 'Riad', cat: ['desert', 'piscine'], p: 260, r: 4.88, n: 71, g: 6, bd: 3, bt: 2, host: 'moncef', photos: ['patio-big', 'phone-villa', 'ksar-flag'], am: ['piscine', 'wifi', 'clim', 'dej'], badge: 'Oasis', instant: false },
    { id: 9, t: 'Studio Corniche, coucher de soleil', short: 'Studio Corniche', city: 'Sousse', type: 'Appartement', cat: ['mer'], p: 150, r: 4.81, n: 88, g: 2, bd: 1, bt: 1, host: 'karim', photos: ['hero-door', 'phone-sidi'], am: ['mer', 'wifi', 'clim'], badge: 'Nouveau', instant: true },
    { id: 10, t: 'Dar Mahdia, terrasse sur le port', short: 'Dar Mahdia', city: 'Mahdia', type: 'Dar traditionnelle', cat: ['mer', 'medina'], p: 230, r: 4.9, n: 59, g: 5, bd: 2, bt: 2, host: 'leila', photos: ['sidi-house', 'medina-patio', 'phone-sidi'], am: ['mer', 'wifi', 'dej'], badge: 'Calme', instant: true },
    { id: 11, t: 'Chalet des Chênes, forêt de Kroumirie', short: 'Chalet des Chênes', city: 'Aïn Draham', type: 'Chalet', cat: ['nature'], p: 160, r: 4.86, n: 33, g: 6, bd: 3, bt: 1, host: 'hedi', photos: ['left-flowers', 'patio-big'], am: ['wifi', 'parking', 'bbq', 'chem'], badge: 'Nature', instant: false },
    { id: 12, t: 'Villa Corail, Cap Bon', short: 'Villa Corail', city: 'Kélibia', type: 'Villa entière', cat: ['piscine', 'mer'], p: 340, r: 4.91, n: 46, g: 8, bd: 4, bt: 2, host: 'karim', photos: ['villa-pool', 'hero-door', 'phone-villa'], am: ['piscine', 'mer', 'wifi', 'clim', 'parking'], badge: 'Superhôte', instant: true }
  ].map(x => ({ ...x, photos: x.photos.map(I), xy: proj(...CITIES[x.city]) }));

  const AMEN = { mer: ['wave', 'Vue sur la mer'], wifi: ['wifi', 'Wi-Fi fibre'], clim: ['snow', 'Climatisation'], dej: ['cup', 'Petit-déjeuner tunisien'], parking: ['car', 'Parking gratuit'], auto: ['key', 'Arrivée autonome'], piscine: ['pool', 'Piscine privée'], bbq: ['flame', 'Barbecue'], hammam: ['bath', 'Hammam'], chem: ['flame', 'Cheminée'] };
  const CATS = [['all', 'grid', 'Tout'], ['mer', 'wave', 'Mer'], ['medina', 'arch', 'Médina'], ['piscine', 'pool', 'Piscine'], ['desert', 'dune', 'Désert'], ['iles', 'island', 'Îles'], ['nature', 'tree', 'Nature']];
  const REVIEWS = [
    { n: 'Sophie', c: 'France', d: 'juin 2027', t: 'Une maison de rêve, Selma est aux petits soins. Le petit-déjeuner sur la terrasse face au golfe, inoubliable.' },
    { n: 'Youssef', c: 'Tunis', d: 'mai 2027', t: 'Propre, calme et très bien situé. On a tout fait à pied, même le café des Délices.' },
    { n: 'Marco', c: 'Italie', d: 'avril 2027', t: 'Bellissima! L’arrivée autonome est très pratique et l’hôte répond vite.' }
  ];
  const CHATS = [
    { id: 'selma', who: 'Selma', sub: 'Dar Yasmine · 12–17 juil.', av: '#F2B33D', unread: 2, msgs: [['in', 'Ahla bikom! Mar7ba bikom fi Dar Yasmine. L’arrivée est possible dès 15 h.'], ['out', 'Merci Selma ! Il y a un parking près de la maison ?'], ['in', 'Oui, gratuit, à 50 m. Je vous envoie la localisation.']] },
    { id: 'karim', who: 'Karim', sub: 'Villa Bleue · demande', av: '#0B5FA5', unread: 0, msgs: [['in', 'Bonjour ! La piscine est chauffée à partir d’octobre.']] },
    { id: 'darna', who: 'Darna Support', sub: 'Assistance 24/7', av: '#0E3B4A', unread: 0, msgs: [['in', 'Bienvenue sur Darna ! Comment pouvons-nous vous aider ?']] }
  ];
  window.DATA = { proj, CITIES, HOSTS, L, AMEN, CATS, REVIEWS, CHATS };
})();
