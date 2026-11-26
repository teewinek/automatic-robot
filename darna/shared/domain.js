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
  const refundFor = (b) => { const days = (new Date(b.start) - new Date(day(0))) / 864e5; return days >= 5 ? b.total : Math.round(b.total / 2); };
  const ensureThread = (S, hostKey, guest, lid) => { let th = S.threads.find(t => t.with === hostKey && t.guest === guest); if (!th) { th = { id: 't-' + hostKey + '-' + uid(), with: hostKey, guest, lid, msgs: [], unread: 0, hostUnread: 0 }; S.threads.unshift(th); } return th; };
  const needUser = (a) => { if (!a || !a.id) fail(401, 'Connecte-toi pour continuer.'); };
  const getL = (S, id) => S.listings.find(x => x.id === +id) || fail(404, 'Annonce introuvable.');
  const getB = (S, code) => S.bookings.find(x => x.code === code) || fail(404, 'Réservation introuvable.');

  const A = {
    toggleFav(S, { id }, a) { needUser(a); const f = ud(S, a.id).favs, i = f.indexOf(+id); i >= 0 ? f.splice(i, 1) : f.push(+id); return { on: i < 0 }; },
    setPref(S, { k, v }, a) { needUser(a); if (!['lang', 'cur', 'theme', 'onboarded', 'recent', 'recentSearch', 'tipDone'].includes(k)) fail(400, 'Préférence inconnue.'); ud(S, a.id).prefs[k] = v; return {}; },
    hold(S, { lid, start, end }, a) {
      needUser(a); const l = getL(S, lid); if (l.status !== 'active') fail(409, 'Cette annonce n’est plus disponible.'); if (!validRange(start, end)) fail(400, 'Dates invalides.');
      S.holds = (S.holds || []).filter(h => h.exp > now() && h.by !== a.id);
      if (!isFree(S, lid, start, end, a.id)) fail(409, 'Ces dates viennent d’être réservées par quelqu’un d’autre.');
      const h = { id: 'H-' + uid(), lid: +lid, start, end, by: a.id, exp: now() + 10 * 60e3 }; S.holds.push(h); return { hold: h };
    },
    book(S, { lid, start, end, guests, pay, code, holdId }, a) {
      needUser(a); const l = getL(S, lid); if (l.status !== 'active') fail(409, 'Cette annonce n’est plus disponible.'); if (!validRange(start, end)) fail(400, 'Dates invalides.');
      guests = Math.max(1, Math.min(l.g, +guests || 1));
      const allowed = Object.entries(S.settings.payments).filter(([, v]) => v).map(([k]) => ({ card: 'Carte', x3: '3× sans frais', d17: 'D17', flouci: 'Flouci', cash: 'Espèces' }[k]));
      if (!allowed.includes(pay)) fail(400, 'Moyen de paiement indisponible.');
      if (!isFree(S, lid, start, end, a.id)) fail(409, 'Ces dates viennent d’être réservées par quelqu’un d’autre.');
      const q = quote(S, l, start, end, guests, code);
      const b = { code: 'DRN-' + (48300 + S.bookings.length * 7 + Math.floor(Math.random() * 6)), lid: l.id, guest: a.id, start, end, guests, total: q.total, pay, status: l.instant ? 'confirmed' : 'pending', created: day(0), promo: q.promoCode || null, expires: l.instant ? null : now() + 24 * 36e5, history: [{ at: now(), t: l.instant ? 'Réservée et payée' : 'Demande envoyée à l’hôte' }] };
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
      let refund = 0; if (status === 'cancelled') { refund = prev === 'pending' ? b.total : isGuest ? refundFor(b) : b.total; ledger(S, prev === 'pending' ? 'annulation' : 'remboursement', -refund, code, b.pay, prev === 'pending' ? 'Autorisation libérée' : isGuest ? 'Politique d’annulation' : 'Annulé par l’hôte ou Darna'); b.refund = refund; }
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
    addListing(S, { data }, a) {
      needUser(a); if (!a.hostKey) fail(403, 'Il faut un compte hôte pour publier une annonce.');
      const t = String(data.t || '').trim().slice(0, 80); if (t.length < 6) fail(400, 'Titre trop court.'); if (!CITIES[data.city]) fail(400, 'Ville inconnue.');
      const id = Math.max(...S.listings.map(l => l.id)) + 1, photos = (data.photos || []).filter(p => R.PHOTOS.includes(p)); if (photos.length < 2) fail(400, 'Ajoute au moins 2 photos.');
      S.listings.push({ id, t, short: (data.short || t.split(',')[0]).slice(0, 28), city: data.city, type: data.type, cat: data.cat || ['medina'], p: Math.max(30, Math.min(5000, +data.p || 0)), r: 0, n: 0, g: +data.g || 2, bd: +data.bd || 1, bt: +data.bt || 1, host: a.hostKey, photos: photos.map(I), am: data.am || [], badge: 'Nouveau', instant: !!data.instant, status: 'pending', clean: 60, created: day(0), minNights: +data.minNights || 1, checkin: data.checkin || '' });
      feed(S, `Nouvelle annonce à modérer : ${t}`, 'list'); audit(S, a, 'listing.create', id, t); return { id, event: `Nouvelle annonce : ${t}` };
    },
    setListing(S, { id, status, note }, a) {
      const l = getL(S, id); const owner = a && a.hostKey && l.host === a.hostKey;
      if (!(can(a, 'moderation') || (owner && ['active', 'paused'].includes(status) && ['active', 'paused'].includes(l.status)))) fail(403, 'Action réservée à la modération.');
      l.status = status; if (note) l.note = note;
      feed(S, `${l.short} ${{ active: 'publiée', rejected: 'refusée', paused: 'mise en pause' }[status] || status}`, status === 'active' ? 'ok' : 'ko'); audit(S, a, 'listing.' + status, id, note);
      if (!owner) notify(S, hostUid(S, l.host), status === 'active' ? 'Annonce publiée' : 'Annonce à modifier', `${l.short}${note ? ' · ' + note : ''}`, status === 'active' ? 'check' : 'alert');
      return { event: `${l.short} : ${{ active: 'publiée', rejected: 'refusée', paused: 'en pause' }[status]}` };
    },
    updateListing(S, { id, patch }, a) {
      const l = getL(S, id); if (!(can(a, 'moderation') || (a && a.hostKey === l.host))) fail(403, 'Action non autorisée.');
      const allowed = ['p', 'minNights', 'checkin', 'weekend', 'instant', 't', 'short']; Object.keys(patch).forEach(k => { if (!allowed.includes(k)) fail(400, 'Champ non modifiable : ' + k); });
      if (patch.p != null) patch.p = Math.max(30, Math.min(5000, +patch.p)); Object.assign(l, patch); audit(S, a, 'listing.update', id, JSON.stringify(patch)); return {};
    },
    block(S, { lid, days, on }, a) { const l = getL(S, lid); if (!(a && a.hostKey === l.host) && !can(a, 'support')) fail(403, 'Action non autorisée.'); S.blocks = (S.blocks || []).filter(x => !(x.lid === +lid && days.includes(x.day))); if (on) days.forEach(d => S.blocks.push({ lid: +lid, day: d })); audit(S, a, on ? 'calendar.block' : 'calendar.unblock', lid, days.join(',')); return { event: 'Calendrier mis à jour' }; },
    openThread(S, { lid }, a) { needUser(a); const l = getL(S, lid); const th = ensureThread(S, l.host, a.id, l.id); if (!th.msgs.length) th.msgs.push({ f: 'host', t: `Bonjour ! Merci pour ton intérêt pour ${l.short}. Une question ?`, at: day(0) }); return { id: th.id }; },
    send(S, { thId, text, as }, a) {
      needUser(a); const th = S.threads.find(t => t.id === thId) || fail(404, 'Conversation introuvable.'); text = String(text || '').trim().slice(0, 2000); if (!text) fail(400, 'Message vide.');
      if (as === 'guest' && th.guest !== a.id) fail(403, 'Conversation non autorisée.');
      if (as === 'host' && !(th.with !== 'support' && a.hostKey === th.with) && !(a.local)) fail(403, 'Conversation non autorisée.');
      if (as === 'support' && !(th.with === 'support' && can(a, 'support'))) fail(403, 'Réservé au support.');
      th.msgs.push({ f: as === 'guest' ? 'guest' : 'host', t: text, at: day(0) });
      if (as === 'guest') { th.adminUnread = (th.adminUnread || 0) + 1; th.hostUnread = (th.hostUnread || 0) + 1; if (th.with === 'support') feed(S, `Message support de ${userName(S, th.guest)}`, 'chat'); else notify(S, hostUid(S, th.with), 'Nouveau message', `${userName(S, th.guest)} : ${text.slice(0, 50)}`, 'chat'); }
      else { th.unread = (th.unread || 0) + 1; notify(S, th.guest, th.with === 'support' ? 'Réponse du support' : 'Nouveau message', text.slice(0, 60), 'chat'); if (as === 'support') audit(S, a, 'support.reply', th.id); }
      return { event: as === 'guest' ? `Message de ${userName(S, th.guest)}` : 'Nouveau message' };
    },
    readThread(S, { thId, who }, a) { const th = S.threads.find(t => t.id === thId); if (!th) return {}; if (who === 'guest' && th.guest === (a && a.id)) th.unread = 0; else if (who === 'host') th.hostUnread = 0; else if (isStaff(a)) th.adminUnread = 0; return {}; },
    review(S, { code, r, t }, a) {
      needUser(a); const b = getB(S, code); if (b.guest !== a.id) fail(403, 'Ce n’est pas ta réservation.'); if (!(b.status === 'completed' || (b.status === 'confirmed' && b.end <= day(0)))) fail(409, 'Tu pourras noter après ton séjour.'); if (S.reviews.some(x => x.code === code)) fail(409, 'Avis déjà publié.');
      r = Math.max(1, Math.min(5, Math.round(+r))); const l = getL(S, b.lid);
      S.reviews.unshift({ lid: l.id, code, who: userName(S, a.id).split(' ')[0], from: 'Tunisie', d: 'à l’instant', r, t: String(t || '').slice(0, 1000), status: 'published' });
      l.r = +((l.r * l.n + r) / (l.n + 1)).toFixed(2); l.n++; feed(S, `Nouvel avis ${r}★ sur ${l.short}`, 'star'); return { event: `Avis ${r}★ sur ${l.short}` };
    },
    dispute(S, { code, reason, detail }, a) { needUser(a); const b = getB(S, code); if (b.guest !== a.id) fail(403, 'Ce n’est pas ta réservation.'); if (S.disputes.some(d => d.code === code && d.status === 'open')) fail(409, 'Un litige est déjà ouvert.'); const id = 'LIT-' + (2040 + S.disputes.length); S.disputes.unshift({ id, code, by: a.id, reason, detail: String(detail || reason).slice(0, 1000), status: 'open', prio: 'Normal', at: day(0), msgs: [], sla: now() + 2 * 36e5 }); feed(S, `Litige ouvert par ${userName(S, a.id)} : ${reason}`, 'flag'); return { id, event: `Nouveau litige : ${reason}` }; },
    resolve(S, { id, outcome, refund }, a) { if (!can(a, 'support')) fail(403, 'Réservé au support.'); const d = S.disputes.find(x => x.id === id) || fail(404, 'Litige introuvable.'); if (d.status !== 'open') fail(409, 'Litige déjà clôturé.'); d.status = 'closed'; d.outcome = outcome; d.closedBy = a.name || a.id; if (refund) { const b = getB(S, d.code); ledger(S, 'remboursement', -Math.min(+refund, b.total), d.code, b.pay, 'Geste litige ' + id); } notify(S, d.by, 'Litige résolu', outcome, 'shield'); feed(S, `Litige ${id} clôturé : ${outcome}`, 'ok'); audit(S, a, 'dispute.resolve', id, outcome); return { event: `Litige ${id} résolu` }; },
    disputeMsg(S, { id, t }, a) { const d = S.disputes.find(x => x.id === id) || fail(404, 'Litige introuvable.'); const admin = can(a, 'support'); if (!admin && d.by !== (a && a.id)) fail(403, 'Action non autorisée.'); d.msgs.push({ f: admin ? 'admin' : 'guest', t: String(t).slice(0, 1000) }); if (admin) { notify(S, d.by, 'Réponse du support', String(t).slice(0, 60), 'chat'); audit(S, a, 'dispute.reply', id); } return {}; },
    kyc(S, { uid: id, status }, a) { if (!can(a, 'moderation')) fail(403, 'Réservé à la modération.'); const u = S.users.find(x => x.id === id) || fail(404, 'Utilisateur introuvable.'); u.kyc = status; feed(S, `KYC de ${u.name} ${status === 'ok' ? 'validé' : 'refusé'}`, status === 'ok' ? 'ok' : 'ko'); audit(S, a, 'kyc.' + status, id); notify(S, id, status === 'ok' ? 'Identité vérifiée' : 'Vérification refusée', status === 'ok' ? 'Ton compte est vérifié.' : 'Renvoie une pièce d’identité lisible.', 'shield'); return {}; },
    setting(S, { k, v }, a) {
      const editor = ['banner', 'bannerOn'], fin = ['serviceFee', 'hostFee', 'tax', 'weekly', 'monthly', 'payments'];
      if (editor.includes(k) ? !can(a, 'editeur') : fin.includes(k) ? !can(a, 'finance') : !can(a)) fail(403, 'Action non autorisée pour ton rôle.');
      if (fin.includes(k) && k !== 'payments') { v = +v; if (!(v >= 0 && v <= 40)) fail(400, 'Valeur hors limites.'); }
      if (k === 'banner') v = String(v).slice(0, 120); const old = S.settings[k]; S.settings[k] = v; feed(S, `Paramètre modifié : ${k}`, 'settings'); audit(S, a, 'settings.' + k, k, `${JSON.stringify(old)} → ${JSON.stringify(v)}`); return { event: 'Paramètres mis à jour' };
    },
    addPromo(S, { p }, a) { if (!can(a, 'editeur')) fail(403, 'Action non autorisée.'); const code = String(p.code || '').toUpperCase(); if (!/^[A-Z0-9]{3,16}$/.test(code)) fail(400, 'Code : 3 à 16 lettres ou chiffres.'); if (S.promos.some(x => x.code === code)) fail(409, 'Ce code existe déjà.'); S.promos.unshift({ code, type: p.type === 'fixed' ? 'fixed' : 'pct', v: Math.max(1, Math.min(p.type === 'fixed' ? 500 : 50, +p.v)), uses: 0, limit: +p.limit || 0, active: true }); feed(S, `Code promo créé : ${code}`, 'tag'); audit(S, a, 'promo.create', code); return { event: `Nouveau code ${code}` }; },
    togglePromo(S, { code }, a) { if (!can(a, 'editeur')) fail(403, 'Action non autorisée.'); const p = S.promos.find(x => x.code === code) || fail(404, 'Code introuvable.'); p.active = !p.active; audit(S, a, p.active ? 'promo.on' : 'promo.off', code); return {}; },
    readNotifs(S, _, a) { needUser(a); ud(S, a.id).notifs.forEach(n => n.read = true); return {}; },
    bookExp(S, { eid, date, people, pay }, a) {
      needUser(a); const e = S.exps.find(x => x.id === +eid) || fail(404, 'Expérience introuvable.'); if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= day(0)) fail(400, 'Date invalide.'); people = Math.max(1, Math.min(12, +people || 1));
      const taken = S.expBookings.filter(b => b.eid === e.id && b.date === date && b.status !== 'cancelled').reduce((x, b) => x + b.people, 0); if (taken + people > (e.cap || 12)) fail(409, `Plus que ${(e.cap || 12) - taken} place(s) ce jour-là.`);
      const b = { code: 'EXP-' + (1210 + S.expBookings.length * 3), eid: e.id, guest: a.id, date, people, total: e.p * people, status: 'confirmed', pay: pay || 'Carte' };
      S.expBookings.unshift(b); ledger(S, 'capture', b.total, b.code, b.pay, 'Expérience'); ud(S, a.id).points += Math.round(b.total / 10);
      feed(S, `${userName(S, a.id)} a réservé « ${e.t} » (${b.total} DT)`, 'star'); notify(S, a.id, 'Expérience réservée', `${e.t} · ${b.code}`, 'star'); return { booking: b, event: `Expérience réservée : ${e.city}` };
    },
    cancelExp(S, { code }, a) { const b = S.expBookings.find(x => x.code === code) || fail(404, 'Réservation introuvable.'); if (!(b.guest === (a && a.id) || can(a, 'support', 'finance'))) fail(403, 'Action non autorisée.'); if (b.status === 'cancelled') fail(409, 'Déjà annulée.'); const hours = (new Date(b.date) - now()) / 36e5, refund = hours >= 24 || can(a, 'support', 'finance') ? b.total : 0; b.status = 'cancelled'; b.refund = refund; ledger(S, 'remboursement', -refund, code, b.pay, refund ? 'Annulation plus de 24 h avant' : 'Annulation tardive, non remboursée'); feed(S, `Expérience ${code} annulée`, 'ko'); notify(S, b.guest, 'Expérience annulée', `${code} · ${refund} DT remboursés`, 'x'); audit(S, a, 'exp.cancel', code); return { refund, event: `Expérience ${code} annulée` }; },
    payout(S, _, a) { if (!can(a, 'finance')) fail(403, 'Réservé à la finance.'); const paid = new Set((S.payouts || []).flatMap(p => p.refs)); const due = S.bookings.filter(b => b.status === 'completed' || (b.status === 'confirmed' && b.start <= day(0))).filter(b => !paid.has(b.code)); if (!due.length) fail(409, 'Aucun versement dû pour le moment.'); const amount = due.reduce((x, b) => x + Math.round((b.total - (b.refund || 0)) * (1 - S.settings.hostFee / 100)), 0); const p = { id: 'PO-' + (11870 + (S.payouts || []).length), at: now(), amount, refs: due.map(b => b.code), by: a.name || a.id }; S.payouts = [p, ...(S.payouts || [])]; ledger(S, 'versement', -amount, p.id, 'Virement', `${due.length} réservation(s)`); feed(S, `Lot de versements ${p.id} : ${amount} DT`, 'ok'); audit(S, a, 'payout.send', p.id, amount + ' DT'); return { payout: p, event: `Versements envoyés : ${amount} DT` }; },
    expire(S) { let n = 0; S.bookings.filter(b => b.status === 'pending' && b.expires && b.expires < now()).forEach(b => { b.status = 'cancelled'; b.history.push({ at: now(), t: 'Expirée : pas de réponse de l’hôte sous 24 h' }); ledger(S, 'annulation', -b.total, b.code, b.pay, 'Autorisation libérée (expiration)'); notify(S, b.guest, 'Demande expirée', `${b.code} · aucun débit`, 'x'); n++; }); S.holds = (S.holds || []).filter(h => h.exp > now()); return { n }; }
  };

  /* seed the ledger from existing bookings */
  function backfill(S) { if (S.ledger && S.ledger.length) return S; S.ledger = []; [...S.bookings].reverse().forEach(b => { if (b.status === 'pending') ledger(S, 'autorisation', b.total, b.code, b.pay, 'Autorisation'); else ledger(S, 'capture', b.total, b.code, b.pay, 'Paiement voyageur'); if (b.status === 'cancelled') { ledger(S, 'remboursement', -b.total, b.code, b.pay, 'Annulation'); b.refund = b.total; } b.history = b.history || [{ at: now(), t: 'Créée' }]; }); S.expBookings.forEach(b => ledger(S, 'capture', b.total, b.code, 'Carte', 'Expérience')); return S; }

  const API = { A, DomainError, isStaff, can, nights, isoDays, occupied, isFree, quote, promoOf, refundFor, userName, ud, backfill, STAFF };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.DarnaDomain = API;
})(typeof window !== 'undefined' ? window : globalThis);
