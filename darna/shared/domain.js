/* Darna — business rules. The same code runs in the browser (local mode) and on the
   server (server/server.js), where it is the single source of truth.
   Every action receives the state S, its arguments and the actor {id, role, hostKey}. */
(function (root) {
  const R = root.DarnaSeed || (typeof require !== 'undefined' ? require('./seed.js') : null);
  const { CITIES, GOV, HOSTS, proj, day, I, blankPrefs } = R;

  class DomainError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
  const fail = (status, msg) => { throw new DomainError(status, msg); };
  const STAFF = ['admin', 'support', 'finance', 'moderation', 'editeur'];
  const isStaff = (a) => a && STAFF.includes(a.role);
  const can = (a, ...roles) => a && (a.role === 'admin' || roles.includes(a.role));

  const nights = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 864e5));
  const isoDays = (s, e) => { const out = []; for (let d = new Date(s + 'T00:00:00Z'); d < new Date(e + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10)); return out; };
  const validRange = (s, e) => /^\d{4}-\d{2}-\d{2}$/.test(s) && /^\d{4}-\d{2}-\d{2}$/.test(e) && s < e && s >= day(0) && nights(s, e) <= 90;
  const uid = () => Math.random().toString(36).slice(2, 8);
  const now = () => Date.now();

  /* per-user data (favourites, preferences, notifications, points) */
  function ud(S, id) { S.userData = S.userData || {}; if (!S.userData[id]) S.userData[id] = { favs: [], notifs: [], prefs: blankPrefs(), points: 0 }; return S.userData[id]; }
  function notify(S, id, t, d, k) { if (!id) return; ud(S, id).notifs.unshift({ id: now() + Math.random(), t, d, at: day(0), read: false, k }); ud(S, id).notifs = ud(S, id).notifs.slice(0, 50); }
  const hostUid = (S, hostKey) => { const u = S.users.find(x => x.id === 'h-' + hostKey); return u ? u.id : null; };
  const userName = (S, id) => (S.users.find(u => u.id === id) || { name: id || '—' }).name;
  function feed(S, t, k) { S.activity.unshift({ at: now(), t, k }); S.activity = S.activity.slice(0, 60); }
  function audit(S, a, action, target, detail) { if (!isStaff(a) && a.role !== 'hote') return; S.audit = S.audit || []; S.audit.unshift({ at: now(), by: a.name || a.id, role: a.role, action, target: String(target), detail: detail || '' }); S.audit = S.audit.slice(0, 300); }
  function ledger(S, type, amount, ref, method, note) { S.ledger = S.ledger || []; S.ledger.unshift({ id: 'TX-' + (90000 + S.ledger.length + 1), at: now(), type, amount, ref, method: method || '', note: note || '' }); }

  /* availability: confirmed or pending bookings, plus unexpired holds that are not mine */
  function occupied(S, lid, actorId) {
    const set = new Set(); const L = S.occupancy && S.occupancy[lid];
    if (L) L.forEach(([s, e]) => isoDays(s, e).forEach(d => set.add(d)));
    else S.bookings.filter(b => b.lid === +lid && ['confirmed', 'pending'].includes(b.status)).forEach(b => isoDays(b.start, b.end).forEach(d => set.add(d)));
    (S.holds || []).filter(h => h.lid === +lid && h.exp > now() && h.by !== actorId).forEach(h => isoDays(h.start, h.end).forEach(d => set.add(d)));
    (S.blocks || []).filter(x => x.lid === +lid).forEach(x => set.add(x.day));
    return set;
  }
  const isFree = (S, lid, s, e, actorId) => { const o = occupied(S, lid, actorId); return isoDays(s, e).every(d => !o.has(d)); };
  const promoOf = (S, code) => S.promos.find(p => p.active && p.code === String(code || '').trim().toUpperCase() && (!p.limit || p.uses < p.limit));
  function quote(S, l, start, end, guests, code) {
    /* Friday and Saturday nights cost l.weekend % more when the host sets a weekend price */
    const st = S.settings, n = nights(start, end), wk = (l.weekend || 0) / 100;
    const sub = wk ? isoDays(start, end).reduce((a, d) => a + Math.round(l.p * ([5, 6].includes(new Date(d + 'T12:00:00Z').getUTCDay()) ? 1 + wk : 1)), 0) : n * l.p;
    const disc = n >= 28 ? Math.round(sub * st.monthly / 100) : n >= 7 ? Math.round(sub * st.weekly / 100) : 0;
    const p = promoOf(S, code); const promo = p ? Math.min(sub - disc, p.type === 'pct' ? Math.round((sub - disc) * p.v / 100) : p.v) : 0;
    const serv = Math.round((sub - disc) * st.serviceFee / 100), tax = n * Math.max(1, guests) * st.tax, clean = l.clean || 60;
    return { n, sub, disc, promo, promoCode: p && p.code, serv, tax, clean, total: Math.max(0, sub - disc - promo + serv + tax + clean) };
  }
  const refundFor = (b, S) => { const days = (new Date(b.start) - new Date(day(0))) / 864e5; return days >= ((S && S.settings.booking && S.settings.booking.freeCancelDays) || 5) ? b.total : Math.round(b.total / 2); };
  const ensureThread = (S, hostKey, guest, lid) => { let th = S.threads.find(t => t.with === hostKey && t.guest === guest); if (!th) { th = { id: 't-' + hostKey + '-' + uid(), with: hostKey, guest, lid, msgs: [], unread: 0, hostUnread: 0 }; S.threads.unshift(th); } return th; };
  const args_channel = (x) => (x && ['app', 'web'].includes(x.channel)) ? x.channel : 'app';
  const cleanAtt = (att) => (Array.isArray(att) ? att : []).slice(0, 5).map(x => ({ ref: String(x.ref || '').slice(0, 300000), name: String(x.name || 'fichier').slice(0, 80), mime: String(x.mime || '').slice(0, 60), url: /^https?:\/\//.test(x.url || '') ? String(x.url).slice(0, 500) : undefined })).filter(x => x.ref || x.url);
  const needUser = (a) => { if (!a || !a.id) fail(401, 'Connecte-toi pour continuer.'); };
  const getL = (S, id) => S.listings.find(x => x.id === +id) || fail(404, 'Annonce introuvable.');
  const getB = (S, code) => S.bookings.find(x => x.code === code) || fail(404, 'Réservation introuvable.');

  const A = {
    wishlist(S, { op, list, name, lid } = {}, a) {
      needUser(a); const u = ud(S, a.id); u.lists = u.lists || [];
      if (op === 'create') { const n = str(name, 50).trim(); if (!n) fail(400, 'Donne un nom à ta liste.'); if (u.lists.length >= 30) fail(400, '30 listes maximum.'); const l = { id: 'w' + now().toString(36) + Math.floor(Math.random() * 1e3), name: n, ids: [] }; u.lists.unshift(l); if (lid) { l.ids.push(+lid); if (!u.favs.includes(+lid)) u.favs.push(+lid); } return { list: l }; }
      const w = u.lists.find(x => x.id === list) || fail(404, 'Liste introuvable.');
      if (op === 'add') { if (!getL(S, lid)) fail(404, 'Logement introuvable.'); if (!w.ids.includes(+lid)) w.ids.unshift(+lid); if (!u.favs.includes(+lid)) u.favs.push(+lid); return { list: w }; }
      if (op === 'remove') { w.ids = w.ids.filter(x => x !== +lid); if (!u.lists.some(x => x.ids.includes(+lid))) u.favs = u.favs.filter(x => x !== +lid); return { list: w }; }
      if (op === 'rename') { const n = str(name, 50).trim(); if (!n) fail(400, 'Nom vide.'); w.name = n; return { list: w }; }
      if (op === 'delete') { u.lists = u.lists.filter(x => x !== w); u.favs = u.favs.filter(x => u.lists.some(l => l.ids.includes(x))); return {}; }
      fail(400, 'Opération inconnue.');
    },
    announce(S, { target, title, text } = {}, a) {
      if (!can(a, 'editeur')) fail(403, 'Action non autorisée pour ton rôle.'); title = str(title, 80).trim(); text = str(text, 300).trim(); if (title.length < 3 || text.length < 3) fail(400, 'Titre et message obligatoires.');
      const U = S.users.filter(u => !u.staff && !u.suspended && (target === 'hosts' ? u.id.startsWith('h-') : target === 'guests' ? !u.id.startsWith('h-') : true));
      U.forEach(u => notify(S, u.id, title, text, 'bell')); S.announces = S.announces || []; S.announces.unshift({ at: now(), by: a.name || a.id, target: target || 'all', title, text, n: U.length }); S.announces = S.announces.slice(0, 50);
      feed(S, `Annonce envoyée à ${U.length} utilisateurs : ${title}`, 'chat'); audit(S, a, 'announce', target || 'all', title); return { n: U.length, event: `Annonce : ${title}` };
    },
    toggleFav(S, { id }, a) { needUser(a); const f = ud(S, a.id).favs, i = f.indexOf(+id); i >= 0 ? f.splice(i, 1) : f.push(+id); return { on: i < 0 }; },
    setPref(S, { k, v }, a) { needUser(a); if (!['lang', 'cur', 'theme', 'onboarded', 'recent', 'recentSearch', 'tipDone'].includes(k)) fail(400, 'Préférence inconnue.'); ud(S, a.id).prefs[k] = v; return {}; },
    hold(S, { lid, start, end }, a) {
      needUser(a); const l = getL(S, lid); if (l.status !== 'active') fail(409, 'Cette annonce n’est plus disponible.'); if (!validRange(start, end)) fail(400, 'Dates invalides.');
      S.holds = (S.holds || []).filter(h => h.exp > now() && h.by !== a.id);
      if (!isFree(S, lid, start, end, a.id)) fail(409, 'Ces dates viennent d’être réservées par quelqu’un d’autre.');
      const h = { id: 'H-' + uid(), lid: +lid, start, end, by: a.id, exp: now() + ((S.settings.booking && S.settings.booking.holdMin) || 10) * 60e3 }; S.holds.push(h); return { hold: h };
    },
    book(S, { lid, start, end, guests, pay, code, holdId }, a) {
      needUser(a); const me0 = S.users.find(u => u.id === a.id); if (me0 && me0.suspended) fail(403, 'Ton compte est suspendu. Contacte le support.');
      const l = getL(S, lid); if (l.status !== 'active') fail(409, 'Cette annonce n’est plus disponible.'); if (!validRange(start, end)) fail(400, 'Dates invalides.');
      if ((l.minNights || 1) > nights(start, end)) fail(400, `Séjour minimum : ${l.minNights} nuits.`);
      guests = Math.max(1, Math.min(l.g, +guests || 1));
      const allowed = Object.entries(S.settings.payments).filter(([, v]) => v).map(([k]) => ({ card: 'Carte', x3: '3× sans frais', d17: 'D17', flouci: 'Flouci', cash: 'Espèces' }[k]));
      if (!allowed.includes(pay)) fail(400, 'Moyen de paiement indisponible.');
      if (!isFree(S, lid, start, end, a.id)) fail(409, 'Ces dates viennent d’être réservées par quelqu’un d’autre.');
      const q = quote(S, l, start, end, guests, code);
      const b = { code: 'DRN-' + (48300 + S.bookings.length * 7 + Math.floor(Math.random() * 6)), lid: l.id, guest: a.id, start, end, guests, total: q.total, pay, status: l.instant ? 'confirmed' : 'pending', created: day(0), promo: q.promoCode || null, expires: l.instant ? null : now() + ((S.settings.booking && S.settings.booking.expireH) || 24) * 36e5, channel: args_channel(arguments[1]), history: [{ at: now(), t: l.instant ? 'Réservée et payée' : 'Demande envoyée à l’hôte' }] };
      S.bookings.unshift(b); S.holds = (S.holds || []).filter(h => h.id !== holdId && !(h.by === a.id && h.lid === l.id));
      if (q.promoCode) promoOf(S, q.promoCode).uses++;
      ledger(S, l.instant ? 'capture' : 'autorisation', q.total, b.code, pay, l.instant ? 'Paiement voyageur' : 'Autorisation en attente de l’hôte');
      ud(S, a.id).points += Math.round(q.total / 10);
      feed(S, `${userName(S, a.id)} a réservé ${l.short} (${q.total.toLocaleString('fr-FR')} DT)`, 'book');
      notify(S, a.id, l.instant ? 'Réservation confirmée' : 'Demande envoyée', `${l.short} · ${b.code}`, 'check');
      notify(S, hostUid(S, l.host), l.instant ? 'Nouvelle réservation' : 'Nouvelle demande', `${userName(S, a.id)} · ${l.short} · ${b.code}`, 'calendar');
      const th = ensureThread(S, l.host, a.id, l.id); th.msgs.push({ f: 'host', t: l.instant ? `Merci pour ta réservation ${b.code} ! J’ai hâte de t’accueillir à ${l.city}.` : `J’ai bien reçu ta demande ${b.code}. Je te réponds très vite.`, at: day(0) }); th.unread = (th.unread || 0) + 1;
      return { booking: b, event: `Nouvelle réservation : ${l.short}` };
    },
    setBooking(S, { code, status, reason }, a) {
      needUser(a); const b = getB(S, code), l = getL(S, b.lid);
      const isGuest = b.guest === a.id, isHost = a.hostKey && l.host === a.hostKey;
      const ok = (status === 'cancelled' && (isGuest || isHost || can(a, 'support', 'finance'))) || (status === 'confirmed' && b.status === 'pending' && (isHost || can(a, 'support'))) || (status === 'completed' && can(a, 'support', 'finance'));
      if (!ok) fail(403, 'Action non autorisée sur cette réservation.');
      if (b.status === 'cancelled') fail(409, 'Réservation déjà annulée.');
      const prev = b.status; b.status = status; b.history = b.history || []; b.history.push({ at: now(), t: `${{ confirmed: 'Acceptée', cancelled: 'Annulée', completed: 'Terminée' }[status]} par ${isGuest ? 'le voyageur' : isHost ? 'l’hôte' : 'Darna'}${reason ? ' · ' + reason : ''}` });
      if (status === 'confirmed') ledger(S, 'capture', b.total, code, b.pay, 'Capture après accord de l’hôte');
      let refund = 0; if (status === 'cancelled') { refund = prev === 'pending' ? b.total : isGuest ? refundFor(b, S) : b.total; ledger(S, prev === 'pending' ? 'annulation' : 'remboursement', -refund, code, b.pay, prev === 'pending' ? 'Autorisation libérée' : isGuest ? 'Politique d’annulation' : 'Annulé par l’hôte ou Darna'); b.refund = refund; }
      const label = { confirmed: 'acceptée', cancelled: 'annulée', completed: 'terminée' }[status];
      feed(S, `Réservation ${code} ${label} (${l.short})`, status === 'cancelled' ? 'ko' : 'book'); audit(S, a, 'booking.' + status, code, reason);
      notify(S, b.guest, `Réservation ${label}`, `${l.short} · ${code}${refund ? ' · ' + refund + ' DT remboursés' : ''}`, status === 'cancelled' ? 'x' : 'check');
      if (!isHost) notify(S, hostUid(S, l.host), `Réservation ${label}`, `${l.short} · ${code}`, 'calendar');
      return { refund, event: `Réservation ${code} ${label}` };
    },
    changeDates(S, { code, start, end }, a) {
      needUser(a); const b = getB(S, code), l = getL(S, b.lid); if (!(b.guest === a.id || can(a, 'support'))) fail(403, 'Action non autorisée.');
      if (!['confirmed', 'pending'].includes(b.status)) fail(409, 'Cette réservation ne peut plus être modifiée.'); if (!validRange(start, end)) fail(400, 'Dates invalides.');
      const save = [b.start, b.end]; b.status = 'moving';
      if (!isFree(S, b.lid, start, end, a.id)) { b.status = 'confirmed'; fail(409, 'Ces nouvelles dates ne sont pas disponibles.'); }
      b.status = l.instant ? 'confirmed' : 'pending'; const q = quote(S, l, start, end, b.guests, b.promo), diff = q.total - b.total;
      b.start = start; b.end = end; b.total = q.total; b.history.push({ at: now(), t: `Dates modifiées : ${save.join(' → ')} remplacé par ${start} → ${end}` });
      if (diff) ledger(S, diff > 0 ? 'complément' : 'remboursement', diff, code, b.pay, 'Modification de dates');
      notify(S, hostUid(S, l.host), 'Dates modifiées', `${l.short} · ${code}`, 'calendar'); feed(S, `Dates modifiées pour ${code}`, 'book'); audit(S, a, 'booking.dates', code, `${start} → ${end}`);
      return { diff, event: `Dates modifiées : ${code}` };
    },
    addListing(S, { data } = {}, a) {
      needUser(a); if (!data || typeof data !== 'object') fail(400, 'Annonce invalide.'); if (!a.hostKey) fail(403, 'Il faut un compte hôte pour publier une annonce.');
      const hu = S.users.find(u => u.id === 'h-' + a.hostKey) || S.users.find(u => u.id === a.id);
      if ((!S.settings.booking || S.settings.booking.kycToPublish !== false) && hu && hu.kyc !== 'ok') fail(403, 'Vérifie ton identité avant de publier : envoie ta pièce d’identité depuis ton profil.');
      const t = String(data.t || '').trim().slice(0, 80); if (t.length < 6) fail(400, 'Titre trop court.'); if (!CITIES[data.city]) fail(400, 'Ville inconnue.');
      const id = Math.max(...S.listings.map(l => l.id)) + 1, photos = (Array.isArray(data.photos) ? data.photos : []).map(photoRef).filter(Boolean).slice(0, 12); if (photos.length < 2) fail(400, 'Ajoute au moins 2 photos.');
      S.listings.push({ id, t, short: (data.short || t.split(',')[0]).slice(0, 28), city: data.city, type: data.type, cat: data.cat || ['medina'], p: Math.max(30, Math.min(5000, +data.p || 0)), r: 0, n: 0, g: +data.g || 2, bd: +data.bd || 1, bt: +data.bt || 1, host: a.hostKey, photos, am: data.am || [], badge: 'Nouveau', instant: !!data.instant, status: 'pending', clean: 60, created: day(0), minNights: +data.minNights || 1, checkin: data.checkin || '', desc: String(data.desc || '').slice(0, 2000), rules: ['Arrivée après 15:00', 'Départ avant 11:00'], modMsgs: [], history: [{ at: now(), t: 'Envoyée pour vérification' }], views: 0, reviewDeadline: day(2) });
      feed(S, `Nouvelle annonce à modérer : ${t}`, 'list'); audit(S, a, 'listing.create', id, t); return { id, event: `Nouvelle annonce : ${t}` };
    },
    setListing(S, { id, status, note, deadline }, a) {
      const l = getL(S, id); const owner = a && a.hostKey && l.host === a.hostKey;
      if (!(can(a, 'moderation') || (owner && ['active', 'paused'].includes(status) && ['active', 'paused'].includes(l.status)))) fail(403, 'Action réservée à la modération.');
      if (!['active', 'paused', 'rejected', 'review', 'changes', 'pending'].includes(status)) fail(400, 'Statut inconnu.');
      if (['changes', 'rejected'].includes(status) && !String(note || '').trim()) fail(400, 'Explique à l’hôte ce qu’il doit corriger.');
      if (status === 'active' && !owner) { const hu = S.users.find(u => u.id === 'h-' + l.host); if (hu && hu.kyc !== 'ok' && S.settings.booking && S.settings.booking.kycToPublish !== false) fail(409, 'L’identité de l’hôte n’est pas encore vérifiée.'); }
      l.status = status; if (note) l.note = note; l.reviewDeadline = status === 'review' ? (deadline || day(2)) : status === 'changes' ? (deadline || day(7)) : null;
      l.history = l.history || []; l.history.push({ at: now(), t: { active: 'Publiée', paused: 'Mise en pause', rejected: 'Refusée', review: `En cours de vérification · réponse avant le ${l.reviewDeadline}`, changes: `Modifications demandées · avant le ${l.reviewDeadline}`, pending: 'Renvoyée pour vérification' }[status] + (note ? ' · ' + note : ''), by: a.name || a.id });
      if (note && !owner) { l.modMsgs = l.modMsgs || []; l.modMsgs.push({ at: now(), f: 'mod', by: a.name || 'Modération', t: note }); }
      feed(S, `${l.short} ${{ active: 'publiée', rejected: 'refusée', paused: 'mise en pause' }[status] || status}`, status === 'active' ? 'ok' : 'ko'); audit(S, a, 'listing.' + status, id, note);
      if (!owner) notify(S, hostUid(S, l.host), status === 'active' ? 'Annonce publiée' : 'Annonce à modifier', `${l.short}${note ? ' · ' + note : ''}`, status === 'active' ? 'check' : 'alert');
      return { event: `${l.short} : ${{ active: 'publiée', rejected: 'refusée', paused: 'en pause', review: 'en vérification', changes: 'modifications demandées', pending: 'à vérifier' }[status]}` };
    },
    editListing(S, { id, patch }, a) {
      const l = getL(S, id); if (!can(a, 'moderation') && !(a && a.hostKey === l.host)) fail(403, 'Action non autorisée.');
      const F = { t: 80, short: 28, desc: 2000, type: 40, city: 40 }, N = { p: [30, 5000], g: [1, 30], bd: [1, 20], bt: [1, 10], minNights: [1, 30], weekend: [0, 60] }; const changed = [];
      Object.entries(patch || {}).forEach(([k, v]) => {
        if (F[k] != null) { v = String(v).trim().slice(0, F[k]); if (k === 'city' && !CITIES[v]) fail(400, 'Ville inconnue.'); }
        else if (N[k]) { v = Math.max(N[k][0], Math.min(N[k][1], Math.round(+v || 0))); }
        else if (k === 'am') { v = (Array.isArray(v) ? v : []).filter(x => R.AMEN[x]); }
        else if (k === 'instant') v = !!v; else if (k === 'photos') { v = (Array.isArray(v) ? v : []).map(photoRef).filter(Boolean).slice(0, 12); if (v.length < 1) fail(400, 'Garde au moins une photo.'); }
        else fail(400, 'Champ non modifiable : ' + k);
        if (JSON.stringify(l[k]) !== JSON.stringify(v)) { l[k] = v; changed.push(k); }
      });
      if (changed.length) { l.history = l.history || []; l.history.push({ at: now(), t: 'Modifiée : ' + changed.join(', '), by: a.name || a.id }); audit(S, a, 'listing.edit', id, changed.join(', ')); if (can(a, 'moderation') && a.hostKey !== l.host) notify(S, hostUid(S, l.host), 'Annonce modifiée par Darna', `${l.short} · ${changed.join(', ')}`, 'edit'); }
      return { changed, event: changed.length ? `${l.short} modifiée` : '' };
    },
    listingMsg(S, { id, t, att }, a) {
      const l = getL(S, id), mod = can(a, 'moderation'), owner = a && a.hostKey === l.host; if (!mod && !owner) fail(403, 'Action non autorisée.');
      t = String(t || '').trim().slice(0, 1500); if (!t && !(att && att.length)) fail(400, 'Message vide.');
      l.modMsgs = l.modMsgs || []; l.modMsgs.push({ at: now(), f: mod && !owner ? 'mod' : 'host', by: a.name || a.id, t, att: cleanAtt(att) });
      if (mod && !owner) { notify(S, hostUid(S, l.host), 'Message de la modération', `${l.short} : ${t.slice(0, 60)}`, 'chat'); audit(S, a, 'listing.message', id); }
      else feed(S, `Réponse de l’hôte sur ${l.short}`, 'list');
      return { event: mod && !owner ? 'Message à l’hôte' : `Réponse de l’hôte : ${l.short}` };
    },
    resubmitListing(S, { id }, a) { const l = getL(S, id); if (!(a && a.hostKey === l.host)) fail(403, 'Action non autorisée.'); if (!['changes', 'rejected'].includes(l.status)) fail(409, 'Rien à renvoyer.'); l.status = 'pending'; l.reviewDeadline = day(2); l.history.push({ at: now(), t: 'Corrigée et renvoyée par l’hôte' }); feed(S, `${l.short} renvoyée pour vérification`, 'list'); return { event: `${l.short} renvoyée pour vérification` }; },
    updateListing(S, { id, patch }, a) {
      const l = getL(S, id); if (!(can(a, 'moderation') || (a && a.hostKey === l.host))) fail(403, 'Action non autorisée.');
      const allowed = ['p', 'minNights', 'checkin', 'weekend', 'instant', 't', 'short']; Object.keys(patch).forEach(k => { if (!allowed.includes(k)) fail(400, 'Champ non modifiable : ' + k); });
      if (patch.p != null) patch.p = Math.max(30, Math.min(5000, +patch.p)); Object.assign(l, patch); audit(S, a, 'listing.update', id, JSON.stringify(patch)); return {};
    },
    block(S, { lid, days, on }, a) { const l = getL(S, lid); if (!(a && a.hostKey === l.host) && !can(a, 'support')) fail(403, 'Action non autorisée.'); S.blocks = (S.blocks || []).filter(x => !(x.lid === +lid && days.includes(x.day))); if (on) days.forEach(d => S.blocks.push({ lid: +lid, day: d })); audit(S, a, on ? 'calendar.block' : 'calendar.unblock', lid, days.join(',')); return { event: 'Calendrier mis à jour' }; },
    openThread(S, { lid }, a) { needUser(a); const l = getL(S, lid); const th = ensureThread(S, l.host, a.id, l.id); if (!th.msgs.length) th.msgs.push({ f: 'host', t: `Bonjour ! Merci pour ton intérêt pour ${l.short}. Une question ?`, at: day(0) }); return { id: th.id }; },
    send(S, { thId, text, as, att }, a) {
      needUser(a); const th = S.threads.find(t => t.id === thId) || fail(404, 'Conversation introuvable.'); text = String(text || '').trim().slice(0, 2000); att = cleanAtt(att); if (!text && !att.length) fail(400, 'Message vide.');
      if (as === 'guest' && th.guest !== a.id) fail(403, 'Conversation non autorisée.');
      if (as === 'host' && !(th.with !== 'support' && a.hostKey === th.with) && !(a.local)) fail(403, 'Conversation non autorisée.');
      if (as === 'support' && !(th.with === 'support' && can(a, 'support'))) fail(403, 'Réservé au support.');
      th.msgs.push({ f: as === 'guest' ? 'guest' : 'host', t: text, at: day(0), ts: now(), att, by: as === 'support' ? (a.name || 'Support') : undefined }); th.status = as === 'guest' ? 'open' : (th.status === 'resolved' ? 'open' : 'waiting');
      if (as === 'guest') { th.adminUnread = (th.adminUnread || 0) + 1; th.hostUnread = (th.hostUnread || 0) + 1; if (th.with === 'support') feed(S, `Message support de ${userName(S, th.guest)}`, 'chat'); else notify(S, hostUid(S, th.with), 'Nouveau message', `${userName(S, th.guest)} : ${text.slice(0, 50)}`, 'chat'); }
      else { th.unread = (th.unread || 0) + 1; notify(S, th.guest, th.with === 'support' ? 'Réponse du support' : 'Nouveau message', text.slice(0, 60), 'chat'); if (as === 'support') audit(S, a, 'support.reply', th.id); }
      return { event: as === 'guest' ? `Message de ${userName(S, th.guest)}` : 'Nouveau message' };
    },
    readThread(S, { thId, who }, a) { const th = S.threads.find(t => t.id === thId); if (!th) return {}; if (who === 'guest' && th.guest === (a && a.id)) th.unread = 0; else if (who === 'host') th.hostUnread = 0; else if (isStaff(a)) th.adminUnread = 0; return {}; },
    reviewStatus(S, { id, status } = {}, a) { if (!can(a, 'moderation', 'support')) fail(403, 'Réservé à la modération.'); const r = S.reviews.find(x => x.id === id) || fail(404, 'Avis introuvable.'); if (!['visible', 'hidden'].includes(status)) fail(400, 'Statut invalide.'); r.status = status; audit(S, a, 'review.' + status, id, (r.t || '').slice(0, 60)); recalc(S, r.lid); return { event: '' }; },
    review(S, { code, r, t, cats }, a) {
      needUser(a); const b = getB(S, code); if (b.guest !== a.id) fail(403, 'Ce n’est pas ta réservation.'); if (!(b.status === 'completed' || (b.status === 'confirmed' && b.end <= day(0)))) fail(409, 'Tu pourras noter après ton séjour.'); if (S.reviews.some(x => x.code === code)) fail(409, 'Avis déjà publié.');
      r = Math.max(1, Math.min(5, Math.round(+r))); const l = getL(S, b.lid);
      S.reviews.unshift({ lid: l.id, code, who: userName(S, a.id).split(' ')[0], from: 'Tunisie', d: 'à l’instant', r, t: String(t || '').slice(0, 1000), status: 'published', id: 'rv' + now().toString(36), cats: Object.fromEntries(CATS_R.map(c => [c, Math.max(1, Math.min(5, Math.round(+((cats || {})[c]) || r)))])) });
      l.r = +((l.r * l.n + r) / (l.n + 1)).toFixed(2); l.n++; feed(S, `Nouvel avis ${r}★ sur ${l.short}`, 'star'); return { event: `Avis ${r}★ sur ${l.short}` };
    },
    dispute(S, { code, reason, detail }, a) { needUser(a); const b = getB(S, code); if (b.guest !== a.id) fail(403, 'Ce n’est pas ta réservation.'); if (S.disputes.some(d => d.code === code && d.status === 'open')) fail(409, 'Un litige est déjà ouvert.'); const id = 'LIT-' + (2040 + S.disputes.length); S.disputes.unshift({ id, code, by: a.id, reason, detail: String(detail || reason).slice(0, 1000), status: 'open', prio: 'Normal', at: day(0), msgs: [], sla: now() + 2 * 36e5 }); feed(S, `Litige ouvert par ${userName(S, a.id)} : ${reason}`, 'flag'); return { id, event: `Nouveau litige : ${reason}` }; },
    resolve(S, { id, outcome, refund }, a) { if (!can(a, 'support')) fail(403, 'Réservé au support.'); const d = S.disputes.find(x => x.id === id) || fail(404, 'Litige introuvable.'); if (d.status !== 'open') fail(409, 'Litige déjà clôturé.'); d.status = 'closed'; d.outcome = outcome; d.closedBy = a.name || a.id; d.refund = +refund || 0; d.closedAt = now(); d.timeline = d.timeline || []; d.timeline.push({ at: now(), t: 'Décision : ' + outcome + (refund ? ` · ${refund} DT remboursés` : ''), by: a.name }); if (refund) { const b = getB(S, d.code); ledger(S, 'remboursement', -Math.min(+refund, b.total), d.code, b.pay, 'Geste litige ' + id); } notify(S, d.by, 'Litige résolu', outcome, 'shield'); feed(S, `Litige ${id} clôturé : ${outcome}`, 'ok'); audit(S, a, 'dispute.resolve', id, outcome); return { event: `Litige ${id} résolu` }; },
    disputeUpdate(S, { id, status, prio, assignee }, a) { if (!can(a, 'support')) fail(403, 'Réservé au support.'); const d = S.disputes.find(x => x.id === id) || fail(404, 'Litige introuvable.'); if (d.status === 'closed') fail(409, 'Litige clôturé.'); if (status && ['open', 'investigating', 'waiting'].includes(status)) d.status = status; if (prio && ['Faible', 'Normal', 'Urgent', 'Escalade'].includes(prio)) d.prio = prio; if (assignee !== undefined) d.assignee = String(assignee).slice(0, 40); d.timeline = d.timeline || []; d.timeline.push({ at: now(), t: [status && 'Statut : ' + status, prio && 'Priorité : ' + prio, assignee !== undefined && 'Assigné à ' + (assignee || 'personne')].filter(Boolean).join(' · '), by: a.name }); audit(S, a, 'dispute.update', id); return { event: `Litige ${id} mis à jour` }; },
    disputeMsg(S, { id, t, att }, a) { const d = S.disputes.find(x => x.id === id) || fail(404, 'Litige introuvable.'); const admin = can(a, 'support'); if (!admin && d.by !== (a && a.id)) fail(403, 'Action non autorisée.'); d.msgs.push({ f: admin ? 'admin' : 'guest', t: String(t || '').slice(0, 1000), att: cleanAtt(att), at: now(), by: admin ? a.name : undefined }); if (admin) { notify(S, d.by, 'Réponse du support', String(t).slice(0, 60), 'chat'); audit(S, a, 'dispute.reply', id); } return {}; },
    kyc(S, { uid: id, status, note }, a) {
      if (!can(a, 'moderation')) fail(403, 'Réservé à la modération.'); const u = S.users.find(x => x.id === id) || fail(404, 'Utilisateur introuvable.');
      if (!['ok', 'ko', 'info', 'review', 'pending'].includes(status)) fail(400, 'Statut inconnu.'); if (['ko', 'info'].includes(status) && !String(note || '').trim()) fail(400, 'Explique ce qui manque ou ce qui ne va pas.');
      u.kyc = status; u.verifiedAt = status === 'ok' ? now() : null; if (status === 'ok') (u.kycDocs || []).forEach(d => { if (d.status === 'pending') d.status = 'ok'; });
      const label = { ok: 'Identité validée · badge vérifié', ko: 'Vérification refusée', info: 'Documents complémentaires demandés', review: 'Dossier en cours d’examen', pending: 'Remis en attente' }[status];
      u.kycHistory = u.kycHistory || []; u.kycHistory.push({ at: now(), t: label + (note ? ' · ' + note : ''), by: a.name || a.id }); if (note) { u.kycNotes = u.kycNotes || []; u.kycNotes.push({ at: now(), by: a.name || 'Modération', t: String(note).slice(0, 1000) }); }
      feed(S, `KYC de ${u.name} : ${label.toLowerCase()}`, status === 'ok' ? 'ok' : status === 'ko' ? 'ko' : 'kyc'); audit(S, a, 'kyc.' + status, id, note);
      notify(S, id, { ok: 'Identité vérifiée ✔', ko: 'Vérification refusée', info: 'Documents à compléter', review: 'Vérification en cours', pending: 'Vérification en attente' }[status], status === 'ok' ? 'Ton badge bleu est actif. Tu peux réserver et publier tes annonces.' : (note || 'Ton dossier est en cours d’examen.'), 'shield');
      if (['ko', 'info'].includes(status) && note) { let th = S.threads.find(t => t.with === 'support' && t.guest === id); if (!th) { th = { id: 't-support-' + uid(), with: 'support', guest: id, msgs: [], unread: 0 }; S.threads.unshift(th); } th.msgs.push({ f: 'host', t: `Vérification d’identité : ${note}`, at: day(0), ts: now(), by: a.name }); th.unread = (th.unread || 0) + 1; }
      return { event: `KYC ${u.name} : ${label}` };
    },
    kycDoc(S, { uid: id, type, status }, a) { if (!can(a, 'moderation')) fail(403, 'Réservé à la modération.'); const u = S.users.find(x => x.id === id) || fail(404, 'Utilisateur introuvable.'); const d = (u.kycDocs || []).find(x => x.type === type) || fail(404, 'Document introuvable.'); if (!['ok', 'ko', 'pending'].includes(status)) fail(400, 'Statut inconnu.'); d.status = status; d.checkedBy = a.name; d.checkedAt = now(); audit(S, a, 'kyc.doc.' + status, id, type); return {}; },
    submitKyc(S, { docs, profile }, a) {
      needUser(a); const u = S.users.find(x => x.id === a.id) || fail(404, 'Profil introuvable.');
      if (profile) A.updateProfile(S, { patch: profile }, a);
      const types = { cin_recto: 'Carte d’identité · recto', cin_verso: 'Carte d’identité · verso', passport: 'Passeport', selfie: 'Selfie avec la pièce', domicile: 'Justificatif de domicile', propriete: 'Titre de propriété ou contrat' };
      (docs || []).forEach(d => { if (!types[d.type] || !d.ref) return; u.kycDocs = (u.kycDocs || []).filter(x => x.type !== d.type); u.kycDocs.push({ type: d.type, label: types[d.type], ref: String(d.ref).slice(0, 3000000), name: String(d.name || '').slice(0, 80), status: 'pending', at: now() }); });
      const have = new Set((u.kycDocs || []).map(d => d.type)); if (!((have.has('cin_recto') && have.has('cin_verso')) || have.has('passport')) || !have.has('selfie')) fail(400, 'Ajoute ta pièce d’identité (recto et verso, ou passeport) et un selfie.');
      if (!u.phone || !u.address || !u.city) fail(400, 'Complète ton téléphone, ton adresse et ta ville.');
      u.kyc = 'pending'; u.kycHistory = u.kycHistory || []; u.kycHistory.push({ at: now(), t: 'Documents envoyés par l’utilisateur' });
      feed(S, `${u.name} a envoyé ses documents d’identité`, 'kyc'); return { event: `Nouveau dossier KYC : ${u.name}` };
    },
    updateProfile(S, { patch, uid: target }, a) {
      needUser(a); const staffEdit = target && target !== a.id; if (staffEdit && !can(a, 'moderation', 'support')) fail(403, 'Action non autorisée.');
      const u = S.users.find(x => x.id === (target || a.id)) || fail(404, 'Profil introuvable.');
      const F = { name: 60, phone: 30, address: 120, city: 40, origin: 60, birth: 10, bio: 500, langs: 80, cin: 20, avatar: 3000000, residence: 60 }; const changed = [];
      Object.entries(patch || {}).forEach(([k, v]) => { if (F[k] == null) fail(400, 'Champ non modifiable : ' + k); v = String(v ?? '').trim().slice(0, F[k]); if (k === 'city' && v && !CITIES[v]) fail(400, 'Ville inconnue : choisis une ville de la liste.'); if (k === 'birth' && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) fail(400, 'Date de naissance invalide.'); if (u[k] !== v) { u[k] = v; changed.push(k); } });
      if (changed.includes('city')) u.gov = GOV[u.city] || ''; if (staffEdit && changed.length) { u.kycHistory = u.kycHistory || []; u.kycHistory.push({ at: now(), t: 'Profil modifié par Darna : ' + changed.join(', '), by: a.name }); audit(S, a, 'user.edit', u.id, changed.join(', ')); }
      return { changed };
    },
    userNote(S, { uid: id, t }, a) { if (!isStaff(a)) fail(403, 'Réservé à l’équipe.'); const u = S.users.find(x => x.id === id) || fail(404, 'Utilisateur introuvable.'); u.notes = u.notes || []; u.notes.unshift({ at: now(), by: a.name || a.id, t: String(t).slice(0, 1000) }); audit(S, a, 'user.note', id); return {}; },
    suspend(S, { uid: id, on, reason }, a) { if (!can(a, 'moderation')) fail(403, 'Réservé à la modération.'); const u = S.users.find(x => x.id === id) || fail(404, 'Utilisateur introuvable.'); if (on && !String(reason || '').trim()) fail(400, 'Indique le motif de la suspension.'); u.suspended = !!on; u.kycHistory = u.kycHistory || []; u.kycHistory.push({ at: now(), t: on ? 'Compte suspendu · ' + reason : 'Compte réactivé', by: a.name }); if (on && u.id.startsWith('h-')) S.listings.filter(l => 'h-' + l.host === u.id && l.status === 'active').forEach(l => { l.status = 'paused'; l.history.push({ at: now(), t: 'Mise en pause : hôte suspendu' }); }); notify(S, id, on ? 'Compte suspendu' : 'Compte réactivé', on ? reason : 'Tu peux de nouveau utiliser Darna.', 'lock'); feed(S, `${u.name} ${on ? 'suspendu' : 'réactivé'}`, on ? 'ko' : 'ok'); audit(S, a, on ? 'user.suspend' : 'user.unsuspend', id, reason); return { event: `${u.name} ${on ? 'suspendu' : 'réactivé'}` }; },
    contactUser(S, { uid: id, t, att }, a) { if (!can(a, 'support', 'moderation')) fail(403, 'Réservé à l’équipe.'); const u = S.users.find(x => x.id === id) || fail(404, 'Utilisateur introuvable.'); let th = S.threads.find(x => x.with === 'support' && x.guest === id); if (!th) { th = { id: 't-support-' + uid(), with: 'support', guest: id, msgs: [], unread: 0 }; S.threads.unshift(th); } th.msgs.push({ f: 'host', t: String(t || '').slice(0, 2000), att: cleanAtt(att), at: day(0), ts: now(), by: a.name }); th.unread = (th.unread || 0) + 1; th.status = 'waiting'; notify(S, id, 'Message de Darna', String(t || '').slice(0, 60), 'chat'); audit(S, a, 'user.contact', id); return { id: th.id, event: `Message envoyé à ${u.name}` }; },
    threadStatus(S, { thId, status }, a) { if (!can(a, 'support')) fail(403, 'Réservé au support.'); const th = S.threads.find(t => t.id === thId) || fail(404, 'Conversation introuvable.'); if (!['open', 'waiting', 'resolved'].includes(status)) fail(400, 'Statut inconnu.'); th.status = status; audit(S, a, 'support.' + status, thId); return {}; },
    setting(S, { k, v }, a) {
      const editor = ['banner', 'bannerOn', 'cms', 'brand', 'seo'], fin = ['serviceFee', 'hostFee', 'tax', 'weekly', 'monthly', 'payments'];
      if (['cms', 'brand', 'features', 'maintenance', 'booking', 'seo'].includes(k)) { if (typeof v !== 'object' || !v) fail(400, 'Valeur invalide.'); const js = JSON.stringify(v); if (js.length > 3500000) fail(413, 'Contenu trop volumineux.'); if (k === 'brand' && v.primary && !/^#[0-9a-f]{6}$/i.test(v.primary)) fail(400, 'Couleur invalide.'); if (k === 'booking') { v.holdMin = Math.max(2, Math.min(60, +v.holdMin || 10)); v.expireH = Math.max(1, Math.min(72, +v.expireH || 24)); v.freeCancelDays = Math.max(0, Math.min(30, +v.freeCancelDays || 0)); } }
      if (editor.includes(k) ? !can(a, 'editeur') : fin.includes(k) ? !can(a, 'finance') : !can(a)) fail(403, 'Action non autorisée pour ton rôle.');
      if (['cms', 'brand', 'features', 'maintenance', 'booking', 'seo'].includes(k)) v = cleanSetting(S, k, v);
      if (fin.includes(k) && k !== 'payments') { v = +v; if (!(v >= 0 && v <= 40)) fail(400, 'Valeur hors limites.'); }
      if (k === 'banner') v = String(v).slice(0, 120); const old = S.settings[k]; S.settings[k] = v; feed(S, `Paramètre modifié : ${k}`, 'settings'); audit(S, a, 'settings.' + k, k, `${JSON.stringify(old)} → ${JSON.stringify(v)}`); return { event: 'Paramètres mis à jour' };
    },
    addPromo(S, { p }, a) { if (!can(a, 'editeur')) fail(403, 'Action non autorisée.'); const code = String(p.code || '').toUpperCase(); if (!/^[A-Z0-9]{3,16}$/.test(code)) fail(400, 'Code : 3 à 16 lettres ou chiffres.'); if (S.promos.some(x => x.code === code)) fail(409, 'Ce code existe déjà.'); S.promos.unshift({ code, type: p.type === 'fixed' ? 'fixed' : 'pct', v: Math.max(1, Math.min(p.type === 'fixed' ? 500 : 50, +p.v)), uses: 0, limit: +p.limit || 0, active: true }); feed(S, `Code promo créé : ${code}`, 'tag'); audit(S, a, 'promo.create', code); return { event: `Nouveau code ${code}` }; },
    togglePromo(S, { code }, a) { if (!can(a, 'editeur')) fail(403, 'Action non autorisée.'); const p = S.promos.find(x => x.code === code) || fail(404, 'Code introuvable.'); p.active = !p.active; audit(S, a, p.active ? 'promo.on' : 'promo.off', code); return {}; },
    /* forms on the help, hosting and company pages: sent to the team (Admin › Demandes), also without an account */
    submitRequest(S, { kind, name, email, phone, city, text } = {}, a) {
      if (!REQ[kind]) fail(400, 'Type de demande inconnu.');
      name = str(name, 80).trim(); email = str(email, 120).trim(); text = str(text, 2000).trim();
      if (name.length < 2) fail(400, 'Indique ton nom.'); if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) fail(400, 'E-mail invalide.'); if (text.length < 10) fail(400, 'Décris ta demande en quelques mots (10 caractères minimum).');
      S.requests = S.requests || []; if (!a && S.requests.filter(r => !r.by && r.status === 'new').length >= 300) fail(429, 'Trop de demandes en attente, réessaie plus tard.');
      const r = { id: 'REQ-' + (1001 + S.requests.length) + '-' + Math.floor(Math.random() * 90 + 10), kind, name, email, phone: str(phone, 30).trim(), city: str(city, 60).trim(), text, by: a ? a.id : null, at: now(), status: 'new', notes: [] };
      S.requests.unshift(r); S.requests = S.requests.slice(0, 1000);
      feed(S, `Nouvelle demande · ${REQ[kind]} · ${name}`, ['securite', 'discrimination', 'voisinage'].includes(kind) ? 'flag' : 'chat');
      if (a) notify(S, a.id, 'Demande envoyée', `${r.id} · ${REQ[kind]} · l’équipe te répond rapidement`, 'chat');
      return { id: r.id, event: `Nouvelle demande : ${REQ[kind]}` };
    },
    requestUpdate(S, { id, status, note } = {}, a) {
      if (!can(a, 'support', 'moderation')) fail(403, 'Réservé à l’équipe.'); const r = (S.requests || []).find(x => x.id === id) || fail(404, 'Demande introuvable.');
      if (status) { if (!['new', 'progress', 'done'].includes(status)) fail(400, 'Statut invalide.'); r.status = status; }
      if (note) r.notes.push({ at: now(), by: a.name || a.id, t: str(note, 1000) });
      if (status === 'done' && r.by) notify(S, r.by, 'Demande traitée', `${r.id} · ${REQ[r.kind]}${note ? ' · ' + str(note, 120) : ''}`, 'check');
      audit(S, a, 'request.' + (status || 'note'), id, note || ''); return { event: '' };
    },
    /* gift cards: a single-use fixed-amount code, paid like a booking */
    buyGift(S, { amount, to, email, msg, pay } = {}, a) {
      needUser(a); amount = Math.round(+amount); if (!(amount >= 50 && amount <= 1000)) fail(400, 'Montant entre 50 et 1 000 DT.'); to = str(to, 60).trim(); if (!to) fail(400, 'Indique le prénom de la personne.');
      const ab = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let code; do { code = 'CADEAU' + Array.from({ length: 6 }, () => ab[Math.floor(Math.random() * ab.length)]).join(''); } while (S.promos.some(p => p.code === code));
      S.promos.push({ code, type: 'fixed', v: amount, limit: 1, uses: 0, active: true, gift: true, owner: a.id, to, email: str(email, 120), msg: str(msg, 300), at: now() });
      ledger(S, 'capture', amount, code, ['Carte', 'D17', 'Flouci'].includes(pay) ? pay : 'Carte', 'Carte cadeau');
      notify(S, a.id, 'Carte cadeau prête', `${code} · ${amount} DT pour ${to}`, 'gift'); feed(S, `Carte cadeau de ${amount} DT achetée`, 'tag'); audit(S, a, 'gift.buy', code, amount + ' DT');
      return { code, amount, event: 'Carte cadeau achetée' };
    },
    checkPromo(S, { code } = {}) { const p = promoOf(S, code); return p ? { ok: true, promo: { code: p.code, type: p.type, v: p.v, active: true, limit: p.limit, uses: p.uses, gift: !!p.gift } } : { ok: false }; },
    readNotifs(S, _, a) { needUser(a); ud(S, a.id).notifs.forEach(n => n.read = true); return {}; },
    bookExp(S, { eid, date, people, pay }, a) {
      needUser(a); const e = S.exps.find(x => x.id === +eid) || fail(404, 'Expérience introuvable.'); if (e.active === false) fail(409, 'Ce service n’est plus disponible.'); if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= day(0)) fail(400, 'Date invalide.'); people = Math.max(1, Math.min(12, +people || 1));
      const taken = S.expBookings.filter(b => b.eid === e.id && b.date === date && b.status !== 'cancelled').reduce((x, b) => x + b.people, 0); if (taken + people > (e.cap || 12)) fail(409, `Plus que ${(e.cap || 12) - taken} place(s) ce jour-là.`);
      const b = { code: 'EXP-' + (1210 + S.expBookings.length * 3), eid: e.id, guest: a.id, date, people, total: e.p * people, status: 'confirmed', pay: pay || 'Carte' };
      S.expBookings.unshift(b); ledger(S, 'capture', b.total, b.code, b.pay, 'Expérience'); ud(S, a.id).points += Math.round(b.total / 10);
      feed(S, `${userName(S, a.id)} a réservé « ${e.t} » (${b.total} DT)`, 'star'); notify(S, a.id, 'Expérience réservée', `${e.t} · ${b.code}`, 'star'); return { booking: b, event: `Expérience réservée : ${e.city}` };
    },
    /* catalogue of experiences and services (Admin › Expériences & services) */
    saveExp(S, { e } = {}, a) {
      if (!can(a, 'editeur', 'moderation')) fail(403, 'Action non autorisée pour ton rôle.'); if (!e || typeof e !== 'object') fail(400, 'Données invalides.');
      const cur = e.id ? S.exps.find(x => x.id === +e.id) || fail(404, 'Introuvable.') : null; const t = str(e.t, 90).trim(); if (t.length < 4) fail(400, 'Titre trop court.');
      if (!CITIES[e.city]) fail(400, 'Ville inconnue.'); const p = Math.round(+e.p); if (!(p >= 5 && p <= 5000)) fail(400, 'Prix entre 5 et 5 000 DT.');
      const img = String(e.img || 'hero-door'); if (!R.PHOTOS.includes(img) && !mediaRef(img)) fail(400, 'Photo invalide.');
      const v = { t, city: e.city, p, kind: e.kind === 'service' ? 'service' : 'exp', dur: str(e.dur, 20) || '2 h', unit: str(e.unit, 20) || (e.kind === 'service' ? 'prestation' : 'pers.'), cat: str(e.cat, 24) || 'Culture', desc: str(e.desc, 600), img, cap: Math.max(1, Math.min(50, +e.cap || 12)), host: R.HOSTS[e.host] ? e.host : (cur ? cur.host : 'selma'), active: e.active !== false };
      if (cur) Object.assign(cur, v); else S.exps.push({ id: Math.max(100, ...S.exps.map(x => x.id)) + 1, r: 0, n: 0, ...v });
      audit(S, a, cur ? 'catalog.edit' : 'catalog.create', t, v.kind); feed(S, `${cur ? 'Catalogue modifié' : 'Nouveau dans le catalogue'} : ${t}`, 'star'); return { event: cur ? '' : `Nouveau : ${t}` };
    },
    toggleExp(S, { id } = {}, a) { if (!can(a, 'editeur', 'moderation')) fail(403, 'Action non autorisée pour ton rôle.'); const e = S.exps.find(x => x.id === +id) || fail(404, 'Introuvable.'); e.active = e.active === false; audit(S, a, e.active ? 'catalog.on' : 'catalog.off', e.t); return { on: e.active }; },
    cancelExp(S, { code }, a) { const b = S.expBookings.find(x => x.code === code) || fail(404, 'Réservation introuvable.'); if (!(b.guest === (a && a.id) || can(a, 'support', 'finance'))) fail(403, 'Action non autorisée.'); if (b.status === 'cancelled') fail(409, 'Déjà annulée.'); const hours = (new Date(b.date) - now()) / 36e5, refund = hours >= 24 || can(a, 'support', 'finance') ? b.total : 0; b.status = 'cancelled'; b.refund = refund; ledger(S, 'remboursement', -refund, code, b.pay, refund ? 'Annulation plus de 24 h avant' : 'Annulation tardive, non remboursée'); feed(S, `Expérience ${code} annulée`, 'ko'); notify(S, b.guest, 'Expérience annulée', `${code} · ${refund} DT remboursés`, 'x'); audit(S, a, 'exp.cancel', code); return { refund, event: `Expérience ${code} annulée` }; },
    payout(S, _, a) { if (!can(a, 'finance')) fail(403, 'Réservé à la finance.'); const paid = new Set((S.payouts || []).flatMap(p => p.refs)); const due = S.bookings.filter(b => b.status === 'completed' || (b.status === 'confirmed' && b.start <= day(0))).filter(b => !paid.has(b.code)); if (!due.length) fail(409, 'Aucun versement dû pour le moment.'); const amount = due.reduce((x, b) => x + Math.round((b.total - (b.refund || 0)) * (1 - S.settings.hostFee / 100)), 0); const p = { id: 'PO-' + (11870 + (S.payouts || []).length), at: now(), amount, refs: due.map(b => b.code), by: a.name || a.id }; S.payouts = [p, ...(S.payouts || [])]; ledger(S, 'versement', -amount, p.id, 'Virement', `${due.length} réservation(s)`); feed(S, `Lot de versements ${p.id} : ${amount} DT`, 'ok'); audit(S, a, 'payout.send', p.id, amount + ' DT'); return { payout: p, event: `Versements envoyés : ${amount} DT` }; },
    expire(S) { let n = 0; S.bookings.filter(b => b.status === 'pending' && b.expires && b.expires < now()).forEach(b => { b.status = 'cancelled'; b.history.push({ at: now(), t: 'Expirée : pas de réponse de l’hôte sous 24 h' }); ledger(S, 'annulation', -b.total, b.code, b.pay, 'Autorisation libérée (expiration)'); notify(S, b.guest, 'Demande expirée', `${b.code} · aucun débit`, 'x'); n++; }); S.holds = (S.holds || []).filter(h => h.exp > now()); return { n }; }
  };

  const REQ = { securite: 'Sécurité', discrimination: 'Discrimination', accessibilite: 'Accessibilité', voisinage: 'Voisinage', hotel: 'Hôtel', experience: 'Expérience', service: 'Service', formation: 'Cours hôtes', cohote: 'Co-hôte', parrainage: 'Parrainage', presse: 'Presse', candidature: 'Candidature', investisseur: 'Investisseurs', urgence: 'Séjour d’urgence' };
  /* settings objects are merged with the current value and every field is checked */
  const str = (x, n) => String(x == null ? '' : x).slice(0, n);
  const mediaRef = (r) => { if (r == null || r === '') return null; r = String(r); if (/^img\/[\w.-]+\.(jpe?g|png|webp|mp4|webm)$/i.test(r) || /^[a-f0-9]{16,64}$/i.test(r) || /^data:(image\/(jpeg|png|webp)|video\/(mp4|webm));base64,[A-Za-z0-9+/=]+$/.test(r)) return r; fail(400, 'Média invalide.'); };
  const safeLink = (l) => { l = str(l, 300).trim(); if (!l || /^cat:[a-z]+$/.test(l) || /^room:\d+$/.test(l) || /^https:\/\/[^\s"'<>]+$/.test(l)) return l; fail(400, 'Lien invalide : catégorie, annonce ou adresse https:// uniquement.'); };
  const color = (c, d) => { if (c == null) return d; if (!/^#[0-9a-f]{6}$/i.test(c)) fail(400, 'Couleur invalide.'); return c; };
  const photoRef = (p) => { p = String(p || ''); if (R.PHOTOS.includes(p)) return I(p); try { return mediaRef(p); } catch (e) { return null; } };
  function cleanSetting(S, k, v) {
    const cur = S.settings[k] || {};
    if (k === 'cms') {
      const p = { ...(cur.popup || {}), ...(v.popup || {}) }, h = { ...(cur.hero || {}), ...(v.hero || {}) };
      return { ...cur, popup: { on: !!p.on, v: Math.max(1, Math.floor(+p.v || 1)), title: str(p.title, 60), text: str(p.text, 300), cta: str(p.cta, 30), link: safeLink(p.link), target: ['both', 'app', 'web'].includes(p.target) ? p.target : 'both', media: mediaRef(p.media), mediaType: p.mediaType === 'video' ? 'video' : 'image' }, hero: { title: str(h.title, 70), subtitle: str(h.subtitle, 200), image: mediaRef(h.image) } };
    }
    if (k === 'brand') { const b = { ...cur, ...v }; return { name: str(b.name, 24) || 'Darna', tagline: str(b.tagline, 60), taglineAr: str(b.taglineAr, 60), logo: mediaRef(b.logo), primary: color(b.primary, '#0B5FA5'), accent: color(b.accent, '#F07F2D'), intro: b.intro !== false }; }
    if (k === 'features') { const f = { ...cur }; Object.keys(v).forEach(x => { if (/^[a-zA-Z]{2,20}$/.test(x)) f[x] = !!v[x]; }); return f; }
    if (k === 'seo') { const o = { ...cur, ...v }; return { title: str(o.title, 70), description: str(o.description, 170), keywords: str(o.keywords, 300), google: /^[\w-]{0,80}$/.test(o.google || '') ? str(o.google, 80) : '', bing: /^[\w-]{0,80}$/.test(o.bing || '') ? str(o.bing, 80) : '', indexing: o.indexing !== false, ogImage: mediaRef(o.ogImage) || 'img/hero-door.jpg' }; }
    if (k === 'maintenance') { const m = { ...cur, ...v }; return { app: !!m.app, web: !!m.web, msg: str(m.msg, 120) }; }
    if (k === 'booking') { const b = { ...cur, ...v }; return { holdMin: Math.max(2, Math.min(60, +b.holdMin || 10)), expireH: Math.max(1, Math.min(72, +b.expireH || 24)), freeCancelDays: Math.max(0, Math.min(30, +b.freeCancelDays || 0)), kycToPublish: b.kycToPublish !== false }; }
    return v;
  }

  /* seed the ledger from existing bookings */
  function recalc(S, lid) { const l = S.listings.find(x => x.id === lid); if (!l) return; const R0 = S.reviews.filter(x => x.lid === lid && x.status !== 'hidden'); if (R0.length >= 3) { l.r = Math.round(R0.reduce((s, x) => s + x.r, 0) / R0.length * 100) / 100; } }
  const CATS_R = ['proprete', 'exactitude', 'arrivee', 'communication', 'emplacement', 'qualite'];
  function backfill(S) {
    if (!S.settings.seo) S.settings.seo = { title: 'Darna · Location de vacances en Tunisie : dars, villas, hôtels', description: 'Dars, villas, hôtels de charme et expériences vérifiés dans les 24 gouvernorats de Tunisie. Paiement en dinars par carte, D17 ou Flouci.', keywords: 'location vacances Tunisie, Sidi Bou Saïd, Djerba, Hammamet, dar, villa, maison d’hôtes', google: '', bing: '', indexing: true, ogImage: 'img/hero-door.jpg' };
    S.reviews.forEach((r, i) => { if (!r.id) r.id = 'rv' + (i + 1); if (!r.cats) { const base = r.r || 5; r.cats = {}; CATS_R.forEach((c, k) => { r.cats[c] = Math.max(1, Math.min(5, base - ((i + k * 3) % 7 === 0 ? 1 : 0))); }); } });
    if (!S.listings.some(l => (l.am || []).includes('animaux'))) S.listings.filter(l => [2, 5, 11, 12, 22].includes(l.id)).forEach(l => l.am.push('animaux'));
    if (!S.exps.some(e => e.kind === 'service') || !S.listings.some(l => /Hôtel|hôtes/.test(l.type))) { const F = R.seed(); F.exps.filter(e => e.kind === 'service' && !S.exps.some(x => x.id === e.id)).forEach(e => S.exps.push(e)); F.listings.filter(l => /Hôtel|hôtes/.test(l.type) && !S.listings.some(x => x.id === l.id)).forEach(l => S.listings.push(l)); }
    if (!S.requests) S.requests = [
      { id: 'REQ-1003-42', kind: 'cohote', name: 'Nadia B.', email: 'nadia.b@example.com', phone: '', city: 'Djerba', text: 'Je vis à Lyon, notre houch familial à Midoun est vide 10 mois par an. Je cherche un co-hôte pour l’accueil et le ménage.', by: null, at: Date.now() - 36e5 * 5, status: 'new', notes: [] },
      { id: 'REQ-1002-17', kind: 'experience', name: 'Mohamed Ali K.', email: 'ma.k@example.com', phone: '+216 98 000 000', city: 'Nabeul', text: 'Potier depuis 20 ans, je propose un atelier de 2 h pour 6 personnes maximum dans mon atelier.', by: null, at: Date.now() - 864e5, status: 'progress', notes: [{ at: Date.now() - 36e5 * 20, by: 'Support', t: 'Appel prévu jeudi' }] },
      { id: 'REQ-1001-63', kind: 'voisinage', name: 'Riadh T.', email: 'riadh.t@example.com', phone: '', city: 'La Marsa', text: 'Musique forte après minuit samedi dernier dans la villa à côté de chez moi, rue des Jasmins.', by: null, at: Date.now() - 864e5 * 3, status: 'done', notes: [{ at: Date.now() - 864e5 * 2, by: 'Support', t: 'Hôte prévenu, rappel des règles envoyé' }] }];
    if (S.ledger && S.ledger.length) return S; S.ledger = []; [...S.bookings].reverse().forEach(b => { if (b.status === 'pending') ledger(S, 'autorisation', b.total, b.code, b.pay, 'Autorisation'); else ledger(S, 'capture', b.total, b.code, b.pay, 'Paiement voyageur'); if (b.status === 'cancelled') { ledger(S, 'remboursement', -b.total, b.code, b.pay, 'Annulation'); b.refund = b.total; } b.history = b.history || [{ at: now(), t: 'Créée' }]; }); S.expBookings.forEach(b => ledger(S, 'capture', b.total, b.code, 'Carte', 'Expérience')); return S; }

  const API = { CATS_R, REQ, A, DomainError, isStaff, can, nights, isoDays, occupied, isFree, quote, promoOf, refundFor, userName, ud, backfill, STAFF };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.DarnaDomain = API;
})(typeof window !== 'undefined' ? window : globalThis);
