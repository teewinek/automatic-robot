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
  function alias() {
    if (!S.me) { S.favs = []; S.notifs = []; S.points = 0; S.prefs = S.prefs && !S.userData ? S.prefs : (S._anonPrefs = S._anonPrefs || loadAnonPrefs()); return; }
    const u = D.ud(S, S.me); S.favs = u.favs; S.prefs = u.prefs; S.notifs = u.notifs; S.points = u.points;
  }
  function loadAnonPrefs() { try { return JSON.parse(localStorage.getItem('darna.anonPrefs')) || R.blankPrefs(); } catch (e) { return R.blankPrefs(); } }
  function strip(x) { const c = { ...x }; delete c.favs; delete c.prefs; delete c.notifs; delete c.points; delete c._anonPrefs; return c; }
  function loadLocal() { try { const raw = localStorage.getItem(R.KEY); if (raw) { const j = JSON.parse(raw); if (j.v === R.VERSION) return j; } } catch (e) { } return D.backfill(R.seed()); }
  function saveLocal() { try { localStorage.setItem(R.KEY, JSON.stringify(strip(S))); } catch (e) { } }
  function emit(evt, local) { subs.forEach(f => { try { f(evt, local); } catch (e) { console.error(e); } }); }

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
    CITIES, GOV, GOVS: R.GOVS, HOSTS, AMEN, CATS, PHOTOS, proj, day, nights: D.nights,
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
    exps() { return S.exps.map(e => ({ ...e, photo: I(e.img), hostObj: HOSTS[e.host], xy: proj(...CITIES[e.city]) })); },
    exp(id) { return Store.exps().find(e => e.id === +id); },
    myExps() { return S.expBookings.filter(b => b.guest === S.me); },
    /* writes: the return value is the action result when it runs synchronously (local mode) */
    toggleFav(id) { const on = !S.favs.includes(+id); sync(run('toggleFav', { id })); return on; },
    setPref(k, v) { if (!S.me) { S.prefs[k] = v; try { localStorage.setItem('darna.anonPrefs', JSON.stringify(S.prefs)); } catch (e) { } emit({ type: 'pref' }, true); return; } sync(run('setPref', { k, v })); },
    hold: (lid, start, end) => run('hold', { lid, start, end }, { optimistic: false }),
    book: (a) => run('book', a, { optimistic: false }).then(r => r.booking),
    setBooking: (code, status, reason) => sync(run('setBooking', { code, status, reason })),
    changeDates: (code, start, end) => run('changeDates', { code, start, end }, { optimistic: false }),
    addListing: (data) => run('addListing', { data }, { optimistic: false }),
    setListing: (id, status, note) => sync(run('setListing', { id, status, note })),
    updateListing: (id, patch) => sync(run('updateListing', { id, patch })),
    block: (lid, days, on) => sync(run('block', { lid, days, on })),
    openThread: (lid) => run('openThread', { lid }, { optimistic: false }).then(r => r.id),
    send: (thId, as, text) => sync(run('send', { thId, as: as === 'admin' ? 'support' : as, text })),
    readThread: (thId, who) => sync(run('readThread', { thId, who }, { quiet: true })),
    review: (code, r, t) => sync(run('review', { code, r, t })),
    dispute: (code, reason, detail) => run('dispute', { code, reason, detail }, { optimistic: false }).then(r => r.id),
    resolve: (id, outcome, refund) => sync(run('resolve', { id, outcome, refund })),
    disputeMsg: (id, t) => sync(run('disputeMsg', { id, t })),
    kyc: (uid, status) => sync(run('kyc', { uid, status })),
    setting: (k, v) => sync(run('setting', { k, v })),
    addPromo: (p) => run('addPromo', { p }, { optimistic: false }),
    togglePromo: (code) => sync(run('togglePromo', { code })),
    readNotifs: () => sync(run('readNotifs', {})),
    bookExp: (a) => run('bookExp', a, { optimistic: false }).then(r => r.booking),
    cancelExp: (code) => run('cancelExp', { code }).then(r => r.refund),
    payout: () => run('payout', {}, { optimistic: false })
  };

  /* boot: detect the server, otherwise run locally */
  Store.ready = (async () => {
    if (location.protocol.startsWith('http')) {
      try {
        const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 1500);
        const h = await fetch('/api/health', { signal: ctl.signal }); clearTimeout(tm);
        if (h.ok && (await h.json()).darna) {
          mode = 'server'; await refresh({ type: 'boot' });
          const listen = () => { es = new EventSource('/api/events'); es.onmessage = (m) => { let evt = {}; try { evt = JSON.parse(m.data); } catch (e) { } refresh(evt).catch(() => { }); }; es.onerror = () => { es.close(); setTimeout(listen, 3000); }; };
          listen(); return;
        }
      } catch (e) { /* no server: local mode */ }
    }
    S = loadLocal(); alias(); D.A.expire(S); saveLocal();
    if (bc) bc.onmessage = (m) => { S = loadLocal(); alias(); emit(m.data || { type: 'change' }, false); };
  })();

  window.Store = Store;
  window.DATA = { proj, CITIES };
})();
