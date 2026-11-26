/* Darna — shared store. The three apps (app.html, web.html, admin.html) read and write
   the same state. It is saved in localStorage and broadcast live to every open tab. */
(function () {
  const KEY = 'darna.v4', VERSION = 4;
  const proj = (lon, lat) => [(lon - 5.5) * 83, (38.5 - lat) * 100];
  const CITIES = {
    'Tunis': [10.18, 36.80], 'Sidi Bou Saïd': [10.34, 36.87], 'La Marsa': [10.32, 36.88], 'Carthage': [10.33, 36.85], 'Bizerte': [9.87, 37.27],
    'Tabarka': [8.76, 36.95], 'Aïn Draham': [8.69, 36.78], 'Hammamet': [10.61, 36.40], 'Nabeul': [10.73, 36.45], 'Kélibia': [11.09, 36.85],
    'Sousse': [10.64, 35.83], 'Monastir': [10.83, 35.76], 'Mahdia': [11.06, 35.50], 'Kairouan': [10.10, 35.68], 'El Jem': [10.71, 35.30],
    'Sfax': [10.76, 34.74], 'Gabès': [10.10, 33.88], 'Djerba': [10.86, 33.81], 'Matmata': [9.97, 33.54], 'Douz': [9.02, 33.46],
    'Tozeur': [8.13, 33.92], 'Tataouine': [10.45, 32.93], 'Gafsa': [8.78, 34.42], 'Le Kef': [8.71, 36.18], 'Kerkennah': [11.25, 34.70]
  };
  const GOV = { 'Tunis': 'Tunis', 'Sidi Bou Saïd': 'Tunis', 'La Marsa': 'Tunis', 'Carthage': 'Tunis', 'Bizerte': 'Bizerte', 'Tabarka': 'Jendouba', 'Aïn Draham': 'Jendouba', 'Hammamet': 'Nabeul', 'Nabeul': 'Nabeul', 'Kélibia': 'Nabeul', 'Sousse': 'Sousse', 'Monastir': 'Monastir', 'Mahdia': 'Mahdia', 'Kairouan': 'Kairouan', 'El Jem': 'Mahdia', 'Sfax': 'Sfax', 'Gabès': 'Gabès', 'Djerba': 'Médenine', 'Matmata': 'Gabès', 'Douz': 'Kébili', 'Tozeur': 'Tozeur', 'Tataouine': 'Tataouine', 'Gafsa': 'Gafsa', 'Le Kef': 'Le Kef', 'Kerkennah': 'Sfax' };
  const HOSTS = {
    selma: { name: 'Selma Trabelsi', short: 'Selma', av: '#F2B33D', since: 2019, superhost: true, langs: 'arabe, français, anglais', resp: '1 h' },
    karim: { name: 'Karim Ben Youssef', short: 'Karim', av: '#0B5FA5', since: 2021, superhost: true, langs: 'arabe, français, italien', resp: '30 min' },
    leila: { name: 'Leila Mansouri', short: 'Leila', av: '#E0607E', since: 2020, superhost: false, langs: 'arabe, français', resp: '2 h' },
    hedi: { name: 'Hédi Jaziri', short: 'Hédi', av: '#2E9E6A', since: 2022, superhost: true, langs: 'arabe, allemand, français', resp: '1 h' },
    moncef: { name: 'Moncef Gharbi', short: 'Moncef', av: '#F07F2D', since: 2018, superhost: true, langs: 'arabe, français, anglais', resp: '20 min' }
  };
  const AMEN = { mer: ['wave', 'Vue sur la mer'], wifi: ['wifi', 'Wi-Fi fibre'], clim: ['snow', 'Climatisation'], dej: ['cup', 'Petit-déjeuner tunisien'], parking: ['car', 'Parking gratuit'], auto: ['key', 'Arrivée autonome'], piscine: ['pool', 'Piscine privée'], bbq: ['flame', 'Barbecue'], hammam: ['bath', 'Hammam'], chem: ['flame', 'Cheminée'], famille: ['users', 'Adapté aux familles'], plage: ['island', 'Accès plage'] };
  const CATS = [['all', 'grid', 'Tout'], ['mer', 'wave', 'Mer'], ['medina', 'arch', 'Médina'], ['piscine', 'pool', 'Piscine'], ['desert', 'dune', 'Désert'], ['iles', 'island', 'Îles'], ['nature', 'tree', 'Nature']];
  const PHOTOS = ['sidi-house', 'villa-pool', 'medina-patio', 'patio-big', 'hero-door', 'phone-villa', 'phone-sidi', 'left-flowers', 'ksar-flag'];
  const I = (n) => 'img/' + n + '.jpg';

  const day = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const L = (id, t, short, city, type, cat, p, r, n, g, bd, bt, host, photos, am, badge, instant, status = 'active') => ({ id, t, short, city, type, cat, p, r, n, g, bd, bt, host, photos: photos.map(I), am, badge, instant, status, clean: 60, created: day(-300 + id * 9) });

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
    ];
    const B = (code, lid, guest, s, e, guests, total, pay, status) => ({ code, lid, guest, start: day(s), end: day(e), guests, total, pay, status, created: day(Math.min(s, 0) - 3) });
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
    const exps = [
      { id: 1, t: 'Coucher de soleil à dos de dromadaire', city: 'Douz', dur: '3 h', p: 85, r: 4.96, n: 312, img: 'ksar-flag', host: 'moncef', cat: 'Sahara', desc: 'Balade dans les dunes du Grand Erg oriental, thé à la menthe et pain mella cuit dans le sable.' },
      { id: 2, t: 'Atelier poterie à Guellala', city: 'Djerba', dur: '2 h 30', p: 55, r: 4.9, n: 128, img: 'left-flowers', host: 'moncef', cat: 'Artisanat', desc: 'Façonne ta propre jarre avec un potier de Guellala, puis repars avec ta création.' },
      { id: 3, t: 'Couscous en famille dans la palmeraie', city: 'Tozeur', dur: '4 h', p: 70, r: 4.98, n: 204, img: 'patio-big', host: 'moncef', cat: 'Cuisine', desc: 'Marché, préparation du couscous au poisson ou à l’agneau et déjeuner chez l’habitant.' },
      { id: 4, t: 'Chéchia et souks de la médina', city: 'Tunis', dur: '2 h', p: 60, r: 4.92, n: 176, img: 'medina-patio', host: 'leila', cat: 'Culture', desc: 'Visite des souks Ech-Chaouachia et rencontre avec l’un des derniers maîtres chaouachis.' },
      { id: 5, t: 'Kayak et snorkeling à Tabarka', city: 'Tabarka', dur: '3 h', p: 95, r: 4.88, n: 87, img: 'phone-sidi', host: 'hedi', cat: 'Mer', desc: 'Pagaie le long des Aiguilles et observe le corail rouge, matériel fourni.' },
      { id: 6, t: 'Coucher de soleil sur les toits de Sidi Bou Saïd', city: 'Sidi Bou Saïd', dur: '1 h 30', p: 45, r: 4.95, n: 260, img: 'sidi-house', host: 'selma', cat: 'Culture', desc: 'Balade photo dans les ruelles bleues et blanches, puis thé aux pignons sur une terrasse privée.' }
    ];
    const promos = [{ code: 'BIENVENUE10', type: 'pct', v: 10, uses: 142, active: true }, { code: 'ETE2027', type: 'fixed', v: 50, uses: 37, active: true }];
    const settings = { serviceFee: 6, hostFee: 3, tax: 1, weekly: 8, monthly: 15, banner: 'Saison d’été : -10 % avec le code BIENVENUE10', bannerOn: true, payments: { card: true, d17: true, flouci: true, x3: true, cash: false } };
    const activity = [{ at: Date.now() - 36e5, t: 'Clara Martin a réservé Dar Yasmine', k: 'book' }, { at: Date.now() - 72e5, t: 'Nouvelle annonce à modérer : Dar Kerkennah', k: 'list' }, { at: Date.now() - 1e8, t: 'Rania Khelifi a envoyé ses documents KYC', k: 'kyc' }];
    return { v: VERSION, exps, expBookings: [{ code: 'EXP-1204', eid: 1, guest: 'u2', date: day(4), people: 2, total: 170, status: 'confirmed' }], listings, users, bookings, threads, reviews, disputes, promos, settings, activity, favs: [1, 6], notifs: [{ id: 1, t: 'Ton séjour à Djerba approche', d: 'Arrivée dans 12 jours à Houch El Bahr.', at: day(0), read: false, k: 'route' }, { id: 2, t: 'Code promo BIENVENUE10', d: '-10 % sur ta prochaine réservation.', at: day(-2), read: false, k: 'tag' }], prefs: { lang: 'fr', cur: 'TND', theme: 'light', onboarded: false, recent: [] }, me: 'u1', hostMe: 'selma', points: 2340 };
  }

  let S, subs = [];
  const bc = ('BroadcastChannel' in window) ? new BroadcastChannel('darna') : null;
  function load() { try { const raw = localStorage.getItem(KEY); if (raw) { const j = JSON.parse(raw); if (j.v === VERSION) return j; } } catch (e) { } return seed(); }
  function save(evt) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (bc) bc.postMessage(evt || { type: 'change' }); subs.forEach(f => f(evt || { type: 'change' }, true)); }
  S = load();
  if (bc) bc.onmessage = (m) => { S = load(); subs.forEach(f => f(m.data || { type: 'change' }, false)); };
  window.addEventListener('storage', (e) => { if (e.key === KEY && !bc) { S = load(); subs.forEach(f => f({ type: 'change' }, false)); } });

  const nights = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5));
  const uid = () => Math.random().toString(36).slice(2, 8);
  const feed = (t, k) => { S.activity.unshift({ at: Date.now(), t, k }); S.activity = S.activity.slice(0, 40); };
  const userName = (id) => (S.users.find(u => u.id === id) || { name: id }).name;

  const Store = {
    CITIES, GOV, HOSTS, AMEN, CATS, PHOTOS, proj, nights, day,
    get s() { return S; },
    on(fn) { subs.push(fn); },
    reset() { S = seed(); save({ type: 'reset' }); },
    /* reads */
    listings(all) { return S.listings.filter(l => all || l.status === 'active').map(Store.decorate); },
    listing(id) { const l = S.listings.find(x => x.id === +id); return l && Store.decorate(l); },
    decorate(l) { return { ...l, xy: proj(...CITIES[l.city]), hostObj: HOSTS[l.host], gov: GOV[l.city] }; },
    user: (id) => S.users.find(u => u.id === id),
    userName,
    myBookings() { return S.bookings.filter(b => b.guest === S.me); },
    hostBookings(h = S.hostMe) { const ids = S.listings.filter(l => l.host === h).map(l => l.id); return S.bookings.filter(b => ids.includes(b.lid)); },
    reviews(lid) { return S.reviews.filter(r => r.lid === +lid); },
    booked(lid) { const set = new Set(); S.bookings.filter(b => b.lid === +lid && ['confirmed', 'pending'].includes(b.status)).forEach(b => { for (let d = new Date(b.start); d < new Date(b.end); d.setDate(d.getDate() + 1)) set.add(d.toISOString().slice(0, 10)); }); return set; },
    isFree(lid, s, e) { const bk = Store.booked(lid); for (let d = new Date(s); d < new Date(e); d.setDate(d.getDate() + 1)) if (bk.has(d.toISOString().slice(0, 10))) return false; return true; },
    promo(code) { return S.promos.find(p => p.active && p.code === String(code || '').trim().toUpperCase()); },
    quote(l, start, end, guests, code) {
      const st = S.settings, n = nights(start, end), sub = n * l.p;
      const disc = n >= 28 ? Math.round(sub * st.monthly / 100) : n >= 7 ? Math.round(sub * st.weekly / 100) : 0;
      const p = Store.promo(code); const promo = p ? (p.type === 'pct' ? Math.round((sub - disc) * p.v / 100) : p.v) : 0;
      const serv = Math.round((sub - disc) * st.serviceFee / 100), tax = n * Math.max(1, guests) * st.tax, clean = l.clean || 60;
      return { n, sub, disc, promo, promoCode: p && p.code, serv, tax, clean, total: Math.max(0, sub - disc - promo + serv + tax + clean) };
    },
    kpis() {
      const act = S.bookings.filter(b => b.status !== 'cancelled'); const gmv = act.reduce((a, b) => a + b.total, 0) + S.expBookings.filter(b => b.status !== 'cancelled').reduce((a, b) => a + b.total, 0);
      return { gmv, bookings: S.bookings.length, active: S.listings.filter(l => l.status === 'active').length, pending: S.listings.filter(l => l.status === 'pending').length, kyc: S.users.filter(u => u.kyc === 'pending').length, disputes: S.disputes.filter(d => d.status === 'open').length, revenue: Math.round(gmv * (S.settings.serviceFee + S.settings.hostFee) / 100), cancel: S.bookings.filter(b => b.status === 'cancelled').length / Math.max(1, S.bookings.length) * 100 };
    },
    /* writes */
    toggleFav(id) { const i = S.favs.indexOf(+id); i >= 0 ? S.favs.splice(i, 1) : S.favs.push(+id); save({ type: 'fav' }); return i < 0; },
    setPref(k, v) { S.prefs[k] = v; save({ type: 'pref' }); },
    book({ lid, start, end, guests, pay, code, guest }) {
      const l = Store.listing(lid), q = Store.quote(l, start, end, guests, code);
      const b = { code: 'DRN-' + (48300 + S.bookings.length * 7 + Math.floor(Math.random() * 6)), lid: l.id, guest: guest || S.me, start, end, guests, total: q.total, pay, status: l.instant ? 'confirmed' : 'pending', created: day(0), promo: q.promoCode };
      S.bookings.unshift(b); if (q.promoCode) Store.promo(q.promoCode).uses++;
      S.points += Math.round(q.total / 10);
      feed(`${userName(b.guest)} a réservé ${l.short} (${q.total.toLocaleString('fr-FR')} DT)`, 'book');
      S.notifs.unshift({ id: Date.now(), t: l.instant ? 'Réservation confirmée' : 'Demande envoyée', d: `${l.short} · ${b.code}`, at: day(0), read: false, k: 'check' });
      let th = S.threads.find(t => t.with === l.host && t.guest === b.guest);
      if (!th) { th = { id: 't-' + l.host + '-' + uid(), with: l.host, guest: b.guest, lid: l.id, msgs: [], unread: 0 }; S.threads.unshift(th); }
      th.msgs.push({ f: 'host', t: l.instant ? `Merci pour ta réservation ${b.code} ! J’ai hâte de t’accueillir à ${l.city}.` : `J’ai bien reçu ta demande ${b.code}. Je te réponds très vite.`, at: day(0) }); th.unread++;
      save({ type: 'booking', code: b.code, text: `Nouvelle réservation : ${l.short}` }); return b;
    },
    setBooking(code, status) {
      const b = S.bookings.find(x => x.code === code); if (!b) return; b.status = status; const l = Store.listing(b.lid);
      const label = { confirmed: 'acceptée', cancelled: 'annulée', completed: 'terminée' }[status] || status;
      feed(`Réservation ${code} ${label} (${l.short})`, status === 'cancelled' ? 'ko' : 'book');
      if (b.guest === S.me) S.notifs.unshift({ id: Date.now(), t: `Réservation ${label}`, d: `${l.short} · ${code}`, at: day(0), read: false, k: status === 'cancelled' ? 'x' : 'check' });
      save({ type: 'booking', code, text: `Réservation ${code} ${label}` });
    },
    addListing(data) {
      const id = Math.max(...S.listings.map(l => l.id)) + 1;
      S.listings.push({ id, t: data.t, short: data.short || data.t.split(',')[0], city: data.city, type: data.type, cat: data.cat, p: +data.p, r: 0, n: 0, g: +data.g, bd: +data.bd, bt: +data.bt, host: S.hostMe, photos: data.photos.map(I), am: data.am, badge: 'Nouveau', instant: !!data.instant, status: 'pending', clean: 60, created: day(0) });
      feed(`Nouvelle annonce à modérer : ${data.short || data.t}`, 'list'); save({ type: 'listing', text: `Nouvelle annonce : ${data.t}` }); return id;
    },
    setListing(id, status, note) {
      const l = S.listings.find(x => x.id === +id); if (!l) return; l.status = status;
      feed(`${l.short} ${status === 'active' ? 'approuvée et publiée' : status === 'rejected' ? 'refusée' : 'suspendue'}`, status === 'active' ? 'ok' : 'ko');
      if (l.host === S.hostMe) S.notifs.unshift({ id: Date.now(), t: status === 'active' ? 'Annonce publiée' : 'Annonce à modifier', d: `${l.short}${note ? ' · ' + note : ''}`, at: day(0), read: false, k: status === 'active' ? 'check' : 'alert' });
      save({ type: 'listing', text: `${l.short} : ${status === 'active' ? 'publiée' : 'refusée'}` });
    },
    updateListing(id, patch) { Object.assign(S.listings.find(x => x.id === +id), patch); save({ type: 'listing' }); },
    send(thId, from, text) {
      const th = S.threads.find(t => t.id === thId); th.msgs.push({ f: from, t: text, at: day(0) });
      if (from === 'guest') th.adminUnread = (th.adminUnread || 0) + 1; else th.unread++;
      if (from === 'guest' && th.with === 'support') feed(`Message support de ${userName(th.guest)}`, 'chat');
      save({ type: 'message', thread: thId, from, text: from === 'guest' ? `Message de ${userName(th.guest)}` : 'Nouveau message' });
    },
    readThread(thId, who) { const th = S.threads.find(t => t.id === thId); if (!th) return; if (who === 'guest') th.unread = 0; else th.adminUnread = 0; save({ type: 'read' }); },
    review(lid, r, t) { const l = S.listings.find(x => x.id === +lid); S.reviews.unshift({ lid: +lid, who: userName(S.me).split(' ')[0], from: 'Tunis', d: 'à l’instant', r, t }); l.r = +((l.r * l.n + r) / (l.n + 1)).toFixed(2); l.n++; feed(`Nouvel avis ${r}★ sur ${l.short}`, 'star'); save({ type: 'review', text: `Avis ${r}★ sur ${l.short}` }); },
    dispute(code, reason, detail) { const id = 'LIT-' + (2040 + S.disputes.length); S.disputes.unshift({ id, code, by: S.me, reason, detail, status: 'open', prio: 'Normal', at: day(0), msgs: [] }); feed(`Litige ouvert par ${userName(S.me)} : ${reason}`, 'flag'); save({ type: 'dispute', text: `Nouveau litige : ${reason}` }); return id; },
    resolve(id, outcome) { const d = S.disputes.find(x => x.id === id); d.status = 'closed'; d.outcome = outcome; if (d.by === S.me) S.notifs.unshift({ id: Date.now(), t: 'Litige résolu', d: outcome, at: day(0), read: false, k: 'shield' }); feed(`Litige ${id} clôturé : ${outcome}`, 'ok'); save({ type: 'dispute', text: `Litige ${id} résolu` }); },
    disputeMsg(id, from, t) { const d = S.disputes.find(x => x.id === id); d.msgs.push({ f: from, t }); if (from === 'admin' && d.by === S.me) S.notifs.unshift({ id: Date.now(), t: 'Réponse du support', d: t.slice(0, 60), at: day(0), read: false, k: 'chat' }); save({ type: 'dispute' }); },
    kyc(uid2, status) { const u = S.users.find(x => x.id === uid2); u.kyc = status; feed(`KYC de ${u.name} ${status === 'ok' ? 'validé' : 'refusé'}`, status === 'ok' ? 'ok' : 'ko'); save({ type: 'kyc' }); },
    setting(k, v) { S.settings[k] = v; feed(`Paramètre modifié : ${k}`, 'settings'); save({ type: 'settings', text: 'Paramètres mis à jour' }); },
    addPromo(p) { S.promos.unshift({ ...p, code: p.code.toUpperCase(), uses: 0, active: true }); feed(`Code promo créé : ${p.code.toUpperCase()}`, 'tag'); save({ type: 'promo', text: `Nouveau code ${p.code.toUpperCase()}` }); },
    togglePromo(code) { const p = S.promos.find(x => x.code === code); p.active = !p.active; save({ type: 'promo' }); },
    exps() { return S.exps.map(e => ({ ...e, photo: I(e.img), hostObj: HOSTS[e.host], xy: proj(...CITIES[e.city]) })); },
    exp(id) { return Store.exps().find(e => e.id === +id); },
    myExps() { return S.expBookings.filter(b => b.guest === S.me); },
    bookExp({ eid, date, people, guest }) {
      const e = Store.exp(eid), b = { code: 'EXP-' + (1210 + S.expBookings.length * 3), eid: e.id, guest: guest || S.me, date, people, total: e.p * people, status: 'confirmed' };
      S.expBookings.unshift(b); S.points += Math.round(b.total / 10);
      feed(`${userName(b.guest)} a réservé l’expérience « ${e.t} » (${b.total} DT)`, 'star');
      S.notifs.unshift({ id: Date.now(), t: 'Expérience réservée', d: `${e.t} · ${b.code}`, at: day(0), read: false, k: 'star' });
      save({ type: 'exp', text: `Expérience réservée : ${e.city}` }); return b;
    },
    cancelExp(code) { const b = S.expBookings.find(x => x.code === code); b.status = 'cancelled'; feed(`Expérience ${code} annulée`, 'ko'); save({ type: 'exp', text: `Expérience ${code} annulée` }); },
    readNotifs() { S.notifs.forEach(n => n.read = true); save({ type: 'notif' }); }
  };
  window.Store = Store;
  /* compatibility for fx.js map labels */
  window.DATA = { proj, CITIES };
})();
