/* Darna — mobile app. Reads and writes the shared Store, so bookings, listings,
   messages and disputes show up live in web.html and admin.html. */
(function () {
  const { ic, logo, $, $$, fmt, countUp, reveal, burst, petals, flip, toast, live, carousel, TnMap, esc, dshort, ago } = FX;
  const St = Store, S = () => St.s;
  let screen, mapApi, chatOpen = null;
  const U = { vert: 'all', cat: 'all', city: '', start: St.day(14), end: St.day(19), guests: { a: 2, c: 0, b: 0 }, f: { min: 60, max: 600, type: 'all', am: [], instant: false }, sort: 'reco', total: false, stack: [], tab: 'explore', promo: '' };

  /* ---------- i18n & formatting ---------- */
  const T = {
    fr: { explore: 'Explorer', favs: 'Favoris', trips: 'Voyages', inbox: 'Messages', profile: 'Profil', where: 'Win t7eb tetsaffar ?', anywhere: 'Partout', map: 'Carte', list: 'Liste', book: 'Réserver', night: 'nuit', total: 'total', guests: 'voyageurs', search: 'Rechercher', popular: 'Destinations populaires', picks: 'Coups de cœur de la saison', recent: 'Vus récemment' },
    en: { explore: 'Explore', favs: 'Wishlists', trips: 'Trips', inbox: 'Inbox', profile: 'Profile', where: 'Where to?', anywhere: 'Anywhere', map: 'Map', list: 'List', book: 'Reserve', night: 'night', total: 'total', guests: 'guests', search: 'Search', popular: 'Popular destinations', picks: 'Picks of the season', recent: 'Recently viewed' },
    ar: { explore: 'استكشف', favs: 'المفضلة', trips: 'رحلاتي', inbox: 'الرسائل', profile: 'حسابي', where: 'وين تحب تسافر؟', anywhere: 'كل البلاد', map: 'الخريطة', list: 'القائمة', book: 'احجز', night: 'ليلة', total: 'المجموع', guests: 'مسافرين', search: 'ابحث', popular: 'وجهات مميزة', picks: 'اختياراتنا لهذا الموسم', recent: 'شاهدتها مؤخراً' }
  };
  const t = (k) => (T[S().prefs.lang] || T.fr)[k] || T.fr[k];
  const money = (v) => S().prefs.cur === 'EUR' ? `${fmt(v / 3.35)} €` : `${fmt(v)} DT`;
  const gN = () => U.guests.a + U.guests.c;
  const stars = (r, n) => r ? `<span class="row g4 s14 b">${ic('star', 13)}${String(r.toFixed(2)).replace('.', ',')}${n ? ` <span class="muted" style="font-weight:500">(${n})</span>` : ''}</span>` : `<span class="s13 b" style="color:var(--blue)">Nouveau</span>`;
  const isFav = (id) => S().favs.includes(id);
  const nights = () => St.nights(U.start, U.end);

  function list() {
    let L = St.listings().filter(l => (U.vert === 'hotels' ? St.isHotel(l) : U.vert === 'stays' ? !St.isHotel(l) : true) && (U.cat === 'all' || l.cat.includes(U.cat)) && (!U.city || l.city === U.city || (U.city === 'Tunis' && ['Tunis', 'Sidi Bou Saïd', 'La Marsa', 'Carthage'].includes(l.city))) && l.p >= U.f.min && (U.f.max >= 600 || l.p <= U.f.max) && (U.f.type === 'all' || (U.f.type === 'villa' ? /Villa/.test(l.type) : !/Villa/.test(l.type))) && U.f.am.every(a => l.am.includes(a)) && (!U.f.instant || l.instant) && l.g >= gN());
    /* the chosen dates count: listings already booked or blocked, or with a longer minimum stay, are left out */
    const n = nights(); U.hidden = L.filter(l => !St.isFree(l.id, U.start, U.end) || (l.minNights || 1) > n).length;
    L = L.filter(l => St.isFree(l.id, U.start, U.end) && (l.minNights || 1) <= n);
    if (U.sort === 'asc') L.sort((a, b) => a.p - b.p); if (U.sort === 'desc') L.sort((a, b) => b.p - a.p); if (U.sort === 'rate') L.sort((a, b) => b.r - a.r);
    return L;
  }
  const filterCount = () => (U.f.min > 60 || U.f.max < 600 ? 1 : 0) + (U.f.type !== 'all' ? 1 : 0) + U.f.am.length + (U.f.instant ? 1 : 0);
  const priceLabel = (l) => U.total ? `<b>${money(St.quote(l, U.start, U.end, gN()).total)}</b> <span class="muted">${t('total')}</span>` : `<b>${money(l.p)}</b> <span class="muted">/ ${t('night')}</span>`;

  /* ---------- components ---------- */
  const carHTML = (l, noBadge) => `<div class="car">${noBadge ? '' : `<span class="badge">${l.badge === 'Superhôte' ? ic('shield', 12) : l.instant ? ic('zap', 12) : ''}${esc(l.badge)}</span>`}
    <button class="heart ${isFav(l.id) ? 'on' : ''}" data-fav="${l.id}" aria-label="Ajouter aux favoris">${ic('heart', 26)}</button>
    <div class="car-track">${l.photos.map(p => `<img src="${p}" alt="${esc(l.short)}" loading="lazy" draggable="false">`).join('')}</div>
    <div class="car-dots">${l.photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <button class="car-nav" data-dir="-1" aria-label="Photo précédente">${ic('back', 16)}</button><button class="car-nav" data-dir="1" aria-label="Photo suivante">${ic('chev', 16)}</button></div>`;
  const cardHTML = (l, i = 0) => `<article class="lc rv" data-open="${l.id}" style="--d:${i * 60}ms">${carHTML(l)}
    <div class="meta col g4"><div class="row sb"><span class="t">${esc(l.city)}, Tunisie</span>${stars(l.r)}</div><span class="muted s14">${esc(l.short)} · ${esc(l.type)}</span><span class="muted s14">${dshort(U.start)} – ${dshort(U.end)}</span><span class="price s15">${priceLabel(l)}</span></div></article>`;
  const skel = () => `<div class="lc"><div class="skel" style="aspect-ratio:1/.92;border-radius:22px"></div><div class="skel" style="height:16px;width:70%;margin-top:12px"></div><div class="skel" style="height:14px;width:45%;margin-top:8px"></div></div>`;
  const statusChip = (st) => ({ confirmed: '<span class="st st-ok">Confirmée</span>', pending: '<span class="st st-wait">En attente</span>', cancelled: '<span class="st st-ko">Annulée</span>', completed: '<span class="st st-info">Terminée</span>', active: '<span class="st st-ok">En ligne</span>', rejected: '<span class="st st-ko">Refusée</span>', paused: '<span class="st st-info">En pause</span>', review: '<span class="st st-info">En vérification</span>', changes: '<span class="st st-wait">Modifs demandées</span>' }[st] || '');

  /* ---------- shell ---------- */
  function shell() {
    screen.innerHTML = `
      <div class="sbar" id="sbar"><span id="clock">${new Date().toTimeString().slice(0, 5)}</span><span class="row g6">${ic('wifi', 16)}<span class="bat"></span></span></div>
      ${['explore', 'favs', 'trips', 'inbox', 'profile'].map((k, i) => `<section class="page tabpage ${i ? '' : 'on'}" id="t-${k}"></section>`).join('')}
      <div class="mapview" id="mapview"><div class="tnmap" id="appmap" style="position:absolute;inset:0"></div>
        <div class="map-top"><button class="sbox" data-act="search" style="margin:0;width:100%;height:52px">${ic('search', 20)}<div class="col f1"><span class="t1" id="mt1"></span><span class="t2" id="mt2"></span></div><span class="icon-btn flat" data-act="filters">${ic('sliders', 18)}</span></button></div>
        <span class="chip map-count" id="mcount" style="box-shadow:var(--sh1)"></span>
        <div class="map-ctrl"><button class="icon-btn" data-act="zin" aria-label="Zoom avant">${ic('plus', 18)}</button><button class="icon-btn" data-act="zout" aria-label="Zoom arrière">${ic('minus', 18)}</button><button class="icon-btn" data-act="recenter" aria-label="Toute la Tunisie">${ic('locate', 18)}</button></div>
        <div class="map-card" id="mapcard"></div></div>
      <button class="fab" id="fab">${ic('map', 18)} <span>${t('map')}</span></button>
      <nav class="tabbar" id="tabbar"><i class="pillbg"></i>${[['explore', 'search'], ['favs', 'heart'], ['trips', 'route'], ['inbox', 'chat'], ['profile', 'user']].map(([k, i], n) => `<button data-tab="${k}" class="${n ? '' : 'on'}">${ic(i, 24)}<span>${t(k)}</span></button>`).join('')}</nav>
      <div class="dim" id="dim"></div><div class="homebar"></div>`;
    screen.classList.toggle('dark', S().prefs.theme === 'dark'); screen.dir = S().prefs.lang === 'ar' ? 'rtl' : 'ltr';
    renderAll();
    mapApi = TnMap($('#appmap'), { uid: 'a', fitW: 470, center: [345, 455], weather: true, onPin: (id) => showMapCard(id) });
    bind(); movePill(); badges();
    setInterval(() => { const c = $('#clock'); if (c) c.textContent = new Date().toTimeString().slice(0, 5); }, 15000);
    pullToRefresh($('#t-explore'));
  }
  /* pull to refresh on the home screen (touch and mouse) */
  function pullToRefresh(el) {
    if (!el) return; const ind = document.createElement('div'); ind.className = 'ptr'; ind.innerHTML = `<span class="ptr-c">${ic('refresh', 18)}</span>`; el.parentNode.appendChild(ind);
    let y0 = null, d = 0;
    el.addEventListener('pointerdown', (e) => { if (el.scrollTop <= 0 && !e.target.closest('.hscroll,.stories,.promos,.cats,.car')) { y0 = e.clientY; d = 0; } });
    el.addEventListener('pointermove', (e) => { if (y0 === null) return; d = Math.max(0, Math.min(120, (e.clientY - y0) * .5)); if (d > 4) { ind.style.transform = `translate(-50%,${d}px)`; ind.style.opacity = Math.min(1, d / 60); ind.querySelector('svg').style.transform = `rotate(${d * 3}deg)`; ind.classList.toggle('ready', d > 70); } });
    const up = () => { if (y0 === null) return; y0 = null; if (d > 70) { ind.classList.add('spin'); ind.style.transform = 'translate(-50%,64px)'; if (navigator.vibrate) navigator.vibrate(10); refreshList(); setTimeout(() => { ind.classList.remove('spin', 'ready'); ind.style.transform = ''; ind.style.opacity = 0; toast('À jour', 'check', screen); }, 900); } else { ind.style.transform = ''; ind.style.opacity = 0; } d = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
  }
  function renderAll() { renderExplore(); renderFavs(); renderTrips(); renderInbox(); renderProfile(); }
  function badges() {
    const unread = S().threads.reduce((a, th) => a + (th.unread || 0), 0);
    const b = $('#tabbar [data-tab=inbox]'); let d = $('.dotn', b); if (unread) { if (!d) { d = document.createElement('b'); d.className = 'dotn'; b.appendChild(d); } d.textContent = unread; } else d && d.remove();
    const nb = $('#nbell'); if (nb) { const n = S().notifs.filter(x => !x.read).length; nb.textContent = n; nb.style.display = n ? '' : 'none'; }
  }
  function movePill() { const on = $('#tabbar button.on'), p = $('#tabbar .pillbg'); if (on && p) p.style.left = (on.offsetLeft + on.offsetWidth / 2 - 31) + 'px'; }

  /* ---------- explore ---------- */
  function renderExplore(loading) {
    const el = $('#t-explore'); if (!el) return; const L = list(), st = S().settings, y = el.scrollTop;
    const recent = S().prefs.recent.map(id => St.listing(id)).filter(Boolean).slice(0, 6);
    const home = U.cat === 'all' && !U.city && U.vert === 'all', xp = U.vert === 'exps' || U.vert === 'services';
    const X = xp ? St.exps(U.vert === 'services' ? 'service' : 'exp').filter(e => !U.city || e.city === U.city || St.GOV[e.city] === St.GOV[U.city]) : [];
    el.innerHTML = `<div class="ex-head" id="exhead"><button class="sbox rip" data-act="search">${ic('search', 22)}<div class="col f1"><span class="t1">${esc(U.city) || t('where')}</span><span class="t2">${U.city ? 'Tunisie' : t('anywhere')} · ${dshort(U.start)} – ${dshort(U.end)} · ${gN()} ${t('guests')}</span></div><span class="icon-btn flat" data-act="filters" aria-label="Filtres">${ic('sliders', 18)}${filterCount() ? `<b class="dotn" style="position:absolute;top:-4px;right:-4px;background:var(--ink);color:var(--bg)">${filterCount()}</b>` : ''}</span></button>
      <div class="averts" id="averts">${I3D.KEYS.map((k, n) => `<button class="vt ${U.vert === k ? 'on' : ''}" style="--n:${n}" data-vert="${k}" aria-pressed="${U.vert === k}">${I3D.svg(k, 38)}<span>${I3D.LABEL[k]}</span></button>`).join('')}</div>
      <div class="cats" id="cats" ${xp ? 'style="display:none"' : ''}>${St.CATS.map(([k, i, n]) => `<button class="cat ${U.cat === k ? 'on' : ''}" data-cat="${k}">${ic(i, 24)}<span>${n}</span></button>`).join('')}<i class="uline"></i></div></div>
      ${home && st.bannerOn ? `<button class="banner rip" data-act="copypromo">${ic('gift', 20)}<span class="f1">${esc(st.banner)}</span>${ic('chev', 16)}</button>` : ''}
      ${home && St.feature('ai') ? `<button class="hero-ai rip" data-act="ai"><span class="ai-i">${ic('sparkle', 24)}</span><span class="col f1"><b class="s15">Darna AI · Planificateur</b><span class="s12" style="opacity:.88">Dis ton envie, on te trouve la dar idéale</span></span>${ic('chev', 20)}</button>
      ${home ? `<div class="stories rv">${[['Sidi Bou Saïd', 'sidi-house'], ['Djerba', 'left-flowers'], ['Hammamet', 'villa-pool'], ['Tozeur', 'patio-big'], ['Tunis', 'medina-patio'], ['Tataouine', 'ksar-flag'], ['Mahdia', 'phone-sidi'], ['Nabeul', 'phone-villa']].map(([c, im], i) => `<button class="story" data-city="${c}" style="--d:${i * 50}ms"><span class="ring"><img src="img/${im}.jpg" alt=""></span><span>${c}</span></button>`).join('')}</div>
      <div class="promos rv" id="promos">${[['ete-2026', 'villa-pool', 'Nouveau', 'Édition été 2026', 'Badge bleu, Darna AI, 3 fois sans frais'], ['cartes-cadeaux', 'sidi-house', 'Offrir', 'Cartes cadeaux', 'De 50 à 1 000 DT, envoyées en un instant'], ['darna-protect', 'hero-door', 'Inclus', 'Darna Protect', 'Relogé ou remboursé en cas de problème']].map(([sl, im, b, ti, d], i) => `<button class="promo-c" data-info="${sl}" style="--d:${i * 80}ms"><img src="img/${im}.jpg" alt=""><span class="badge" style="background:var(--sahara)">${b}</span><span class="pc-t"><b>${ti}</b><span>${d}</span></span></button>`).join('')}</div><div class="dots" id="pdots">${[0, 1, 2].map(i => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
      ${recent.length ? `<div class="sec-h"><h3>${t('recent')}</h3><button class="muted s13 b" data-act="clearrecent">Effacer</button></div><div class="hscroll">${recent.map(l => `<button class="mini" data-open="${l.id}"><img src="${l.photos[0]}" alt=""><b class="s14 ell" style="display:block;margin-top:8px">${esc(l.short)}</b><span class="muted s12">${esc(l.city)} · ${money(l.p)}</span></button>`).join('')}</div>` : ''}
      <div class="sec-h"><h3>${t('popular')}</h3></div>
      <div class="hscroll">${[['Sidi Bou Saïd', 'sidi-house'], ['Hammamet', 'villa-pool'], ['Tunis', 'medina-patio'], ['Djerba', 'left-flowers'], ['Tataouine', 'ksar-flag'], ['Nabeul', 'phone-villa']].map(([c, im], i) => `<button class="dest rv" data-city="${c}" style="--d:${i * 60}ms"><div class="im"><img src="img/${im}.jpg" alt="${c}"><span>${c}</span></div><span class="muted s12" style="display:block;margin-top:6px">${St.listings().filter(l => l.city === c || (c === 'Tunis' && St.GOV[l.city] === 'Tunis')).length} logement(s)</span></button>`).join('')}</div>
      ${St.feature('experiences') ? `<div class="sec-h"><h3>Expériences locales</h3></div>` : ''}
      <div class="hscroll" ${St.feature('experiences') ? '' : 'hidden'}>${St.exps('exp').map((e, i) => `<button class="mini rv" data-exp="${e.id}" style="--d:${i * 60}ms"><div style="position:relative"><img src="${e.photo}" alt=""><span class="badge" style="position:absolute;left:8px;top:8px">${esc(e.cat)}</span></div><b class="s14" style="display:block;margin-top:8px;line-height:1.3">${esc(e.t)}</b><span class="muted s12">${esc(e.city)} · ${e.dur} · ${money(e.p)} / pers.</span></button>`).join('')}</div>
      <div class="sec-h"><h3>${t('picks')}</h3></div>` : `<div class="sec-h"><h3>${xp ? X.length + ' résultat' + (X.length > 1 ? 's' : '') : L.length + ' logement' + (L.length > 1 ? 's' : '')}${U.city ? ' · ' + esc(U.city) : ''}</h3>${U.city || U.cat !== 'all' ? `<button class="chip" data-act="clearcity">${ic('x', 14)} Effacer</button>` : ''}</div>`}
      ${xp ? `<div class="vband rv vb-${U.vert}"><span class="vb-ic">${I3D.svg(U.vert, 70)}</span><div class="col"><b class="s22 xb">${I3D.LABEL[U.vert]}</b><span class="s13" style="opacity:.85">${U.vert === 'services' ? 'Chef, transfert, photo, hammam, voiture livrée' : 'Ateliers, désert, cuisine, patrimoine'}</span></div></div>
      <div class="col g14" style="padding:6px 18px 30px">${X.map((e, i) => `<button class="xrow rv" data-exp="${e.id}" style="--d:${i * 60}ms"><img src="${e.photo}" alt=""><span class="col f1 g4"><span class="badge" style="align-self:flex-start">${esc(e.cat)}</span><b class="s15">${esc(e.t)}</b><span class="muted s12">${esc(e.city)} · ${e.dur} · ${ic('star', 12)} ${String(e.r).replace('.', ',')}</span><span class="s14"><b>${money(e.p)}</b> <span class="muted">/ ${esc(e.unit || 'pers.')}</span></span></span>${ic('chev', 18)}</button>`).join('') || `<div class="empty"><b class="s18">Rien ici pour le moment</b></div>`}</div>` : `
      <div class="tools"><button class="chip" data-act="sort">${ic('sort', 15)} ${{ reco: 'Recommandés', asc: 'Prix croissant', desc: 'Prix décroissant', rate: 'Mieux notés' }[U.sort]}</button><span class="f1"></span><span class="s13 b">Prix total</span><button class="sw ${U.total ? 'on' : ''}" data-act="total" aria-label="Afficher le prix total"></button></div>
      ${U.hidden ? `<p class="s13 muted" style="padding:0 18px 12px">${ic('calendar', 14)} ${U.hidden} logement${U.hidden > 1 ? 's' : ''} déjà réservé${U.hidden > 1 ? 's' : ''} du ${dshort(U.start)} au ${dshort(U.end)} ${U.hidden > 1 ? 'sont masqués' : 'est masqué'}. <button class="b u" data-act="dates">Changer les dates</button></p>` : ''}
      <div id="lst">${loading ? skel() + skel() : L.length ? L.map(cardHTML).join('') : `<div class="empty"><div class="ill">${ic('search', 44)}</div><b class="s18">Aucun logement</b><p class="muted s14" style="margin-top:6px">Élargis tes filtres ou choisis une autre destination.</p><button class="btn btn-l" style="margin-top:16px" data-act="reset">Réinitialiser les filtres</button></div>`}</div><div style="height:30px"></div>`}`;
    $$('.car', el).forEach(carousel); reveal(el); moveUline(true); el.scrollTop = y; promoCarousel(); requestAnimationFrame(() => I3D.blob($('#averts', el)));
    el.onscroll = () => { $('#exhead').classList.toggle('stuck', el.scrollTop > 10); const av = $('#averts', el), dy = el.scrollTop - (el._ly || 0); if (av) { if (dy > 2 && el.scrollTop > 60) av.classList.add('hide-ic'); else if (dy < -6 || el.scrollTop < 30) av.classList.remove('hide-ic'); clearTimeout(av._t); av._t = setTimeout(() => I3D.blob(av), 460); } const fab = $('#fab'); fab.classList.toggle('hide', U.tab !== 'explore' || (el.scrollTop > (el._ly || 0) && el.scrollTop > 240)); el._ly = el.scrollTop; $('.tip')?.remove(); };
  }
  let promoTimer = null;
  function promoCarousel() {
    const c = $('#promos'); if (!c) return; const dots = $$('#pdots i'); clearInterval(promoTimer);
    const sync = () => { const i = Math.round(c.scrollLeft / (c.firstElementChild.offsetWidth + 12)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
    c.addEventListener('scroll', sync, { passive: true });
    promoTimer = setInterval(() => { if (!c.isConnected) return clearInterval(promoTimer); if (U.tab !== 'explore' || c.matches(':hover')) return; const w = c.firstElementChild.offsetWidth + 12, n = Math.round(c.scrollLeft / w); c.scrollTo({ left: n >= 2 ? 0 : (n + 1) * w, behavior: 'smooth' }); }, 4500);
  }
  function moveUline(instant) { const c = $('#cats'); if (!c) return; const on = $('.cat.on', c), u = $('.uline', c); if (!on) return; if (instant) u.style.transition = 'none'; u.style.left = on.offsetLeft + 8 + 'px'; u.style.width = on.offsetWidth - 16 + 'px'; if (instant) requestAnimationFrame(() => u.style.transition = ''); }
  function refreshList() { renderExplore(true); setTimeout(() => { renderExplore(); updatePins(); }, 500); }
  function updatePins() {
    const L = list(); mapApi.setPins(L.map(l => ({ id: l.id, x: l.xy[0], y: l.xy[1], label: money(U.total ? St.quote(l, U.start, U.end, gN()).total : l.p), aria: l.short })));
    $$('#appmap .mpin').forEach((p, i) => p.classList.toggle('fav', isFav(L[i]?.id)));
    $('#mt1').textContent = U.city || 'Toute la Tunisie'; $('#mt2').textContent = `${dshort(U.start)} – ${dshort(U.end)} · ${gN()} ${t('guests')}`; $('#mcount').textContent = `${L.length} logements`;
  }
  function showMapCard(id) {
    const l = St.listing(id), mc = $('#mapcard');
    mc.innerHTML = `<div class="card row g12 rip" data-open="${l.id}" style="padding:10px;border-radius:22px;box-shadow:var(--sh2);cursor:pointer"><div style="width:112px;height:112px;border-radius:16px;overflow:hidden;flex:none"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"></div><div class="col g4 f1"><span class="badge" style="background:var(--bluesoft);color:var(--blue);align-self:flex-start">${ic('shield', 12)} ${esc(l.badge)}</span><b class="s15">${esc(l.short)}</b><span class="muted s13">${esc(l.city)} · ${l.bd} ch. · ${l.g} pers.</span><div class="row sb"><span class="s14 price">${priceLabel(l)}</span>${stars(l.r)}</div></div></div>`;
    mc.classList.remove('on'); requestAnimationFrame(() => mc.classList.add('on')); mapApi.flyTo(l.xy[0], l.xy[1] + 40, 260, 800);
  }

  /* ---------- favs / trips / inbox / profile ---------- */
  let wOpen = null;
  function renderFavs() {
    const el = $('#t-favs'); if (!el) return;
    if (wOpen === null) { el.innerHTML = `<div style="padding:10px 18px 0"><h1 class="h1">${t('favs')}</h1><p class="muted s14" style="margin-top:4px">${St.lists().length} liste(s) · synchronisées avec le site web</p></div><div style="padding:18px">${St.needsLogin() ? `<button class="btn btn-o" data-act="login">Se connecter</button>` : UI.listsGrid()}</div>`; reveal(el); return; }
    const W = wOpen ? St.lists().find(w => w.id === wOpen) : null, L = (W ? W.ids : S().favs).map(id => St.listing(id)).filter(Boolean);
    el.innerHTML = `<div style="padding:10px 18px 0"><button class="chip" data-wopen="__back">${ic('back', 14)} Listes</button><h1 class="h1" style="margin-top:10px">${esc(W ? W.name : 'Tous les favoris')}</h1><p class="muted s14" style="margin-top:4px">${L.length} logement${L.length > 1 ? 's' : ''}</p></div>
      ${L.length ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px 12px;padding:18px">${L.map((l, i) => `<div class="rv" data-open="${l.id}" style="--d:${i * 60}ms;cursor:pointer"><div style="aspect-ratio:1;border-radius:18px;overflow:hidden;position:relative;box-shadow:var(--sh1)"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"><button class="heart on" data-fav="${l.id}" aria-label="Retirer" style="top:8px;right:8px">${ic('heart', 22)}</button></div><b class="s14" style="display:block;margin-top:8px">${esc(l.short)}</b><span class="muted s12">${esc(l.city)} · ${money(l.p)}</span></div>`).join('')}</div>` : `<div class="empty"><div class="ill">${ic('heart', 46)}</div><b class="s18">Liste vide</b></div>`}`;
    reveal(el);
  }
  let tripSeg = 0;
  function renderTrips() {
    const el = $('#t-trips'); if (!el) return; const today = St.day(0);
    const mine = St.myBookings(), groups = [mine.filter(b => ['confirmed', 'pending'].includes(b.status) && b.end >= today).sort((a, b) => a.start.localeCompare(b.start)), mine.filter(b => b.status === 'completed' || (b.status === 'confirmed' && b.end < today)), mine.filter(b => b.status === 'cancelled')];
    const G = groups[tripSeg];
    el.innerHTML = `<div style="padding:10px 18px 0"><h1 class="h1">${t('trips')}</h1></div>
      <div style="padding:14px 18px 6px"><div class="seg" id="tripseg"><i class="ind"></i>${['À venir', 'Passés', 'Annulés'].map((n, i) => `<button class="${i === tripSeg ? 'on' : ''}">${n} · ${groups[i].length}</button>`).join('')}</div></div>
      <div style="padding:8px 18px 24px" class="col g16">${G.length ? G.map((b, i) => { const l = St.listing(b.lid); const dd = Math.round((new Date(b.start) - new Date(today)) / 864e5); return `<button class="card rv rip" style="overflow:hidden;--d:${i * 70}ms;text-align:left" data-trip="${b.code}"><div style="height:150px;position:relative"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"><span style="position:absolute;top:12px;left:12px">${statusChip(b.status)}</span>${tripSeg === 0 ? `<span class="badge" style="position:absolute;top:12px;right:12px">${dd > 0 ? 'Dans ' + dd + ' j' : 'En cours'}</span>` : ''}</div><div style="padding:14px 16px" class="col g4"><b class="s16">${esc(l.short)} · ${esc(l.city)}</b><span class="muted s14">${dshort(b.start)} – ${dshort(b.end)} · ${b.guests} voyageurs · ${money(b.total)}</span>${tripSeg === 1 && !S().reviews.some(r => r.code === b.code) ? `<span class="s13 b" style="color:var(--orange)">${ic('star', 14)} Laisse un avis</span>` : ''}</div></button>`; }).join('')
        : `<div class="empty"><div class="ill">${ic('route', 42)}</div><b class="s18">${['Aucun voyage prévu', 'Pas encore de voyage passé', 'Aucune annulation'][tripSeg]}</b><p class="muted s14" style="margin-top:6px">${tripSeg ? '' : 'Il est temps de dépoussiérer ta valise !'}</p>${tripSeg ? '' : `<button class="btn btn-b" style="margin-top:16px" data-tab="explore">Trouver un logement</button>`}</div>`}</div>`;
    const XE = St.myExps().filter(x => tripSeg === 2 ? x.status === 'cancelled' : x.status === 'confirmed' && (tripSeg === 0 ? x.date >= today : x.date < today));
    if (XE.length) el.lastElementChild.insertAdjacentHTML('beforeend', `<b class="s18" style="margin-top:6px">Expériences</b>${XE.map(x => { const e = St.exp(x.eid); return `<div class="card row g12 rv" style="padding:10px"><img src="${e.photo}" alt="" style="width:64px;height:64px;border-radius:12px;object-fit:cover"><div class="col f1"><b class="s14">${esc(e.t)}</b><span class="muted s12">${esc(e.city)} · ${dshort(x.date)} · ${x.people} pers. · ${money(x.total)}</span><span class="muted s12">${x.code}</span></div>${tripSeg === 0 ? `<button class="btn btn-r btn-sm" data-xcancel="${x.code}">Annuler</button>` : ''}</div>`; }).join('')}`);
    reveal(el); segInit($('#tripseg'), (i) => { tripSeg = i; renderTrips(); });
  }
  function segInit(seg, cb) { if (!seg) return; const ind = $('.ind', seg), bs = $$('button', seg); const mv = (b) => { ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; }; requestAnimationFrame(() => mv($('button.on', seg) || bs[0])); bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach(x => x.classList.remove('on')); b.classList.add('on'); mv(b); cb && setTimeout(() => cb(i), 180); })); }
  const thName = (th) => th.with === 'support' ? 'Darna Support' : St.HOSTS[th.with].short;
  const thAv = (th) => th.with === 'support' ? 'linear-gradient(135deg,#1678C9,#0E3B4A)' : St.HOSTS[th.with].av;
  function renderInbox() {
    const el = $('#t-inbox'); if (!el) return; const TH = S().threads.filter(th => th.guest === S().me);
    el.innerHTML = `<div style="padding:10px 18px 12px"><h1 class="h1">${t('inbox')}</h1></div>
      <div class="col">${TH.map((th, i) => { const last = th.msgs[th.msgs.length - 1] || { t: '' }; const l = th.lid && St.listing(th.lid); return `<button class="row g12 rv rip" data-chat="${th.id}" style="padding:14px 18px;text-align:left;--d:${i * 50}ms;border-bottom:1px solid var(--line)"><span class="av" style="background:${thAv(th)};width:52px;height:52px;font-size:18px">${th.with === 'support' ? ic('chat', 22) : thName(th)[0]}</span><span class="col f1 g4"><span class="row sb"><b class="s15">${thName(th)}</b><span class="muted s12">${dshort(last.at || St.day(0))}</span></span><span class="s13 ell" style="${th.unread ? 'font-weight:700' : 'color:var(--mute)'}">${esc(last.t)}</span><span class="s12" style="color:var(--blue);font-weight:700">${l ? esc(l.short) : 'Assistance 7j/7'}</span></span>${th.unread ? `<b class="dotn">${th.unread}</b>` : ''}</button>`; }).join('')}</div>`;
    reveal(el);
  }
  function renderProfile() {
    const el = $('#t-profile'); if (!el) return; const P = S().prefs, pts = S().points, tierMax = 5000;
    el.innerHTML = `<div class="row sb" style="padding:10px 18px 14px"><h1 class="h1">${t('profile')}</h1><button class="icon-btn" aria-label="Notifications" data-act="notifs">${ic('bell', 20)}<b class="dotn" id="nbell" style="position:absolute;top:-3px;right:-3px"></b></button></div>
      <div style="padding:0 18px" class="col g14">
        ${St.needsLogin() ? `<div class="card col g12 rv" style="padding:18px"><b class="s18">Connecte-toi</b><p class="muted s14">Pour réserver, écrire aux hôtes et retrouver tes voyages sur l’app et le site.</p><button class="btn btn-o" data-act="login">Se connecter ou s’inscrire</button></div>` : `<div class="card col g14 rv" style="padding:18px"><div class="row g16"><span class="av" style="width:64px;height:64px;font-size:24px;background:linear-gradient(135deg,var(--blue2),var(--deep));overflow:hidden">${(St.user(S().me) || {}).avatar ? `<img src="${St.fileUrl(St.user(S().me).avatar)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(St.userName(S().me)[0])}</span><div class="col f1 g4"><b class="s20">${UI.nameWithBadge(S().me)}</b><span class="muted s13">${St.mode === 'server' ? esc(St.me.email) + ' · ' + esc(St.me.role) : 'Démo locale · sans serveur'}</span>${UI.kycStatus(St.user(S().me) || {})}</div>${St.mode === 'server' ? `<button class="btn btn-l btn-sm" data-act="logout">${ic('logout', 15)}</button>` : ''}</div>`}
          ${St.needsLogin() ? '' : `<div class="col g6"><div class="row sb s13"><b>${ic('gift', 15)} Niveau Jasmin · <span data-count="${pts}">0</span> points</b><span class="muted">${fmt(Math.max(0, tierMax - pts))} avant Or</span></div><div class="tier"><i data-w="${Math.min(100, pts / tierMax * 100)}"></i></div></div></div>`}
        ${St.needsLogin() ? '' : (() => { const u = St.user(S().me) || {}; return u.kyc === 'ok' ? '' : `<button class="card row g12 rv rip kyc-cta" data-act="kyc" style="padding:16px;text-align:left">${UI.badge(30)}<div class="col f1"><b class="s16">${u.kyc === 'pending' || u.kyc === 'review' ? 'Vérification en cours' : u.kyc === 'info' ? 'Documents à compléter' : 'Vérifie ton identité'}</b><span class="s13 muted">${u.kyc === 'pending' || u.kyc === 'review' ? 'L’équipe Darna examine ton dossier.' : 'CIN + selfie en 2 minutes · badge bleu et publication d’annonces.'}</span></div>${ic('chev', 18)}</button>`; })()}
        <button class="card row g12 rv rip" data-act="hostmode" style="padding:16px;background:linear-gradient(120deg,var(--sahara),#F7CF7A);color:#3a2a05;text-align:left;overflow:hidden"><div class="col f1"><b class="s16">Passer en mode hôte</b><span class="s13">Demandes, revenus, annonces et ajout de logement.</span></div><div style="width:72px;height:62px;border-radius:12px;overflow:hidden;flex:none"><img src="img/medina-patio.jpg" alt="" style="width:100%;height:100%;object-fit:cover"></div></button>
        <div class="card col rv" style="padding:4px 16px">
          ${row('globe', 'Langue', `<div class="seg" id="langseg" style="width:170px"><i class="ind"></i>${[['fr', 'FR'], ['en', 'EN'], ['ar', 'عربي']].map(([k, n]) => `<button class="${P.lang === k ? 'on' : ''}" data-l="${k}">${n}</button>`).join('')}</div>`)}
          ${row('cash', 'Devise', `<div class="seg" id="curseg" style="width:130px"><i class="ind"></i>${['TND', 'EUR'].map(k => `<button class="${P.cur === k ? 'on' : ''}">${k}</button>`).join('')}</div>`)}
          ${row('moon', 'Mode sombre', `<button class="sw ${P.theme === 'dark' ? 'on' : ''}" data-act="theme" aria-label="Mode sombre"></button>`)}
          ${row('bell', 'Notifications', `<button class="sw on" data-sw aria-label="Notifications"></button>`, true)}
        </div>
        <div class="card col rv" style="padding:4px 16px">${[['user', 'Mon profil et mes documents', 'kyc'], ['file', 'Aide & informations', 'infohub'], ['gift', 'Cartes cadeaux', 'gift'], ['shield', 'Darna Protect', 'protect'], ['tag', 'Codes promo', 'promos'], ['shield', 'Connexion & sécurité', 'sec'], ['chat', 'Centre d’aide 24/7', 'support'], ['play', 'Revoir l’introduction', 'replay']].map(([i, n, a], k, arr) => `<button class="row g14 rip" data-act="${a}" style="height:56px;${k < arr.length - 1 ? 'border-bottom:1px solid var(--line);' : ''}text-align:left">${ic(i, 22)}<span class="f1 s15">${n}</span>${ic('chev', 18)}</button>`).join('')}</div>
        <div class="card col g10 rv" style="padding:16px"><div class="row g12"><span class="pg-ic" style="width:44px;height:44px">${ic('download', 20)}</span><div class="col f1"><b class="s15">Installer Darna</b><span class="muted s12">Sur l’écran d’accueil, comme une vraie application.</span></div></div><button class="btn btn-b btn-sm" data-act="install">${ic('download', 16)} Installer l’app</button><button class="s13 b muted u" data-act="resetdemo" style="align-self:flex-start">Réinitialiser les données de démo</button><span class="muted s12" style="text-align:center">Darna · version ${new Date().getFullYear()}.${String(new Date().getMonth() + 1).padStart(2, '0')}</span></div>
      </div><div style="height:30px"></div>`;
    reveal(el); setTimeout(() => { countUp(el); $$('[data-w]', el).forEach(i => i.style.width = i.dataset.w + '%'); }, 250); badges();
    segInit($('#langseg'), (i) => setPref('lang', ['fr', 'en', 'ar'][i]));
    segInit($('#curseg'), (i) => setPref('cur', ['TND', 'EUR'][i]));
  }
  const row = (i, n, ctl, last) => `<div class="row g14" style="height:58px;${last ? '' : 'border-bottom:1px solid var(--line)'}">${ic(i, 22)}<span class="f1 s15">${n}</span>${ctl}</div>`;
  function setPref(k, v) {
    St.setPref(k, v);
    if (k === 'lang') { screen.dir = v === 'ar' ? 'rtl' : 'ltr'; $$('#tabbar button').forEach(b => $('span', b).textContent = t(b.dataset.tab)); $('#fab span').textContent = $('#mapview').classList.contains('on') ? t('list') : t('map'); toast({ fr: 'Langue : français', en: 'Language: English', ar: 'تم تغيير اللغة' }[v], 'globe', screen); }
    if (k === 'cur') toast('Prix affichés en ' + v, 'cash', screen);
    if (k === 'theme') { screen.classList.toggle('dark', v === 'dark'); }
    renderExplore(); renderFavs(); renderTrips(); renderInbox(); if (k !== 'theme' && k !== 'lang' && k !== 'cur') renderProfile(); else setTimeout(() => { $$('#t-profile h1').forEach(h => h.textContent = t('profile')); }, 0);
    if (k === 'lang') { ['favs', 'trips', 'inbox'].forEach(x => { const h = $(`#t-${x} h1`); if (h) h.textContent = t(x); }); renderProfile(); }
  }

  /* ---------- navigation ---------- */
  function tab(k) {
    if (U.stack.length) closeAll();
    if (k === U.tab) { $('#t-' + k).scrollTo({ top: 0, behavior: 'smooth' }); return; }
    U.tab = k; $$('.tabpage').forEach(p => p.classList.toggle('on', p.id === 't-' + k));
    $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === k)); movePill();
    $('#fab').classList.toggle('hide', k !== 'explore');
    if (k !== 'explore') $('#mapview').classList.remove('on');
    ({ profile: renderProfile, trips: renderTrips, inbox: renderInbox, favs: renderFavs })[k]?.();
    if (navigator.vibrate) navigator.vibrate(6);
  }
  function push(html, onMount, cls = '') {
    const p = document.createElement('section'); p.className = 'page push ' + cls; p.innerHTML = html;
    screen.insertBefore(p, $('#dim')); const prev = U.stack[U.stack.length - 1]; U.stack.push(p);
    $('#tabbar').classList.add('hide'); $('#fab').classList.add('hide'); $('.tip')?.remove();
    requestAnimationFrame(() => requestAnimationFrame(() => { p.classList.add('on'); prev && prev.classList.add('under'); }));
    onMount && onMount(p); return p;
  }
  function back() {
    const p = U.stack.pop(); if (!p) return; p.classList.remove('on'); if (p.dataset.chat) chatOpen = null;
    const prev = U.stack[U.stack.length - 1]; prev && prev.classList.remove('under');
    setTimeout(() => p.remove(), 560);
    if (!U.stack.length) { $('#tabbar').classList.remove('hide'); if (U.tab === 'explore') $('#fab').classList.remove('hide'); $('#sbar').classList.remove('light'); }
  }
  function closeAll() { while (U.stack.length) back(); }
  let curSheet = null;
  function sheet(html, foot, onMount, h) {
    closeSheet(true);
    const s = document.createElement('div'); s.className = 'sheet'; if (h) s.style.height = h; s.setAttribute('role', 'dialog');
    s.innerHTML = `<div class="grab"></div><div class="sh-body">${html}</div>${foot ? `<div class="sh-foot">${foot}</div>` : ''}`;
    screen.insertBefore(s, $('.homebar')); curSheet = s; $('#dim').classList.add('on');
    requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('on')));
    let y0 = null, dy = 0; const g = $('.grab', s);
    g.addEventListener('pointerdown', (e) => { y0 = e.clientY; s.style.transition = 'none'; g.setPointerCapture(e.pointerId); });
    g.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); s.style.transform = `translateY(${dy}px)`; });
    g.addEventListener('pointerup', () => { s.style.transition = ''; s.style.transform = ''; if (dy > 100) closeSheet(); y0 = null; dy = 0; });
    onMount && onMount(s); return s;
  }
  function closeSheet(instant) { const s = curSheet; if (!s) return; curSheet = null; if (instant) { s.remove(); return; } s.classList.remove('on'); $('#dim').classList.remove('on'); setTimeout(() => s.remove(), 560); }
  const ptop = (title, right = '') => `<div class="ptop"><button class="icon-btn" data-act="back" aria-label="Retour">${ic('back', 20)}</button><b class="s18 f1">${title}</b>${right}</div>`;

  /* ---------- listing ---------- */
  function openListing(id, fromEl) {
    const l = St.listing(id); if (!l) return; const h = l.hostObj, rv = St.reviews(id);
    St.setPref('recent', [id, ...(S().prefs.recent || []).filter(x => x !== id)].slice(0, 8));
    const free = St.isFree(id, U.start, U.end);
    const html = `<div class="lp-bar" id="lpbar"><button class="icon-btn flat" data-act="back" aria-label="Retour">${ic('back', 20)}</button><b class="s15">${esc(l.short)}</b><button class="icon-btn flat" aria-label="Partager" data-act="share">${ic('share', 18)}</button></div>
      <div class="lp-hero">${carHTML(l, true)}<div class="lp-top"><button class="icon-btn" data-act="back" aria-label="Retour">${ic('back', 20)}</button><div class="row g10"><button class="icon-btn" aria-label="Partager" data-act="share">${ic('share', 18)}</button></div></div></div>
      <div class="lp-body">
        <span class="eyebrow rv">${esc(l.type)} · ${esc(l.gov)}</span>
        <h1 class="rv" style="font-size:25px;letter-spacing:-.025em;line-height:1.15;margin-top:6px">${esc(l.t)}</h1>
        <p class="s14 muted rv" style="margin-top:6px">${l.g} voyageurs · ${l.bd} chambre${l.bd > 1 ? 's' : ''} · ${l.bt} salle${l.bt > 1 ? 's' : ''} de bain</p>
        <div class="lp-stats rv"><div class="col"><b class="s16">${l.r ? String(l.r).replace('.', ',') : '—'}</b><span class="s12 muted">note</span></div><div class="col" style="justify-content:center"><b class="s13">${esc(l.badge)}</b><span class="muted s12">${l.instant ? 'Résa instantanée' : 'Sur demande'}</span></div><div class="col"><b class="s16" data-count="${l.n}">0</b><span class="muted s12">avis</span></div></div>
        <div class="row g12 rv" style="margin-top:18px"><span class="av" style="background:${h.av};width:50px;height:50px;font-size:18px">${h.short[0]}</span><div class="col f1"><b>Hôte : ${esc(h.short)}${UI.isVerified('h-' + l.host) ? ' ' + UI.badge(15) : ''}</b><span class="muted s13">${h.superhost ? 'Superhôte · ' : ''}répond en ${h.resp}</span></div><button class="btn btn-l btn-sm" data-act="hostchat" data-id="${l.id}">${ic('chat', 15)} Écrire</button></div>
        <div class="hr" style="margin:20px 0"></div>
        <div class="col g16 rv">${[['key', 'Arrivée autonome', 'Code de la boîte à clés envoyé dans l’app'], ['shield', 'Darna Cover inclus', 'Remboursé si le logement ne correspond pas'], ['calendar', 'Annulation gratuite', 'Jusqu’à 5 jours avant l’arrivée']].map(([i, a, b]) => `<div class="row g14" style="align-items:flex-start"><span style="color:var(--blue)">${ic(i, 26)}</span><div class="col"><b class="s15">${a}</b><span class="muted s13">${b}</span></div></div>`).join('')}</div>
        <div class="hr" style="margin:20px 0"></div>
        <p class="s15 rv clamp" id="desc" style="line-height:1.6">Murs blanchis à la chaux, portes bleues cloutées et jasmin dans le patio : ${esc(l.short)} a été restaurée par des artisans locaux. Café, plage et souks à quelques minutes à pied. Le petit-déjeuner tunisien (bsissa, tabouna, huile d’olive, dattes) est servi sur la terrasse. Linge de maison fourni, ménage inclus.</p>
        <button class="b u s14 rv" data-act="more" style="margin-top:8px">Lire la suite</button>
        <div class="hr" style="margin:20px 0"></div>
        <h3 class="s20 rv">Ce que propose ce logement</h3>
        <div class="amen rv" style="margin-top:14px">${l.am.slice(0, 6).map(a => `<div>${ic(St.AMEN[a][0], 22)}<span>${St.AMEN[a][1]}</span></div>`).join('')}</div>
        <button class="btn btn-l btn-w rv" style="margin-top:16px" data-act="amen" data-id="${l.id}">Voir les ${l.am.length} équipements</button>
        <div class="hr" style="margin:20px 0"></div>
        <h3 class="s20 rv">${nights()} nuits à ${esc(l.city)}</h3><p class="muted s14" style="margin-top:4px" id="lpdates">${dshort(U.start)} – ${dshort(U.end)}</p>
        <div class="rv" id="lpcal" style="margin-top:8px"></div>
        <div class="hr" style="margin:20px 0"></div>
        <h3 class="s20 rv">Où tu seras</h3><p class="muted s14" style="margin-top:4px">${esc(l.city)}, ${esc(l.gov)} · adresse exacte après réservation</p>
        <div class="minimap tnmap rv" id="lpmap"></div>
        <h3 class="s20 rv" style="margin:22px 0 12px">Météo à ${esc(l.city)}</h3><div class="rv" id="lpwx"></div>
        <div class="hr" style="margin:20px 0"></div>
        <div class="rv">${UI.reviewBlock(l, rv)}</div>
        ${rv.length ? `<div class="hscroll" style="padding:14px 0 6px;margin:0 -22px;padding-left:22px">${rv.map(r => `<div class="rev"><div class="row g10"><span class="av" style="background:var(--deep);width:36px;height:36px">${esc(r.who[0])}</span><div class="col"><b class="s14">${esc(r.who)}</b><span class="muted s12">${esc(r.from)} · ${esc(r.d)}</span></div></div><p class="s12" style="margin-top:8px;color:var(--sahara)">${'★'.repeat(r.r)}</p><p class="s14" style="margin-top:4px;line-height:1.5">${esc(r.t)}</p></div>`).join('')}</div>` : ''}
        <div class="hr" style="margin:20px 0"></div>
        <h3 class="s20 rv">À savoir</h3>
        <div class="col rv">${[['clock', 'Arrivée après 15:00 · départ avant 11:00'], ['users', `${l.g} voyageurs maximum`], ['x', 'Pas de fêtes ni d’événements'], ['calendar', 'Annulation gratuite jusqu’à 5 jours avant']].map(([i, n]) => `<div class="rule">${ic(i, 20)}<span>${n}</span></div>`).join('')}</div>
        <button class="row g8 s13 b muted rv" data-act="report" style="margin-top:14px">${ic('flag', 16)} Signaler cette annonce</button>
      </div>
      <div class="lp-foot"><div class="col"><span class="s16 price" id="lpprice">${priceLabel(l)}</span><button class="s13 b u" style="text-align:left" data-act="dates" data-id="${l.id}">${dshort(U.start)} – ${dshort(U.end)}</button></div><button class="btn btn-o" data-act="book" data-id="${l.id}" style="padding:0 26px" ${free ? '' : 'disabled'}>${free ? t('book') : 'Dates indisponibles'}</button></div>`;
    const sr = screen.getBoundingClientRect();
    const p = push(html, (p) => {
      p.dataset.lid = id; carousel($('.car', p)); reveal(p); setTimeout(() => countUp(p), 400);
      $('#lpcal', p).innerHTML = calHTML(id, 1);
      if (window.Weather) Weather.card($('#lpwx', p), l.city);
      setTimeout(() => { const m = TnMap($('#lpmap', p), { uid: 'l' + id, fitW: 120, center: l.xy, labels: ['Tunis', 'Sousse', 'Sfax', 'Djerba', 'Tozeur', 'Hammamet', 'Tataouine', 'Bizerte', 'Mahdia', 'Kélibia', 'Nabeul'] }); m.setPins([{ id: l.id, x: l.xy[0], y: l.xy[1], label: '⌂ ' + l.short }], l.id); }, 120);
      p.addEventListener('scroll', () => { const y = p.scrollTop; $('#lpbar', p).classList.toggle('on', y > 300); $('#sbar').classList.toggle('light', y < 300); $('.car-track', p).style.translate = `0 ${y * .4}px`; }, { passive: true });
      $('#sbar').classList.add('light');
    });
    if (fromEl && !FX.reduce()) { p.classList.add('fadein'); flip(fromEl, { left: sr.left, top: sr.top, width: sr.width, height: 380, radius: 0 }, `<img src="${l.photos[0]}" alt="">`); }
  }
  /* calendar showing booked dates of a listing */
  function calHTML(lid, months = 2) {
    const booked = lid ? St.booked(lid) : new Set(), today = new Date(St.day(0)); let h = '';
    for (let k = 0; k < months; k++) {
      const m = new Date(today.getFullYear(), today.getMonth() + k + (lid ? 0 : 0), 1), first = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      h += `<b class="s16" style="display:block;margin:14px 0 10px">${['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'][m.getMonth()]} ${m.getFullYear()}</b><div class="cal-h">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${'<span></span>'.repeat(first)}`;
      for (let d = 1; d <= days; d++) { const dt = new Date(m.getFullYear(), m.getMonth(), d); const iso = new Date(dt.getTime() - dt.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); const dis = dt < today || booked.has(iso); const cls = dis ? 'dis' : (iso === U.start ? 'st ' : '') + (iso === U.end ? 'en ' : '') + (iso > U.start && iso < U.end ? 'in' : '') + (iso === St.day(0) ? ' today' : ''); h += `<button class="${cls}" data-day="${iso}" ${dis ? 'aria-disabled="true"' : ''}>${d}</button>`; }
      h += '</div>';
    }
    return h;
  }
  function pickDay(iso, state) { if (state.picking === 'start' || iso <= U.start) { U.start = iso; const n = new Date(iso); n.setDate(n.getDate() + 1); U.end = n.toISOString().slice(0, 10); state.picking = 'end'; } else { U.end = iso; state.picking = 'start'; } if (navigator.vibrate) navigator.vibrate(5); }
  function datesSheet(after, lid) {
    const state = { picking: 'start' };
    const toFri = ((5 - new Date().getDay() + 7) % 7) || 7;
    const quick = [['Ce week-end', toFri, 2], ['Semaine prochaine', 7, 7], ['Dans 1 mois', 30, 5]];
    const s = sheet(`<div class="sh-title"><b class="s20">Quand ?</b><span class="chip on" id="nn">${nights()} nuits</span></div>
      <div class="row g8 wrap">${quick.map(([n, off, len], i) => `<button class="chip" data-q="${i}">${n}</button>`).join('')}</div>
      <p class="muted s13" id="dsum" style="margin-top:12px">${dshort(U.start)} → ${dshort(U.end)}</p><div id="calw">${calHTML(lid, 2)}</div>`,
      `<button class="b u" data-k="clear">Effacer</button><button class="btn btn-d" data-k="ok">Valider</button>`, null, '88%');
    const upd = () => { $('#calw', s).innerHTML = calHTML(lid, 2); $('#nn', s).textContent = nights() + ' nuits'; $('#dsum', s).textContent = dshort(U.start) + ' → ' + dshort(U.end); };
    s.addEventListener('click', (e) => {
      const b = e.target.closest('[data-day]'); if (b && !b.classList.contains('dis')) { pickDay(b.dataset.day, state); upd(); }
      const q = e.target.closest('[data-q]'); if (q) { const [, off, len] = quick[+q.dataset.q]; U.start = St.day(Math.max(1, off)); U.end = St.day(Math.max(1, off) + len); upd(); }
      const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'ok') { if (lid && !St.isFree(lid, U.start, U.end)) { toast('Ces dates ne sont pas disponibles', 'alert', screen); return; } closeSheet(); after ? after() : afterSearch(); }
      if (k === 'clear') { U.start = St.day(14); U.end = St.day(19); upd(); }
    });
  }
  function guestsHTML() { return [['a', 'Adultes', '13 ans et plus'], ['c', 'Enfants', 'De 2 à 12 ans'], ['b', 'Bébés', 'Moins de 2 ans']].map(([k, a, b]) => `<div class="row sb" style="padding:14px 0;border-bottom:1px solid var(--line)"><div class="col"><b class="s15">${a}</b><span class="muted s13">${b}</span></div><div class="step"><button data-g="${k}" data-d="-1" aria-label="Moins" ${U.guests[k] <= (k === 'a' ? 1 : 0) ? 'disabled' : ''}>${ic('minus', 16)}</button><b>${U.guests[k]}</b><button data-g="${k}" data-d="1" aria-label="Plus">${ic('plus', 16)}</button></div></div>`).join(''); }
  /* step-by-step search: Où → Quand → Qui */
  function searchSheet() {
    const cities = ['Sidi Bou Saïd', 'Hammamet', 'Djerba', 'Tunis', 'Sousse', 'Tozeur', 'Tataouine', 'Mahdia', 'Kélibia', 'Nabeul', 'Aïn Draham', 'Kerkennah'];
    let step = 0, city = U.city;
    const s = sheet(`<div class="sh-title"><b class="s24" style="letter-spacing:-.02em">${t('search')}</b><button aria-label="Fermer" data-k="close">${ic('x', 22)}</button></div><div id="steps"></div>`,
      `<button class="b u" data-k="clearall">Tout effacer</button><button class="btn btn-o" data-k="go">${ic('search', 18)} ${t('search')}</button>`, null, '92%');
    const recent = S().prefs.recentSearch || [];
    const render = () => {
      $('#steps', s).innerHTML = `
        <div class="box" style="padding:16px;margin-bottom:10px">${step === 0 ? `<b class="s18">Où ?</b><div class="fld" style="margin-top:12px"><label for="qcity">Destination</label><input id="qcity" placeholder="Ville, région, plage…" value="${esc(city)}" autocomplete="off"></div>
          ${recent.length ? `<p class="eyebrow" style="margin:14px 0 4px">Recherches récentes</p>${recent.map(c => `<button class="row g10 rip" data-pick="${esc(c)}" style="padding:8px 2px;width:100%;text-align:left">${ic('clock', 18)}<span class="s14">${esc(c)}</span></button>`).join('')}` : ''}
          <p class="eyebrow" style="margin:14px 0 4px">Suggestions</p><button class="row g12 rip" data-pick="" style="padding:8px 2px;width:100%;text-align:left"><span style="width:42px;height:42px;border-radius:12px;background:var(--bluesoft);color:var(--blue);display:grid;place-items:center">${ic('map', 20)}</span><span class="col"><b class="s14">Toute la Tunisie</b><span class="muted s12">${St.listings().length} logements</span></span></button>
          <div id="sugg">${cities.map(c => `<button class="row g12 rip" data-pick="${c}" style="padding:8px 2px;width:100%;text-align:left"><span style="width:42px;height:42px;border-radius:12px;background:var(--soft);display:grid;place-items:center">${ic('pin', 20)}</span><span class="col"><b class="s14">${c}</b><span class="muted s12">${St.GOV[c]} · ${St.listings().filter(l => l.city === c).length} logement(s)</span></span></button>`).join('')}</div>`
          : `<button class="row sb" data-st="0" style="width:100%"><span class="muted s14">Où</span><b class="s14">${esc(city) || 'Toute la Tunisie'}</b></button>`}</div>
        <div class="box" style="padding:16px;margin-bottom:10px">${step === 1 ? `<b class="s18">Quand ?</b><div class="row g8 wrap" style="margin-top:12px">${[['Ce week-end', 2, 2], ['Semaine prochaine', 7, 7], ['Dans 1 mois', 30, 4], ['Flexible', 14, 5]].map(([n, o, d]) => `<button class="chip" data-qd="${o},${d}">${n}</button>`).join('')}</div><div id="calw">${calHTML(null, 2)}</div>`
          : `<button class="row sb" data-st="1" style="width:100%"><span class="muted s14">Quand</span><b class="s14">${dshort(U.start)} – ${dshort(U.end)} · ${nights()} nuits</b></button>`}</div>
        <div class="box" style="padding:16px">${step === 2 ? `<b class="s18">Qui ?</b><div id="gw">${guestsHTML()}</div>`
          : `<button class="row sb" data-st="2" style="width:100%"><span class="muted s14">Qui</span><b class="s14">${gN()} ${t('guests')}${U.guests.b ? ', ' + U.guests.b + ' bébé' : ''}</b></button>`}</div>`;
      const inp = $('#qcity', s); if (inp) { inp.oninput = () => { city = inp.value; const q = inp.value.toLowerCase(); $$('#sugg [data-pick]', s).forEach(b => b.style.display = b.dataset.pick.toLowerCase().includes(q) ? '' : 'none'); }; }
    };
    const st = { picking: 'start' };
    s.addEventListener('click', (e) => {
      const pk = e.target.closest('[data-pick]'); if (pk) { city = pk.dataset.pick; step = 1; render(); return; }
      const sp = e.target.closest('[data-st]'); if (sp) { step = +sp.dataset.st; render(); return; }
      const qd = e.target.closest('[data-qd]'); if (qd) { const [o, d] = qd.dataset.qd.split(',').map(Number); U.start = St.day(o); U.end = St.day(o + d); step = 2; render(); return; }
      const b = e.target.closest('[data-day]'); if (b && !b.classList.contains('dis')) { pickDay(b.dataset.day, st); if (st.picking === 'start') { step = 2; render(); } else $('#calw', s).innerHTML = calHTML(null, 2); return; }
      const g = e.target.closest('[data-g]'); if (g) { const k = g.dataset.g; U.guests[k] = Math.max(k === 'a' ? 1 : 0, Math.min(16, U.guests[k] + +g.dataset.d)); $('#gw', s).innerHTML = guestsHTML(); return; }
      const k = e.target.closest('[data-k]')?.dataset.k;
      if (k === 'close') closeSheet();
      if (k === 'clearall') { city = ''; U.guests = { a: 2, c: 0, b: 0 }; U.start = St.day(14); U.end = St.day(19); step = 0; render(); }
      if (k === 'go') { const match = cities.find(c => c.toLowerCase() === city.trim().toLowerCase()); U.city = match || ''; if (U.city) St.setPref('recentSearch', [U.city, ...recent.filter(c => c !== U.city)].slice(0, 3)); closeSheet(); afterSearch(); }
    });
    render();
  }
  function afterSearch() {
    refreshList(); const n = list().length; setTimeout(() => toast(`${n} logement${n > 1 ? 's' : ''} trouvé${n > 1 ? 's' : ''}`, 'search', screen), 600);
    if (U.city) { const c = St.proj(...St.CITIES[U.city]); setTimeout(() => mapApi.flyTo(c[0], c[1], 200), 300); }
  }
  function filtersSheet() {
    const F = U.f, prices = St.listings().map(l => l.p);
    const histo = Array.from({ length: 22 }, (_, i) => { const lo = 60 + i * 25; return 8 + prices.filter(p => p >= lo && p < lo + 25).length * 18 + (i * 7 % 11); });
    const s = sheet(`<div class="sh-title"><span style="width:22px"></span><b class="s18">Filtres</b><button aria-label="Fermer" data-k="close">${ic('x', 22)}</button></div>
      <b class="s18">Type de logement</b><div class="seg" id="ftype" style="margin:12px 0 22px"><i class="ind"></i>${[['all', 'Tout'], ['villa', 'Villas'], ['other', 'Dars & apparts']].map(([k, n]) => `<button class="${F.type === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <b class="s18">Fourchette de prix</b><p class="muted s13" style="margin:4px 0 14px">Prix par nuit, hors frais</p>
      <div class="histo" id="histo">${histo.map((h, i) => `<i style="height:${Math.min(100, h)}%" data-lo="${60 + i * 25}"></i>`).join('')}</div>
      <div class="range"><div class="tr"></div><div class="fill" id="rfill"></div><input type="range" min="60" max="600" step="10" value="${F.min}" id="rmin" aria-label="Prix minimum"><input type="range" min="60" max="600" step="10" value="${F.max}" id="rmax" aria-label="Prix maximum"></div>
      <div class="row g12" style="margin:12px 0 22px"><div class="fld f1"><label>Minimum</label><b id="vmin"></b></div><div class="fld f1"><label>Maximum</label><b id="vmax"></b></div></div>
      <b class="s18">Équipements</b><div class="row g8 wrap" style="margin:12px 0 22px">${['piscine', 'mer', 'wifi', 'clim', 'parking', 'dej', 'famille', 'plage', 'bbq', 'hammam'].map(a => `<button class="chip ${F.am.includes(a) ? 'on' : ''}" data-am="${a}">${ic(St.AMEN[a][0], 15)} ${St.AMEN[a][1]}</button>`).join('')}</div>
      <div class="row sb" style="padding:6px 0"><div class="col"><b class="s16">${ic('zap', 16)} Réservation instantanée</b><span class="muted s13">Confirmée tout de suite, sans attendre l’hôte</span></div><button class="sw ${F.instant ? 'on' : ''}" id="finst" aria-label="Réservation instantanée"></button></div>`,
      `<button class="b u" data-k="reset">Tout effacer</button><button class="btn btn-d" data-k="go">Afficher <span id="fcount" style="margin:0 4px"></span> logements</button>`, null, '90%');
    const upd = () => {
      const a = +$('#rmin', s).value, b = +$('#rmax', s).value; F.min = Math.min(a, b); F.max = Math.max(a, b);
      $('#vmin', s).textContent = money(F.min); $('#vmax', s).textContent = money(F.max) + (F.max >= 600 ? '+' : '');
      const pct = (v) => (v - 60) / 540 * 100; Object.assign($('#rfill', s).style, { left: pct(F.min) + '%', width: (pct(F.max) - pct(F.min)) + '%' });
      $$('#histo i', s).forEach(i => i.classList.toggle('in', +i.dataset.lo >= F.min - 20 && +i.dataset.lo <= F.max));
      const c = $('#fcount', s), n = list().length; if (c.textContent !== String(n)) { c.dataset.count = n; countUp(c.parentNode); }
    };
    $('#rmin', s).oninput = upd; $('#rmax', s).oninput = upd; upd();
    segInit($('#ftype', s), (i) => { F.type = ['all', 'villa', 'other'][i]; upd(); });
    s.addEventListener('click', (e) => {
      const am = e.target.closest('[data-am]'); if (am) { const k = am.dataset.am; F.am = F.am.includes(k) ? F.am.filter(x => x !== k) : [...F.am, k]; am.classList.toggle('on'); upd(); }
      if (e.target.closest('#finst')) { F.instant = !F.instant; $('#finst', s).classList.toggle('on', F.instant); upd(); }
      const k = e.target.closest('[data-k]')?.dataset.k;
      if (k === 'reset') { U.f = { min: 60, max: 600, type: 'all', am: [], instant: false }; filtersSheet(); }
      if (k === 'go') { closeSheet(); refreshList(); }
      if (k === 'close') closeSheet();
    });
  }
  function sortSheet() {
    sheet(`<div class="sh-title"><b class="s20">Trier par</b></div>${[['reco', 'Recommandés'], ['asc', 'Prix croissant'], ['desc', 'Prix décroissant'], ['rate', 'Mieux notés']].map(([k, n]) => `<button class="pay-opt ${U.sort === k ? 'on' : ''}" data-sort="${k}" style="margin-bottom:8px"><b class="s15">${n}</b><span class="radio"></span></button>`).join('')}`, null, (s) => s.addEventListener('click', (e) => { const b = e.target.closest('[data-sort]'); if (b) { U.sort = b.dataset.sort; $$('[data-sort]', s).forEach(x => x.classList.toggle('on', x === b)); setTimeout(() => { closeSheet(); refreshList(); }, 250); } }));
  }

  /* ---------- booking ---------- */
  function openBooking(id) {
    if (St.needsLogin()) return loginSheet(() => openBooking(id));
    const l = St.listing(id), st = S().settings; let pay = Object.keys(st.payments).find(k => st.payments[k]) || 'card';
    if ((l.minNights || 1) > nights()) { toast(`Séjour minimum : ${l.minNights} nuits`, 'calendar', screen); return; }
    const PAY = [['card', 'Carte bancaire', 'Visa · Mastercard · CIB', 'linear-gradient(135deg,#0E3B4A,#1678C9)', 'CB'], ['d17', 'D17', 'Paiement mobile La Poste', '#F2B33D', 'D17'], ['flouci', 'Flouci', 'Wallet tunisien', '#1F8A57', 'FL'], ['x3', 'Payer en 3 fois', 'Sans frais, par carte', '#F07F2D', '3×'], ['cash', 'Espèces à l’arrivée', 'Acompte de 30 % en ligne', '#5E6B78', 'DT']].filter(p => st.payments[p[0]]);
    const q = () => St.quote(l, U.start, U.end, U.guests.a, U.promo);
    const priceHTML = () => { const c = q(); return `<div class="price-lines">${[[`${money(l.p)} × ${c.n} nuits`, c.sub], c.disc ? ['Réduction longue durée', -c.disc] : 0, c.promo ? [`Code ${c.promoCode}`, -c.promo] : 0, ['Frais de ménage', c.clean], [`Frais de service (${st.serviceFee} %)`, c.serv], ['Taxe de séjour', c.tax]].filter(Boolean).map(([a, v]) => `<div class="row ${v < 0 ? 'neg' : ''}"><span>${a}</span><span class="tnum">${v < 0 ? '-' : ''}${money(Math.abs(v))}</span></div>`).join('')}<div class="row tot"><span>Total</span><span class="tnum" data-count="${S().prefs.cur === 'EUR' ? Math.round(c.total / 3.35) : c.total}" data-suffix="${S().prefs.cur === 'EUR' ? ' €' : ' DT'}">${money(c.total)}</span></div></div>`; };
    const html = `${ptop(l.instant ? 'Confirmer et payer' : 'Demande de réservation')}
      <div style="padding:0 18px 24px" class="col g16">
        <div class="card row g12 rv" style="padding:12px"><div style="width:96px;height:84px;border-radius:14px;overflow:hidden;flex:none"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"></div><div class="col g4"><span class="muted s12">${esc(l.type)}</span><b class="s15">${esc(l.short)}</b>${stars(l.r, l.n)}</div></div>
        <span class="chip rv" id="holdchip" style="align-self:flex-start;background:var(--okbg);color:var(--okfg);border-color:transparent">${ic('lock', 14)} Blocage des dates…</span>
        ${l.instant ? '' : `<div class="row g10 rv" style="padding:12px 14px;border-radius:14px;background:var(--wbg);color:var(--wfg)">${ic('clock', 20)}<span class="s13">L’hôte confirme sous 24 h. Tu ne paies rien tant qu’il n’a pas accepté.</span></div>`}
        <div class="card col g12 rv" style="padding:16px"><b class="s18">Ton voyage</b>
          <div class="row sb"><div class="col"><b class="s14">Dates</b><span class="muted s14" id="bdates">${dshort(U.start)} – ${dshort(U.end)}</span></div><button class="b u" data-k="dates">Modifier</button></div>
          <div class="row sb"><div class="col"><b class="s14">Adultes</b><span class="muted s14">${l.g} voyageurs max.</span></div><div class="step"><button data-bg="-1" aria-label="Moins">${ic('minus', 16)}</button><b id="bgn">${U.guests.a}</b><button data-bg="1" aria-label="Plus">${ic('plus', 16)}</button></div></div></div>
        <div class="card col g12 rv" style="padding:16px"><b class="s18">Détail du prix</b><div id="bprice">${priceHTML()}</div>
          <div class="row g8"><div class="fld f1" style="padding:6px 12px"><label for="promo">Code promo</label><input id="promo" placeholder="BIENVENUE10" value="${esc(U.promo)}" style="text-transform:uppercase;font-size:14px"></div><button class="btn btn-s" data-k="promo" style="height:52px">Appliquer</button></div></div>
        <div class="col g10 rv"><b class="s18">Payer avec</b>${PAY.map(([k, a, b, bg, lg]) => `<button class="pay-opt rip ${k === pay ? 'on' : ''}" data-pay="${k}"><span class="pay-logo" style="background:${bg}">${lg}</span><span class="col"><b class="s14">${a}</b><span class="muted s12">${b}</span></span><span class="radio"></span></button>`).join('')}</div>
        <div id="cardform" class="rv">
          <div class="ccard" id="ccard"><div class="in"><div class="face"><div class="row sb"><span class="chipc"></span><b style="font-style:italic;font-size:20px">VISA</b></div><div class="num" id="cnum">•••• •••• •••• ••••</div><div class="row sb s12"><span class="col"><span style="opacity:.7">TITULAIRE</span><b id="cname" class="s14">AMINE BEN ALI</b></span><span class="col"><span style="opacity:.7">EXPIRE</span><b id="cexp" class="s14">MM/AA</b></span></div></div><div class="face back"><div style="height:40px;background:#0a1a22;margin:0 -20px"></div><div class="row" style="justify-content:flex-end"><span style="background:#fff;color:#111;padding:6px 14px;border-radius:6px;font-weight:800" id="ccvv">•••</span></div><span class="s12" style="opacity:.7">Paiement sécurisé 3-D Secure</span></div></div></div>
          <div class="col g10"><div class="fld"><label for="fnum">Numéro de carte</label><input id="fnum" inputmode="numeric" maxlength="19" placeholder="4970 1234 5678 2026" autocomplete="cc-number"></div>
          <div class="row g10"><div class="fld f1"><label for="fexp">Expiration</label><input id="fexp" maxlength="5" placeholder="08/29" inputmode="numeric"></div><div class="fld f1"><label for="fcvv">CVV</label><input id="fcvv" maxlength="3" placeholder="123" inputmode="numeric"></div></div>
          <button class="row g8 s13 b" data-k="fill" style="color:var(--blue)">${ic('zap', 15)} Remplir avec ma carte enregistrée ••2026</button></div></div>
        <div class="fld rv" id="phonef" style="display:none"><label for="fph">Numéro de téléphone (D17 / Flouci)</label><input id="fph" inputmode="tel" placeholder="+216 22 123 456" value="+216 "></div>
        <p class="muted s12 rv" style="line-height:1.5">${ic('lock', 14)} Paiement chiffré. Annulation gratuite jusqu’à 5 jours avant l’arrivée. Facture électronique envoyée par e-mail.</p>
      </div>
      <div class="lp-foot"><div class="col"><span class="muted s12">Total</span><b class="s18 tnum" id="btotal">${money(q().total)}</b></div><button class="btn btn-o" id="paybtn" style="padding:0 22px">${ic('lock', 16)} ${l.instant ? 'Payer' : 'Envoyer la demande'}</button></div>`;
    push(html, (p) => {
      reveal(p);
      /* hold the dates for 10 minutes while paying: nobody else can take them */
      const holdIt = () => St.hold(l.id, U.start, U.end).then(r => { p.dataset.hold = r.hold.id; const end = r.hold.exp; const chip = $('#holdchip', p); clearInterval(p._tick); p._tick = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); chip.innerHTML = `${ic('lock', 14)} Dates bloquées pour toi · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) { clearInterval(p._tick); chip.innerHTML = 'Blocage expiré, recharge la page de paiement'; } }, 1000); }).catch(() => { setTimeout(back, 300); });
      holdIt();
      const refresh = () => { $('#bprice', p).innerHTML = priceHTML(); countUp($('#bprice', p)); $('#btotal', p).textContent = money(q().total); $('#bdates', p).textContent = dshort(U.start) + ' – ' + dshort(U.end); $('#bgn', p).textContent = U.guests.a; };
      p.addEventListener('click', (e) => {
        const po = e.target.closest('[data-pay]'); if (po) { pay = po.dataset.pay; $$('[data-pay]', p).forEach(b => b.classList.toggle('on', b === po)); $('#cardform', p).style.display = ['card', 'x3'].includes(pay) ? '' : 'none'; $('#phonef', p).style.display = ['d17', 'flouci'].includes(pay) ? '' : 'none'; }
        const bg = e.target.closest('[data-bg]'); if (bg) { U.guests.a = Math.max(1, Math.min(l.g, U.guests.a + +bg.dataset.bg)); refresh(); }
        const k = e.target.closest('[data-k]')?.dataset.k;
        if (k === 'dates') datesSheet(() => { refresh(); holdIt(); }, l.id);
        if (k === 'promo') { const v = $('#promo', p).value.trim().toUpperCase(); St.checkPromo(v).then(ok => { if (ok) { U.promo = v; refresh(); toast(`Code ${v} appliqué`, 'tag', screen); } else { U.promo = ''; refresh(); toast('Code promo invalide', 'x', screen); } }); }
        if (k === 'fill') { $('#fnum', p).value = '4970 1234 5678 2026'; $('#fexp', p).value = '08/29'; $('#cvv')?.focus(); ['fnum', 'fexp'].forEach(x => $('#' + x, p).dispatchEvent(new Event('input'))); }
      });
      const num = $('#fnum', p), exp = $('#fexp', p), cvv = $('#fcvv', p), card = $('#ccard', p);
      num.addEventListener('input', () => { num.value = num.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); $('#cnum', p).textContent = (num.value + ' •••• •••• •••• ••••'.slice(num.value.length)).slice(0, 19); });
      exp.addEventListener('input', () => { exp.value = exp.value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2'); $('#cexp', p).textContent = exp.value || 'MM/AA'; });
      cvv.addEventListener('focus', () => card.classList.add('flipped')); cvv.addEventListener('blur', () => card.classList.remove('flipped'));
      cvv.addEventListener('input', () => { cvv.value = cvv.value.replace(/\D/g, ''); $('#ccvv', p).textContent = cvv.value.padEnd(3, '•'); });
      $('#paybtn', p).addEventListener('click', () => {
        if (['card', 'x3'].includes(pay) && num.value.replace(/\D/g, '').length < 16) { toast('Saisis le numéro de carte (ou « Remplir avec ma carte »)', 'card', screen); num.focus(); return; }
        const b = $('#paybtn', p), label = b.innerHTML; b.innerHTML = `<span class="spin"></span> ${l.instant ? 'Paiement…' : 'Envoi…'}`; b.disabled = true;
        const isl = document.querySelector('.device .island'); if (isl) { isl.innerHTML = `<span>${ic('lock', 14)} Paiement sécurisé</span>`; isl.classList.add('big'); }
        setTimeout(() => {
          St.book({ lid: l.id, start: U.start, end: U.end, guests: U.guests.a + U.guests.c, pay: { card: 'Carte', x3: '3× sans frais', d17: 'D17', flouci: 'Flouci', cash: 'Espèces' }[pay], code: U.promo, holdId: p.dataset.hold })
            .then(bk => { U.promo = ''; clearInterval(p._tick); if (isl) { isl.innerHTML = `<span>${ic('check', 14)} ${bk.code}</span>`; setTimeout(() => isl.classList.remove('big'), 2200); } success(l, bk); })
            .catch(() => { b.innerHTML = label; b.disabled = false; isl && isl.classList.remove('big'); });
        }, 900);
      });
    });
  }
  function success(l, bk) {
    const top = U.stack[U.stack.length - 1], ok = bk.status === 'confirmed';
    const s = document.createElement('div'); s.className = 'success';
    s.innerHTML = `<svg class="check" viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="50"/><path d="M33 57l15 15 30-32"/></svg>
      <h1 class="s28 xb rv" style="margin-top:20px;letter-spacing:-.03em">${ok ? 'Mabrouk ! C’est réservé' : 'Demande envoyée'}</h1><p class="muted s15 rv" style="margin-top:8px;line-height:1.5">${esc(l.short)} · ${esc(l.city)}<br>${dshort(bk.start)} – ${dshort(bk.end)} · ${money(bk.total)}</p>
      <div class="card rv" style="padding:14px 18px;margin-top:20px;display:flex;gap:12px;align-items:center;text-align:left"><span style="color:var(--blue)">${ic('file', 22)}</span><span class="col"><b class="s14">Code ${bk.code}</b><span class="muted s12">${ok ? 'Visible aussi dans l’admin et sur le site' : `${esc(l.hostObj.short)} répond sous 24 h`}</span></span></div>
      <p class="s13 b rv" style="margin-top:14px;color:var(--orange)">${ic('gift', 15)} +${Math.round(bk.total / 10)} points Jasmin</p>
      <button class="btn btn-b rv" style="margin-top:24px;width:100%" data-k="trip">Voir mon voyage</button><button class="b u rv" style="margin-top:14px" data-k="msg">Écrire à ${esc(l.hostObj.short)}</button>`;
    top.appendChild(s); top.scrollTop = 0; top.style.overflow = 'hidden';
    s.addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'trip') { closeAll(); tripSeg = 0; setTimeout(() => { tab('trips'); setTimeout(() => openTrip(bk.code), 300); }, 350); } if (k === 'msg') { closeAll(); setTimeout(() => { tab('inbox'); openChat(S().threads.find(th => th.with === l.host && th.guest === S().me).id); }, 400); } });
    requestAnimationFrame(() => requestAnimationFrame(() => { s.classList.add('on'); setTimeout(() => { reveal(s); petals(screen, 40); if (navigator.vibrate) navigator.vibrate([20, 40, 20]); }, 500); }));
    renderTrips(); renderInbox(); badges();
  }

  /* ---------- experiences ---------- */
  function openExp(id) {
    const e = St.exp(id); let date = St.day(2), people = 2;
    const days = Array.from({ length: 10 }, (_, i) => St.day(i + 1));
    const html = `<div class="lp-hero" style="height:340px"><img src="${e.photo}" alt="" style="width:100%;height:100%;object-fit:cover"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 45%)"></div><div class="lp-top"><button class="icon-btn" data-act="back" aria-label="Retour">${ic('back', 20)}</button><button class="icon-btn" data-act="share" aria-label="Partager">${ic('share', 18)}</button></div></div>
      <div class="lp-body col g16">
        <span class="eyebrow rv">${e.kind === 'service' ? 'Service' : 'Expérience'} · ${esc(e.cat)}</span>
        <h1 class="rv" style="font-size:25px;letter-spacing:-.025em;line-height:1.15;margin-top:-8px">${esc(e.t)}</h1>
        <div class="row g8 wrap rv">${[['star', String(e.r).replace('.', ',') + ' (' + e.n + ')'], ['clock', e.dur], ['pin', e.city], ['globe', 'Arabe, français']].map(([i, v]) => `<span class="chip">${ic(i, 15)} ${esc(v)}</span>`).join('')}</div>
        <p class="s15 rv" style="line-height:1.6">${esc(e.desc)}</p>
        <div class="row g12 rv"><span class="av" style="background:${e.hostObj.av}">${e.hostObj.short[0]}</span><div class="col"><b>Avec ${esc(e.hostObj.short)}</b><span class="muted s13">${e.kind === 'service' ? 'Prestataire vérifié' : 'Guide local vérifié'}</span></div></div>
        <div class="hr"></div><b class="s18 rv">Choisis une date</b>
        <div class="hscroll rv" style="margin:0 -22px;padding:0 22px 6px">${days.map(d => { const dt = new Date(d); return `<button class="chip ${d === date ? 'on' : ''}" data-xd="${d}" style="height:64px;flex-direction:column;gap:0;min-width:64px;border-radius:16px"><span class="s12">${['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'][dt.getDay()]}</span><b class="s16">${dt.getDate()}</b></button>`; }).join('')}</div>
        <div class="row sb rv"><div class="col"><b class="s15">Participants</b><span class="muted s13">${money(e.p)} par personne</span></div><div class="step"><button data-xp="-1" aria-label="Moins">${ic('minus', 16)}</button><b id="xpn">${people}</b><button data-xp="1" aria-label="Plus">${ic('plus', 16)}</button></div></div>
        <div class="row g10 rv" style="padding:12px 14px;border-radius:14px;background:var(--okbg);color:var(--okfg)">${ic('shield', 20)}<span class="s13">Annulation gratuite jusqu’à 24 h avant.</span></div>
      </div>
      <div class="lp-foot"><div class="col"><span class="muted s12">Total</span><b class="s18 tnum" id="xtot">${money(e.p * people)}</b></div><button class="btn btn-o" id="xbook" style="padding:0 26px">Réserver</button></div>`;
    push(html, (p) => {
      reveal(p); $('#sbar').classList.add('light');
      p.addEventListener('click', (ev) => {
        const d = ev.target.closest('[data-xd]'); if (d) { date = d.dataset.xd; $$('[data-xd]', p).forEach(x => x.classList.toggle('on', x === d)); }
        const pp = ev.target.closest('[data-xp]'); if (pp) { people = Math.max(1, Math.min(12, people + +pp.dataset.xp)); $('#xpn', p).textContent = people; $('#xtot', p).textContent = money(e.p * people); }
      });
      $('#xbook', p).onclick = () => { const b = $('#xbook', p); b.innerHTML = '<span class="spin"></span>'; b.disabled = true; if (St.needsLogin()) { b.innerHTML = 'Réserver'; b.disabled = false; return loginSheet(); } setTimeout(() => { St.bookExp({ eid: e.id, date, people, pay: 'Carte' }).then(bk => { petals(screen, 30); toast(`Réservé · ${bk.code} · visible dans l’admin`, 'star', screen); closeAll(); tripSeg = 0; setTimeout(() => tab('trips'), 400); }).catch(() => { b.innerHTML = 'Réserver'; b.disabled = false; }); }, 700); };
    });
  }

  /* ---------- trip detail ---------- */
  function openTrip(code) {
    const b = S().bookings.find(x => x.code === code); if (!b) return; const l = St.listing(b.lid), today = St.day(0), past = b.end < today || b.status === 'completed';
    const reviewed = S().reviews.some(r => r.code === code), disp = S().disputes.find(d => d.code === code);
    const html = `<div style="height:240px;position:relative"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 40%)"></div><div class="lp-top"><button class="icon-btn" data-act="back" aria-label="Retour">${ic('back', 20)}</button></div></div>
      <div class="lp-body col g16">
        <div class="row sb rv"><span class="eyebrow">${code}</span>${statusChip(b.status)}</div>
        <h1 class="s24 xb rv" style="letter-spacing:-.02em">${esc(l.short)} · ${esc(l.city)}</h1>
        <div class="card row rv" style="padding:14px 4px">${[['Arrivée', dshort(b.start), '15:00'], ['Départ', dshort(b.end), '11:00'], ['Voyageurs', b.guests, money(b.total)]].map(([a, v, w], i) => `<div class="col f1" style="align-items:center;${i ? 'border-left:1px solid var(--line)' : ''}"><span class="muted s12">${a}</span><b class="s15">${v}</b><span class="muted s12">${w}</span></div>`).join('')}</div>
        ${b.status === 'confirmed' && !past ? `<div class="card col g10 rv" style="padding:16px"><b class="s16">${ic('key', 18)} Instructions d’arrivée</b><p class="s14 muted" style="line-height:1.5">${esc(l.checkin || 'La boîte à clés est à droite de la porte bleue.')} Le code s’affiche ici 24 h avant l’arrivée. Adresse exacte : ${esc(l.short)}, ${esc(l.city)}.</p><div class="row g8">${'4821'.split('').map(c => `<span style="width:44px;height:52px;border-radius:12px;background:var(--soft);display:grid;place-items:center;font-size:22px;font-weight:800;filter:blur(${new Date(b.start) - new Date(today) > 864e5 ? 6 : 0}px)">${c}</span>`).join('')}</div></div>` : ''}
        ${b.status === 'pending' ? `<div class="row g10 rv" style="padding:14px;border-radius:14px;background:var(--wbg);color:var(--wfg)">${ic('clock', 20)}<span class="s13">En attente de ${esc(l.hostObj.short)}. Tu seras notifié dès sa réponse (mode hôte ou admin).</span></div>` : ''}
        ${disp ? `<div class="row g10 rv" style="padding:14px;border-radius:14px;background:${disp.status === 'open' ? 'var(--kbg)' : 'var(--okbg)'};color:${disp.status === 'open' ? 'var(--kfg)' : 'var(--okfg)'}">${ic('flag', 20)}<span class="s13"><b>Litige ${disp.id}</b> · ${disp.status === 'open' ? 'en cours de traitement par Darna' : 'résolu : ' + esc(disp.outcome)}</span></div>` : ''}
        <div class="card rv" style="height:180px;overflow:hidden;position:relative"><div class="tnmap" id="trmap" style="position:absolute;inset:0"></div><span class="badge" style="position:absolute;left:12px;bottom:12px;box-shadow:var(--sh1)">${ic('route', 12)} Tunis → ${esc(l.city)}</span></div>
        <div class="col g8 rv">
          ${[['chat', 'Écrire à l’hôte', 'msg'], ['route', 'Itinéraire (Google Maps)', 'dir'], ['calendar', 'Ajouter au calendrier (.ics)', 'cal'], ['download', 'Facture PDF', 'inv'], ['share', 'Partager le voyage', 'share'], ...(!past && ['confirmed', 'pending'].includes(b.status) ? [['edit', 'Modifier les dates', 'move']] : [])].map(([i, n, k]) => `<button class="row g14 rip box" data-k="${k}" style="padding:14px 16px;text-align:left">${ic(i, 20)}<span class="f1 s15 b">${n}</span>${ic('chev', 18)}</button>`).join('')}
          ${past && b.status !== 'cancelled' && !reviewed ? `<button class="btn btn-o btn-w" data-k="review">${ic('star', 18)} Laisser un avis</button>` : ''}
          ${!past && b.status !== 'cancelled' && !disp ? `<button class="btn btn-l btn-w" data-k="dispute">${ic('flag', 18)} Signaler un problème</button>` : ''}
          ${!past && ['confirmed', 'pending'].includes(b.status) ? `<button class="btn btn-r btn-w" data-k="cancel">Annuler la réservation</button>` : ''}
        </div></div>`;
    push(html, (p) => {
      reveal(p); $('#sbar').classList.add('light');
      const m = TnMap($('#trmap', p), { uid: 'tr', interactive: false, fitW: 360, center: [(St.proj(...St.CITIES.Tunis)[0] + l.xy[0]) / 2, (St.proj(...St.CITIES.Tunis)[1] + l.xy[1]) / 2], labels: ['Tunis', l.city] }); m.route(['Tunis', l.city]);
      p.addEventListener('click', (e) => {
        const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return;
        if (k === 'msg') { const th = S().threads.find(t2 => t2.with === l.host && t2.guest === S().me); th ? openChat(th.id) : toast('Conversation introuvable', 'chat', screen); }
        if (k === 'dir') { const [lon, lat] = St.CITIES[l.city]; window.open(Docs.mapsUrl(lat, lon), '_blank', 'noopener'); }
        if (k === 'cal') { Docs.download(`darna-${code}.ics`, 'text/calendar', Docs.ics({ uid: code, title: `Séjour Darna · ${l.short}`, start: b.start, end: b.end, place: `${l.short}, ${l.city}, Tunisie`, desc: `Réservation ${code} · arrivée 15:00, départ 11:00` })); toast('Fichier calendrier téléchargé (.ics)', 'calendar', screen); }
        if (k === 'inv') { Docs.download(`facture-${code}.pdf`, 'application/pdf', Docs.invoice(b, l, St.userName(b.guest), S().settings)); toast(`Facture ${code}.pdf téléchargée`, 'file', screen); }
        if (k === 'share') Docs.share({ title: 'Mon séjour Darna', text: `${l.short} à ${l.city}, du ${dshort(b.start)} au ${dshort(b.end)}`, url: location.origin + location.pathname.replace('app.html', 'web.html') + '#room-' + l.id }, `Mon séjour Darna : ${l.short} à ${l.city}, du ${dshort(b.start)} au ${dshort(b.end)}`).then(r => r === 'copied' && toast('Détails du voyage copiés', 'share', screen));
        if (k === 'move') datesSheet(() => St.changeDates(code, U.start, U.end).then(r => { back(); setTimeout(() => openTrip(code), 500); toast(r.diff > 0 ? `Dates modifiées · ${money(r.diff)} à régler` : r.diff < 0 ? `Dates modifiées · ${money(-r.diff)} remboursés` : 'Dates modifiées', 'calendar', screen); }).catch(() => { }));
        if (k === 'review') reviewSheet(b);
        if (k === 'dispute') disputeSheet(b);
        if (k === 'cancel') cancelSheet(b);
      });
    });
  }
  function cancelSheet(b) {
    const free = (new Date(b.start) - new Date(St.day(0))) / 864e5 >= 5, refund = free ? b.total : Math.round(b.total / 2);
    sheet(`<div class="sh-title"><b class="s20">Annuler la réservation ?</b></div><p class="s15" style="line-height:1.5">${free ? 'Tu es dans la période d’annulation gratuite.' : 'L’annulation gratuite est passée : 50 % sont remboursés.'}</p>
      <div class="box col g8" style="padding:16px;margin-top:14px"><div class="row sb s14"><span>Payé</span><b>${money(b.total)}</b></div><div class="row sb s14" style="color:var(--green)"><span>Remboursement</span><b>${money(refund)}</b></div><span class="muted s12">Sur ton moyen de paiement sous 5 à 7 jours.</span></div>`,
      `<button class="btn btn-l" data-k="keep">Garder</button><button class="btn btn-r" data-k="yes" style="background:var(--rose);color:#fff">Confirmer l’annulation</button>`, (s) => s.addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'keep') closeSheet(); if (k === 'yes') { St.setBooking(b.code, 'cancelled'); closeSheet(); back(); renderTrips(); toast(`Annulée · ${money(refund)} remboursés`, 'check', screen); } }));
  }
  function reviewSheet(b) {
    let r = 5; const l = St.listing(b.lid);
    const s = sheet(`<div class="sh-title"><b class="s20">Ton avis sur ${esc(l.short)}</b></div><div class="row g8 stars-in center" id="rs">${[1, 2, 3, 4, 5].map(i => `<button class="on" data-r="${i}" aria-label="${i} étoiles">★</button>`).join('')}</div>
      <div class="fld" style="margin-top:16px"><label for="rtxt">Ton commentaire</label><textarea id="rtxt" rows="4" placeholder="Qu’as-tu aimé ? L’accueil, la propreté, l’emplacement…"></textarea></div>`,
      `<button class="b u" data-k="x">Plus tard</button><button class="btn btn-o" data-k="send">Publier l’avis</button>`);
    s.addEventListener('click', (e) => { const st = e.target.closest('[data-r]'); if (st) { r = +st.dataset.r; $$('[data-r]', s).forEach(x => x.classList.toggle('on', +x.dataset.r <= r)); } const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'x') closeSheet(); if (k === 'send') { const txt = $('#rtxt', s).value.trim() || 'Super séjour, je recommande !'; St.review(b.code, r, txt); closeSheet(); back(); renderTrips(); petals(screen, 20); toast('Merci ! Avis publié sur l’annonce', 'star', screen); } });
  }
  function disputeSheet(b) {
    let reason = '';
    const s = sheet(`<div class="sh-title"><b class="s20">Signaler un problème</b></div><p class="muted s14">Notre équipe traite ta demande en moins de 2 h, 7j/7.</p>
      <div class="col g8" style="margin-top:14px">${['Logement non conforme', 'Équipement en panne', 'Propreté', 'Problème d’accès', 'Autre'].map(n => `<button class="pay-opt" data-rs="${n}"><b class="s14">${n}</b><span class="radio"></span></button>`).join('')}</div>
      <div class="fld" style="margin-top:14px"><label for="dtxt">Décris le problème</label><textarea id="dtxt" rows="3" placeholder="Ex : la climatisation ne fonctionne pas."></textarea></div>`,
      `<button class="b u" data-k="x">Annuler</button><button class="btn btn-d" data-k="send">Envoyer au support</button>`);
    s.addEventListener('click', (e) => { const r2 = e.target.closest('[data-rs]'); if (r2) { reason = r2.dataset.rs; $$('[data-rs]', s).forEach(x => x.classList.toggle('on', x === r2)); } const k = e.target.closest('[data-k]')?.dataset.k; if (k === 'x') closeSheet(); if (k === 'send') { if (!reason) return toast('Choisis un motif', 'info', screen); St.dispute(b.code, reason, $('#dtxt', s).value.trim() || reason).then(id => { closeSheet(); back(); setTimeout(() => openTrip(b.code), 600); toast(`Litige ${id} ouvert · visible dans l’admin`, 'flag', screen); }).catch(() => { }); } });
  }

  /* ---------- chat ---------- */
  const REPLIES = ['Avec plaisir !', 'Bien sûr, je t’envoie ça tout de suite.', 'Mar7ba bik, à très bientôt !', 'Oui, le petit-déjeuner tunisien est inclus chaque matin.', 'Je t’attendrai à l’entrée de la médina.'];
  function chatMsgs(th, as = 'guest') { return `<span class="muted s12" style="text-align:center">Conversation</span>${th.msgs.map(m => `<div class="bub ${(m.f === 'guest') === (as === 'guest') ? 'out' : 'in'}">${m.f !== 'guest' && th.with === 'support' ? `<small>${esc(m.by || 'Darna Support')}</small>` : ''}${UI.linkify(m.t || '')}${UI.attHTML(m.att)}</div>`).join('')}`; }
  let chatAs = 'guest';
  function openChat(id, as = 'guest') {
    const th = S().threads.find(x => x.id === id); if (!th) return; St.readThread(id, as); chatOpen = id; chatAs = as; const l = th.lid && St.listing(th.lid);
    const html = `<div class="ptop" style="border-bottom:1px solid var(--line)"><button class="icon-btn flat" data-act="back" aria-label="Retour">${ic('back', 20)}</button><span class="av" style="background:${thAv(th)}">${th.with === 'support' ? ic('chat', 18) : thName(th)[0]}</span><div class="col f1"><b>${as === 'host' ? esc(St.userName(th.guest)) + ' · voyageur' : thName(th)}</b><span class="s12" style="color:var(--green)">● ${th.with === 'support' ? 'Agents en ligne · réponse depuis l’admin' : as === 'host' ? 'Tu réponds en tant qu’hôte' : 'En ligne'}</span></div></div>
      ${l ? `<button class="row g10 rip" data-open="${l.id}" style="margin:10px 14px 0;padding:10px;border-radius:14px;background:var(--soft);text-align:left;width:calc(100% - 28px)"><img src="${l.photos[0]}" alt="" style="width:44px;height:44px;border-radius:10px;object-fit:cover"><span class="col f1"><b class="s13">${esc(l.short)}</b><span class="muted s12">${esc(l.city)}</span></span>${ic('chev', 16)}</button>` : ''}
      <div class="col g10" id="msgs" style="padding:16px 14px 60px;min-height:calc(100% - 200px)">${chatMsgs(th, as)}</div>
      <div style="position:sticky;bottom:0;z-index:5;padding:8px 12px 30px;background:var(--card);border-top:1px solid var(--line)"><div class="row g6" style="overflow-x:auto;padding-bottom:8px;scrollbar-width:none">${['Merci !', 'Heure d’arrivée ?', 'Parking ?', 'Wi-Fi ?'].map(q => `<button class="chip" data-q="${q}">${q}</button>`).join('')}</div><div class="row g8" id="chatcomp"><button class="icon-btn flat" id="attb" aria-label="Joindre un fichier ou une photo">${ic('image', 19)}</button><input id="msgin" placeholder="Écris un message…" aria-label="Message" style="flex:1;height:46px;border-radius:23px;border:1.5px solid var(--line);padding:0 16px;outline:0;background:var(--bg)"><button class="icon-btn" id="sendb" aria-label="Envoyer" style="background:var(--blue);color:#fff;width:46px;height:46px">${ic('send', 18)}</button></div></div>`;
    push(html, (p) => {
      p.dataset.chat = id; const box = $('#msgs', p), inp = $('#msgin', p);
      const scroll = () => p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' });
      const comp = UI.composer($('#chatcomp', p).parentNode, { host: screen, audience: th.with === 'support' ? null : (as === 'host' ? th.guest : null) }); $('#attb', p).onclick = () => comp.pickFile();
      const send = (txt) => {
        const att = comp.take(); if (!txt.trim() && !att.length) return; St.send(id, as, txt.trim(), att); box.insertAdjacentHTML('beforeend', `<div class="bub out">${UI.linkify(txt.trim())}${UI.attHTML(att)}</div>`); inp.value = ''; scroll();
        if (as === 'host') return;
        if (th.with !== 'support' && St.mode === 'local') { setTimeout(() => { box.insertAdjacentHTML('beforeend', `<div class="typing"><i></i><i></i><i></i></div>`); scroll(); }, 500); setTimeout(() => { $('.typing', box)?.remove(); St.send(id, 'host', REPLIES[Math.floor(Math.random() * REPLIES.length)]); St.readThread(id, 'guest'); box.innerHTML = chatMsgs(S().threads.find(x => x.id === id)); scroll(); }, 1900); }
        else if (th.with === 'support') { box.insertAdjacentHTML('beforeend', `<div class="typing"><i></i><i></i><i></i></div>`); scroll(); }
      };
      $('#sendb', p).onclick = () => send(inp.value); inp.onkeydown = (e) => { if (e.key === 'Enter') send(inp.value); };
      p.addEventListener('click', (e) => { const q = e.target.closest('[data-q]'); if (q) send(q.dataset.q); });
      setTimeout(scroll, 100); renderInbox(); badges();
    });
  }

  /* ---------- photos of a listing (host): add, delete, reorder, cover ---------- */
  function photoEditor(id) {
    const l = St.listing(id); if (!l) return; let ph = [...l.photos], dirty = false;
    push(`<div class="ptop" style="border-bottom:1px solid var(--line)"><button class="icon-btn flat" data-act="back" aria-label="Retour">${ic('back', 20)}</button><div class="col f1"><b class="s16">Photos</b><span class="muted s12">${esc(l.short)} · ${esc(l.city)}</span></div><button class="btn btn-b btn-sm" id="phsave" disabled>Enregistrer</button></div>
      <div style="padding:16px 16px 60px" class="col g14"><div class="ph-preview" id="phprev"><img src="${St.fileUrl(ph[0])}" alt=""><span class="badge" style="background:var(--sahara)">${ic('star', 12)} Couverture</span></div><div id="phm"></div>
      <p class="muted s12">${ic('info', 13)} Les voyageurs voient les photos dans cet ordre, dans l’app et sur le site. Les changements sont visibles tout de suite et enregistrés dans l’historique de l’annonce.</p></div>`, (p) => {
      const save = $('#phsave', p), prev = $('#phprev img', p);
      UI.photoManager($('#phm', p), { photos: ph, min: 1, host: screen, onChange: (x) => { ph = x; dirty = true; save.disabled = false; if (prev.getAttribute('src') !== St.fileUrl(ph[0])) { prev.animate([{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' }); prev.src = St.fileUrl(ph[0]); } } });
      save.onclick = () => { save.innerHTML = '<span class="spin"></span>'; St.editListing(id, { photos: ph }).then(() => { dirty = false; toast('Photos enregistrées · visibles dans l’app et sur le site', 'image', screen); back(); renderHost(); }).catch(() => { save.textContent = 'Enregistrer'; }); };
    });
  }

  /* ---------- identity verification and profile (badge bleu) ---------- */
  function kycPage() {
    if (St.needsLogin()) return loginSheet(kycPage);
    push(`<div class="ptop" style="border-bottom:1px solid var(--line)"><button class="icon-btn flat" data-act="back" aria-label="Retour">${ic('back', 20)}</button><b class="s17 f1">Vérification d’identité</b>${UI.badge(22)}</div><div style="padding:18px 18px 60px" id="kycbox"></div>`, (p) => {
      p.dataset.kyc = 1; UI.kycForm($('#kycbox', p), { host: screen, done: () => { back(); renderProfile(); if ($('[data-host]', screen)) renderHost(); petals(screen, 16); } });
    });
  }

  /* ---------- help and information pages (same content as the website) ---------- */
  function infoHub() {
    const PG = window.PAGES;
    push(`<div class="ptop" style="border-bottom:1px solid var(--line)"><button class="icon-btn flat" data-act="back" aria-label="Retour">${ic('back', 20)}</button><b class="s17 f1">Aide & informations</b></div>
      <div style="padding:16px 18px 60px" class="col g16"><div class="hub-hero rv"><b class="s22">Comment pouvons-nous t’aider ?</b><div class="inp" style="background:#fff;color:#10212B">${ic('search', 18)}<input id="ihq" placeholder="Annulation, D17, badge bleu…" aria-label="Rechercher dans l’aide"></div></div>
      <div id="ihres" class="col g8"></div>
      ${PG.GROUPS.map(([g, n, d], gi) => `<div class="card col rv" style="padding:6px 16px;--d:${gi * 60}ms" data-grp><b class="s15" style="padding:12px 0 4px">${esc(n)}</b><span class="muted s12" style="padding-bottom:6px">${esc(d)}</span>${PG.PAGES.filter(x => x.g === g).map((x, k, arr) => `<button class="row g12 rip" data-info="${x.slug}" style="height:52px;text-align:left;${k < arr.length - 1 ? 'border-bottom:1px solid var(--line)' : ''}"><span class="pg-ic" style="width:34px;height:34px;border-radius:10px">${ic(x.ic, 17)}</span><span class="f1 s14">${esc(x.nav)}</span>${ic('chev', 16)}</button>`).join('')}</div>`).join('')}
      <a class="btn btn-l" href="location-vacances/" target="_blank">${ic('map', 16)} Guides des destinations</a></div>`, (p) => {
      reveal(p); const q = $('#ihq', p), res = $('#ihres', p);
      const norm = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      q.oninput = () => { const w = norm(q.value).split(/\s+/).filter(Boolean); $$('[data-grp]', p).forEach(g => g.style.display = w.length ? 'none' : ''); if (!w.length) { res.innerHTML = ''; return; }
        const hits = []; PG.PAGES.forEach(x => { if (w.every(t2 => norm(x.nav + ' ' + x.d).includes(t2))) hits.push([x.slug, x.nav, x.d]); (x.faq || []).forEach(([fq, fa]) => { if (w.every(t2 => norm(fq + ' ' + fa).includes(t2))) hits.push([x.slug, fq, fa]); }); });
        res.innerHTML = hits.slice(0, 8).map(([sl, a, b]) => `<button class="card col g4 rip" data-info="${sl}" style="padding:14px;text-align:left"><b class="s14">${esc(a)}</b><span class="muted s12">${esc(b.slice(0, 100))}…</span></button>`).join('') || '<p class="muted s14">Aucun résultat. Écris au support depuis Profil › Centre d’aide.</p>'; };
    });
  }
  function openInfo(sl) {
    const PG = window.PAGES, x = PG.page(sl); if (!x) return;
    push(`<div class="app-pg"><section class="pg-hero"><div class="bgw"><div class="bg" style="background-image:url('img/${x.img}.jpg')"></div></div><div class="wrapx"><span class="pg-kick">${esc(x.k)}</span><h1>${esc(x.t).split(' ').map((w, i) => `<span class="w"><span style="animation-delay:${.08 + i * .05}s">${w}</span></span>`).join(' ')}</h1><p class="pg-lead">${esc(x.lead)}</p></div></section>
      <button class="icon-btn info-back" data-act="back" aria-label="Retour">${ic('back', 20)}</button>
      <div class="pg-main">${PG.render(x, ic)}${x.cta && x.cta[1] === 'app.html' && x.g === 'accueil' ? `<button class="btn btn-o" data-act="hostmode">${esc(x.cta[0])}</button>` : ''}
      <section class="pg-sec"><h2>À lire aussi</h2><div class="col g8">${PG.PAGES.filter(y => y.g === x.g && y.slug !== sl).slice(0, 4).map(y => `<button class="pg-rel rip" data-info="${y.slug}" style="text-align:left"><span class="pg-ic">${ic(y.ic, 18)}</span><b class="s14 f1">${esc(y.nav)}</b>${ic('chev', 16)}</button>`).join('')}</div></section></div></div>`, (p) => {
      reveal(p); UI.pageForms(p, { host: screen, login: () => loginSheet() });
      const bg = $('.pg-hero .bg', p); p.addEventListener('scroll', () => { bg.style.translate = `0 ${p.scrollTop * .4}px`; $('.info-back', p).classList.toggle('solid', p.scrollTop > 200); }, { passive: true });
    });
  }

  /* ---------- notifications, promos, AI ---------- */
  function notifSheet() {
    const N = S().notifs;
    sheet(`<div class="sh-title"><b class="s20">Notifications</b><button class="s13 b u" data-k="read">Tout marquer comme lu</button></div>${N.length ? N.map(n => `<div class="row g12" style="padding:12px 0;border-bottom:1px solid var(--line);${n.read ? 'opacity:.6' : ''}"><span style="width:40px;height:40px;border-radius:12px;background:var(--bluesoft);color:var(--blue);display:grid;place-items:center">${ic(n.k || 'bell', 18)}</span><div class="col f1"><b class="s14">${esc(n.t)}</b><span class="muted s13">${esc(n.d)}</span></div>${n.read ? '' : '<i style="width:8px;height:8px;border-radius:50%;background:var(--blue)"></i>'}</div>`).join('') : '<p class="muted">Aucune notification.</p>'}`, null, (s) => s.addEventListener('click', (e) => { if (e.target.closest('[data-k=read]')) { St.readNotifs(); closeSheet(); badges(); } }), '70%');
  }
  function promoSheet() {
    sheet(`<div class="sh-title"><b class="s20">Codes promo</b></div><p class="muted s14" style="margin-bottom:12px">Créés depuis l’admin, utilisables au paiement.</p>${S().promos.filter(p => p.active).map(p => `<div class="box row g12" style="padding:14px;margin-bottom:10px;border-style:dashed"><span style="width:44px;height:44px;border-radius:12px;background:var(--wbg);color:var(--wfg);display:grid;place-items:center">${ic('tag', 20)}</span><div class="col f1"><b class="s15">${esc(p.code)}</b><span class="muted s13">${p.type === 'pct' ? '-' + p.v + ' %' : '-' + money(p.v)} sur ta réservation</span></div><button class="btn btn-s btn-sm" data-code="${esc(p.code)}">Utiliser</button></div>`).join('')}`, null, (s) => s.addEventListener('click', (e) => { const b = e.target.closest('[data-code]'); if (b) { U.promo = b.dataset.code; closeSheet(); toast(`${U.promo} sera appliqué au paiement`, 'tag', screen); } }), '60%');
  }
  function aiSheet() {
    const s = sheet(`<div class="row g10" style="padding:6px 0 12px"><span class="av" style="background:linear-gradient(135deg,var(--blue2),var(--deep))">${ic('sparkle', 20)}</span><div class="col"><b class="s18">Darna AI</b><span class="muted s12">Ton planificateur de voyage</span></div></div>
      <div class="col g10" id="aimsgs"><div class="bub in">Ahla ! Dis-moi ton envie : mer, désert, médina ? Ton budget et tes dates ?</div></div>
      <div class="row g6 wrap" style="margin-top:12px">${['Weekend romantique, mer, 600 DT', 'Famille, piscine, 1 semaine', 'Aventure Sahara 3 jours', 'Médina & culture'].map(q => `<button class="chip" data-aiq="${q}">${q}</button>`).join('')}</div>`, null, null, '72%');
    s.addEventListener('click', (e) => {
      const q = e.target.closest('[data-aiq]'); if (!q) return; const box = $('#aimsgs', s);
      box.insertAdjacentHTML('beforeend', `<div class="bub out">${esc(q.dataset.aiq)}</div><div class="typing"><i></i><i></i><i></i></div>`);
      const pick = /Sahara/.test(q.dataset.aiq) ? [7, 8] : /piscine/.test(q.dataset.aiq) ? [2, 5, 12] : /Médina/.test(q.dataset.aiq) ? [3, 10] : [1, 4];
      setTimeout(() => { $('.typing', box)?.remove(); box.insertAdjacentHTML('beforeend', `<div class="bub in">Voici ma sélection, avec les dates du ${dshort(U.start)} au ${dshort(U.end)} :</div>${pick.map(id => St.listing(id)).filter(Boolean).map(l => `<button class="card row g10 rip" data-open="${l.id}" style="padding:8px;animation:bubIn .5s var(--spring);text-align:left"><img src="${l.photos[0]}" alt="" style="width:64px;height:64px;border-radius:12px;object-fit:cover"><div class="col f1"><b class="s14">${esc(l.short)}</b><span class="muted s12">${esc(l.city)} · ${money(St.quote(l, U.start, U.end, gN()).total)} au total</span></div>${ic('chev', 18)}</button>`).join('')}`); $('.sh-body', s).scrollTo({ top: 9999, behavior: 'smooth' }); }, 1400);
    });
  }

  /* ---------- host mode ---------- */
  let hostTab = 0;
  function openHost() {
    if (St.mode === 'server' && !S().hostMe) return loginSheet(openHost, 'selma@darna.tn', 'Le mode hôte utilise un compte hôte. Pour la démo, connecte-toi avec Selma (son mot de passe est déjà rempli).');
    push(`<div id="hostwrap"></div>`, (p) => { p.dataset.host = 1; renderHost(p); $('#sbar').classList.add('light'); p.addEventListener('scroll', () => $('#sbar').classList.toggle('light', p.scrollTop < 200)); });
  }
  function renderHost(p) {
    p = p || $('[data-host]', screen); if (!p) return; const me = S().hostMe, H = St.HOSTS[me];
    const bk = St.hostBookings(me), mine = S().listings.filter(l => l.host === me), rev = bk.filter(b => b.status !== 'cancelled').reduce((a, b) => a + b.total, 0), req = bk.filter(b => b.status === 'pending');
    const payout = Math.round(rev * (1 - S().settings.hostFee / 100));
    $('#hostwrap', p).innerHTML = `<div style="background:linear-gradient(180deg,#0E3B4A,#0B5FA5);padding:54px 18px 70px;color:#fff">
        <div class="row sb"><button class="icon-btn" data-act="back" aria-label="Retour" style="background:rgba(255,255,255,.15);color:#fff;box-shadow:none">${ic('back', 20)}</button><span class="badge" style="background:var(--sahara)">MODE HÔTE</span><span class="av" style="background:${H.av}">${H.short[0]}</span></div>
        <p class="s14" style="opacity:.8;margin-top:18px">Sbah el khir, ${H.short}</p><h1 class="s28 xb" style="letter-spacing:-.03em">Ton activité</h1>
        <div style="margin-top:14px;padding:18px;border-radius:22px;background:rgba(255,255,255,.1);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.15)"><span class="s13" style="opacity:.8">Versements prévus (après ${S().settings.hostFee} % de commission)</span><b style="display:block;font-size:34px;letter-spacing:-.03em" data-count="${payout}" data-suffix=" DT">0</b><span class="s13" style="color:#9ff0c4">${bk.length} réservations · ${req.length} demande(s) en attente</span>
          <svg class="spark-line" viewBox="0 0 300 70" style="width:100%;height:70px;margin-top:8px" aria-hidden="true"><defs><linearGradient id="hg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B33D" stop-opacity=".55"/><stop offset="1" stop-color="#F2B33D" stop-opacity="0"/></linearGradient></defs><path class="a" d="M0 56 C30 52 40 42 60 44 S100 30 120 34 160 20 180 24 220 10 240 14 280 4 300 6 V70H0Z" fill="url(#hg2)"/><path class="l" d="M0 56 C30 52 40 42 60 44 S100 30 120 34 160 20 180 24 220 10 240 14 280 4 300 6" stroke="#F2B33D" stroke-width="3" fill="none"/></svg></div></div>
      <div style="margin-top:-46px;padding:0 18px"><div class="seg" id="hseg" style="background:var(--card);box-shadow:var(--sh2)"><i class="ind" style="background:var(--soft)"></i>${['Aujourd’hui', `Demandes${req.length ? ' · ' + req.length : ''}`, 'Annonces', 'Messages'].map((n, i) => `<button class="${i === hostTab ? 'on' : ''}">${n}</button>`).join('')}</div></div>
      <div style="padding:16px 18px 40px" class="col g14" id="hbody">${[hostToday, hostReq, hostListings, hostMsgs][hostTab](bk, mine, req)}</div>`;
    reveal(p); setTimeout(() => countUp(p), 250); segInit($('#hseg', p), (i) => { hostTab = i; renderHost(p); });
  }
  function hostToday(bk) {
    const today = St.day(0), cur = bk.filter(b => b.status === 'confirmed' && b.start <= today && b.end >= today), next = bk.filter(b => ['confirmed', 'pending'].includes(b.status) && b.start > today).sort((a, b) => a.start.localeCompare(b.start));
    const vals = [3.1, 3.8, 4.2, 5.0, 5.8, 6.84];
    return `<div class="row g10">${[['Occupation', 87, ' %', 0], ['Note', 4.97, '', 2], ['Vues', 3240, '', 0]].map(([a, v, s, d]) => `<div class="card col f1 rv" style="padding:14px"><span class="muted s12">${a}</span><b class="s20" data-count="${v}" data-dec="${d}" data-suffix="${s}">0</b></div>`).join('')}</div>
      <div class="card rv" style="padding:16px"><div class="row sb"><b class="s16">Revenus (k DT)</b><span class="muted s12">6 derniers mois</span></div><div class="bars" style="height:110px;margin-top:14px">${vals.map((v, i) => `<i style="height:${v / 7 * 100}%;--i:${i};${i < 5 ? 'opacity:.45' : ''}"></i>`).join('')}</div></div>
      <b class="s18 rv">En ce moment</b>${cur.length ? cur.map(b => bkRow(b, 'Séjour en cours')).join('') : '<p class="muted s14 rv">Aucun voyageur chez toi aujourd’hui.</p>'}
      <b class="s18 rv">À venir</b>${next.length ? next.slice(0, 4).map(b => bkRow(b)).join('') : '<p class="muted s14 rv">Rien de prévu pour le moment.</p>'}`;
  }
  const bkRow = (b, lbl) => { const l = St.listing(b.lid); return `<div class="card row g12 rv" style="padding:12px"><img src="${l.photos[0]}" alt="" style="width:52px;height:52px;border-radius:12px;object-fit:cover"><div class="col f1"><b class="s14">${esc(St.userName(b.guest))}</b><span class="muted s12">${lbl || esc(l.short)} · ${dshort(b.start)} – ${dshort(b.end)}</span></div>${statusChip(b.status)}</div>`; };
  function hostReq(bk, mine, req) {
    return req.length ? req.map(b => { const l = St.listing(b.lid); return `<div class="card col g12 rv" style="padding:16px" data-req="${b.code}"><div class="row g12"><span class="av" style="background:var(--deep)">${St.userName(b.guest)[0]}</span><div class="col f1"><b class="s15">${esc(St.userName(b.guest))}</b><span class="muted s13">${esc(l.short)} · ${dshort(b.start)} – ${dshort(b.end)} · ${b.guests} pers.</span></div><b class="s15">${money(b.total)}</b></div><div class="row g8"><button class="btn btn-l btn-sm f1" data-hk="decline" data-code="${b.code}">Refuser</button><button class="btn btn-b btn-sm f1" data-hk="accept" data-code="${b.code}">${ic('check', 16)} Accepter</button></div></div>`; }).join('')
      : `<div class="empty rv"><div class="ill">${ic('check', 44)}</div><b class="s18">Aucune demande en attente</b><p class="muted s14" style="margin-top:6px">Les demandes faites depuis l’app ou le site web arrivent ici en direct.</p></div>`;
  }
  function hostListings(bk, mine) {
    const hu = St.user('h-' + S().hostMe) || {}, gate = S().settings.booking && S().settings.booking.kycToPublish !== false && hu.kyc !== 'ok';
    const modBox = (l) => { const M = { review: ['info', 'En vérification'], changes: ['wait', 'Modifications demandées'], rejected: ['ko', 'Refusée'], pending: ['wait', 'En attente de vérification'] }[l.status]; if (!M) return ''; return `<div class="modbox st-${M[0]}"><div class="row sb g8"><b class="s13">${ic(l.status === 'rejected' ? 'x' : 'clock', 14)} ${M[1]}</b>${l.reviewDeadline && l.status !== 'rejected' ? `<span class="s12">Décision avant le ${dshort(l.reviewDeadline)}</span>` : ''}</div>${(l.modMsgs || []).slice(-3).map(m => `<div class="bub ${m.f === 'mod' ? 'in' : 'out'}" style="max-width:100%"><small>${m.f === 'mod' ? 'Équipe Darna' : 'Toi'}</small>${UI.linkify(m.t || '')}${UI.attHTML(m.att)}</div>`).join('')}<div class="row g6"><input class="f1" data-lmsgin="${l.id}" placeholder="Répondre à l’équipe Darna…" aria-label="Répondre à la modération" style="height:40px;border-radius:20px;border:1.5px solid var(--line);padding:0 14px;background:var(--bg);outline:0"><button class="icon-btn" data-lmsg="${l.id}" aria-label="Envoyer" style="background:var(--blue);color:#fff;width:40px;height:40px">${ic('send', 15)}</button></div>${l.status === 'changes' ? `<button class="btn btn-b btn-sm" data-resub="${l.id}">${ic('refresh', 15)} J’ai corrigé · renvoyer pour vérification</button>` : ''}</div>`; };
    return `${gate ? `<button class="card row g12 rv rip kyc-cta" data-act="kyc" style="padding:14px;text-align:left">${UI.badge(28)}<div class="col f1"><b class="s15">Identité à vérifier avant de publier</b><span class="s13 muted">${hu.kyc === 'pending' || hu.kyc === 'review' ? 'Ton dossier est en cours d’examen.' : 'Envoie ta CIN, un selfie et tes justificatifs.'}</span></div>${ic('chev', 18)}</button>` : ''}${mine.map(l => `<div class="card col g10 rv" style="padding:12px"><div class="row g12"><img src="${St.fileUrl(l.photos[0])}" alt="" style="width:64px;height:64px;border-radius:12px;object-fit:cover"><div class="col f1"><b class="s14">${esc(l.short)}</b><span class="muted s12">${esc(l.city)} · ${l.r ? String(l.r).replace('.', ',') + ' ★' : 'nouveau'}</span>${statusChip(l.status)}</div></div>
        ${l.status === 'active' || l.status === 'paused' ? `<div class="row g8"><div class="step"><button data-hp="-10" data-id="${l.id}" aria-label="Baisser le prix">${ic('minus', 16)}</button><b class="tnum" style="min-width:70px">${money(l.p)}</b><button data-hp="10" data-id="${l.id}" aria-label="Augmenter le prix">${ic('plus', 16)}</button></div><span class="f1"></span><span class="s12 muted">${l.status === 'active' ? 'En ligne' : 'En pause'}</span><button class="sw ${l.status === 'active' ? 'on' : ''}" data-hpause="${l.id}" aria-label="Annonce en ligne"></button></div><button class="btn btn-l btn-sm" data-hphotos="${l.id}">${ic('image', 15)} Photos (${l.photos.length}) · ajouter, supprimer, ordre</button><button class="btn btn-l btn-sm" data-hcal="${l.id}">${ic('calendar', 15)} Calendrier, séjour minimum et arrivée${l.minNights > 1 ? ' · ' + l.minNights + ' nuits min.' : ''}${l.weekend ? ' · week-end +' + l.weekend + ' %' : ''}</button>` : modBox(l)}</div>`).join('')}
      <button class="btn btn-d btn-w rv" data-hk="wizard">${ic('plus', 18)} Ajouter un logement</button>`;
  }
  /* add-listing wizard → creates a pending listing that appears in admin moderation */
  function wizard() {
    const hu = St.user('h-' + S().hostMe) || {};
    if (S().settings.booking && S().settings.booking.kycToPublish !== false && hu.kyc !== 'ok') { toast('Vérifie d’abord ton identité pour publier', 'shield', screen); return kycPage(); }
    const W = { step: 0, type: 'Dar traditionnelle', city: 'Sidi Bou Saïd', g: 4, bd: 2, bt: 1, am: ['wifi', 'clim'], photos: [], t: '', p: 220, instant: true };
    const steps = ['Type', 'Emplacement', 'Capacité', 'Équipements', 'Photos', 'Titre & prix'];
    const p = push(`<div id="wz" style="min-height:100%;display:flex;flex-direction:column"></div>`);
    const sug = () => { const near = St.listings().filter(l => St.GOV[l.city] === St.GOV[W.city]); return near.length ? Math.round(near.reduce((a, l) => a + l.p, 0) / near.length / 10) * 10 : 200; };
    const body = () => [
      () => `<h1 class="s28 xb" style="letter-spacing:-.03em">Quel type de logement ?</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">${[['Dar traditionnelle', 'arch'], ['Villa entière', 'pool'], ['Appartement', 'home'], ['Houch djerbien', 'island'], ['Ghorfa', 'dune'], ['Chalet', 'tree'], ['Hôtel / maison d’hôtes', 'building'], ['Chambre d’hôtes', 'bed']].map(([n, i]) => `<button class="opt ${W.type === n ? 'on' : ''}" data-w="type" data-v="${n}">${ic(i, 28)}<b class="s14">${n}</b></button>`).join('')}</div>`,
      () => `<h1 class="s28 xb" style="letter-spacing:-.03em">Où se trouve-t-il ?</h1><p class="muted s14" style="margin-top:6px">L’adresse exacte n’est partagée qu’après réservation.</p><div class="fld" style="margin-top:16px"><label for="wcity">Ville</label><select id="wcity">${Object.keys(St.CITIES).sort().map(c => `<option ${W.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="card" style="height:300px;margin-top:14px;overflow:hidden;position:relative"><div class="tnmap" id="wmap" style="position:absolute;inset:0"></div></div><p class="s13 muted" style="margin-top:8px">Gouvernorat : <b id="wgov">${St.GOV[W.city]}</b></p>`,
      () => `<h1 class="s28 xb" style="letter-spacing:-.03em">Combien de personnes ?</h1><div style="margin-top:16px">${[['g', 'Voyageurs'], ['bd', 'Chambres'], ['bt', 'Salles de bain']].map(([k, n]) => `<div class="row sb" style="padding:18px 0;border-bottom:1px solid var(--line)"><b class="s16">${n}</b><div class="step"><button data-wn="${k}" data-d="-1" aria-label="Moins">${ic('minus', 16)}</button><b>${W[k]}</b><button data-wn="${k}" data-d="1" aria-label="Plus">${ic('plus', 16)}</button></div></div>`).join('')}</div>`,
      () => `<h1 class="s28 xb" style="letter-spacing:-.03em">Quels équipements ?</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">${Object.entries(St.AMEN).map(([k, [i, n]]) => `<button class="opt ${W.am.includes(k) ? 'on' : ''}" data-w="am" data-v="${k}">${ic(i, 24)}<b class="s13">${n}</b></button>`).join('')}</div>`,
      () => `<h1 class="s28 xb" style="letter-spacing:-.03em">Ajoute des photos</h1><p class="muted s14" style="margin-top:6px">Au moins 2 photos. Envoie les tiennes ou choisis dans la galerie. Glisse pour changer l’ordre : la première est la couverture.</p><div id="wzpm" style="margin-top:14px"></div>`,
      () => `<h1 class="s28 xb" style="letter-spacing:-.03em">Titre et prix</h1><div class="fld" style="margin-top:16px"><label for="wt">Titre de l’annonce</label><input id="wt" maxlength="60" placeholder="Ex : Dar Zitouna, patio et terrasse" value="${esc(W.t)}"></div>
        <div class="card col g10" style="padding:18px;margin-top:16px;align-items:center"><span class="muted s13">Prix par nuit</span><div class="step"><button data-wp="-10" aria-label="Baisser">${ic('minus', 18)}</button><b style="font-size:38px;letter-spacing:-.03em;min-width:150px;text-align:center" class="tnum">${money(W.p)}</b><button data-wp="10" aria-label="Augmenter">${ic('plus', 18)}</button></div>
        <button class="row g8 s13 b" data-w="sug" style="color:var(--blue)">${ic('sparkle', 15)} Prix conseillé à ${esc(W.city)} : ${money(sug())}</button><span class="muted s12">Tu reçois ${money(Math.round(W.p * (1 - S().settings.hostFee / 100)))} par nuit après commission</span></div>
        <div class="row sb" style="padding:16px 0"><div class="col"><b class="s15">Réservation instantanée</b><span class="muted s13">Les voyageurs réservent sans attendre ton accord</span></div><button class="sw ${W.instant ? 'on' : ''}" data-w="inst" aria-label="Réservation instantanée"></button></div>`
    ][W.step]();
    const render = () => {
      const ok = W.step !== 4 || W.photos.length >= 2;
      $('#wz', p).innerHTML = `${ptop(`Étape ${W.step + 1} sur ${steps.length} · ${steps[W.step]}`)}<div class="wiz-prog"><i style="width:${(W.step + 1) / steps.length * 100}%"></i></div><div style="padding:22px 22px 30px;flex:1;animation:fadeUp .45s var(--ease)">${body()}</div>
        <div class="lp-foot"><button class="b u" data-w="prev" ${W.step ? '' : 'style="visibility:hidden"'}>Retour</button><button class="btn ${W.step === steps.length - 1 ? 'btn-o' : 'btn-d'}" data-w="next" ${ok ? '' : 'disabled'}>${W.step === steps.length - 1 ? 'Publier l’annonce' : 'Suivant'}</button></div>`;
      if (W.step === 1) { const m = TnMap($('#wmap', p), { uid: 'wz', fitW: 300, center: St.proj(...St.CITIES[W.city]) }); const xy = St.proj(...St.CITIES[W.city]); m.setPins([{ id: 1, x: xy[0], y: xy[1], label: '⌂ Ton logement' }], 1); $('#wcity', p).onchange = (e) => { W.city = e.target.value; render(); }; }
      if (W.step === 5) $('#wt', p).oninput = (e) => W.t = e.target.value;
      if (W.step === 4) UI.photoManager($('#wzpm', p), { photos: W.photos, min: 0, host: screen, onChange: (ph) => { W.photos = ph; const n = $('[data-w=next]', p); if (n) n.disabled = ph.length < 2; } });
    };
    p.addEventListener('click', (e) => {
      const w = e.target.closest('[data-w]'); const wn = e.target.closest('[data-wn]'); const wp = e.target.closest('[data-wp]');
      if (wn) { const k = wn.dataset.wn; W[k] = Math.max(1, Math.min(16, W[k] + +wn.dataset.d)); render(); return; }
      if (wp) { W.p = Math.max(50, W.p + +wp.dataset.wp); render(); return; }
      if (!w) return; const k = w.dataset.w, v = w.dataset.v;
      if (k === 'type') { W.type = v; render(); }
      if (k === 'am') { W.am = W.am.includes(v) ? W.am.filter(x => x !== v) : [...W.am, v]; w.classList.toggle('on'); }
      if (k === 'ph') { W.photos = W.photos.includes(v) ? W.photos.filter(x => x !== v) : [...W.photos, v]; render(); }
      if (k === 'sug') { W.p = sug(); render(); }
      if (k === 'inst') { W.instant = !W.instant; w.classList.toggle('on'); }
      if (k === 'prev') { W.step--; render(); }
      if (k === 'next') {
        if (W.step < steps.length - 1) { W.step++; render(); return; }
        if (W.t.trim().length < 6) { toast('Donne un titre d’au moins 6 caractères', 'edit', screen); $('#wt', p).focus(); return; }
        const cat = W.am.includes('piscine') ? ['piscine'] : W.am.includes('mer') ? ['mer'] : /Ghorfa/.test(W.type) ? ['desert'] : /Chalet/.test(W.type) ? ['nature'] : ['medina'];
        St.addListing({ t: W.t.trim(), short: W.t.trim().split(',')[0].slice(0, 28), city: W.city, type: W.type, cat, p: W.p, g: W.g, bd: W.bd, bt: W.bt, am: W.am, photos: W.photos, instant: W.instant, minNights: W.min, checkin: W.checkin })
          .then(() => { back(); hostTab = 2; setTimeout(() => { renderHost(); petals(screen, 24); toast('Envoyée ! L’équipe Darna la vérifie (admin)', 'check', screen); }, 400); }).catch(() => { });
      }
    });
    render();
  }

  function hostMsgs() {
    const T = S().threads.filter(t => t.with === S().hostMe);
    return T.length ? T.map(th => { const last = th.msgs[th.msgs.length - 1] || { t: '' }; const l = th.lid && St.listing(th.lid); return `<button class="card row g12 rv rip" data-hchat="${th.id}" style="padding:12px;text-align:left"><span class="av" style="background:var(--deep)">${esc(St.userName(th.guest)[0])}</span><span class="col f1"><b class="s14">${esc(St.userName(th.guest))}</b><span class="muted s12 ell">${esc(last.t)}</span>${l ? `<span class="s12" style="color:var(--blue);font-weight:700">${esc(l.short)}</span>` : ''}</span>${th.hostUnread ? `<b class="dotn">${th.hostUnread}</b>` : ''}</button>`; }).join('') : `<div class="empty rv"><div class="ill">${ic('chat', 42)}</div><b class="s18">Aucun message</b><p class="muted s14" style="margin-top:6px">Les questions des voyageurs arrivent ici.</p></div>`;
  }
  /* host calendar: blocked dates, minimum stay, weekend price, check-in instructions */
  function hostCalendar(lid) {
    const l = St.listing(lid); let sel = new Set(), min = l.minNights || 1, wk = l.weekend || 0;
    const month = (k) => { const t0 = new Date(St.day(0)), m = new Date(t0.getFullYear(), t0.getMonth() + k, 1), first = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); const bk = new Set(); S().bookings.filter(b => b.lid === lid && ['confirmed', 'pending'].includes(b.status)).forEach(b => { for (let d = new Date(b.start + 'T00:00:00Z'); d < new Date(b.end + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) bk.add(d.toISOString().slice(0, 10)); }); const bl = new Set((S().blocks || []).filter(x => x.lid === lid).map(x => x.day));
      let h = `<b class="s15" style="display:block;margin:12px 0 8px">${['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'][m.getMonth()]} ${m.getFullYear()}</b><div class="cal-h">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${'<span></span>'.repeat(first)}`;
      for (let d = 1; d <= days; d++) { const dt = new Date(m.getFullYear(), m.getMonth(), d), iso = new Date(dt.getTime() - dt.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), past = iso < St.day(0); const st = bk.has(iso) ? 'background:var(--bluesoft);color:var(--blue);font-weight:800' : bl.has(iso) ? 'background:repeating-linear-gradient(45deg,var(--soft),var(--soft) 4px,var(--card) 4px,var(--card) 8px);text-decoration:line-through' : ''; h += `<button ${past || bk.has(iso) ? 'disabled' : `data-hd="${iso}"`} style="${st};${sel.has(iso) ? 'outline:2px solid var(--ink);outline-offset:-3px;border-radius:10px' : ''};${past ? 'opacity:.35' : ''}">${d}</button>`; }
      return h + '</div>'; };
    const s = sheet(`<div class="sh-title"><b class="s20">Calendrier · ${esc(l.short)}</b></div><div class="row g12 s12 muted wrap"><span class="row g6"><i style="width:14px;height:14px;border-radius:4px;background:var(--bluesoft)"></i>Réservé</span><span class="row g6"><i style="width:14px;height:14px;border-radius:4px;background:repeating-linear-gradient(45deg,var(--soft),var(--soft) 3px,var(--card) 3px,var(--card) 6px);border:1px solid var(--line)"></i>Bloqué</span><span>Touche des jours puis « Bloquer » ou « Débloquer »</span></div><div id="hcal">${month(0)}${month(1)}</div>
      <div class="row g8" style="margin:12px 0 18px"><button class="btn btn-l btn-sm f1" data-hb="0">Débloquer</button><button class="btn btn-d btn-sm f1" data-hb="1">Bloquer les jours choisis</button></div>
      <div class="row sb" style="padding:12px 0;border-top:1px solid var(--line)"><div class="col"><b class="s15">Séjour minimum</b><span class="muted s13">Nombre de nuits</span></div><div class="step"><button data-hm="-1" aria-label="Moins">${ic('minus', 16)}</button><b id="hmin">${min}</b><button data-hm="1" aria-label="Plus">${ic('plus', 16)}</button></div></div>
      <div class="row sb" style="padding:12px 0;border-top:1px solid var(--line)"><div class="col"><b class="s15">Prix du week-end</b><span class="muted s13">Vendredi et samedi : <b id="hwkp">${money(Math.round(l.p * (1 + wk / 100)))}</b></span></div><div class="step"><button data-hw="-5" aria-label="Moins">${ic('minus', 16)}</button><b id="hwk">+${wk} %</b><button data-hw="5" aria-label="Plus">${ic('plus', 16)}</button></div></div>
      <div class="fld" style="margin-top:8px"><label for="hci">Instructions d’arrivée (envoyées après confirmation)</label><textarea id="hci" rows="3" placeholder="Boîte à clés à droite de la porte bleue, code envoyé la veille.">${esc(l.checkin || '')}</textarea></div>`,
      `<button class="b u" data-hk2="x">Fermer</button><button class="btn btn-b" data-hk2="save">Enregistrer</button>`, null, '92%');
    s.addEventListener('click', (e) => {
      const d = e.target.closest('[data-hd]'); if (d) { const k = d.dataset.hd; sel.has(k) ? sel.delete(k) : sel.add(k); $('#hcal', s).innerHTML = month(0) + month(1); return; }
      const hb = e.target.closest('[data-hb]'); if (hb) { if (!sel.size) return toast('Choisis d’abord des jours', 'calendar', screen); St.block(lid, [...sel], hb.dataset.hb === '1'); sel = new Set(); setTimeout(() => $('#hcal', s).innerHTML = month(0) + month(1), 60); toast(hb.dataset.hb === '1' ? 'Jours bloqués · invisibles pour les voyageurs' : 'Jours débloqués', 'calendar', screen); return; }
      const hm = e.target.closest('[data-hm]'); if (hm) { min = Math.max(1, Math.min(30, min + +hm.dataset.hm)); $('#hmin', s).textContent = min; return; }
      const hw = e.target.closest('[data-hw]'); if (hw) { wk = Math.max(0, Math.min(60, wk + +hw.dataset.hw)); $('#hwk', s).textContent = '+' + wk + ' %'; $('#hwkp', s).textContent = money(Math.round(l.p * (1 + wk / 100))); return; }
      const k = e.target.closest('[data-hk2]')?.dataset.hk2; if (k === 'x') closeSheet(); if (k === 'save') { St.updateListing(lid, { minNights: min, weekend: wk, checkin: $('#hci', s).value.trim().slice(0, 500) }); closeSheet(); renderHost(); toast('Calendrier et règles enregistrés', 'check', screen); }
    });
  }
  /* sign in / sign up (server mode) */
  function loginSheet(after, preset, why) {
    if (St.mode !== 'server') { after && after(); return; }
    let signup = false;
    const s = sheet(`<div class="sh-title"><b class="s24" style="letter-spacing:-.02em">${why ? 'Compte hôte requis' : 'Connexion'}</b><button aria-label="Fermer" data-lk="x">${ic('x', 22)}</button></div>
      ${why ? `<p class="muted s14" style="margin-bottom:12px">${esc(why)}</p>` : '<p class="muted s14" style="margin-bottom:12px">Un seul compte pour l’app et le site Darna.</p>'}
      <form id="lf" class="col g10"><div class="fld" id="nmf" style="display:none"><label for="lnm">Nom complet</label><input id="lnm" autocomplete="name"></div><div class="fld"><label for="lem">E-mail</label><input id="lem" type="email" autocomplete="email" value="${esc(preset || '')}"></div><div class="fld"><label for="lpw">Mot de passe</label><input id="lpw" type="password" autocomplete="current-password" value="${preset ? 'darna2027' : ''}"></div>
      <button class="btn btn-o btn-w" id="lgo">Se connecter</button></form>
      <button class="b u s14" data-lk="toggle" style="margin-top:12px">Pas de compte ? Inscris-toi</button>
      <p class="eyebrow" style="margin:18px 0 8px">Comptes de démo · mot de passe darna2027</p><div class="row g8 wrap">${[['amine@darna.tn', 'Amine · voyageur'], ['clara@darna.tn', 'Clara · voyageuse'], ['selma@darna.tn', 'Selma · hôte']].map(([e, n]) => `<button class="chip" data-demo="${e}">${n}</button>`).join('')}</div>`, null, null, '80%');
    const go = (email, pw) => { const b = $('#lgo', s); b.innerHTML = '<span class="spin"></span>'; (signup ? St.signup($('#lnm', s).value, email, pw) : St.login(email, pw)).then(() => { closeSheet(); renderAll(); toast(`Ahla bik ${esc((St.me || {}).name || '')} !`, 'user', screen); after && setTimeout(after, 350); }).catch(e => { b.textContent = signup ? 'Créer mon compte' : 'Se connecter'; toast(e.message, 'lock', screen); }); };
    $('#lf', s).onsubmit = (e) => { e.preventDefault(); go($('#lem', s).value, $('#lpw', s).value); };
    s.addEventListener('click', (e) => { const d = e.target.closest('[data-demo]'); if (d) { $('#lem', s).value = d.dataset.demo; $('#lpw', s).value = 'darna2027'; signup = false; go(d.dataset.demo, 'darna2027'); } const k = e.target.closest('[data-lk]')?.dataset.lk; if (k === 'x') closeSheet(); if (k === 'toggle') { signup = !signup; $('#nmf', s).style.display = signup ? '' : 'none'; $('#lgo', s).textContent = signup ? 'Créer mon compte' : 'Se connecter'; e.target.textContent = signup ? 'Déjà un compte ? Connecte-toi' : 'Pas de compte ? Inscris-toi'; } });
  }

  /* ---------- onboarding & splash ---------- */
  function onboarding() {
    const SL = [['hero-door', 'Ahla bik !<br>Lqa <span style="color:var(--sahara)">darek</span> fi Tounes.', 'Dars, villas, houchs et ksour vérifiés, de Bizerte à Tataouine.'], ['villa-pool', 'Réserve en <span style="color:var(--sahara)">dinars</span>,<br>en 3 touches.', 'Carte, D17, Flouci ou paiement en 3 fois sans frais.'], ['ksar-flag', 'Toute la Tunisie<br>sur <span style="color:var(--sahara)">une carte</span>.', 'Les prix en direct, du nord au Sahara.']];
    let i = 0; const o = document.createElement('div'); o.className = 'onb';
    o.innerHTML = `<div class="onb-bg"></div><div class="stack">${SL.map((s, k) => `<div class="ph ph${k}"><img src="img/${s[0]}.jpg" alt=""></div>`).join('')}<div class="pill p1">${ic('star', 14)} 4,97 · Dar Yasmine</div><div class="pill p2">${ic('shield', 14)} Dar certifiée</div><div class="pill p3">${ic('pin', 14)} Sidi Bou Saïd</div></div>
      <div class="row sb" style="position:absolute;top:58px;left:24px;right:24px;z-index:2"><span class="row g8">${logo(34, true)}<span class="wm" style="color:#fff;font-size:22px">darna<i>.</i></span></span><button class="s14 b" data-o="skip" style="color:#fff;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.14);backdrop-filter:blur(8px)">Passer</button></div>
      <div class="ct"><div class="dots">${SL.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div><div class="txt"></div><button class="btn btn-o btn-w" data-o="next" style="height:56px;font-size:16px">Continuer</button>
      <div class="row g10"><button class="btn f1" data-o="skip" style="background:rgba(255,255,255,.12);color:#fff">${ic('phone', 18)} Téléphone</button><button class="btn f1" data-o="skip" style="background:#fff;color:#10212B"><b style="color:#4285F4">G</b> Google</button></div></div>`;
    screen.appendChild(o);
    const show = () => { o.dataset.i = i; $$('.dots i', o).forEach((s, k) => s.classList.toggle('on', k === i)); $('.txt', o).innerHTML = `<h1>${SL[i][1]}</h1><p class="s16" style="opacity:.85;line-height:1.5;margin-top:12px;animation-delay:.15s">${SL[i][2]}</p>`; $('[data-o=next]', o).textContent = i === SL.length - 1 ? 'Commencer' : 'Continuer'; };
    const done = () => { St.setPref('onboarded', true); o.classList.add('out'); $('#sbar').classList.remove('light'); setTimeout(() => o.remove(), 800); setTimeout(() => showTip(), 900); };
    o.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b) return; if (b.dataset.o === 'skip') return done(); i < SL.length - 1 ? (i++, show()) : done(); });
    let x0 = null; o.addEventListener('pointerdown', e => x0 = e.clientX); o.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; if (dx < -50 && i < SL.length - 1) { i++; show(); } if (dx > 50 && i > 0) { i--; show(); } x0 = null; });
    show(); $('#sbar').classList.add('light');
  }
  function showTip() { if (S().prefs.tipDone) return; const tp = document.createElement('div'); tp.className = 'tip'; tp.innerHTML = `${ic('map', 16)} Astuce : vois tous les prix sur la carte<button class="b" style="color:var(--sahara)" aria-label="Fermer l’astuce">OK</button>`; screen.appendChild(tp); tp.querySelector('button').onclick = () => { tp.remove(); St.setPref('tipDone', true); }; setTimeout(() => tp.remove(), 7000); }
  function splash(done) { FX.doorIntro(screen, { compact: true, size: 120, duration: 3000, onDone: done }); }

  /* ---------- events ---------- */
  function bind() {
    screen.addEventListener('click', (e) => {
      const fav = e.target.closest('[data-fav]');
      if (fav) { e.stopPropagation(); const id = +fav.dataset.fav; const mark = (on) => { $$(`[data-fav="${id}"]`, screen).forEach(h => h.classList.toggle('on', on)); renderFavs(); };
        if (S().favs.includes(id)) { UI.unfav(id).then(() => { mark(false); toast('Retiré de tes listes', 'heart', screen); }); return; }
        if (St.needsLogin()) return loginSheet();
        UI.wishSheet(id, { host: screen, toastHost: screen, login: () => loginSheet(), onDone: () => { mark(true); burst(fav); if (navigator.vibrate) navigator.vibrate(12); } }); return; }
      const tb = e.target.closest('[data-tab]'); if (tb) return tab(tb.dataset.tab);
      const vt = e.target.closest('#averts [data-vert]'); if (vt) { const v = vt.dataset.vert; if (v === U.vert) return; U.vert = v; U.cat = 'all'; if (navigator.vibrate) navigator.vibrate([8, 30, 12]); I3D.press(vt, v); $$('#averts .vt').forEach(b => b.classList.toggle('on', b === vt)); I3D.blob($('#averts')); const run = () => { renderExplore(); updatePins(); $('#t-explore').scrollTo({ top: 0 }); }; setTimeout(() => document.startViewTransition ? document.startViewTransition(run) : run(), 160); return; }
      const cat = e.target.closest('[data-cat]'); if (cat) { U.cat = cat.dataset.cat; $$('.cat', screen).forEach(c => c.classList.toggle('on', c === cat)); moveUline(); setTimeout(refreshList, 220); return; }
      const dest = e.target.closest('[data-city]'); if (dest) { U.city = dest.dataset.city; afterSearch(); return; }
      const ex = e.target.closest('[data-exp]'); if (ex) { if (curSheet) closeSheet(); return openExp(+ex.dataset.exp); }
      const hc = e.target.closest('[data-hchat]'); if (hc) return openChat(hc.dataset.hchat, 'host');
      const hcal = e.target.closest('[data-hcal]'); if (hcal) return hostCalendar(+hcal.dataset.hcal);
      const xc = e.target.closest('[data-xcancel]'); if (xc) { St.cancelExp(xc.dataset.xcancel).then(rf => { renderTrips(); toast(rf ? `Expérience annulée · ${money(rf)} remboursés` : 'Annulée moins de 24 h avant : non remboursée', 'check', screen); }).catch(() => { }); return; }
      const op = e.target.closest('[data-open]'); if (op && !e.target.closest('.car[data-dragged]') && !e.target.closest('.car-nav')) { if (curSheet) closeSheet(); openListing(+op.dataset.open, $('.car', op) || op.querySelector('img') || op); return; }
      const ch = e.target.closest('[data-chat]'); if (ch && !e.target.closest('.push')) return openChat(ch.dataset.chat);
      const tr = e.target.closest('[data-trip]'); if (tr) return openTrip(tr.dataset.trip);
      const hk = e.target.closest('[data-hk]'); if (hk) { const k = hk.dataset.hk; if (k === 'wizard') return wizard(); St.setBooking(hk.dataset.code, k === 'accept' ? 'confirmed' : 'cancelled'); const card = hk.closest('[data-req]'); card.style.transition = 'all .45s var(--ease)'; card.style.transform = 'translateX(110%)'; card.style.opacity = 0; if (k === 'accept') petals(screen, 18); toast(k === 'accept' ? 'Réservation acceptée · le voyageur est notifié' : 'Demande refusée', k === 'accept' ? 'check' : 'x', screen); setTimeout(() => renderHost(), 450); return; }
      const hp = e.target.closest('[data-hp]'); if (hp) { const l = S().listings.find(x => x.id === +hp.dataset.id); St.updateListing(l.id, { p: Math.max(50, l.p + +hp.dataset.hp) }); renderHost(); return; }
      const hpz = e.target.closest('[data-hpause]'); if (hpz) { const l = S().listings.find(x => x.id === +hpz.dataset.hpause); St.updateListing(l.id, { status: l.status === 'active' ? 'paused' : 'active' }); toast(l.status === 'active' ? 'Annonce en ligne' : 'Annonce mise en pause', 'eye', screen); renderHost(); renderExplore(); return; }
      const inf = e.target.closest('[data-info]'); if (inf) return openInfo(inf.dataset.info);
      const hph = e.target.closest('[data-hphotos]'); if (hph) return photoEditor(+hph.dataset.hphotos);
      const wo = e.target.closest('#t-favs [data-wopen]'); if (wo) { wOpen = wo.dataset.wopen === '__back' ? null : wo.dataset.wopen; renderFavs(); $('#t-favs').scrollTo({ top: 0 }); return; }
      const lm = e.target.closest('[data-lmsg]'); if (lm) { const inp = $(`[data-lmsgin="${lm.dataset.lmsg}"]`, screen); const v = inp && inp.value.trim(); if (!v) return; St.listingMsg(+lm.dataset.lmsg, v); toast('Message envoyé à l’équipe Darna', 'send', screen); setTimeout(() => renderHost(), 150); return; }
      const rs = e.target.closest('[data-resub]'); if (rs) { St.resubmitListing(+rs.dataset.resub).then(() => { toast('Annonce renvoyée pour vérification', 'check', screen); renderHost(); }).catch(() => { }); return; }
      const a = e.target.closest('[data-act]'); if (!a) { const sw = e.target.closest('[data-sw]'); if (sw) sw.classList.toggle('on'); return; }
      const act = a.dataset.act;
      ({
        back, search: searchSheet, filters: filtersSheet, sort: sortSheet, ai: aiSheet, notifs: notifSheet, promos: promoSheet,
        dates: () => datesSheet(() => { const p = U.stack[U.stack.length - 1]; if (p?.dataset.lid) { closeAll(); setTimeout(() => openListing(+p.dataset.lid), 400); } else afterSearch(); }, a.dataset.id && +a.dataset.id),
        clearcity: () => { U.city = ''; U.cat = 'all'; refreshList(); }, reset: () => { U.city = ''; U.cat = 'all'; U.f = { min: 60, max: 600, type: 'all', am: [], instant: false }; refreshList(); },
        clearrecent: () => { St.setPref('recent', []); renderExplore(); },
        total: () => { U.total = !U.total; renderExplore(); updatePins(); },
        copypromo: () => { U.promo = 'BIENVENUE10'; toast('BIENVENUE10 sera appliqué au paiement', 'gift', screen); },
        book: () => openBooking(+a.dataset.id), share: () => { try { navigator.clipboard.writeText(location.href).catch(() => { }); } catch (er) { } toast('Lien copié', 'share', screen); },
        more: () => { $('#desc', U.stack.at(-1)).classList.remove('clamp'); a.remove(); },
        amen: () => { const l = St.listing(+a.dataset.id); sheet(`<div class="sh-title"><b class="s20">Équipements</b></div><div class="col g16">${l.am.map(k => `<div class="row g14 s15">${ic(St.AMEN[k][0], 24)}${St.AMEN[k][1]}</div>`).join('')}</div>`, null, null, '60%'); },
        report: () => toast('Merci, notre équipe va vérifier cette annonce', 'flag', screen),
        hostmode: openHost, kyc: kycPage, infohub: infoHub, gift: () => openInfo('cartes-cadeaux'), protect: () => openInfo('darna-protect'), sec: () => toast('Double authentification activée', 'shield', screen),
        hostchat: () => { if (St.needsLogin()) return loginSheet(); St.openThread(+a.dataset.id).then(id => openChat(id)).catch(() => { }); },
        login: () => loginSheet(), logout: () => St.logout().then(() => { toast('Déconnecté', 'logout', screen); closeAll(); tab('explore'); }),
        support: () => openChat('t-support'), theme: () => setPref('theme', S().prefs.theme === 'dark' ? 'light' : 'dark'),
        replay: () => { St.setPref('onboarded', false); onboarding(); },
        install: () => { const bip = window.__bip; if (bip) { bip.prompt(); bip.userChoice.then(r => toast(r.outcome === 'accepted' ? 'Darna installée sur ton téléphone' : 'Installation annulée', 'download', screen)); window.__bip = null; } else toast('iPhone : Partager › Sur l’écran d’accueil. Android : menu › Installer', 'download', screen); },
        resetdemo: () => { St.reset().then(() => { toast('Données de démo réinitialisées', 'refresh', screen); renderAll(); }).catch(() => toast('Réservé à l’administrateur', 'lock', screen)); },
        zin: () => $('#appmap').zoomBy(.7), zout: () => $('#appmap').zoomBy(1.4), recenter: () => mapApi.flyTo(345, 455, 470)
      }[act] || (() => { }))();
    });
    $('#dim').addEventListener('click', () => closeSheet());
    $('#fab').addEventListener('click', () => {
      const mv = $('#mapview'), on = !mv.classList.contains('on'); mv.classList.toggle('on', on); $('.tip')?.remove(); St.setPref('tipDone', true);
      $('#fab').innerHTML = on ? `${ic('list', 18)} <span>${t('list')}</span>` : `${ic('map', 18)} <span>${t('map')}</span>`;
      if (on) { updatePins(); $('#mapcard').classList.remove('on'); }
    });
    $('#appmap').addEventListener('click', (e) => { if (!e.target.closest('.mpin')) $('#mapcard').classList.remove('on'); });
    let sx = null; screen.addEventListener('pointerdown', (e) => { const r = screen.getBoundingClientRect(); if (U.stack.length && e.clientX - r.left < 24) sx = e.clientX; });
    screen.addEventListener('pointerup', (e) => { if (sx !== null && e.clientX - sx > 80) back(); sx = null; });
    /* live updates from web.html / admin.html */
    St.on((evt, local) => {
      if (evt.type === 'error') { if (evt.status === 401) loginSheet(); else toast(esc(evt.text), 'alert', screen); return; }
      badges(); if (local) return;
      renderExplore(); renderFavs(); renderTrips(); renderInbox(); if (U.tab === 'profile') renderProfile();
      if ($('[data-host]', screen)) renderHost();
      UI.maintenance('app', screen); if (!$('[data-kyc]', screen)) { } else if (evt.type === 'action' || evt.text) { const kp = $('[data-kyc]', screen); if (kp && !kp.contains(document.activeElement)) UI.kycForm($('#kycbox', kp), { host: screen, done: () => { back(); renderProfile(); } }); }
      if (chatOpen) { const p = $(`[data-chat="${chatOpen}"]`, screen); const th = S().threads.find(x => x.id === chatOpen); if (p && th) { $('#msgs', p).innerHTML = chatMsgs(th, chatAs); if ((chatAs === 'guest' ? th.unread : th.hostUnread)) St.readThread(chatOpen, chatAs); p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' }); } }
      if (evt.text) live(screen, evt.text);
    });
  }

  function popLink(link) { const [k, v] = String(link).split(':'); if (k === 'cat') { tab('explore'); U.cat = v; refreshList(); } if (k === 'room') openListing(+v); }
  window.DarnaApp = {
    mount(el) {
      screen = el; shell(); setTimeout(() => document.documentElement.classList.add('i3seen'), 2600);
      const after = () => { if (UI.maintenance('app', screen)) return; if (!S().prefs.onboarded && (S().settings.brand || {}).intro !== false) onboarding(); else setTimeout(showTip, 600); setTimeout(() => UI.popup('app', screen, popLink), 900); };
      if ((S().settings.brand || {}).intro === false) after(); else splash(after);
    },
    U, openListing: (id) => openListing(id)
  };
})();
