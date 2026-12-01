/* Darna — client store shared by app.html, web.html and admin.html.
   Server mode (when server/server.js is running): the server is the source of truth,
   every write goes through /api/action and changes arrive live through /api/events.
   Local mode (file opened directly, or no server): same rules run in the browser,
   data is kept in localStorage and synced between tabs. */
(function () {
  const R = window.DarnaSeed, D = window.DarnaDomain;
  const { CITIES, GOV, HOSTS, AMEN, CATS, PHOTOS, proj, day, I } = R;
  let S, subs = [], mode = 'local', me = null, es = null;
  const LOCAL_ACTOR = () => ({ id: S.me, role: 'admin', hostKey: S.hostMe, name: 'Démo locale', local: true });
  const bc = ('BroadcastChannel' in window) ? new BroadcastChannel('darna') : null;

  /* aliases so the UI can keep reading S.favs, S.prefs, S.notifs, S.points */
  const extraPromos = [];
  function alias() {
    if (S && S.promos) extraPromos.forEach(p => { if (!S.promos.some(x => x.code === p.code)) S.promos.push(p); });
    if (!S.me) { S.favs = []; S.notifs = []; S.points = 0; S.prefs = S.prefs && !S.userData ? S.prefs : (S._anonPrefs = S._anonPrefs || loadAnonPrefs()); return; }
    const u = D.ud(S, S.me); S.favs = u.favs; S.prefs = u.prefs; S.notifs = u.notifs; S.points = u.points;
  }
  function loadAnonPrefs() { try { return JSON.parse(localStorage.getItem('darna.anonPrefs')) || R.blankPrefs(); } catch (e) { return R.blankPrefs(); } }
  function strip(x) { const c = { ...x }; delete c.favs; delete c.prefs; delete c.notifs; delete c.points; delete c._anonPrefs; return c; }
  function loadLocal() { try { const raw = localStorage.getItem(R.KEY); if (raw) { const j = JSON.parse(raw); if (j.v === R.VERSION) return j; } } catch (e) { } return D.backfill(R.seed()); }
  function saveLocal() { try { localStorage.setItem(R.KEY, JSON.stringify(strip(S))); } catch (e) { } }
  function emit(evt, local) { try { Store.applyBrand(); } catch (e) { } subs.forEach(f => { try { f(evt, local); } catch (e) { console.error(e); } }); }

  async function api(path, body) {
    const r = await fetch('/api/' + path, body === undefined ? { credentials: 'same-origin' } : { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'Erreur serveur'); e.status = r.status; throw e; } return j;
  }
  async function refresh(evt) { const j = await api('state'); S = j.state; me = j.me; alias(); emit(evt || { type: 'change' }, false); }

  /* run an action: local mode applies it here, server mode sends it (optimistic copy first) */
  function run(name, args, opts = {}) {
    if (mode === 'local') {
      try { const res = D.A[name](S, args, LOCAL_ACTOR()); alias(); saveLocal(); const evt = { type: name, text: res.event }; if (bc && !opts.quiet) bc.postMessage(evt); emit(evt, true); return Promise.resolve(res); }
      catch (e) { emit({ type: 'error', text: e.message }, true); return Promise.reject(e); }
    }
    if (opts.optimistic !== false) { try { D.A[name](S, args, { ...actor(), local: false }); alias(); emit({ type: name }, true); } catch (e) { /* the server decides */ } }
    return api('action', { name, args }).then(j => { S = j.state; me = j.me; alias(); emit({ type: name, text: j.result && j.result.event }, true); return j.result; })
      .catch(e => { refresh().catch(() => { }); emit({ type: 'error', text: e.message, status: e.status }, true); throw e; });
  }
  const actor = () => me ? { id: me.uid, role: me.role, hostKey: me.hostKey, name: me.name } : null;
  const sync = (p) => { p.catch(() => { }); return p; };

  const Store = {
    REQ: D.REQ, CITIES, GOV, GOVS: R.GOVS, HOSTS, AMEN, CATS, PHOTOS, proj, day, nights: D.nights,
    get s() { return S; }, get mode() { return mode; }, get me() { return me; },
    get actor() { return mode === 'local' ? LOCAL_ACTOR() : actor(); },
    on(fn) { subs.push(fn); },
    ready: null,
    /* auth (server mode) */
    async login(email, password) { const j = await api('login', { email, password }); await refresh({ type: 'login' }); return j.me; },
    async signup(name, email, password) { await api('signup', { name, email, password }); await refresh({ type: 'login' }); },
    async logout() { await api('logout', {}); await refresh({ type: 'logout' }); },
    needsLogin() { return mode === 'server' && !me; },
    isStaff() { return mode === 'local' || (me && D.STAFF.includes(me.role)); },
    can(...roles) { return mode === 'local' || D.can(actor(), ...roles); },
    reset() { if (mode === 'local') { S = D.backfill(R.seed()); alias(); saveLocal(); if (bc) bc.postMessage({ type: 'reset' }); emit({ type: 'reset' }, true); return Promise.resolve(); } return api('reset', {}).then(() => refresh({ type: 'reset' })); },
    /* reads */
    listings(all) { return S.listings.filter(l => all || l.status === 'active').map(Store.decorate); },
    listing(id) { const l = S.listings.find(x => x.id === +id); return l && Store.decorate(l); },
    decorate(l) { return { ...l, xy: proj(...CITIES[l.city]), hostObj: HOSTS[l.host], gov: GOV[l.city] }; },
    user: (id) => S.users.find(u => u.id === id),
    userName: (id) => D.userName(S, id),
    myBookings() { return S.bookings.filter(b => b.guest === S.me); },
    hostBookings(h = S.hostMe) { const ids = S.listings.filter(l => l.host === h).map(l => l.id); return S.bookings.filter(b => ids.includes(b.lid)); },
    reviews(lid) { return S.reviews.filter(r => r.lid === +lid); },
    booked(lid) { return D.occupied(S, lid, S.me); },
    isFree(lid, s, e) { return D.isFree(S, lid, s, e, S.me); },
    promo(code) { return D.promoOf(S, code); },
    quote(l, start, end, guests, code) { return D.quote(S, l, start, end, guests, code); },
    kpis() {
      const act = S.bookings.filter(b => b.status !== 'cancelled'); const gmv = act.reduce((a, b) => a + b.total, 0) + S.expBookings.filter(b => b.status !== 'cancelled').reduce((a, b) => a + b.total, 0);
      return { gmv, bookings: S.bookings.length, active: S.listings.filter(l => l.status === 'active').length, pending: S.listings.filter(l => l.status === 'pending').length, kyc: S.users.filter(u => u.kyc === 'pending').length, disputes: S.disputes.filter(d => d.status === 'open').length, revenue: Math.round(gmv * (S.settings.serviceFee + S.settings.hostFee) / 100), cancel: S.bookings.filter(b => b.status === 'cancelled').length / Math.max(1, S.bookings.length) * 100 };
    },
    exps(kind, all) { return S.exps.filter(e => (all || e.active !== false) && (!kind || (kind === 'service' ? e.kind === 'service' : e.kind !== 'service'))).map(e => ({ ...e, photo: e.img && e.img.includes('/') ? Store.fileUrl(e.img) : I(e.img), hostObj: HOSTS[e.host], xy: proj(...CITIES[e.city]) })); },
    isHotel: (l) => /Hôtel|hôtes/i.test(l.type || ''),
    wishlist: (op, o = {}) => run('wishlist', { op, ...o }, { optimistic: false }),
    announce: (target, title, text) => run('announce', { target, title, text }, { optimistic: false }),
    reviewStatus: (id, status) => run('reviewStatus', { id, status }, { optimistic: false }),
    review3: (code, r, t, cats) => run('review', { code, r, t, cats }, { optimistic: false }),
    lists: () => { const u = S.me && S.userData && S.userData[S.me]; return (u && u.lists) || []; },
    saveExp: (e) => run('saveExp', { e }, { optimistic: false }),
    toggleExp: (id) => run('toggleExp', { id }, { optimistic: false }),
    exp(id) { return Store.exps(null, true).find(e => e.id === +id); },
    myExps() { return S.expBookings.filter(b => b.guest === S.me); },
    /* writes: the return value is the action result when it runs synchronously (local mode) */
    toggleFav(id) { const on = !S.favs.includes(+id); sync(run('toggleFav', { id })); return on; },
    setPref(k, v) { if (!S.me) { S.prefs[k] = v; try { localStorage.setItem('darna.anonPrefs', JSON.stringify(S.prefs)); } catch (e) { } emit({ type: 'pref' }, true); return; } sync(run('setPref', { k, v })); },
    hold: (lid, start, end) => run('hold', { lid, start, end }, { optimistic: false }),
    book: (a) => run('book', { channel: Store.channel, ...a }, { optimistic: false }).then(r => r.booking),
    setBooking: (code, status, reason) => sync(run('setBooking', { code, status, reason })),
    changeDates: (code, start, end) => run('changeDates', { code, start, end }, { optimistic: false }),
    addListing: (data) => run('addListing', { data }, { optimistic: false }),
    setListing: (id, status, note, deadline) => run('setListing', { id, status, note, deadline }, { optimistic: false }),
    updateListing: (id, patch) => sync(run('updateListing', { id, patch })),
    block: (lid, days, on) => sync(run('block', { lid, days, on })),
    openThread: (lid) => run('openThread', { lid }, { optimistic: false }).then(r => r.id),
    send: (thId, as, text, att) => sync(run('send', { thId, as: as === 'admin' ? 'support' : as, text, att })),
    editListing: (id, patch) => run('editListing', { id, patch }, { optimistic: false }),
    listingMsg: (id, t, att) => sync(run('listingMsg', { id, t, att })),
    resubmitListing: (id) => run('resubmitListing', { id }, { optimistic: false }),
    submitKyc: (docs, profile) => run('submitKyc', { docs, profile }, { optimistic: false }),
    updateProfile: (patch, uid) => run('updateProfile', { patch, uid }, { optimistic: false }),
    kycDoc: (uid, type, status) => sync(run('kycDoc', { uid, type, status })),
    userNote: (uid, t) => sync(run('userNote', { uid, t })),
    suspend: (uid, on, reason) => run('suspend', { uid, on, reason }, { optimistic: false }),
    contactUser: (uid, t, att) => run('contactUser', { uid, t, att }, { optimistic: false }).then(r => r.id),
    threadStatus: (thId, status) => sync(run('threadStatus', { thId, status })),
    disputeUpdate: (id, patch) => sync(run('disputeUpdate', { id, ...patch })),
    readThread: (thId, who) => sync(run('readThread', { thId, who }, { quiet: true })),
    review: (code, r, t) => sync(run('review', { code, r, t })),
    dispute: (code, reason, detail) => run('dispute', { code, reason, detail }, { optimistic: false }).then(r => r.id),
    resolve: (id, outcome, refund) => sync(run('resolve', { id, outcome, refund })),
    disputeMsg: (id, t, att) => sync(run('disputeMsg', { id, t, att })),
    kyc: (uid, status, note) => run('kyc', { uid, status, note }, { optimistic: false }),
    setting: (k, v) => sync(run('setting', { k, v })),
    addPromo: (p) => run('addPromo', { p }, { optimistic: false }),
    togglePromo: (code) => sync(run('togglePromo', { code })),
    readNotifs: () => sync(run('readNotifs', {})),
    bookExp: (a) => run('bookExp', a, { optimistic: false }).then(r => r.booking),
    cancelExp: (code) => run('cancelExp', { code }).then(r => r.refund),
    payout: () => run('payout', {}, { optimistic: false }),
    submitRequest: (r) => run('submitRequest', r, { optimistic: false }),
    requestUpdate: (id, status, note) => run('requestUpdate', { id, status, note }, { optimistic: false }),
    buyGift: (g) => run('buyGift', g, { optimistic: false }),
    checkPromo(code) { code = String(code || '').trim().toUpperCase(); if (!code) return Promise.resolve(false); if (mode === 'local') return Promise.resolve(!!Store.promo(code)); return run('checkPromo', { code }, { optimistic: false, quiet: true }).then(r => { if (r && r.ok) { extraPromos.push(r.promo); alias(); } return !!(r && r.ok); }).catch(() => false); },
    channel: 'app',
    /* files: identity documents (private), chat attachments, listing and CMS media */
    async upload(file, opts = {}) {
      const okType = /^(image\/(jpeg|png|webp)|application\/pdf|video\/(mp4|webm))$/.test(file.type);
      if (!okType) throw new Error('Format accepté : JPG, PNG, WEBP, PDF, MP4 ou WEBM.');
      if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size > 350 * 1024 && !opts.raw) file = await shrink(file);
      if (mode === 'local') {
        if (file.size > 2.5 * 1024 * 1024) throw new Error('En démo locale, 2,5 Mo maximum par fichier. Lance le serveur pour envoyer de gros fichiers.');
        const ref = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ko; r.readAsDataURL(file); });
        return { ref, mime: file.type, name: file.name, size: file.size };
      }
      const q = new URLSearchParams({ name: file.name || 'fichier', public: opts.public ? '1' : '0' }); if (opts.for) q.set('for', opts.for);
      const r = await fetch('/api/upload?' + q, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-Darna-Upload': '1' }, body: file });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Envoi impossible.');
      return { ref: j.ref, mime: j.mime, name: file.name, size: j.size };
    },
    fileUrl(ref, name) {
      if (!ref) return ''; ref = String(ref);
      if (/^(data:|img\/|https?:|\/)/.test(ref)) return ref;
      if (ref.startsWith('specimen:')) return specimen(ref.slice(9), name);
      return '/api/file/' + ref;
    },
    applyBrand() {
      const b = (S && S.settings && S.settings.brand) || {}; const r = document.documentElement.style;
      if (b.primary) { r.setProperty('--blue', b.primary); r.setProperty('--blue2', shade(b.primary, 18)); } else { r.removeProperty('--blue'); r.removeProperty('--blue2'); }
      if (b.accent) { r.setProperty('--orange', b.accent); r.setProperty('--orange2', shade(b.accent, -12)); } else { r.removeProperty('--orange'); r.removeProperty('--orange2'); }
    },
    feature: (k) => !S.settings.features || S.settings.features[k] !== false
  };
  /* resize big photos (max 1800 px, JPEG 82 %) so they load fast and fit in demo storage */
  function shrink(file) {
    return new Promise((ok) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 1800 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(b => ok(b && b.size < file.size ? new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', .82); };
      img.onerror = () => { URL.revokeObjectURL(url); ok(file); }; img.src = url;
    });
  }
  function shade(hex, pct) { const n = parseInt(hex.slice(1), 16), f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct > 0 ? (255 - c) : c) * pct / 100))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  /* specimen documents for the demo data (clearly marked, no real identity) */
  function specimen(type, name) {
    const nm = String(name || 'Prénom Nom').replace(/[<&>]/g, '');
    const card = (title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 265"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7f1fb"/><stop offset="1" stop-color="#fbf3e2"/></linearGradient></defs><rect width="420" height="265" rx="18" fill="url(#g)" stroke="#c9d6e6"/><rect x="0" y="0" width="420" height="46" rx="18" fill="#0E3B4A"/><rect x="0" y="28" width="420" height="18" fill="#0E3B4A"/><text x="20" y="30" font-family="Arial" font-size="15" font-weight="700" fill="#fff">${title}</text>${body}<text x="210" y="160" text-anchor="middle" font-family="Arial" font-size="46" font-weight="800" fill="#E8475B" opacity=".18" transform="rotate(-18 210 160)">SPÉCIMEN</text></svg>`;
    const face = '<circle cx="80" cy="120" r="30" fill="#c8d3df"/><rect x="45" y="150" width="70" height="55" rx="30" fill="#c8d3df"/>';
    const lines = (arr) => arr.map((t, i) => `<text x="150" y="${92 + i * 26}" font-family="Arial" font-size="${i ? 13 : 16}" font-weight="${i ? 400 : 700}" fill="#10212B">${t}</text>`).join('');
    const svg = { cin_recto: card('Pièce d’identité · recto', face + lines([nm, 'Né(e) le ••/••/19••', 'N° ••••••••', 'Document de démonstration'])), cin_verso: card('Pièce d’identité · verso', lines(['Adresse', '•••••••••••• ••', 'Délivrée le ••/••/20••', 'Document de démonstration']) + '<rect x="20" y="215" width="380" height="30" fill="#fff" stroke="#c9d6e6"/><text x="30" y="235" font-family="monospace" font-size="12" fill="#56606d">IDTUN&lt;&lt;SPECIMEN&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</text>'), selfie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380"><rect width="300" height="380" rx="20" fill="#dfe9f3"/><circle cx="150" cy="140" r="62" fill="#c8d3df"/><rect x="70" y="205" width="160" height="150" rx="70" fill="#c8d3df"/><rect x="150" y="250" width="120" height="76" rx="8" fill="#fff" stroke="#9fb3c8" transform="rotate(-8 210 288)"/><text x="150" y="40" text-anchor="middle" font-family="Arial" font-size="15" font-weight="700" fill="#10212B">Selfie avec la pièce · ${nm}</text><text x="150" y="220" text-anchor="middle" font-family="Arial" font-size="40" font-weight="800" fill="#E8475B" opacity=".2" transform="rotate(-18 150 220)">SPÉCIMEN</text></svg>`, domicile: card('Justificatif de domicile', lines([nm, 'Facture STEG · ••/20••', 'Adresse : ••••••••', 'Document de démonstration'])), propriete: card('Titre de propriété / contrat', lines([nm, 'Bien : dar traditionnelle', 'Réf. •••••/••', 'Document de démonstration'])), passport: card('Passeport', face + lines([nm, 'N° ••••••••', 'Expire ••/20••', 'Document de démonstration'])) }[type] || card('Document', lines([nm]));
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* boot: detect the server, otherwise run locally */
  Store.ready = (async () => {
    if (location.protocol.startsWith('http')) {
      try {
        const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 1500);
        const h = await fetch('/api/health', { signal: ctl.signal }); clearTimeout(tm);
        if (h.ok && (await h.json()).darna) {
          mode = 'server'; await refresh({ type: 'boot' }); Store.applyBrand();
          const listen = () => { es = new EventSource('/api/events'); es.onmessage = (m) => { let evt = {}; try { evt = JSON.parse(m.data); } catch (e) { } refresh(evt).catch(() => { }); }; es.onerror = () => { es.close(); setTimeout(listen, 3000); }; };
          listen(); return;
        }
      } catch (e) { /* no server: local mode */ }
    }
    S = loadLocal(); alias(); D.A.expire(S); saveLocal(); Store.applyBrand();
    if (bc) bc.onmessage = (m) => { S = loadLocal(); alias(); emit(m.data || { type: 'change' }, false); };
  })();

  window.Store = Store;
  window.DATA = { proj, CITIES };
})();
