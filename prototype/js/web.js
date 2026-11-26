/* Darna — website prototype */
(function () {
  const { ic, logo, wm, $, $$, fmt, countUp, reveal, burst, petals, toast, carousel, TnMap } = FX;
  const D = DATA;
  let root, page = 'home', q = { city: '', cat: 'all' }, mapApi;
  const favs = new Set([1]);

  const stars = (r) => `<span class="row g4 s14">${ic('star', 13)}${String(r.toFixed(2)).replace('.', ',')}</span>`;
  const card = (l, i) => `<article class="lc rv" data-wopen="${l.id}" data-hover="${l.id}" style="--d:${(i % 6) * 70}ms;cursor:pointer"><div class="car"><span class="badge">${l.badge}</span><button class="heart ${favs.has(l.id) ? 'on' : ''}" data-wfav="${l.id}" aria-label="Favori">${ic('heart', 24)}</button><div class="car-track">${l.photos.map(p => `<img src="${p}" alt="${l.short}" loading="lazy" draggable="false">`).join('')}</div><div class="car-dots">${l.photos.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div><button class="car-nav" data-dir="-1" aria-label="Précédente">${ic('back', 16)}</button><button class="car-nav" data-dir="1" aria-label="Suivante">${ic('chev', 16)}</button></div>
    <div class="col g4" style="padding-top:10px"><div class="row sb"><b class="s15">${l.city}, Tunisie</b>${stars(l.r)}</div><span class="muted s14">${l.short} · ${l.type}</span><span class="s15"><b>${l.p} DT</b> <span class="muted">nuit</span></span></div></article>`;
  const list = () => D.L.filter(l => (q.cat === 'all' || l.cat.includes(q.cat)) && (!q.city || l.city === q.city));

  function nav() {
    return `<header class="wnav" id="wnav"><button class="row g10" data-wgo="home" aria-label="Accueil Darna">${logo(40)}<span class="wm" style="font-size:28px">darna<i>.</i></span></button>
      <nav class="links">${[['home', 'Logements'], ['search', 'Carte'], ['exp', 'Expériences'], ['host', 'Devenir hôte']].map(([k, n]) => `<button data-wgo="${k}" class="${page === k ? 'on' : ''}">${n}</button>`).join('')}</nav>
      <div class="row g12 s14 b"><button class="row g6">${ic('globe', 18)} FR · TND</button><button class="row g10 rip" style="border:1px solid var(--line);border-radius:30px;padding:5px 5px 5px 14px">${ic('menu', 18)}<span class="av" style="width:32px;height:32px;font-size:13px;background:linear-gradient(135deg,var(--blue2),var(--deep))">A</span></button></div></header>`;
  }
  const cats = () => `<div class="wcats">${D.CATS.map(([k, i, n]) => `<button class="cat ${q.cat === k ? 'on' : ''}" data-wcat="${k}" style="border-bottom:2px solid ${q.cat === k ? 'var(--ink)' : 'transparent'};border-radius:0">${ic(i, 26)}<span>${n}</span></button>`).join('')}</div>`;
  const foot = () => `<footer class="wfoot"><div class="row sb wrap g32" style="align-items:flex-start"><div class="col g12" style="max-width:320px"><div class="row g10">${logo(36, true)}<span class="wm" style="color:#fff;font-size:26px">darna<i>.</i></span></div><p class="s14" style="line-height:1.6">La plateforme tunisienne de location courte durée. Logements vérifiés, paiement en dinars, assistance 24/7.</p></div>${[['Assistance', ['Centre d’aide', 'Darna Cover', 'Annulations', 'Signaler un problème']], ['Hôtes', ['Mettre sa dar sur Darna', 'Assurance hôte', 'Ressources', 'Communauté']], ['Darna', ['À propos', 'Carrières', 'Presse', 'Conditions']]].map(([a, b]) => `<div class="col g10"><b style="color:#fff">${a}</b>${b.map(x => `<span class="s14">${x}</span>`).join('')}</div>`).join('')}</div><div class="hr" style="background:#1d4152;margin:28px 0 18px"></div><span class="s13">© 2027 Darna SARL · Tunis · Prototype de démonstration</span></footer>`;

  function home() {
    const L = list();
    return `${nav()}<section class="whero"><div class="bg" style="background-image:url(img/hero-door.jpg)"></div><div class="shade"></div>
      <div class="hcol"><div class="hc hc1"><img src="img/sidi-house.jpg" alt="Maison à Sidi Bou Saïd"></div><div class="hc hc2"><img src="img/villa-pool.jpg" alt="Villa avec piscine à Hammamet"></div><div class="hc hc3"><img src="img/medina-patio.jpg" alt="Patio dans la médina de Tunis"></div>
        <div class="hpill hp1">${ic('star', 14)} 4,97 · Dar Yasmine</div><div class="hpill hp2"><span class="av" style="width:28px;height:28px;font-size:12px;background:var(--sahara)">S</span><span class="col"><b class="s13">Selma a accepté</b><span class="muted s12">12 – 17 juil. · 3 voyageurs</span></span>${ic('check', 16)}</div></div>
      <div class="ct"><span class="badge" style="background:rgba(255,255,255,.18);color:#fff;animation:fadeUp .8s var(--ease) .2s both">${ic('sparkle', 13)} Nouveau · Darna AI planifie ton voyage</span>
        <h1 style="margin-top:18px">${['Ta', 'prochaine', 'escapade'].map((w, i) => `<span class="w"><span style="animation-delay:${.25 + i * .12}s">${w}</span></span> `).join('')}<br><span class="w"><span style="animation-delay:.65s;color:var(--sahara)">en Tunisie.</span></span></h1>
        <p class="s18" style="margin-top:18px;opacity:.92;line-height:1.5;max-width:520px;animation:fadeUp .8s var(--ease) .8s both">Dars, villas et houchs vérifiés, de Tabarka à Tataouine. Paie en dinars par carte, D17 ou Flouci.</p>
        <div class="row g24" style="margin-top:26px;animation:fadeUp .8s var(--ease) 1s both">${[[12486, 'logements'], [4.9, 'note moyenne', 1], [24, 'gouvernorats']].map(([v, l, d]) => `<div class="col"><b class="s28" data-count="${v}" data-dec="${d ? 1 : 0}">0</b><span class="s13" style="opacity:.8">${l}</span></div>`).join('')}</div></div>
      <form class="wsearch" id="wsearch"><div class="seg2"><label for="wcity">Destination</label><select id="wcity"><option value="">Toute la Tunisie</option>${['Sidi Bou Saïd', 'Hammamet', 'Djerba', 'Tunis', 'Sousse', 'Tozeur', 'Tataouine', 'Nabeul', 'Mahdia', 'Kélibia'].map(c => `<option ${q.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="seg2"><label for="win">Arrivée</label><input id="win" type="date"></div><div class="seg2"><label for="wout">Départ</label><input id="wout" type="date"></div><div class="seg2"><label for="wg">Voyageurs</label><select id="wg"><option>2 voyageurs</option><option>1 voyageur</option><option>4 voyageurs</option><option>6 voyageurs</option></select></div><button class="btn btn-o" style="border-radius:30px;height:56px;padding:0 26px">${ic('search', 18)} Rechercher</button></form></section>
      ${cats()}
      <section class="wsec"><div class="row sb" style="margin-bottom:20px"><h2 class="s28 xb rv" style="letter-spacing:-.025em">${q.city ? 'Logements à ' + q.city : 'Nos coups de cœur en Tunisie'}</h2><button class="chip" data-wgo="search">${ic('map', 15)} Voir sur la carte</button></div>
        <div class="wgrid" id="wgrid">${L.map(card).join('')}</div></section>
      <section class="wsec" id="exp"><div class="row g24 wrap" style="align-items:stretch">
        <div class="rv" style="flex:1.3 1 420px;min-height:420px;border-radius:28px;overflow:hidden;position:relative"><div class="tnmap" id="hmap" style="position:absolute;inset:0"></div>
          <div class="card col g10" style="position:absolute;left:22px;top:22px;padding:20px;max-width:300px;z-index:3"><b class="s20">Toute la Tunisie sur une carte</b><span class="muted s14">Prix en direct, zones les plus demandées selon la saison, de la côte au Sahara.</span><button class="btn btn-b" style="height:44px;align-self:flex-start" data-wgo="search">${ic('map', 16)} Ouvrir la carte</button></div></div>
        <div class="col g24" style="flex:1 1 360px">
          <div class="rv" style="flex:1;border-radius:28px;overflow:hidden;position:relative;min-height:220px;color:#fff"><img src="img/ksar-flag.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,32,48,.85),rgba(8,32,48,.1))"></div><div class="col g8" style="position:absolute;left:22px;bottom:22px;right:22px"><span class="badge" style="background:var(--sahara);align-self:flex-start">Expériences</span><b class="s24" style="letter-spacing:-.02em">Une nuit dans un ksar à Tataouine</b><span class="s14" style="opacity:.85">Ghorfas, ciel étoilé et pain tabouna. Dès 120 DT.</span></div></div>
          <div class="rv" id="host" style="flex:1;border-radius:28px;padding:26px;background:linear-gradient(130deg,var(--deep),var(--blue));color:#fff;position:relative;overflow:hidden"><b class="s24" style="letter-spacing:-.02em;display:block;max-width:330px">Ta dar peut te rapporter jusqu’à <span style="color:var(--sahara)" data-count="4500" data-suffix=" DT">0 DT</span> / mois</b><p class="s14" style="opacity:.85;margin:10px 0 18px;max-width:320px">Inscription gratuite, versements en dinars sous 24 h, assurance hôte incluse.</p><button class="btn btn-o" data-wact="hostsim">Estimer mes revenus</button><img src="img/medina-patio.jpg" alt="" style="position:absolute;right:-30px;bottom:-30px;width:180px;height:180px;border-radius:50%;object-fit:cover;border:6px solid rgba(255,255,255,.15)"></div>
        </div></div></section>
      <section class="wsec"><div class="row g20 wrap">${[['shield', 'Logements vérifiés', 'Chaque annonce est contrôlée par nos équipes'], ['users', 'Hôtes de confiance', 'Identité vérifiée par CIN ou passeport'], ['lock', 'Paiement sécurisé', 'Carte, D17, Flouci, 3 fois sans frais'], ['chat', 'Assistance 7j/7', 'En arabe, français et anglais']].map(([i, a, b], k) => `<div class="card row g14 rv" style="flex:1 1 240px;padding:20px;--d:${k * 80}ms"><span style="width:48px;height:48px;border-radius:14px;background:var(--bluesoft);color:var(--blue);display:grid;place-items:center">${ic(i, 24)}</span><div class="col"><b class="s15">${a}</b><span class="muted s13">${b}</span></div></div>`).join('')}</div></section>
      ${foot()}`;
  }
  function search() {
    const L = list();
    return `${nav()}<div class="row g8 wrap" style="padding:12px clamp(16px,3vw,32px);border-bottom:1px solid var(--line);background:#fff">${['Prix', 'Type de logement', 'Réservation instantanée', 'Piscine', 'Vue mer', 'Superhôte'].map((t, i) => `<button class="chip" data-wtog>${t}</button>`).join('')}<select class="chip" id="scity" aria-label="Destination" style="margin-left:auto"><option value="">Toute la Tunisie</option>${Object.keys(D.CITIES).filter(c => D.L.some(l => l.city === c)).map(c => `<option ${q.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="wsplit"><div class="list"><b class="s15" style="display:block;margin-bottom:16px">${L.length} logements · ${q.city || 'Toute la Tunisie'}</b><div class="wgrid">${L.map(card).join('')}</div></div>
      <div class="wmap"><div class="tnmap" id="smap" style="position:absolute;inset:0"></div><span class="chip" style="position:absolute;top:16px;left:50%;transform:translateX(-50%);box-shadow:var(--sh1);z-index:3">${ic('check', 14)} Rechercher quand je déplace la carte</span>
        <div class="col g8" style="position:absolute;right:16px;top:16px;z-index:3"><button class="icon-btn map-ui" data-wact="zin" aria-label="Zoom avant">${ic('plus', 18)}</button><button class="icon-btn map-ui" data-wact="zout" aria-label="Zoom arrière">${ic('minus', 18)}</button></div><div id="spop" style="position:absolute;left:16px;bottom:16px;width:300px;z-index:4;transform:translateY(130%);transition:transform .5s var(--spring)"></div></div></div>`;
  }
  function detail(id) {
    const l = D.L.find(x => x.id === id), h = D.HOSTS[l.host];
    return `${nav()}<div class="wdetail">
      <div class="row sb wrap g12" style="margin-bottom:18px"><h1 class="s28 xb rv" style="letter-spacing:-.025em">${l.t}</h1><div class="row g16 s14 b"><button class="row g6 u" data-wact="share">${ic('share', 16)} Partager</button><button class="row g6 u" data-wfav="${l.id}">${ic('heart', 16)} Enregistrer</button></div></div>
      <div class="wgal rv">${[...l.photos, ...D.L[(id) % 12].photos].slice(0, 5).map(p => `<div><img src="${p}" alt=""></div>`).join('')}</div>
      <div class="row g32 wdet-row" style="margin-top:32px;align-items:flex-start">
        <div class="col g20 f1">
          <div class="col g4 rv"><h2 class="s24 xb">${l.type} · ${l.city}, Tunisie</h2><span class="s16">${l.g} voyageurs · ${l.bd} chambres · ${l.bt} salle(s) de bain</span><span class="row g6 s15 b" style="margin-top:6px">${ic('star', 15)} ${String(l.r).replace('.', ',')} · <span class="u">${l.n} avis</span></span></div>
          <div class="card row g16 rv" style="padding:18px;box-shadow:none;border:1px solid var(--line)"><span class="av" style="background:${h.av};width:54px;height:54px;font-size:20px">${h.name[0]}</span><div class="col f1"><b class="s16">Hôte : ${h.name}</b><span class="muted s14">${h.superhost ? 'Superhôte · ' : ''}hôte depuis ${h.since} · parle ${h.langs}</span></div><button class="btn btn-l" data-wact="contact">Contacter</button></div>
          <p class="s16 rv" style="line-height:1.7;max-width:720px">Murs blanchis à la chaux, portes bleues cloutées et jasmin dans le patio : ${l.short} a été restaurée par des artisans locaux. Terrasse panoramique, cuisine équipée, et tout à quelques minutes à pied.</p>
          <div class="hr"></div><b class="s20 rv">Ce que propose ce logement</b>
          <div class="amen rv" style="max-width:640px">${l.am.map(a => `<div class="s15">${ic(D.AMEN[a][0], 24)}<span>${D.AMEN[a][1]}</span></div>`).join('')}</div>
          <div class="hr"></div><b class="s20 rv">Où tu seras</b><div class="rv" style="height:340px;border-radius:24px;overflow:hidden;position:relative"><div class="tnmap" id="dmap" style="position:absolute;inset:0"></div></div>
          <div class="hr"></div><b class="s20 rv">${ic('star', 18)} ${String(l.r).replace('.', ',')} · ${l.n} avis</b>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px">${D.REVIEWS.map(r => `<div class="col g10 rv"><div class="row g10"><span class="av" style="background:var(--deep)">${r.n[0]}</span><div class="col"><b>${r.n}</b><span class="muted s13">${r.c} · ${r.d}</span></div></div><p class="s15" style="line-height:1.55">${r.t}</p></div>`).join('')}</div>
        </div>
        <aside class="wbook rv" id="wbook"><div class="row sb"><span class="s24"><b>${l.p} DT</b> <span class="muted s16">nuit</span></span>${stars(l.r)}</div>
          <div style="border:1px solid #c9c1b1;border-radius:14px;overflow:hidden;margin:16px 0"><div class="row"><label class="col f1" style="padding:10px 14px;border-right:1px solid #c9c1b1"><b class="s12">ARRIVÉE</b><input type="date" id="bin" style="border:0;outline:0;font-size:14px"></label><label class="col f1" style="padding:10px 14px"><b class="s12">DÉPART</b><input type="date" id="bout" style="border:0;outline:0;font-size:14px"></label></div><label class="col" style="padding:10px 14px;border-top:1px solid #c9c1b1"><b class="s12">VOYAGEURS</b><select id="bg" style="border:0;outline:0;font-size:14px;background:none">${Array.from({ length: l.g }, (_, i) => `<option value="${i + 1}" ${i === 1 ? 'selected' : ''}>${i + 1} voyageur${i ? 's' : ''}</option>`).join('')}</select></label></div>
          <button class="btn btn-o btn-w" data-wact="book" data-id="${l.id}" style="height:54px;font-size:16px">Réserver</button><p class="muted s13" style="text-align:center;margin:10px 0 14px">Aucun montant débité pour le moment</p>
          <div class="col g10" id="wprice"></div>
          <div class="row g10" style="padding:12px;background:var(--bluesoft);border-radius:12px;margin-top:14px;color:var(--blue)">${ic('shield', 22)}<span class="s13" style="color:var(--ink)">Darna Cover : remboursé si le logement ne correspond pas à l’annonce.</span></div></aside>
      </div></div>${foot()}`;
  }

  function render(p, id) {
    page = p; const scrollTop = root.scrollTop;
    root.innerHTML = p === 'detail' ? detail(id) : p === 'search' ? search() : home();
    root.scrollTo({ top: 0 }); root.classList.remove('wfade'); void root.offsetWidth; root.classList.add('wfade');
    $$('.car', root).forEach(carousel); reveal(root); countUp($('.whero', root) || root);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); } })); $$('#host', root).forEach(x => io.observe(x));
    if (p === 'home') { const m = TnMap($('#hmap', root), { uid: 'wh', fitW: 560, center: [390, 330], heat: [{ c: 'Hammamet', r: 34 }, { c: 'Tunis', r: 30 }, { c: 'Sousse', r: 26 }, { c: 'Djerba', r: 30 }, { c: 'Tozeur', r: 18 }, { c: 'Tabarka', r: 14 }] }); m.setPins(D.L.slice(0, 8).map(l => ({ id: l.id, x: l.xy[0], y: l.xy[1], label: l.p + ' DT' })), 1); }
    if (p === 'search') {
      const L = list(); mapApi = TnMap($('#smap', root), { uid: 'ws', fitW: 430, center: [380, 450], onPin: (pid) => pop(pid) });
      mapApi.setPins(L.map(l => ({ id: l.id, x: l.xy[0], y: l.xy[1], label: l.p + ' DT' })));
      if (q.city) { const c = D.proj(...D.CITIES[q.city]); setTimeout(() => mapApi.flyTo(c[0], c[1], 220), 400); }
      $('#scity', root).onchange = (e) => { q.city = e.target.value; render('search'); };
    }
    if (p === 'detail') {
      const l = D.L.find(x => x.id === id); const m = TnMap($('#dmap', root), { uid: 'wd', fitW: 160, center: l.xy }); m.setPins([{ id: l.id, x: l.xy[0], y: l.xy[1], label: '⌂ ' + l.short }], l.id);
      const d0 = new Date(); d0.setDate(d0.getDate() + 14); const d1 = new Date(d0); d1.setDate(d1.getDate() + 5); const iso = d => d.toISOString().slice(0, 10);
      $('#bin', root).value = iso(d0); $('#bout', root).value = iso(d1);
      const upd = () => { const n = Math.max(1, Math.round((new Date($('#bout', root).value) - new Date($('#bin', root).value)) / 864e5)) || 1; const sub = n * l.p, disc = n >= 5 ? Math.round(sub * .08) : 0, serv = Math.round((sub - disc) * .06), tot = sub - disc + 60 + serv + n * +$('#bg', root).value; $('#wprice', root).innerHTML = [[`${l.p} DT × ${n} nuits`, sub], disc ? ['Réduction semaine', -disc] : 0, ['Frais de ménage', 60], ['Frais de service', serv], ['Taxe de séjour', n * +$('#bg', root).value]].filter(Boolean).map(([a, v]) => `<div class="row sb s15"><span class="u">${a}</span><span>${v < 0 ? '-' : ''}${fmt(Math.abs(v))} DT</span></div>`).join('') + `<div class="hr"></div><div class="row sb s16"><b>Total</b><b>${fmt(tot)} DT</b></div>`; root._tot = tot; root._n = n; };
      ['bin', 'bout', 'bg'].forEach(k => $('#' + k, root).onchange = upd); upd();
    }
    const nv = $('#wnav', root); root.onscroll = () => nv && nv.classList.toggle('stuck', root.scrollTop > 10);
    const f = $('#wsearch', root); if (f) f.onsubmit = (e) => { e.preventDefault(); q.city = $('#wcity', root).value; render('search'); };
  }
  function pop(id) {
    const l = D.L.find(x => x.id === id), el = $('#spop', root);
    el.innerHTML = `<div class="card rip" data-wopen="${l.id}" style="overflow:hidden;cursor:pointer;box-shadow:var(--sh2)"><img src="${l.photos[0]}" alt="" style="height:150px;width:100%;object-fit:cover"><div style="padding:12px" class="col g4"><div class="row sb"><b class="s14">${l.short} · ${l.city}</b>${stars(l.r)}</div><span class="s14"><b>${l.p} DT</b> <span class="muted">nuit</span></span></div></div>`;
    el.style.transform = 'translateY(130%)'; requestAnimationFrame(() => requestAnimationFrame(() => el.style.transform = 'none'));
  }
  function modal(html) {
    let m = $('#wmodal'); if (!m) { m = document.createElement('div'); m.id = 'wmodal'; m.className = 'modal'; document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.classList.remove('on'); }); }
    m.innerHTML = `<div class="box">${html}</div>`; requestAnimationFrame(() => m.classList.add('on')); return m;
  }

  function bind() {
    root.addEventListener('click', (e) => {
      const fv = e.target.closest('[data-wfav]'); if (fv) { e.stopPropagation(); const id = +fv.dataset.wfav; favs.has(id) ? favs.delete(id) : (favs.add(id), burst(fv)); fv.classList.toggle('on', favs.has(id)); return; }
      const go = e.target.closest('[data-wgo]'); if (go) { const k = go.dataset.wgo; if (k === 'exp' || k === 'host') { if (page !== 'home') render('home'); setTimeout(() => $('#' + k, root)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); return; } return render(k); }
      const ct = e.target.closest('[data-wcat]'); if (ct) { q.cat = ct.dataset.wcat; const y = root.scrollTop; render(page === 'search' ? 'search' : 'home'); root.scrollTop = y; return; }
      const op = e.target.closest('[data-wopen]'); if (op && !e.target.closest('.car[data-dragged]') && !e.target.closest('.car-nav')) return render('detail', +op.dataset.wopen);
      const tg = e.target.closest('[data-wtog]'); if (tg) tg.classList.toggle('on');
      const a = e.target.closest('[data-wact]'); if (!a) return;
      const act = a.dataset.wact;
      if (act === 'zin') $('#smap', root).zoomBy(.7); if (act === 'zout') $('#smap', root).zoomBy(1.4);
      if (act === 'share') toast('Lien copié dans le presse-papiers', 'share');
      if (act === 'contact') toast('Message envoyé à l’hôte', 'chat');
      if (act === 'hostsim') { const m = modal(`<span class="av" style="margin:0 auto 14px;width:60px;height:60px;background:var(--sahara)">${ic('cash', 28)}</span><b class="s24">Estimation de revenus</b><p class="muted s14" style="margin:8px 0 18px">Dar de 3 chambres à Sidi Bou Saïd, 20 nuits / mois</p><b style="font-size:44px;letter-spacing:-.03em;color:var(--blue)" data-count="5200" data-suffix=" DT">0</b><p class="muted s13">par mois en moyenne</p><button class="btn btn-o btn-w" style="margin-top:22px" data-close>Commencer gratuitement</button>`); countUp(m); }
      if (act === 'book') { const l = D.L.find(x => x.id === +a.dataset.id); a.innerHTML = '<span class="spin"></span> Réservation…'; setTimeout(() => { a.innerHTML = 'Réserver'; const m = modal(`<svg class="check" viewBox="0 0 110 110" style="margin:0 auto" aria-hidden="true"><circle cx="55" cy="55" r="50" style="animation:dr .7s var(--ease) .2s forwards"/><path d="M33 57l15 15 30-32" style="animation:dr .45s var(--ease) .8s forwards"/></svg><b class="s24" style="display:block;margin-top:16px">Mabrouk, c’est réservé !</b><p class="muted s15" style="margin:8px 0 6px">${l.short} · ${root._n} nuits · ${fmt(root._tot)} DT</p><p class="muted s13">Confirmation envoyée par e-mail et dans l’app Darna.</p><button class="btn btn-b btn-w" style="margin-top:22px" data-close>Parfait</button>`); petals(m.querySelector('.box'), 30); }, 1200); }
    });
    root.addEventListener('mouseover', (e) => { const h = e.target.closest('[data-hover]'); if (h && mapApi && page === 'search') mapApi.highlight(+h.dataset.hover); });
    root.addEventListener('mouseleave', () => mapApi && mapApi.highlight(null));
  }
  window.DarnaWeb = { mount(el) { root = el; bind(); render('home'); } };
})();
