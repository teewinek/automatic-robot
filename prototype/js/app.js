/* Darna — mobile app prototype */
(function () {
  const { ic, logo, wm, $, $$, fmt, countUp, reveal, burst, petals, flip, toast, carousel, TnMap } = FX;
  const D = DATA;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('darna.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('darna.' + k, JSON.stringify(v)); } catch (e) { } } };

  const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const MONTHS_L = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const dstr = (d) => d.getDate() + ' ' + MONTHS[d.getMonth()];
  const nights = (a, b) => Math.round((b - a) / 864e5);

  const S = {
    favs: new Set(store.get('favs', [1, 6])),
    trips: store.get('trips', [{ id: 6, start: +addD(today, 12), end: +addD(today, 17), guests: 2, total: 1098, code: 'DRN-48190' }]),
    cat: 'all', city: '', start: addD(today, 14), end: addD(today, 19), guests: { a: 2, c: 0, b: 0 },
    f: { min: 80, max: 600, type: 'all', am: new Set(), instant: false },
    lang: 'fr', stack: [], chats: JSON.parse(JSON.stringify(D.CHATS)), onboarded: store.get('onb', false)
  };
  const T = {
    fr: { explore: 'Explorer', favs: 'Favoris', trips: 'Voyages', inbox: 'Messages', profile: 'Profil', where: 'Win t7eb tetsaffar ?', map: 'Carte', list: 'Liste' },
    ar: { explore: 'استكشف', favs: 'المفضلة', trips: 'رحلاتي', inbox: 'الرسائل', profile: 'حسابي', where: 'وين تحب تسافر؟', map: 'الخريطة', list: 'القائمة' }
  };
  const t = (k) => T[S.lang][k];
  const host = (l) => D.HOSTS[l.host];
  const guestsN = () => S.guests.a + S.guests.c;

  let screen, mapApi;

  function filtered() {
    return D.L.filter(l => (S.cat === 'all' || l.cat.includes(S.cat)) && (!S.city || l.city === S.city || (S.city === 'Tunis' && ['Tunis', 'Sidi Bou Saïd', 'La Marsa', 'Carthage'].includes(l.city))) && l.p >= S.f.min && l.p <= S.f.max && (S.f.type === 'all' || (S.f.type === 'villa' ? /Villa/.test(l.type) : !/Villa/.test(l.type))) && [...S.f.am].every(a => l.am.includes(a)) && (!S.f.instant || l.instant) && l.g >= guestsN());
  }

  /* ---------- components ---------- */
  const stars = (r, n) => `<span class="row g4 s14 b">${ic('star', 13)}${String(r.toFixed(2)).replace('.', ',')}${n ? ` <span class="muted" style="font-weight:500">(${n})</span>` : ''}</span>`;
  const carHTML = (l, opts = {}) => `<div class="car">${opts.noBadge ? '' : `<span class="badge">${l.badge === 'Superhôte' ? ic('shield', 12) : ''}${l.badge}</span>`}
    <button class="heart ${S.favs.has(l.id) ? 'on' : ''}" data-fav="${l.id}" aria-label="Favori">${FX.ic('heart', 26)}</button>
    <div class="car-track">${l.photos.map(p => `<img src="${p}" alt="${l.short}" loading="lazy" draggable="false">`).join('')}</div>
    <div class="car-dots">${l.photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <button class="car-nav" data-dir="-1" aria-label="Précédente">${ic('back', 16)}</button><button class="car-nav" data-dir="1" aria-label="Suivante">${ic('chev', 16)}</button></div>`;
  const cardHTML = (l, i = 0) => `<article class="lc rv" data-open="${l.id}" style="--d:${i * 70}ms">${carHTML(l)}
    <div class="meta col g4"><div class="row sb"><span class="t">${l.city}, Tunisie</span>${stars(l.r)}</div><span class="muted s14">${l.short} · ${l.type}</span><span class="muted s14">${dstr(S.start)} – ${dstr(S.end)}</span><span class="price s15"><b>${l.p} DT</b> <span class="muted">/ nuit</span></span></div></article>`;
  const skel = () => `<div class="lc"><div class="skel" style="aspect-ratio:1/.92;border-radius:22px"></div><div class="skel" style="height:16px;width:70%;margin-top:12px"></div><div class="skel" style="height:14px;width:45%;margin-top:8px"></div></div>`;

  /* ---------- shell ---------- */
  function shell() {
    screen.innerHTML = `
      <div class="sbar" id="sbar"><span>9:41</span><span class="row g6">${ic('wifi', 16)}<span class="bat"></span></span></div>
      <section class="page tabpage on" id="t-explore"></section>
      <section class="page tabpage" id="t-favs"></section>
      <section class="page tabpage" id="t-trips"></section>
      <section class="page tabpage" id="t-inbox"></section>
      <section class="page tabpage" id="t-profile"></section>
      <div class="mapview" id="mapview"><div class="tnmap" id="appmap" style="position:absolute;inset:0"></div>
        <div class="map-top"><button class="sbox" data-act="search" style="margin:0;width:100%;height:52px">${ic('search', 20)}<div class="col f1"><span class="t1">${S.city || 'Toute la Tunisie'}</span><span class="t2">${dstr(S.start)} – ${dstr(S.end)} · ${guestsN()} voyageurs</span></div><span class="icon-btn" data-act="filters" style="box-shadow:none;border:1px solid var(--line)">${ic('filter', 18)}</span></button></div>
        <div class="map-ctrl"><button class="icon-btn map-ui" data-act="zin" aria-label="Zoom avant">${ic('plus', 18)}</button><button class="icon-btn map-ui" data-act="zout" aria-label="Zoom arrière">${ic('minus', 18)}</button><button class="icon-btn map-ui" data-act="recenter" aria-label="Recentrer">${ic('locate', 18)}</button></div>
        <div class="map-card" id="mapcard"></div></div>
      <button class="fab" id="fab">${ic('map', 18)} <span>${t('map')}</span></button>
      <nav class="tabbar" id="tabbar">${[['explore', 'search'], ['favs', 'heart'], ['trips', 'route'], ['inbox', 'chat'], ['profile', 'user']].map(([k, i], n) => `<button data-tab="${k}" class="${n ? '' : 'on'}"><i class="tdot"></i>${ic(i, 24)}<span>${t(k)}</span>${k === 'inbox' ? '<b class="nb">2</b>' : ''}</button>`).join('')}</nav>
      <div class="dim" id="dim"></div>
      <div class="homebar"></div>`;
    renderExplore(); renderFavs(); renderTrips(); renderInbox(); renderProfile();
    mapApi = TnMap($('#appmap'), { uid: 'a', fitW: 470, center: [345, 455], onPin: (id) => showMapCard(id) });
    bind();
    if (!S.onboarded) onboarding();
  }

  function renderExplore(loading) {
    const el = $('#t-explore'), list = filtered();
    el.innerHTML = `<div class="ex-head" id="exhead"><button class="sbox rip" data-act="search">${ic('search', 22)}<div class="col f1"><span class="t1">${S.city || t('where')}</span><span class="t2">${S.city ? 'Tunisie' : 'Partout'} · ${dstr(S.start)} – ${dstr(S.end)} · ${guestsN()} voyageurs</span></div><span class="icon-btn" data-act="filters" style="box-shadow:none;border:1px solid var(--line);position:relative">${ic('filter', 18)}${filterCount() ? `<b style="position:absolute;top:-3px;right:-3px;width:18px;height:18px;border-radius:50%;background:var(--ink);color:#fff;font-size:10px;display:grid;place-items:center">${filterCount()}</b>` : ''}</span></button>
      <div class="cats" id="cats">${D.CATS.map(([k, i, n]) => `<button class="cat ${S.cat === k ? 'on' : ''}" data-cat="${k}">${ic(i, 24)}<span>${n}</span></button>`).join('')}<i class="uline"></i></div></div>
      ${S.cat === 'all' && !S.city ? `<button class="hero-ai rip" data-act="ai"><span class="ai-i">${ic('sparkle', 24)}</span><span class="col f1"><b class="s15">Darna AI · Planificateur</b><span class="s12" style="opacity:.88">« Weekend romantique près de la mer, 600 DT »</span></span>${ic('chev', 20)}</button>
      <div class="sec-h"><h3>Destinations populaires</h3><span class="muted s13 b">Tout voir</span></div>
      <div class="hscroll">${[['Sidi Bou Saïd', 'sidi-house'], ['Hammamet', 'villa-pool'], ['Tunis', 'medina-patio'], ['Djerba', 'left-flowers'], ['Tataouine', 'ksar-flag'], ['Nabeul', 'phone-villa']].map(([c, im], i) => `<button class="dest rv" data-city="${c === 'Sidi Bou Saïd' ? 'Sidi Bou Saïd' : c}" style="--d:${i * 60}ms"><div class="im"><img src="img/${im}.jpg" alt="${c}"><span>${c}</span></div><span class="muted s12" style="display:block;margin-top:6px">${D.L.filter(l => l.city === c).length + 40 + i * 13} logements</span></button>`).join('')}</div>
      <div class="sec-h"><h3>Coups de cœur de la saison</h3></div>` : `<div class="sec-h"><h3>${list.length} logement${list.length > 1 ? 's' : ''}${S.city ? ' · ' + S.city : ''}</h3>${S.city ? `<button class="muted s13 b u" data-act="clearcity">Effacer</button>` : ''}</div>`}
      <div id="lst">${loading ? skel() + skel() : list.length ? list.map(cardHTML).join('') : `<div class="empty"><div class="ill">${ic('search', 44)}</div><b class="s18">Aucun logement</b><p class="muted s14" style="margin-top:6px">Essaie d’élargir tes filtres ou ta destination.</p><button class="btn btn-l" style="margin-top:16px" data-act="reset">Réinitialiser</button></div>`}</div>
      <div style="height:30px"></div>`;
    $$('.car', el).forEach(carousel); reveal(el); moveUline(true);
    el.onscroll = () => { $('#exhead').classList.toggle('stuck', el.scrollTop > 10); const fab = $('#fab'); const dir = el.scrollTop > (el._ly || 0) && el.scrollTop > 200; fab.classList.toggle('hide', dir); el._ly = el.scrollTop; };
  }
  function moveUline(instant) {
    const c = $('#cats'); if (!c) return; const on = $('.cat.on', c), u = $('.uline', c); if (!on) return;
    if (instant) u.style.transition = 'none'; u.style.left = on.offsetLeft + 8 + 'px'; u.style.width = on.offsetWidth - 16 + 'px';
    if (instant) requestAnimationFrame(() => u.style.transition = '');
  }
  const filterCount = () => (S.f.min > 80 || S.f.max < 600 ? 1 : 0) + (S.f.type !== 'all' ? 1 : 0) + S.f.am.size + (S.f.instant ? 1 : 0);
  function refreshList() {
    renderExplore(true); setTimeout(() => { renderExplore(); updatePins(); }, 550);
  }
  function updatePins() {
    const list = filtered();
    mapApi.setPins(list.map(l => ({ id: l.id, x: l.xy[0], y: l.xy[1], label: l.p + ' DT', aria: l.short + ', ' + l.p + ' dinars' })));
  }
  function showMapCard(id) {
    const l = D.L.find(x => x.id === id), mc = $('#mapcard');
    mc.innerHTML = `<div class="card row g12 rip" data-open="${l.id}" style="padding:10px;border-radius:22px;box-shadow:var(--sh2);cursor:pointer"><div style="width:112px;height:112px;border-radius:16px;overflow:hidden;flex:none"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"></div><div class="col g4 f1"><span class="badge" style="background:var(--bluesoft);color:var(--blue);align-self:flex-start">${ic('shield', 12)} ${l.badge}</span><b class="s15">${l.short}</b><span class="muted s13">${l.city} · ${l.bd} ch. · ${l.g} pers.</span><div class="row sb"><span class="s14 price"><b>${l.p} DT</b> <span class="muted">/ nuit</span></span>${stars(l.r)}</div></div></div>`;
    mc.classList.remove('on'); requestAnimationFrame(() => mc.classList.add('on'));
    mapApi.flyTo(l.xy[0], l.xy[1] + 40, 260, 800);
  }

  function renderFavs() {
    const el = $('#t-favs'), list = D.L.filter(l => S.favs.has(l.id));
    el.innerHTML = `<div style="padding:10px 18px 0"><h1 class="s32 xb" style="letter-spacing:-.03em">${t('favs')}</h1><p class="muted s14" style="margin-top:4px">${list.length} logement${list.length > 1 ? 's' : ''} enregistré${list.length > 1 ? 's' : ''}</p></div>
      ${list.length ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 12px;padding:18px">${list.map((l, i) => `<div class="rv" data-open="${l.id}" style="--d:${i * 60}ms;cursor:pointer"><div style="aspect-ratio:1;border-radius:18px;overflow:hidden;position:relative;box-shadow:var(--sh1)"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"><button class="heart on" data-fav="${l.id}" aria-label="Retirer">${ic('heart', 22)}</button></div><b class="s14" style="display:block;margin-top:8px">${l.short}</b><span class="muted s12">${l.city} · ${l.p} DT</span></div>`).join('')}</div>`
        : `<div class="empty"><div class="ill">${ic('heart', 48)}</div><b class="s18">Pas encore de favoris</b><p class="muted s14" style="margin-top:6px">Touche le cœur d’un logement pour l’enregistrer ici.</p><button class="btn btn-b" style="margin-top:18px" data-tab="explore">Explorer</button></div>`}`;
    reveal(el);
  }

  function renderTrips() {
    const el = $('#t-trips');
    const up = S.trips.filter(x => x.end >= +today).sort((a, b) => a.start - b.start);
    el.innerHTML = `<div style="padding:10px 18px 0"><h1 class="s32 xb" style="letter-spacing:-.03em">${t('trips')}</h1></div>
      <div style="padding:14px 18px 6px"><div class="seg" id="tripseg"><i class="ind"></i><button class="on">À venir</button><button>Passés</button><button>Annulés</button></div></div>
      <div style="padding:8px 18px 20px" class="col g16">${up.length ? up.map((tr, i) => { const l = D.L.find(x => x.id === tr.id); const dd = Math.max(0, nights(today, new Date(tr.start))); return `<div class="card rv" style="overflow:hidden;--d:${i * 80}ms" data-trip="${i}"><div style="height:170px;position:relative"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"><span class="badge" style="position:absolute;top:12px;left:12px;background:var(--green);color:#fff">${ic('check', 13)} Confirmé</span><span class="badge" style="position:absolute;top:12px;right:12px">Dans ${dd} jours</span></div><div style="padding:16px" class="col g10"><b class="s18">${l.short} · ${l.city}</b><span class="muted s14">${dstr(new Date(tr.start))} – ${dstr(new Date(tr.end))} · ${tr.guests} voyageurs · ${fmt(tr.total)} DT</span><div class="row g8">${[['key', 'Arrivée', 'checkin'], ['route', 'Itinéraire', 'route'], ['chat', 'Hôte', 'hostchat']].map(([ii, tt, a]) => `<button class="btn btn-s f1" style="height:42px;font-size:13px" data-act="${a}" data-id="${l.id}">${ic(ii, 16)} ${tt}</button>`).join('')}</div></div></div>`; }).join('')
        : `<div class="empty"><div class="ill">${ic('route', 44)}</div><b class="s18">Aucun voyage prévu</b><p class="muted s14" style="margin-top:6px">Il est temps de dépoussiérer ta valise !</p></div>`}
      <b class="s18" style="margin-top:8px">Inspiration pour ton prochain voyage</b>
      <div class="card" style="height:190px;overflow:hidden;position:relative"><div class="tnmap" id="tripmap" style="position:absolute;inset:0"></div><span class="badge" style="position:absolute;left:12px;bottom:12px;box-shadow:var(--sh1)">${ic('sparkle', 12)} Itinéraire Darna AI · Tunis → Djerba</span></div></div>`;
    reveal(el);
    const tm = TnMap($('#tripmap'), { uid: 't', interactive: false, fitW: 330, center: [380, 380], labels: ['Tunis', 'Hammamet', 'Sousse', 'El Jem', 'Sfax', 'Gabès', 'Djerba'] }); tm.route(['Tunis', 'Hammamet', 'Sousse', 'El Jem', 'Sfax', 'Gabès', 'Djerba']);
    segInit($('#tripseg'));
  }
  function segInit(seg, cb) {
    const ind = $('.ind', seg), bs = $$('button', seg);
    const mv = (b) => { ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; };
    requestAnimationFrame(() => mv($('button.on', seg)));
    bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach(x => x.classList.remove('on')); b.classList.add('on'); mv(b); cb && cb(i); }));
  }

  function renderInbox() {
    const el = $('#t-inbox');
    el.innerHTML = `<div style="padding:10px 18px 12px"><h1 class="s32 xb" style="letter-spacing:-.03em">${t('inbox')}</h1></div>
      <div class="row g8" style="padding:0 18px 10px"><span class="chip on">Tous</span><span class="chip">Hôtes</span><span class="chip">Support</span></div>
      <div class="col">${S.chats.map((c, i) => `<button class="row g12 rv rip" data-chat="${c.id}" style="padding:14px 18px;text-align:left;--d:${i * 60}ms;border-bottom:1px solid var(--line)"><span class="av" style="background:${c.av};width:52px;height:52px;font-size:18px">${c.who[0]}</span><span class="col f1 g4"><span class="row sb"><b class="s15">${c.who}</b><span class="muted s12">${i ? 'Hier' : '10:24'}</span></span><span class="muted s13" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.msgs[c.msgs.length - 1][1]}</span><span class="s12" style="color:var(--blue);font-weight:700">${c.sub}</span></span>${c.unread ? `<b class="nb" style="position:static;min-width:20px;height:20px;border-radius:10px;background:var(--rose);color:#fff;font-size:11px;display:grid;place-items:center">${c.unread}</b>` : ''}</button>`).join('')}</div>`;
    reveal(el);
  }

  function renderProfile() {
    const el = $('#t-profile');
    el.innerHTML = `<div class="row sb" style="padding:10px 18px 14px"><h1 class="s32 xb" style="letter-spacing:-.03em">${t('profile')}</h1><button class="icon-btn" aria-label="Notifications" data-act="notif">${ic('bell', 20)}</button></div>
      <div style="padding:0 18px" class="col g14">
        <div class="card row g16 rv" style="padding:18px"><span class="av" style="width:68px;height:68px;font-size:26px;background:linear-gradient(135deg,var(--blue2),var(--deep))">A</span><div class="col f1 g4"><b class="s20">Amine B.</b><span class="muted s13">Voyageur depuis 2025 · Tunis</span><span class="badge" style="background:#e3f4ea;color:#1f7a4c;align-self:flex-start">${ic('shield', 12)} Identité vérifiée</span></div>${ic('chev', 20)}</div>
        <button class="card row g12 rv rip" data-act="hostmode" style="padding:16px;background:linear-gradient(120deg,var(--sahara),#F7CF7A);text-align:left;overflow:hidden"><div class="col f1"><b class="s16">Passer en mode hôte</b><span class="s13">Gère ta dar, tes revenus et ton calendrier.</span></div><div style="width:72px;height:62px;border-radius:12px;overflow:hidden;flex:none"><img src="img/medina-patio.jpg" alt="" style="width:100%;height:100%;object-fit:cover"></div></button>
        <div class="row g10 rv">${[['Points Yasmine', 2340], ['Voyages', S.trips.length + 6], ['Avis', 12]].map(([a, b]) => `<div class="card col f1" style="padding:12px;align-items:center"><b class="s18" data-count="${b}">0</b><span class="muted s12">${a}</span></div>`).join('')}</div>
        <div class="col rv">${[['user', 'Informations personnelles'], ['card', 'Paiements & versements'], ['shield', 'Connexion & sécurité']].map(([i, tt]) => `<button class="row g14 rip" style="height:56px;border-bottom:1px solid var(--line);text-align:left">${ic(i, 22)}<span class="f1 s15">${tt}</span>${ic('chev', 18)}</button>`).join('')}
          <div class="row g14" style="height:56px;border-bottom:1px solid var(--line)">${ic('globe', 22)}<span class="f1 s15">Langue</span><div class="seg" id="langseg" style="width:150px"><i class="ind"></i><button class="${S.lang === 'fr' ? 'on' : ''}">FR</button><button class="${S.lang === 'ar' ? 'on' : ''}">عربي</button></div></div>
          <div class="row g14" style="height:56px;border-bottom:1px solid var(--line)">${ic('bell', 22)}<span class="f1 s15">Notifications</span><button class="sw on" data-sw aria-label="Notifications"></button></div>
          <button class="row g14 rip" data-act="replay" style="height:56px;border-bottom:1px solid var(--line);text-align:left">${ic('play', 22)}<span class="f1 s15">Revoir l’introduction</span>${ic('chev', 18)}</button>
          <button class="row g14 rip" data-act="support" style="height:56px;text-align:left">${ic('chat', 22)}<span class="f1 s15">Centre d’aide 24/7</span>${ic('chev', 18)}</button></div>
      </div><div style="height:30px"></div>`;
    reveal(el); setTimeout(() => countUp(el), 200);
    segInit($('#langseg'), (i) => setLang(i ? 'ar' : 'fr'));
  }
  function setLang(l) {
    S.lang = l; screen.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('#tabbar button').forEach(b => $('span', b).textContent = t(b.dataset.tab));
    $('#fab span').textContent = $('#mapview').classList.contains('on') ? t('list') : t('map');
    renderExplore(); renderFavs(); renderTrips(); renderInbox();
    ['favs', 'trips', 'inbox', 'profile'].forEach(k => { const h = $(`#t-${k} h1`); if (h) h.textContent = t(k); });
    toast(l === 'ar' ? 'تم تغيير اللغة' : 'Langue : français', 'globe', screen);
  }

  /* ---------- navigation ---------- */
  let curTab = 'explore';
  function tab(k) {
    if (S.stack.length) closeAll();
    if (k === curTab) { $('#t-' + k).scrollTo({ top: 0, behavior: 'smooth' }); return; }
    curTab = k; $$('.tabpage').forEach(p => p.classList.toggle('on', p.id === 't-' + k));
    $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    $('#fab').classList.toggle('hide', k !== 'explore');
    if (k !== 'explore') $('#mapview').classList.remove('on');
    if (k === 'profile') { renderProfile(); }
    if (k === 'inbox') { const nb = $('#tabbar .nb'); nb && nb.remove(); }
    if (navigator.vibrate) navigator.vibrate(6);
  }
  function push(html, cls = '', onMount) {
    const p = document.createElement('section'); p.className = 'page push ' + cls; p.innerHTML = html;
    screen.insertBefore(p, $('#dim'));
    const prev = S.stack[S.stack.length - 1]; S.stack.push(p);
    $('#tabbar').classList.add('hide'); $('#fab').classList.add('hide');
    requestAnimationFrame(() => requestAnimationFrame(() => { p.classList.add('on'); prev && prev.classList.add('under'); }));
    onMount && onMount(p); return p;
  }
  function back() {
    const p = S.stack.pop(); if (!p) return; p.classList.remove('on');
    const prev = S.stack[S.stack.length - 1]; prev && prev.classList.remove('under');
    setTimeout(() => p.remove(), 560);
    if (!S.stack.length) { $('#tabbar').classList.remove('hide'); if (curTab === 'explore') $('#fab').classList.remove('hide'); $('#sbar').classList.remove('light'); }
  }
  function closeAll() { while (S.stack.length) back(); }
  let curSheet = null;
  function sheet(html, foot, onMount, h) {
    closeSheet(true);
    const s = document.createElement('div'); s.className = 'sheet'; if (h) s.style.height = h;
    s.innerHTML = `<div class="grab"></div><div class="sh-body">${html}</div>${foot ? `<div class="sh-foot">${foot}</div>` : ''}`;
    screen.insertBefore(s, $('.homebar')); curSheet = s; $('#dim').classList.add('on');
    requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('on')));
    /* drag to dismiss */
    let y0 = null, dy = 0; const g = $('.grab', s);
    const start = (e) => { y0 = e.clientY; s.style.transition = 'none'; };
    s.addEventListener('pointerdown', (e) => { if (e.target === g || (e.target.closest('.sh-body') && $('.sh-body', s).scrollTop <= 0 && e.target.closest('.sh-head'))) start(e); });
    g.addEventListener('pointerdown', start);
    window.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); s.style.transform = `translateY(${dy}px)`; });
    window.addEventListener('pointerup', () => { if (y0 === null) return; s.style.transition = ''; s.style.transform = ''; if (dy > 120) closeSheet(); y0 = null; dy = 0; });
    onMount && onMount(s); return s;
  }
  function closeSheet(instant) { const s = curSheet; if (!s) return; curSheet = null; s.classList.remove('on'); if (!instant) $('#dim').classList.remove('on'); setTimeout(() => s.remove(), instant ? 0 : 560); if (instant) s.remove(); }

  /* ---------- listing ---------- */
  function openListing(id, fromEl) {
    const l = D.L.find(x => x.id === id), h = host(l);
    const html = `<div class="lp-bar" id="lpbar"><button class="icon-btn" data-act="back" aria-label="Retour" style="box-shadow:none">${ic('back', 20)}</button><b class="s15">${l.short}</b><button class="icon-btn" aria-label="Partager" data-act="share" style="box-shadow:none">${ic('share', 18)}</button></div>
      <div class="lp-hero" id="lphero">${carHTML(l, { noBadge: true })}<div class="lp-top"><button class="icon-btn" data-act="back" aria-label="Retour">${ic('back', 20)}</button><div class="row g10"><button class="icon-btn" aria-label="Partager" data-act="share">${ic('share', 18)}</button></div></div></div>
      <div class="lp-body">
        <h1 class="rv" style="font-size:26px;letter-spacing:-.025em;line-height:1.15">${l.t}</h1>
        <p class="muted s14 rv" style="margin-top:8px">${l.type} · ${l.city}, Tunisie</p>
        <p class="s14 rv" style="margin-top:2px">${l.g} voyageurs · ${l.bd} chambres · ${l.bt} salle${l.bt > 1 ? 's' : ''} de bain</p>
        <div class="lp-stats rv"><div class="col"><b class="s16">${String(l.r).replace('.', ',')}</b><span class="s12">★★★★★</span></div><div class="col" style="justify-content:center"><b class="s13">${l.badge}</b><span class="muted s12">Darna</span></div><div class="col"><b class="s16" data-count="${l.n}">0</b><span class="muted s12">avis</span></div></div>
        <div class="row g12 rv" style="margin-top:20px"><span class="av" style="background:${h.av};width:50px;height:50px;font-size:18px">${h.name[0]}</span><div class="col f1"><b>Hôte : ${h.name}</b><span class="muted s13">${h.superhost ? 'Superhôte · ' : ''}CIN vérifiée · répond en ${h.resp}</span></div><button class="btn btn-l" style="height:40px;padding:0 14px;font-size:13px" data-act="hostchat" data-id="${l.id}">Contacter</button></div>
        <div class="hr" style="margin:20px 0"></div>
        <div class="col g16 rv">${[['key', 'Arrivée autonome', 'Code de la boîte à clés envoyé dans l’app'], ['shield', 'Darna Cover inclus', 'Remboursé si le logement ne correspond pas'], ['calendar', 'Annulation gratuite', 'Jusqu’à 5 jours avant l’arrivée']].map(([i, a, b]) => `<div class="row g14" style="align-items:flex-start"><span style="color:var(--blue)">${ic(i, 26)}</span><div class="col"><b class="s15">${a}</b><span class="muted s13">${b}</span></div></div>`).join('')}</div>
        <div class="hr" style="margin:20px 0"></div>
        <p class="s15 rv" style="line-height:1.6">Murs blanchis à la chaux, portes bleues cloutées et jasmin dans le patio. ${l.short} a été restaurée par des artisans locaux. Café, plage et souks à quelques minutes à pied.</p>
        <div class="hr" style="margin:20px 0"></div>
        <h3 class="s20 rv">Ce que propose ce logement</h3>
        <div class="amen rv" style="margin-top:14px">${l.am.map(a => `<div>${ic(D.AMEN[a][0], 22)}<span>${D.AMEN[a][1]}</span></div>`).join('')}</div>
        <div class="hr" style="margin:20px 0"></div>
        <h3 class="s20 rv">Où tu seras</h3><p class="muted s14" style="margin-top:4px">${l.city}, Tunisie · adresse exacte après réservation</p>
        <div class="minimap tnmap rv" id="lpmap"></div>
        <div class="hr" style="margin:20px 0"></div>
        <h3 class="s20 rv">${ic('star', 18)} ${String(l.r).replace('.', ',')} · ${l.n} avis</h3>
        <div class="col g8 rv" style="margin-top:12px">${[['Propreté', 4.9], ['Exactitude', 4.8], ['Communication', 5], ['Emplacement', 4.9]].map(([a, v]) => `<div class="row g12 s13"><span style="width:110px">${a}</span><div class="sbar2 f1" style="height:5px"><i style="background:var(--ink)" data-w="${v / 5 * 100}"></i></div><b>${String(v).replace('.', ',')}</b></div>`).join('')}</div>
        <div class="hscroll" style="padding:14px 0 6px;margin:0 -22px;padding-left:22px">${D.REVIEWS.map(r => `<div class="rev"><div class="row g10"><span class="av" style="background:var(--deep);width:36px;height:36px">${r.n[0]}</span><div class="col"><b class="s14">${r.n}</b><span class="muted s12">${r.c} · ${r.d}</span></div></div><p class="s14" style="margin-top:10px;line-height:1.5">${r.t}</p></div>`).join('')}</div>
      </div>
      <div class="lp-foot"><div class="col"><span class="s16 price"><b>${l.p} DT</b> <span class="muted">/ nuit</span></span><button class="s13 b u" style="text-align:left" data-act="dates">${dstr(S.start)} – ${dstr(S.end)}</button></div><button class="btn btn-o" data-act="book" data-id="${l.id}" style="padding:0 30px">Réserver</button></div>`;
    const startRect = fromEl && fromEl.getBoundingClientRect(); const sr = screen.getBoundingClientRect();
    const p = push(html, '', (p) => {
      carousel($('.car', p)); reveal(p); setTimeout(() => { countUp(p); $$('[data-w]', p).forEach(i => i.style.width = i.dataset.w + '%'); }, 400);
      setTimeout(() => { const m = TnMap($('#lpmap', p), { uid: 'l' + id, fitW: 120, center: [l.xy[0], l.xy[1]], labels: ['Tunis', 'Sousse', 'Sfax', 'Djerba', 'Tozeur', 'Hammamet', 'Tataouine', 'Bizerte', 'Mahdia', 'Kélibia'] }); m.setPins([{ id: l.id, x: l.xy[0], y: l.xy[1], label: '⌂ ' + l.short }], l.id); }, 120);
      p.addEventListener('scroll', () => { const y = p.scrollTop; $('#lpbar', p).classList.toggle('on', y > 300); $('#sbar').classList.toggle('light', y < 300); const img = $('.car-track', p); img.style.translate = `0 ${y * .4}px`; }, { passive: true });
      $('#sbar').classList.add('light');
    });
    if (startRect && !FX.reduce()) {
      p.style.transition = 'none'; p.style.transform = 'none'; p.style.opacity = '0';
      flip(fromEl, { left: sr.left, top: sr.top, width: sr.width, height: 380, radius: 0 }, `<img src="${l.photos[0]}" alt="">`).then(() => { p.style.transition = 'opacity .25s'; p.style.opacity = '1'; setTimeout(() => p.style.transition = '', 300); });
    }
  }

  /* ---------- sheets: search, dates, guests, filters ---------- */
  function calHTML(m0) {
    let h = '';
    for (let k = 0; k < 2; k++) {
      const m = new Date(m0.getFullYear(), m0.getMonth() + k, 1), first = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      h += `<b class="s16" style="display:block;margin:14px 0 10px">${MONTHS_L[m.getMonth()]} ${m.getFullYear()}</b><div class="cal-h">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${'<span></span>'.repeat(first)}`;
      for (let d = 1; d <= days; d++) { const dt = new Date(m.getFullYear(), m.getMonth(), d); const cls = dt < today ? 'dis' : (+dt === +S.start ? 'st ' : '') + (+dt === +S.end ? 'en ' : '') + (dt > S.start && dt < S.end ? 'in' : ''); h += `<button class="${cls}" data-day="${+dt}">${d}</button>`; }
      h += '</div>';
    }
    return h;
  }
  function datesSheet(after) {
    let picking = 'start';
    const s = sheet(`<div class="row sb" style="padding:6px 0 4px"><b class="s20">Quand ?</b><span class="chip on" id="nn">${nights(S.start, S.end)} nuits</span></div><p class="muted s13" id="dsum">${dstr(S.start)} → ${dstr(S.end)}</p><div id="calw">${calHTML(today)}</div>`,
      `<button class="b u" data-act="dclear">Effacer</button><button class="btn btn-d" data-act="dok">Valider</button>`, null, '88%');
    s.addEventListener('click', (e) => {
      const b = e.target.closest('[data-day]'); if (b) {
        const d = new Date(+b.dataset.day);
        if (picking === 'start' || d <= S.start) { S.start = d; S.end = addD(d, 1); picking = 'end'; } else { S.end = d; picking = 'start'; }
        $('#calw', s).innerHTML = calHTML(today); $('#nn', s).textContent = nights(S.start, S.end) + ' nuits'; $('#dsum', s).textContent = dstr(S.start) + ' → ' + dstr(S.end);
        if (navigator.vibrate) navigator.vibrate(5);
      }
      if (e.target.closest('[data-act=dok]')) { closeSheet(); after ? after() : refreshAfterSearch(); }
      if (e.target.closest('[data-act=dclear]')) { S.start = addD(today, 14); S.end = addD(today, 19); $('#calw', s).innerHTML = calHTML(today); }
    });
  }
  function guestsHTML() { return [['a', 'Adultes', '13 ans et plus'], ['c', 'Enfants', 'De 2 à 12 ans'], ['b', 'Bébés', 'Moins de 2 ans']].map(([k, a, b]) => `<div class="row sb" style="padding:14px 0;border-bottom:1px solid var(--line)"><div class="col"><b class="s15">${a}</b><span class="muted s13">${b}</span></div><div class="step"><button data-g="${k}" data-d="-1" aria-label="Moins">${ic('minus', 16)}</button><b>${S.guests[k]}</b><button data-g="${k}" data-d="1" aria-label="Plus">${ic('plus', 16)}</button></div></div>`).join(''); }
  function searchSheet() {
    const cities = ['Sidi Bou Saïd', 'Hammamet', 'Djerba', 'Tunis', 'Sousse', 'Tozeur', 'Tataouine', 'Mahdia', 'Kélibia', 'Nabeul', 'Aïn Draham'];
    const s = sheet(`<b class="s24" style="display:block;margin:6px 0 14px;letter-spacing:-.02em">Où ?</b>
      <div class="fld"><label for="qcity">Destination</label><input id="qcity" placeholder="Rechercher une ville, une région…" value="${S.city}" autocomplete="off"></div>
      <div class="col" id="sugg" style="margin-top:8px">${cities.map(c => `<button class="row g12 rip" data-pick="${c}" style="padding:10px 4px;text-align:left;border-radius:12px"><span style="width:44px;height:44px;border-radius:12px;background:var(--soft);display:grid;place-items:center">${ic('pin', 20)}</span><span class="col"><b class="s14">${c}</b><span class="muted s12">${D.L.filter(l => l.city === c).length} logement(s) Darna</span></span></button>`).join('')}</div>
      <div class="row sb" style="padding:16px 0;border-top:1px solid var(--line);margin-top:8px"><b>Quand</b><button class="b u" data-act="dates2" id="qd">${dstr(S.start)} – ${dstr(S.end)}</button></div>
      <b style="display:block">Voyageurs</b><div id="gw">${guestsHTML()}</div>`,
      `<button class="b u" data-act="sclear">Tout effacer</button><button class="btn btn-o" data-act="sgo">${ic('search', 18)} Rechercher</button>`, null, '90%');
    const inp = $('#qcity', s);
    inp.addEventListener('input', () => { const q = inp.value.toLowerCase(); $$('[data-pick]', s).forEach(b => b.style.display = b.dataset.pick.toLowerCase().includes(q) ? '' : 'none'); });
    s.addEventListener('click', (e) => {
      const pk = e.target.closest('[data-pick]'); if (pk) { inp.value = pk.dataset.pick; $$('[data-pick]', s).forEach(b => b.style.background = b === pk ? 'var(--soft)' : ''); }
      const g = e.target.closest('[data-g]'); if (g) { const k = g.dataset.g; S.guests[k] = Math.max(k === 'a' ? 1 : 0, Math.min(12, S.guests[k] + +g.dataset.d)); $('#gw', s).innerHTML = guestsHTML(); }
      if (e.target.closest('[data-act=dates2]')) { const c = inp.value; datesSheet(() => { searchSheet(); $('#qcity').value = c; }); }
      if (e.target.closest('[data-act=sclear]')) { inp.value = ''; S.guests = { a: 2, c: 0, b: 0 }; $('#gw', s).innerHTML = guestsHTML(); }
      if (e.target.closest('[data-act=sgo]')) { S.city = cities.find(c => c.toLowerCase() === inp.value.trim().toLowerCase()) || ''; closeSheet(); refreshAfterSearch(); }
    });
  }
  function refreshAfterSearch() {
    refreshList(); const n = filtered().length; setTimeout(() => toast(`${n} logement${n > 1 ? 's' : ''} trouvé${n > 1 ? 's' : ''}`, 'search', screen), 600);
    if (S.city) { const c = D.proj(...D.CITIES[S.city]); setTimeout(() => mapApi.flyTo(c[0], c[1], 200), 300); }
    const mt = $('.map-top .t1'); if (mt) { mt.textContent = S.city || 'Toute la Tunisie'; $('.map-top .t2').textContent = `${dstr(S.start)} – ${dstr(S.end)} · ${guestsN()} voyageurs`; }
  }
  function filtersSheet() {
    const F = S.f; const prices = D.L.map(l => l.p);
    const histo = Array.from({ length: 22 }, (_, i) => { const lo = 60 + i * 25; return 6 + prices.filter(p => p >= lo && p < lo + 25).length * 16 + (i * 7 % 13); });
    const s = sheet(`<div class="row sb" style="padding:4px 0 10px"><span style="width:20px"></span><b class="s18">Filtres</b><button aria-label="Fermer" data-act="fclose">${ic('x', 20)}</button></div>
      <b class="s18">Type de logement</b><div class="seg" id="ftype" style="margin:12px 0 22px"><i class="ind"></i>${[['all', 'Tout'], ['villa', 'Villas'], ['other', 'Dars & apparts']].map(([k, n]) => `<button class="${F.type === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>
      <b class="s18">Fourchette de prix</b><p class="muted s13" style="margin:4px 0 14px">Prix par nuit, taxe de séjour incluse</p>
      <div class="histo" id="histo">${histo.map((h, i) => `<i style="height:${h}%" data-lo="${60 + i * 25}"></i>`).join('')}</div>
      <div class="range"><div class="tr"></div><div class="fill" id="rfill"></div><input type="range" min="60" max="600" step="10" value="${F.min}" id="rmin" aria-label="Prix minimum"><input type="range" min="60" max="600" step="10" value="${F.max}" id="rmax" aria-label="Prix maximum"></div>
      <div class="row g12" style="margin:12px 0 22px"><div class="fld f1"><label>Minimum</label><b id="vmin">${F.min} DT</b></div><div class="fld f1"><label>Maximum</label><b id="vmax">${F.max}${F.max >= 600 ? '+' : ''} DT</b></div></div>
      <b class="s18">Équipements</b><div class="row g8 wrap" style="margin:12px 0 22px">${['piscine', 'mer', 'wifi', 'clim', 'parking', 'dej', 'bbq', 'hammam'].map(a => `<button class="chip ${F.am.has(a) ? 'on' : ''}" data-am="${a}">${ic(D.AMEN[a][0], 15)} ${D.AMEN[a][1]}</button>`).join('')}</div>
      <div class="row sb" style="padding:6px 0"><div class="col"><b class="s16">Réservation instantanée</b><span class="muted s13">Sans attendre l’accord de l’hôte</span></div><button class="sw ${F.instant ? 'on' : ''}" id="finst" aria-label="Réservation instantanée"></button></div>`,
      `<button class="b u" data-act="freset">Tout effacer</button><button class="btn btn-d" data-act="fgo">Afficher <span id="fcount" style="margin:0 4px">${filtered().length}</span> logements</button>`, null, '90%');
    const upd = () => {
      const a = +$('#rmin', s).value, b = +$('#rmax', s).value; F.min = Math.min(a, b); F.max = Math.max(a, b);
      $('#vmin', s).textContent = F.min + ' DT'; $('#vmax', s).textContent = F.max + (F.max >= 600 ? '+' : '') + ' DT';
      const pct = (v) => (v - 60) / 540 * 100; Object.assign($('#rfill', s).style, { left: pct(F.min) + '%', width: (pct(F.max) - pct(F.min)) + '%' });
      $$('#histo i', s).forEach(i => i.classList.toggle('in', +i.dataset.lo >= F.min - 20 && +i.dataset.lo <= F.max));
      const c = $('#fcount', s); const n = filtered().length; if (+c.textContent !== n) { c.dataset.count = n; countUp(c.parentNode); }
    };
    $('#rmin', s).oninput = upd; $('#rmax', s).oninput = upd; upd();
    segInit($('#ftype', s), (i) => { F.type = ['all', 'villa', 'other'][i]; upd(); });
    s.addEventListener('click', (e) => {
      const am = e.target.closest('[data-am]'); if (am) { const k = am.dataset.am; F.am.has(k) ? F.am.delete(k) : F.am.add(k); am.classList.toggle('on'); upd(); }
      if (e.target.closest('#finst')) { F.instant = !F.instant; $('#finst', s).classList.toggle('on', F.instant); upd(); }
      if (e.target.closest('[data-act=freset]')) { S.f = { min: 80, max: 600, type: 'all', am: new Set(), instant: false }; filtersSheet(); }
      if (e.target.closest('[data-act=fgo]')) { closeSheet(); refreshList(); }
      if (e.target.closest('[data-act=fclose]')) closeSheet();
    });
  }

  /* ---------- booking ---------- */
  function openBooking(id) {
    const l = D.L.find(x => x.id === id); let pay = 'card';
    const calc = () => { const n = nights(S.start, S.end), sub = n * l.p, disc = n >= 5 ? Math.round(sub * .08) : 0, clean = 60, serv = Math.round((sub - disc) * .06), tax = n * S.guests.a; return { n, sub, disc, clean, serv, tax, total: sub - disc + clean + serv + tax }; };
    const priceHTML = () => { const c = calc(); return `${[[`${l.p} DT × ${c.n} nuits`, c.sub], c.disc ? ['Réduction semaine (-8 %)', -c.disc] : null, ['Frais de ménage', c.clean], ['Frais de service Darna', c.serv], ['Taxe de séjour', c.tax]].filter(Boolean).map(([a, v]) => `<div class="row sb s14" style="${v < 0 ? 'color:var(--green)' : ''}"><span>${a}</span><span>${v < 0 ? '-' : ''}${fmt(Math.abs(v))} DT</span></div>`).join('')}<div class="hr"></div><div class="row sb s16"><b>Total (TND)</b><b data-count="${c.total}" data-suffix=" DT">${fmt(c.total)} DT</b></div>`; };
    const PAY = [['card', 'Carte bancaire', 'Visa · Mastercard · CIB', 'linear-gradient(135deg,#0E3B4A,#1678C9)', 'CB'], ['d17', 'D17', 'Paiement mobile La Poste', '#F2B33D', 'D17'], ['flouci', 'Flouci', 'Wallet tunisien', '#2E9E6A', 'FL'], ['x3', 'Payer en 3 fois', 'Sans frais, par carte', '#F07F2D', '3×']];
    const html = `<div class="row g12" style="padding:58px 18px 10px;position:sticky;top:0;background:var(--bg);z-index:5"><button class="icon-btn" data-act="back" aria-label="Retour">${ic('back', 20)}</button><b class="s18">Confirmer et payer</b></div>
      <div style="padding:0 18px 30px" class="col g16">
        <div class="card row g12 rv" style="padding:12px"><div style="width:96px;height:84px;border-radius:14px;overflow:hidden;flex:none"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"></div><div class="col g4"><span class="muted s12">${l.type}</span><b class="s15">${l.short}</b>${stars(l.r, l.n)}</div></div>
        <div class="card col g12 rv" style="padding:16px"><b class="s18">Ton voyage</b>
          <div class="row sb"><div class="col"><b class="s14">Dates</b><span class="muted s14" id="bdates">${dstr(S.start)} – ${dstr(S.end)}</span></div><button class="b u" data-act="bdates">Modifier</button></div>
          <div class="row sb"><div class="col"><b class="s14">Voyageurs</b><span class="muted s14" id="bguests">${guestsN()} voyageur${guestsN() > 1 ? 's' : ''}</span></div><div class="step"><button data-bg="-1" aria-label="Moins">${ic('minus', 16)}</button><b id="bgn">${S.guests.a}</b><button data-bg="1" aria-label="Plus">${ic('plus', 16)}</button></div></div></div>
        <div class="card col g10 rv" style="padding:16px" id="bprice"><b class="s18">Détail du prix</b>${priceHTML()}</div>
        <div class="col g10 rv"><b class="s18">Payer avec</b>${PAY.map(([k, a, b, bg, lg]) => `<button class="pay-opt rip ${k === pay ? 'on' : ''}" data-pay="${k}"><span class="pay-logo" style="background:${bg}">${lg}</span><span class="col"><b class="s14">${a}</b><span class="muted s12">${b}</span></span><span class="radio"></span></button>`).join('')}</div>
        <div id="cardform" class="rv">
          <div class="ccard" id="ccard"><div class="in"><div class="face"><div class="row sb"><span class="chipc"></span><b style="font-style:italic;font-size:20px">VISA</b></div><div class="num" id="cnum">•••• •••• •••• ••••</div><div class="row sb s12"><span class="col"><span style="opacity:.7">TITULAIRE</span><b id="cname" class="s14">AMINE BEN ALI</b></span><span class="col"><span style="opacity:.7">EXPIRE</span><b id="cexp" class="s14">MM/AA</b></span></div></div><div class="face back"><div style="height:40px;background:#0a1a22;margin:0 -20px"></div><div class="row" style="justify-content:flex-end"><span style="background:#fff;color:#111;padding:6px 14px;border-radius:6px;font-weight:800" id="ccvv">•••</span></div><span class="s12" style="opacity:.7">Paiement sécurisé 3-D Secure · ClicToPay</span></div></div></div>
          <div class="col g10"><div class="fld"><label for="fnum">Numéro de carte</label><input id="fnum" inputmode="numeric" maxlength="19" placeholder="4970 1234 5678 2026"></div>
          <div class="row g10"><div class="fld f1"><label for="fexp">Expiration</label><input id="fexp" maxlength="5" placeholder="08/29" inputmode="numeric"></div><div class="fld f1"><label for="fcvv">CVV</label><input id="fcvv" maxlength="3" placeholder="123" inputmode="numeric"></div></div></div></div>
        <p class="muted s12 rv" style="line-height:1.5">${ic('lock', 14)} En confirmant, tu acceptes les conditions de Darna et la politique d’annulation de l’hôte. Paiement chiffré, facture électronique envoyée par e-mail.</p>
      </div>
      <div class="lp-foot"><div class="col"><span class="muted s12">Total</span><b class="s18" id="btotal">${fmt(calc().total)} DT</b></div><button class="btn btn-o" id="paybtn" style="padding:0 26px">${ic('lock', 16)} Confirmer et payer</button></div>`;
    push(html, '', (p) => {
      reveal(p);
      const refresh = () => { $('#bprice', p).innerHTML = `<b class="s18">Détail du prix</b>${priceHTML()}`; countUp($('#bprice', p)); $('#btotal', p).textContent = fmt(calc().total) + ' DT'; $('#bdates', p).textContent = dstr(S.start) + ' – ' + dstr(S.end); $('#bguests', p).textContent = guestsN() + ' voyageurs'; $('#bgn', p).textContent = S.guests.a; };
      p.addEventListener('click', (e) => {
        const po = e.target.closest('[data-pay]'); if (po) { pay = po.dataset.pay; $$('[data-pay]', p).forEach(b => b.classList.toggle('on', b === po)); const cf = $('#cardform', p); cf.style.display = (pay === 'card' || pay === 'x3') ? '' : 'none'; }
        const bg = e.target.closest('[data-bg]'); if (bg) { S.guests.a = Math.max(1, Math.min(l.g, S.guests.a + +bg.dataset.bg)); refresh(); }
        if (e.target.closest('[data-act=bdates]')) datesSheet(refresh);
      });
      const num = $('#fnum', p), exp = $('#fexp', p), cvv = $('#fcvv', p), card = $('#ccard', p);
      num.addEventListener('input', () => { num.value = num.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); $('#cnum', p).textContent = (num.value + ' •••• •••• •••• ••••'.slice(num.value.length)).slice(0, 19); });
      exp.addEventListener('input', () => { exp.value = exp.value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2'); $('#cexp', p).textContent = exp.value || 'MM/AA'; });
      cvv.addEventListener('focus', () => card.classList.add('flipped')); cvv.addEventListener('blur', () => card.classList.remove('flipped'));
      cvv.addEventListener('input', () => { cvv.value = cvv.value.replace(/\D/g, ''); $('#ccvv', p).textContent = cvv.value.padEnd(3, '•'); });
      $('#paybtn', p).addEventListener('click', () => {
        const b = $('#paybtn', p); b.innerHTML = `<span class="spin"></span> Paiement…`; b.disabled = true;
        const isl = $('.device .island'); isl && isl.classList.add('big');
        setTimeout(() => { isl && isl.classList.remove('big'); success(l, calc()); }, 1700);
      });
    });
  }
  function success(l, c) {
    const code = 'DRN-' + (48200 + Math.floor(Math.random() * 800));
    S.trips.push({ id: l.id, start: +S.start, end: +S.end, guests: guestsN(), total: c.total, code }); store.set('trips', S.trips);
    const top = S.stack[S.stack.length - 1];
    const s = document.createElement('div'); s.className = 'success';
    s.innerHTML = `<svg class="check" viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="50"/><path d="M33 57l15 15 30-32"/></svg>
      <h1 class="s28 xb rv" style="margin-top:20px;letter-spacing:-.03em">Mabrouk ! C’est réservé</h1><p class="muted s15 rv" style="margin-top:8px;line-height:1.5">${l.short} · ${l.city}<br>${dstr(S.start)} – ${dstr(S.end)} · ${fmt(c.total)} DT</p>
      <div class="card rv" style="padding:14px 18px;margin-top:20px;display:flex;gap:12px;align-items:center"><span style="color:var(--blue)">${ic('file', 22)}</span><span class="col" style="text-align:left"><b class="s14">Code ${code}</b><span class="muted s12">Facture et instructions envoyées</span></span></div>
      <button class="btn btn-b rv" style="margin-top:28px;width:100%" data-act="gotrips">Voir mon voyage</button><button class="b u rv" style="margin-top:14px" data-act="msghost" data-id="${l.id}">Écrire à ${host(l).name}</button>`;
    top.appendChild(s); top.scrollTop = 0; top.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => { s.classList.add('on'); setTimeout(() => { reveal(s); petals(screen, 40); if (navigator.vibrate) navigator.vibrate([20, 40, 20]); }, 500); }));
    renderTrips();
  }

  /* ---------- chat ---------- */
  const REPLIES = ['Avec plaisir ! 😊', 'Bien sûr, je vous envoie ça tout de suite.', 'Mar7ba bikom, à très bientôt à Darna !', 'Oui, le petit-déjeuner tunisien est inclus chaque matin.', 'Je vous attendrai à l’entrée de la médina.'];
  function openChat(id) {
    const c = S.chats.find(x => x.id === id); c.unread = 0;
    const html = `<div class="row g12" style="padding:54px 14px 12px;border-bottom:1px solid var(--line);position:sticky;top:0;background:rgba(255,255,255,.95);backdrop-filter:blur(12px);z-index:5"><button class="icon-btn" data-act="back" aria-label="Retour" style="box-shadow:none">${ic('back', 20)}</button><span class="av" style="background:${c.av}">${c.who[0]}</span><div class="col f1"><b>${c.who}</b><span class="s12" style="color:var(--green)">● En ligne</span></div></div>
      <div class="col g10" id="msgs" style="padding:16px 14px 60px;min-height:calc(100% - 180px);background:linear-gradient(180deg,var(--bg),#f3ede2)"><span class="muted s12" style="text-align:center">Aujourd’hui</span>${c.msgs.map(([d, m]) => `<div class="bub ${d}">${m}</div>`).join('')}</div>
      <div class="row g8" style="position:sticky;bottom:0;z-index:5;padding:10px 12px 30px;background:#fff;border-top:1px solid var(--line)"><div class="row g6" id="quick" style="position:absolute;bottom:100%;left:12px;right:12px;padding-bottom:8px;overflow-x:auto">${['Merci !', 'Heure d’arrivée ?', 'Parking ?'].map(q => `<button class="chip" data-q="${q}">${q}</button>`).join('')}</div><input id="msgin" placeholder="Écris un message…" aria-label="Message" style="flex:1;height:46px;border-radius:23px;border:1.5px solid var(--line);padding:0 16px;outline:0"><button class="icon-btn" id="sendb" aria-label="Envoyer" style="background:var(--blue);color:#fff;width:46px;height:46px">${ic('send', 18)}</button></div>`;
    push(html, '', (p) => {
      const box = $('#msgs', p), inp = $('#msgin', p);
      const scroll = () => p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' });
      const send = (txt) => {
        if (!txt.trim()) return; c.msgs.push(['out', txt]); box.insertAdjacentHTML('beforeend', `<div class="bub out">${txt.replace(/</g, '&lt;')}</div>`); inp.value = ''; scroll();
        setTimeout(() => { box.insertAdjacentHTML('beforeend', `<div class="typing"><i></i><i></i><i></i></div>`); scroll(); }, 500);
        setTimeout(() => { $('.typing', box)?.remove(); const r = REPLIES[Math.floor(Math.random() * REPLIES.length)]; c.msgs.push(['in', r]); box.insertAdjacentHTML('beforeend', `<div class="bub in">${r}</div>`); scroll(); renderInbox(); }, 1900);
      };
      $('#sendb', p).onclick = () => send(inp.value); inp.onkeydown = (e) => { if (e.key === 'Enter') send(inp.value); };
      p.addEventListener('click', (e) => { const q = e.target.closest('[data-q]'); if (q) send(q.dataset.q); });
      setTimeout(scroll, 100); renderInbox();
    });
  }

  /* ---------- host mode ---------- */
  function openHost() {
    const vals = [3.1, 3.8, 4.2, 5.0, 5.8, 6.84];
    const html = `<div style="background:linear-gradient(180deg,#0E3B4A,#0B5FA5 70%,var(--bg) 70.1%);padding:54px 18px 0;color:#fff">
        <div class="row sb"><button class="icon-btn" data-act="back" aria-label="Retour" style="background:rgba(255,255,255,.15);color:#fff;box-shadow:none">${ic('back', 20)}</button><span class="badge" style="background:var(--sahara)">MODE HÔTE</span><span class="av" style="background:var(--sahara)">S</span></div>
        <p class="s14" style="opacity:.8;margin-top:18px">Sbah el khir, Selma</p><h1 class="s28 xb" style="letter-spacing:-.03em">Ton activité</h1>
        <div class="host-card rv" style="margin-top:16px;background:rgba(255,255,255,.1);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.15)">
          <span class="s13" style="opacity:.8">Revenus · ce mois</span><b style="display:block;font-size:36px;letter-spacing:-.03em" data-count="6840" data-suffix=" DT">0 DT</b><span class="s13" style="color:#9ff0c4">▲ 18 % vs le mois dernier · versement le 3</span>
          <svg class="spark-line" viewBox="0 0 300 80" style="width:100%;height:80px;margin-top:8px" aria-hidden="true"><defs><linearGradient id="hg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B33D" stop-opacity=".55"/><stop offset="1" stop-color="#F2B33D" stop-opacity="0"/></linearGradient></defs><path class="a" d="M0 62 C30 58 40 48 60 50 S100 36 120 40 160 26 180 30 220 14 240 18 280 6 300 8 V80H0Z" fill="url(#hg2)"/><path class="l" d="M0 62 C30 58 40 48 60 50 S100 36 120 40 160 26 180 30 220 14 240 18 280 6 300 8" stroke="#F2B33D" stroke-width="3" fill="none"/></svg></div></div>
      <div style="padding:16px 18px 40px" class="col g14">
        <div class="row g10">${[['Occupation', 87, ' %'], ['Note', 4.97, ''], ['Vues', 3240, '']].map(([a, v, s]) => `<div class="card col f1 rv" style="padding:14px"><span class="muted s12">${a}</span><b class="s20" data-count="${v}" data-dec="${v % 1 ? 2 : 0}" data-suffix="${s}">0</b></div>`).join('')}</div>
        <div class="card rv" style="padding:16px"><div class="row sb"><b class="s16">Revenus (k DT)</b><span class="muted s12">6 derniers mois</span></div><div class="bars" style="height:120px;margin-top:14px">${vals.map((v, i) => `<i style="height:${v / 7 * 100}%;--i:${i};${i < 5 ? 'opacity:.45' : ''}"></i>`).join('')}</div><div class="row sb muted s12" style="margin-top:6px">${['Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov'].map(m => `<span>${m}</span>`).join('')}</div></div>
        <b class="s18 rv">Aujourd’hui</b>
        ${[['Arrivée · 15:00', 'Famille Ben Salah · 3 nuits', 'var(--green)', 'key'], ['Départ · 11:00', 'Clara M. · ménage programmé', 'var(--blue)', 'route'], ['Demande en attente', 'Youssef K. · 2 nuits · 640 DT', 'var(--orange)', 'alert']].map(([a, b, c, i], k) => `<div class="card row g12 rv" style="padding:12px" ${k === 2 ? 'id="req"' : ''}><span style="width:44px;height:44px;border-radius:12px;background:color-mix(in srgb,${c} 14%,#fff);color:${c};display:grid;place-items:center">${ic(i, 20)}</span><div class="col f1"><b class="s14">${a}</b><span class="muted s13">${b}</span></div>${k === 2 ? `<button class="btn btn-b" style="height:36px;padding:0 12px;font-size:12px" data-act="accept">Accepter</button>` : ic('chev', 18)}</div>`).join('')}
        <b class="s18 rv">Mes annonces</b>
        ${D.L.filter(l => l.host === 'selma').map(l => `<div class="card row g12 rv" style="padding:10px"><div style="width:64px;height:64px;border-radius:12px;overflow:hidden;flex:none"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"></div><div class="col f1"><b class="s14">${l.short}</b><span class="muted s12">${l.p} DT / nuit · ${String(l.r).replace('.', ',')} ★</span></div><button class="sw on" data-sw aria-label="Annonce active"></button></div>`).join('')}
        <button class="btn btn-d btn-w rv">${ic('plus', 18)} Ajouter un logement</button>
      </div>`;
    push(html, '', (p) => { reveal(p); setTimeout(() => countUp(p), 300); $('#sbar').classList.add('light'); p.addEventListener('scroll', () => $('#sbar').classList.toggle('light', p.scrollTop < 200)); });
  }

  /* ---------- onboarding ---------- */
  function onboarding() {
    const SL = [['hero-door', 'Ahla bik !<br>Lqa <span style="color:var(--sahara)">darek</span> fi Tounes.', 'Dars, villas, houchs et ksour vérifiés, de Bizerte à Tataouine.'], ['villa-pool', 'Réserve en <span style="color:var(--sahara)">dinars</span>,<br>en 3 touches.', 'Carte, D17, Flouci ou paiement en 3 fois sans frais.'], ['ksar-flag', 'Toute la Tunisie<br>sur <span style="color:var(--sahara)">une carte</span>.', 'Les prix en direct, du nord au Sahara.']];
    let i = 0;
    const o = document.createElement('div'); o.className = 'onb';
    o.innerHTML = `<div class="onb-bg"></div><div class="stack">${SL.map((s, k) => `<div class="ph ph${k}"><img src="img/${s[0]}.jpg" alt=""></div>`).join('')}<div class="pill p1">${ic('star', 14)} 4,97 · Dar Yasmine</div><div class="pill p2">${ic('shield', 14)} Dar certifiée</div><div class="pill p3">${ic('pin', 14)} Sidi Bou Saïd</div></div>
      <div class="row sb" style="position:absolute;top:58px;left:24px;right:24px;color:#fff;z-index:2"><span class="row g8">${logo(34, true)}<span class="wm" style="color:#fff;font-size:22px">darna<i>.</i></span></span><button class="s14 b" data-o="skip" style="color:#fff;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.14);backdrop-filter:blur(8px)">Passer</button></div>
      <div class="ct"><div class="dots">${SL.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div><div class="txt"></div>
      <button class="btn btn-o btn-w" data-o="next" style="height:56px;font-size:16px">Continuer</button>
      <div class="row g10"><button class="btn f1" data-o="skip" style="background:rgba(255,255,255,.14);color:#fff;backdrop-filter:blur(8px)">${ic('phone', 18)} Téléphone</button><button class="btn f1" data-o="skip" style="background:#fff;color:var(--ink)"><b style="color:#4285F4">G</b> Google</button></div></div>`;
    screen.appendChild(o);
    const show = () => { o.dataset.i = i; $$('.dots i', o).forEach((s, k) => s.classList.toggle('on', k === i)); $('.txt', o).innerHTML = `<h1>${SL[i][1]}</h1><p class="s16" style="opacity:.85;line-height:1.5;margin-top:12px;animation-delay:.15s">${SL[i][2]}</p>`; $('[data-o=next]', o).textContent = i === SL.length - 1 ? 'Commencer' : 'Continuer'; };
    const done = () => { S.onboarded = true; store.set('onb', true); o.classList.add('out'); setTimeout(() => o.remove(), 800); setTimeout(() => toast('Mar7ba bik fi Darna !', 'sparkle', screen), 500); };
    o.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b) return; if (b.dataset.o === 'skip') return done(); i < SL.length - 1 ? (i++, show()) : done(); });
    let x0 = null; o.addEventListener('pointerdown', e => x0 = e.clientX); o.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; if (dx < -50 && i < SL.length - 1) { i++; show(); } if (dx > 50 && i > 0) { i--; show(); } x0 = null; });
    show(); $('#sbar').classList.add('light'); const ob = new MutationObserver(() => { if (!o.isConnected) { $('#sbar').classList.remove('light'); ob.disconnect(); } }); ob.observe(screen, { childList: true });
  }

  /* ---------- events ---------- */
  function bind() {
    screen.addEventListener('click', (e) => {
      const fav = e.target.closest('[data-fav]');
      if (fav) { e.stopPropagation(); const id = +fav.dataset.fav; const on = !S.favs.has(id); on ? S.favs.add(id) : S.favs.delete(id); store.set('favs', [...S.favs]); $$(`[data-fav="${id}"]`, screen).forEach(h => h.classList.toggle('on', on)); if (on) { burst(fav); toast('Ajouté aux favoris', 'heart', screen); } renderFavs(); return; }
      const tb = e.target.closest('[data-tab]'); if (tb) return tab(tb.dataset.tab);
      const cat = e.target.closest('[data-cat]'); if (cat) { S.cat = cat.dataset.cat; $$('.cat', screen).forEach(c => c.classList.toggle('on', c === cat)); moveUline(); cat.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' }); setTimeout(refreshList, 250); return; }
      const dest = e.target.closest('[data-city]'); if (dest) { S.city = dest.dataset.city; refreshAfterSearch(); return; }
      const op = e.target.closest('[data-open]'); if (op && !e.target.closest('.car[data-dragged]')) { const id = +op.dataset.open; openListing(id, $('.car', op) || $('img', op)?.parentNode || op); return; }
      const ch = e.target.closest('[data-chat]'); if (ch) return openChat(ch.dataset.chat);
      const a = e.target.closest('[data-act]'); if (!a) return; const act = a.dataset.act;
      ({
        back, search: searchSheet, filters: (e2) => filtersSheet(), dates: () => datesSheet(), clearcity: () => { S.city = ''; refreshList(); }, reset: () => { S.city = ''; S.cat = 'all'; S.f = { min: 80, max: 600, type: 'all', am: new Set(), instant: false }; refreshList(); },
        book: () => openBooking(+a.dataset.id), share: () => toast('Lien copié', 'share', screen), hostmode: openHost, notif: () => toast('Aucune nouvelle notification', 'bell', screen),
        hostchat: () => openChat(D.L.find(l => l.id === +a.dataset.id).host === 'selma' ? 'selma' : 'karim'), msghost: () => { closeAll(); setTimeout(() => { tab('inbox'); openChat('selma'); }, 600); },
        gotrips: () => { closeAll(); setTimeout(() => tab('trips'), 350); }, support: () => openChat('darna'),
        replay: () => { S.onboarded = false; window.DarnaIntro ? window.DarnaIntro(() => onboarding()) : onboarding(); },
        ai: () => aiSheet(), zin: () => $('#appmap').zoomBy(.7), zout: () => $('#appmap').zoomBy(1.4), recenter: () => mapApi.flyTo(345, 455, 470),
        accept: () => { const r = $('#req'); r.style.transition = 'all .5s var(--ease)'; r.style.transform = 'translateX(110%)'; r.style.opacity = 0; setTimeout(() => r.remove(), 500); petals(screen, 20); toast('Réservation acceptée', 'check', screen); },
        checkin: () => toast('Code boîte à clés : 4 8 2 1', 'key', screen), route: () => toast('Itinéraire ouvert dans Maps', 'route', screen)
      }[act] || (() => { }))(e);
      const sw = e.target.closest('[data-sw]'); if (sw) sw.classList.toggle('on');
    });
    $('#dim').addEventListener('click', () => closeSheet());
    $('#fab').addEventListener('click', () => {
      const mv = $('#mapview'), on = !mv.classList.contains('on'); mv.classList.toggle('on', on);
      $('#fab').innerHTML = on ? `${ic('list', 18)} <span>${t('list')}</span>` : `${ic('map', 18)} <span>${t('map')}</span>`;
      if (on) { updatePins(); $('#mapcard').classList.remove('on'); }
    });
    $('#appmap').addEventListener('click', (e) => { if (!e.target.closest('.mpin')) $('#mapcard').classList.remove('on'); });
    /* swipe back from left edge */
    let sx = null; screen.addEventListener('pointerdown', (e) => { const r = screen.getBoundingClientRect(); if (S.stack.length && e.clientX - r.left < 24) sx = e.clientX; });
    screen.addEventListener('pointerup', (e) => { if (sx !== null && e.clientX - sx > 80) back(); sx = null; });
  }
  function aiSheet() {
    const s = sheet(`<div class="row g10" style="padding:6px 0 12px"><span class="av" style="background:linear-gradient(135deg,var(--blue2),var(--deep))">${ic('sparkle', 20)}</span><div class="col"><b class="s18">Darna AI</b><span class="muted s12">Ton planificateur de voyage</span></div></div>
      <div class="col g10" id="aimsgs"><div class="bub in">Ahla ! Dis-moi ton envie : mer, désert, médina ? Ton budget et tes dates ?</div></div>
      <div class="row g6 wrap" style="margin-top:12px">${['Weekend romantique, mer, 600 DT', 'Famille, piscine, 1 semaine', 'Aventure Sahara 3 jours'].map(q => `<button class="chip" data-aiq="${q}">${q}</button>`).join('')}</div>`, null, null, '70%');
    s.addEventListener('click', (e) => {
      const q = e.target.closest('[data-aiq]'); if (!q) return; const box = $('#aimsgs', s);
      box.insertAdjacentHTML('beforeend', `<div class="bub out">${q.dataset.aiq}</div><div class="typing"><i></i><i></i><i></i></div>`);
      const pick = /Sahara/.test(q.dataset.aiq) ? [7, 8] : /piscine/.test(q.dataset.aiq) ? [2, 5] : [1, 4];
      setTimeout(() => { $('.typing', box).remove(); box.insertAdjacentHTML('beforeend', `<div class="bub in">Voici ma sélection pour toi :</div>${pick.map(id => { const l = D.L.find(x => x.id === id); return `<div class="card row g10 rip" data-open="${id}" style="padding:8px;animation:bubIn .5s var(--spring);cursor:pointer"><div style="width:64px;height:64px;border-radius:12px;overflow:hidden"><img src="${l.photos[0]}" alt="" style="width:100%;height:100%;object-fit:cover"></div><div class="col f1"><b class="s14">${l.short}</b><span class="muted s12">${l.city} · ${l.p} DT / nuit</span></div>${ic('chev', 18)}</div>`; }).join('')}`); $('.sh-body', s).scrollTo({ top: 9999, behavior: 'smooth' }); }, 1500);
    });
    s.addEventListener('click', (e) => { if (e.target.closest('[data-open]')) closeSheet(); });
  }

  window.DarnaApp = { mount(el) { screen = el; shell(); } };
})();
