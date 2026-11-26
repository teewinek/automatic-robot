/* Darna — website. Shares the Store with app.html and admin.html. */
(function () {
  const { ic, logo, $, $$, fmt, countUp, reveal, burst, petals, toast, live, carousel, TnMap, esc, dshort } = FX;
  const St = Store, S = () => St.s;
  let root, mapApi, banClosed = false;
  const Q = { city: '', cat: 'all', start: St.day(14), end: St.day(19), g: 2, sort: 'reco', total: false, f: new Set(), promo: '' };
  const money = (v) => S().prefs.cur === 'EUR' ? `${fmt(v / 3.35)} €` : `${fmt(v)} DT`;
  const stars = (r, n) => r ? `<span class="row g4 s14">${ic('star', 13)}${String(r.toFixed(2)).replace('.', ',')}${n ? ` <span class="muted">(${n})</span>` : ''}</span>` : `<span class="s13 b" style="color:var(--blue)">Nouveau</span>`;
  const isFav = (id) => S().favs.includes(id);
  const list = () => { let L = St.listings().filter(l => (Q.cat === 'all' || l.cat.includes(Q.cat)) && (!Q.city || l.city === Q.city || (Q.city === 'Tunis' && St.GOV[l.city] === 'Tunis')) && l.g >= Q.g && [...Q.f].every(k => k === 'instant' ? l.instant : k === 'super' ? l.hostObj.superhost : l.am.includes(k))); if (Q.sort === 'asc') L.sort((a, b) => a.p - b.p); if (Q.sort === 'desc') L.sort((a, b) => b.p - a.p); if (Q.sort === 'rate') L.sort((a, b) => b.r - a.r); return L; };
  const price = (l) => Q.total ? `<b>${money(St.quote(l, Q.start, Q.end, Q.g).total)}</b> <span class="muted">au total</span>` : `<b>${money(l.p)}</b> <span class="muted">nuit</span>`;
  const card = (l, i) => `<article class="lc rv" data-open="${l.id}" data-hover="${l.id}" style="--d:${(i % 8) * 60}ms"><div class="car"><span class="badge">${l.instant ? ic('zap', 12) : ''}${esc(l.badge)}</span><button class="heart ${isFav(l.id) ? 'on' : ''}" data-fav="${l.id}" aria-label="Favori">${ic('heart', 24)}</button><div class="car-track">${l.photos.map(p => `<img src="${p}" alt="${esc(l.short)}" loading="lazy" draggable="false">`).join('')}</div><div class="car-dots">${l.photos.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div><button class="car-nav" data-dir="-1" aria-label="Photo précédente">${ic('back', 16)}</button><button class="car-nav" data-dir="1" aria-label="Photo suivante">${ic('chev', 16)}</button></div>
    <div class="col g4" style="padding-top:10px"><div class="row sb"><b class="s15">${esc(l.city)}, Tunisie</b>${stars(l.r)}</div><span class="muted s14">${esc(l.short)} · ${esc(l.type)}</span><span class="s15">${price(l)}</span></div></article>`;

  function nav(cur) {
    const st = S().settings;
    return `${st.bannerOn && !banClosed ? `<div class="topban">${ic('gift', 16)} ${esc(st.banner)}<button data-act="ban" aria-label="Fermer">${ic('x', 16)}</button></div>` : ''}
    <header class="wnav wrapx" id="wnav"><a href="#home" class="row g10" aria-label="Accueil Darna">${logo(40)}<span class="wm" style="font-size:28px">darna<i>.</i></span></a>
      <nav class="links">${[['home', 'Logements'], ['search', 'Carte'], ['trips', 'Mes voyages'], ['host', 'Devenir hôte']].map(([k, n]) => `<a href="#${k}" class="${cur === k ? 'on' : ''}">${n}</a>`).join('')}</nav>
      <div class="row g10 s14 b" style="position:relative"><button class="chip" data-act="cur">${ic('globe', 16)} FR · ${S().prefs.cur}</button><a href="#favs" class="icon-btn flat" aria-label="Favoris">${ic('heart', 18)}${S().favs.length ? `<b class="dotn" style="position:absolute;top:-4px;right:-4px">${S().favs.length}</b>` : ''}</a>
        <button class="row g10 rip" data-act="menu" style="border:1px solid var(--line);border-radius:30px;padding:5px 5px 5px 14px;background:var(--card)" aria-label="Menu du compte">${ic('menu', 18)}<span class="av" style="width:32px;height:32px;font-size:13px;background:linear-gradient(135deg,var(--blue2),var(--deep))">A</span></button>
        <div class="umenu" id="umenu"><div style="padding:10px 12px"><b>${esc(St.userName(S().me))}</b><p class="muted s12">Compte voyageur</p></div><div class="hr"></div>
          <a href="#trips">${ic('route', 18)} Mes voyages</a><a href="#favs">${ic('heart', 18)} Favoris</a><a href="app.html" target="_blank">${ic('phone', 18)} Ouvrir l’app mobile</a><a href="#host">${ic('home', 18)} Devenir hôte</a><a href="admin.html" target="_blank">${ic('grid', 18)} Back-office admin</a><div class="hr"></div><button data-act="theme">${ic('moon', 18)} Mode ${S().prefs.theme === 'dark' ? 'clair' : 'sombre'}</button></div></div></header>`;
  }
  const foot = () => `<footer class="wfoot wrapx"><div class="row sb wrap g32" style="align-items:flex-start"><div class="col g12" style="max-width:320px"><div class="row g10">${logo(36, true)}<span class="wm" style="color:#fff;font-size:26px">darna<i>.</i></span></div><p class="s14" style="line-height:1.6">La plateforme tunisienne de location courte durée. Logements vérifiés, paiement en dinars, assistance 7j/7.</p></div>${[['Assistance', ['Centre d’aide', 'Darna Cover', 'Annulations', 'Signaler un problème']], ['Hôtes', ['Mettre sa dar sur Darna', 'Assurance hôte', 'Ressources', 'Communauté']], ['Darna', ['À propos', 'Carrières', 'Presse', 'Conditions']]].map(([a, b]) => `<div class="col g10"><b style="color:#fff">${a}</b>${b.map(x => `<span class="s14">${x}</span>`).join('')}</div>`).join('')}</div><div class="hr" style="background:#1d4152;margin:28px 0 18px"></div><span class="s13">© 2027 Darna · Tunis · Prototype de démonstration, données fictives</span></footer>`;
  const cats = () => `<div class="wcats wrapx">${St.CATS.map(([k, i, n]) => `<button class="wcat ${Q.cat === k ? 'on' : ''}" data-cat="${k}">${ic(i, 26)}<span>${n}</span></button>`).join('')}</div>`;
  const searchForm = () => `<form class="wsearch" id="wsearch"><div class="seg2"><label for="wcity">Destination</label><select id="wcity"><option value="">Toute la Tunisie</option>${[...new Set(St.listings().map(l => l.city))].sort().map(c => `<option ${Q.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="seg2"><label for="win">Arrivée</label><input id="win" type="date" value="${Q.start}" min="${St.day(0)}"></div><div class="seg2"><label for="wout">Départ</label><input id="wout" type="date" value="${Q.end}" min="${St.day(1)}"></div><div class="seg2"><label for="wg">Voyageurs</label><select id="wg">${[1, 2, 3, 4, 5, 6, 8, 10].map(n => `<option value="${n}" ${Q.g === n ? 'selected' : ''}>${n} voyageur${n > 1 ? 's' : ''}</option>`).join('')}</select></div><button class="btn btn-o" style="border-radius:30px;height:56px;padding:0 26px">${ic('search', 18)} Rechercher</button></form>`;

  /* ---------- pages ---------- */
  function home() {
    const L = list(), k = St.kpis();
    return `${nav('home')}<section class="whero"><div class="bg" style="background-image:url(img/hero-door.jpg)"></div><div class="shade"></div>
      <div class="hcol"><div class="hc hc1"><img src="img/sidi-house.jpg" alt="Maison à Sidi Bou Saïd"></div><div class="hc hc2"><img src="img/villa-pool.jpg" alt="Villa avec piscine"></div><div class="hc hc3"><img src="img/medina-patio.jpg" alt="Patio en médina"></div>
        <div class="hpill hp1">${ic('star', 14)} 4,97 · Dar Yasmine</div><div class="hpill hp2"><span class="av" style="width:28px;height:28px;font-size:12px;background:var(--sahara)">S</span><span class="col"><b class="s13">Selma a accepté</b><span class="s12" style="color:#5E6B78">Réservation confirmée</span></span></div></div>
      <div class="wrapx" style="position:relative"><div class="ct"><span class="badge" style="background:rgba(255,255,255,.18);color:#fff;animation:fadeUp .8s var(--ease) .2s both">${ic('sparkle', 13)} Nouveau · réserve aussi depuis l’app Darna</span>
        <h1 style="margin-top:18px">${['Ta', 'prochaine', 'escapade'].map((w, i) => `<span class="w"><span style="animation-delay:${.25 + i * .12}s">${w}</span></span> `).join('')}<br><span class="w"><span style="animation-delay:.65s;color:var(--sahara)">en Tunisie.</span></span></h1>
        <p class="s18" style="margin-top:18px;opacity:.92;line-height:1.5;max-width:520px;animation:fadeUp .8s var(--ease) .8s both">Dars, villas et houchs vérifiés, de Tabarka à Tataouine. Paie en dinars par carte, D17 ou Flouci.</p>
        <div class="row g24" style="margin-top:24px;animation:fadeUp .8s var(--ease) 1s both">${[[k.active, 'logements en ligne'], [4.9, 'note moyenne', 1], [24, 'gouvernorats']].map(([v, l, d]) => `<div class="col"><b class="s28" data-count="${v}" data-dec="${d ? 1 : 0}">0</b><span class="s13" style="opacity:.8">${l}</span></div>`).join('')}</div></div>
      ${searchForm()}</div></section>
      ${cats()}
      <section class="wsec wrapx"><div class="row sb wrap g12" style="margin-bottom:20px"><h2 class="s28 xb rv" style="letter-spacing:-.025em">${Q.cat === 'all' ? 'Nos coups de cœur en Tunisie' : St.CATS.find(c => c[0] === Q.cat)[2] + ' · ' + L.length + ' logements'}</h2><div class="row g10"><span class="s14 b">Prix total</span><button class="sw ${Q.total ? 'on' : ''}" data-act="total" aria-label="Afficher le prix total"></button><a class="chip" href="#search">${ic('map', 15)} Voir sur la carte</a></div></div>
        <div class="wgrid">${L.map(card).join('')}</div></section>
      <section class="wsec wrapx"><div class="row g24 wrap" style="align-items:stretch">
        <div class="rv" style="flex:1.3 1 420px;min-height:420px;border-radius:28px;overflow:hidden;position:relative"><div class="tnmap" id="hmap" style="position:absolute;inset:0"></div>
          <div class="card col g10" style="position:absolute;left:22px;top:22px;padding:20px;max-width:300px;z-index:3"><b class="s20">Toute la Tunisie sur une carte</b><span class="muted s14">Prix en direct, de la côte au Sahara.</span><a class="btn btn-b" style="height:44px;align-self:flex-start" href="#search">${ic('map', 16)} Ouvrir la carte</a></div></div>
        <div class="col g24" style="flex:1 1 360px">
          <a href="#room-7" class="rv" style="flex:1;border-radius:28px;overflow:hidden;position:relative;min-height:220px;color:#fff"><img src="img/ksar-flag.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><span style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,32,48,.85),rgba(8,32,48,.1))"></span><span class="col g8" style="position:absolute;left:22px;bottom:22px;right:22px"><span class="badge" style="background:var(--sahara);align-self:flex-start">Unique</span><b class="s24" style="letter-spacing:-.02em">Une nuit dans un ksar à Tataouine</b><span class="s14" style="opacity:.85">Ghorfas, ciel étoilé et pain tabouna. Dès ${money(120)}.</span></span></a>
          <div class="rv" style="flex:1;border-radius:28px;padding:26px;background:linear-gradient(130deg,var(--deep),var(--blue));color:#fff;position:relative;overflow:hidden"><b class="s24" style="letter-spacing:-.02em;display:block;max-width:330px">Ta dar peut te rapporter jusqu’à <span style="color:var(--sahara)">4 500 DT</span> par mois</b><p class="s14" style="opacity:.85;margin:10px 0 18px;max-width:320px">Inscription gratuite, versements en dinars, assurance hôte incluse.</p><a class="btn btn-o" href="#host">Estimer mes revenus</a><img src="img/medina-patio.jpg" alt="" style="position:absolute;right:-30px;bottom:-30px;width:180px;height:180px;border-radius:50%;object-fit:cover;border:6px solid rgba(255,255,255,.15)"></div>
        </div></div></section>
      <section class="wsec wrapx"><div class="row g20 wrap">${[['shield', 'Logements vérifiés', 'Chaque annonce est contrôlée par nos équipes'], ['users', 'Hôtes de confiance', 'Identité vérifiée par CIN ou passeport'], ['lock', 'Paiement sécurisé', 'Carte, D17, Flouci, 3 fois sans frais'], ['chat', 'Assistance 7j/7', 'En arabe, français et anglais']].map(([i, a, b], k2) => `<div class="card row g14 rv" style="flex:1 1 240px;padding:20px;--d:${k2 * 80}ms"><span style="width:48px;height:48px;border-radius:14px;background:var(--bluesoft);color:var(--blue);display:grid;place-items:center">${ic(i, 24)}</span><div class="col"><b class="s15">${a}</b><span class="muted s13">${b}</span></div></div>`).join('')}</div></section>${foot()}`;
  }
  function search() {
    const L = list();
    return `${nav('search')}<div class="fbar wrapx">${[['instant', 'zap', 'Réservation instantanée'], ['piscine', 'pool', 'Piscine'], ['mer', 'wave', 'Vue mer'], ['famille', 'users', 'Familles'], ['super', 'shield', 'Superhôte']].map(([k, i, n]) => `<button class="chip ${Q.f.has(k) ? 'on' : ''}" data-f="${k}">${ic(i, 15)} ${n}</button>`).join('')}
      <span class="f1"></span><select class="chip" id="ssort" aria-label="Trier">${[['reco', 'Recommandés'], ['asc', 'Prix croissant'], ['desc', 'Prix décroissant'], ['rate', 'Mieux notés']].map(([k, n]) => `<option value="${k}" ${Q.sort === k ? 'selected' : ''}>${n}</option>`).join('')}</select><select class="chip" id="scity" aria-label="Destination"><option value="">Toute la Tunisie</option>${[...new Set(St.listings().map(l => l.city))].sort().map(c => `<option ${Q.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="wsplit"><div class="list"><div class="row sb" style="margin-bottom:16px"><b class="s15">${L.length} logements · ${esc(Q.city) || 'Toute la Tunisie'} · ${dshort(Q.start)} – ${dshort(Q.end)}</b><span class="row g8 s13 b">Prix total <button class="sw ${Q.total ? 'on' : ''}" data-act="total" aria-label="Prix total"></button></span></div>
        ${L.length ? `<div class="wgrid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${L.map(card).join('')}</div>` : `<div class="col g12" style="align-items:center;padding:60px 0;text-align:center">${ic('search', 40)}<b class="s18">Aucun résultat</b><button class="btn btn-l" data-act="clearf">Effacer les filtres</button></div>`}</div>
      <div class="wmap"><div class="tnmap" id="smap" style="position:absolute;inset:0"></div><div class="col g8" style="position:absolute;right:16px;top:16px;z-index:3"><button class="icon-btn" data-act="zin" aria-label="Zoom avant">${ic('plus', 18)}</button><button class="icon-btn" data-act="zout" aria-label="Zoom arrière">${ic('minus', 18)}</button></div><div id="spop" style="position:absolute;left:16px;bottom:16px;width:290px;z-index:4;transform:translateY(130%);transition:transform .5s var(--spring)"></div></div></div>`;
  }
  function room(id) {
    const l = St.listing(id); if (!l) return home(); const h = l.hostObj, rv = St.reviews(id), ph = [...l.photos, ...St.listing(id % 12 + 1).photos].slice(0, 5);
    return `${nav()}<div class="wdet wrapx page-in">
      <div class="row sb wrap g12" style="margin-bottom:18px"><div class="col g4"><h1 class="s28 xb" style="letter-spacing:-.025em">${esc(l.t)}</h1><span class="row g8 s14">${stars(l.r, l.n)} · ${h.superhost ? '<b>Superhôte</b> · ' : ''}<span class="u">${esc(l.city)}, ${esc(l.gov)}</span></span></div><div class="row g16 s14 b"><button class="row g6 u" data-act="share">${ic('share', 16)} Partager</button><button class="row g6 u" data-fav="${l.id}">${ic('heart', 16)} ${isFav(l.id) ? 'Enregistré' : 'Enregistrer'}</button></div></div>
      <div class="wgal">${ph.map((p, i) => `<button data-lb="${i}" aria-label="Agrandir la photo"><img src="${p}" alt=""></button>`).join('')}<button class="chip" data-lb="0" style="position:absolute;right:16px;bottom:16px;cursor:pointer">${ic('grid', 15)} Toutes les photos</button></div>
      <div class="wdet-row"><div class="col g24 f1">
        <div class="col g4"><h2 class="s24 xb">${esc(l.type)} · hôte : ${esc(h.short)}</h2><span class="s16">${l.g} voyageurs · ${l.bd} chambres · ${l.bt} salle(s) de bain</span></div>
        <div class="box row g16" style="padding:18px"><span class="av" style="background:${h.av};width:54px;height:54px;font-size:20px">${h.short[0]}</span><div class="col f1"><b class="s16">${esc(h.name)}</b><span class="muted s14">${h.superhost ? 'Superhôte · ' : ''}hôte depuis ${h.since} · parle ${h.langs}</span></div><a class="btn btn-l" href="app.html" target="_blank">${ic('chat', 16)} Écrire (app)</a></div>
        <div class="col g16">${[['key', 'Arrivée autonome', 'Boîte à clés, code envoyé dans l’app'], ['shield', 'Darna Cover', 'Remboursé si le logement ne correspond pas à l’annonce'], [l.instant ? 'zap' : 'clock', l.instant ? 'Réservation instantanée' : 'Sur demande', l.instant ? 'Confirmée immédiatement' : 'L’hôte répond sous 24 h']].map(([i, a, b]) => `<div class="row g14">${ic(i, 26)}<div class="col"><b>${a}</b><span class="muted s14">${b}</span></div></div>`).join('')}</div>
        <div class="hr"></div><p class="s16" style="line-height:1.7;max-width:720px">Murs blanchis à la chaux, portes bleues cloutées et jasmin dans le patio : ${esc(l.short)} a été restaurée par des artisans locaux. Terrasse, cuisine équipée, linge fourni, et tout à quelques minutes à pied.</p>
        <div class="hr"></div><b class="s20">Ce que propose ce logement</b><div class="amen">${l.am.map(a => `<div>${ic(St.AMEN[a][0], 24)}<span>${St.AMEN[a][1]}</span></div>`).join('')}</div>
        <div class="hr"></div><b class="s20">Disponibilités</b><p class="muted s14">Clique sur l’arrivée puis le départ. Les dates barrées sont déjà réservées.</p><div id="rcal" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:30px;max-width:640px"></div>
        <div class="hr"></div><b class="s20">Où tu seras</b><div style="height:340px;border-radius:24px;overflow:hidden;position:relative"><div class="tnmap" id="dmap" style="position:absolute;inset:0"></div></div>
        <div class="hr"></div><b class="s20">${ic('star', 18)} ${l.r ? String(l.r).replace('.', ',') + ' · ' + l.n + ' avis' : 'Pas encore d’avis'}</b>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px">${rv.map(r => `<div class="col g8"><div class="row g10"><span class="av" style="background:var(--deep)">${esc(r.who[0])}</span><div class="col"><b>${esc(r.who)}</b><span class="muted s13">${esc(r.from)} · ${esc(r.d)}</span></div></div><span style="color:var(--sahara)">${'★'.repeat(r.r)}</span><p class="s15" style="line-height:1.55">${esc(r.t)}</p></div>`).join('') || '<p class="muted">Sois le premier à laisser un avis après ton séjour.</p>'}</div>
      </div>
      <aside class="wbook" id="wbook"></aside></div></div>${foot()}`;
  }
  function bookBox(l) {
    const q = St.quote(l, Q.start, Q.end, Q.g, Q.promo), free = St.isFree(l.id, Q.start, Q.end);
    return `<div class="row sb"><span class="s24"><b>${money(l.p)}</b> <span class="muted s16">nuit</span></span>${stars(l.r, l.n)}</div>
      <div style="border:1px solid var(--line);border-radius:14px;overflow:hidden;margin:16px 0"><div class="row"><label class="col f1" style="padding:10px 14px;border-right:1px solid var(--line)"><b class="s12">ARRIVÉE</b><input type="date" id="bin" value="${Q.start}" min="${St.day(0)}" style="border:0;outline:0;font-size:14px;background:none"></label><label class="col f1" style="padding:10px 14px"><b class="s12">DÉPART</b><input type="date" id="bout" value="${Q.end}" min="${St.day(1)}" style="border:0;outline:0;font-size:14px;background:none"></label></div><label class="col" style="padding:10px 14px;border-top:1px solid var(--line)"><b class="s12">VOYAGEURS</b><select id="bg" style="border:0;outline:0;font-size:14px;background:none">${Array.from({ length: l.g }, (_, i) => `<option value="${i + 1}" ${Q.g === i + 1 ? 'selected' : ''}>${i + 1} voyageur${i ? 's' : ''}</option>`).join('')}</select></label></div>
      ${free ? `<a class="btn btn-o btn-w" href="#checkout-${l.id}" style="height:54px;font-size:16px">${l.instant ? 'Réserver' : 'Demander à réserver'}</a>` : `<button class="btn btn-l btn-w" disabled style="height:54px">Dates indisponibles</button>`}
      <p class="muted s13" style="text-align:center;margin:10px 0 14px">Aucun montant débité pour le moment</p>
      <div class="price-lines">${[[`${money(l.p)} × ${q.n} nuits`, q.sub], q.disc ? ['Réduction longue durée', -q.disc] : 0, q.promo ? [`Code ${q.promoCode}`, -q.promo] : 0, ['Frais de ménage', q.clean], ['Frais de service', q.serv], ['Taxe de séjour', q.tax]].filter(Boolean).map(([a, v]) => `<div class="row ${v < 0 ? 'neg' : ''}"><span class="u">${a}</span><span>${v < 0 ? '-' : ''}${money(Math.abs(v))}</span></div>`).join('')}<div class="row tot"><span>Total</span><span>${money(q.total)}</span></div></div>`;
  }
  function checkout(id) {
    const l = St.listing(id); if (!l) return home(); const pays = Object.entries(S().settings.payments).filter(([, v]) => v).map(([k]) => k);
    const N = { card: ['Carte bancaire', 'card'], d17: ['D17', 'phone'], flouci: ['Flouci', 'phone'], x3: ['3× sans frais', 'card'], cash: ['Espèces (acompte 30 %)', 'cash'] };
    return `${nav()}<div class="ck wrapx page-in"><div class="col g24 f1" style="max-width:620px">
        <a href="#room-${l.id}" class="row g10 b" style="color:var(--ink)">${ic('back', 22)}<h1 class="s28 xb" style="letter-spacing:-.03em">${l.instant ? 'Confirmer et payer' : 'Demande de réservation'}</h1></a>
        <div class="box col g12" style="padding:18px"><b class="s18">Ton voyage</b><div class="row sb s15"><span>Dates</span><b>${dshort(Q.start)} – ${dshort(Q.end)}</b></div><div class="row sb s15"><span>Voyageurs</span><b>${Q.g}</b></div></div>
        <b class="s20">Paiement</b><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">${pays.map((k, i) => `<button class="pay-opt ${i ? '' : 'on'}" data-pay="${k}" style="flex-direction:column;align-items:flex-start">${ic(N[k][1], 22)}<b class="s14">${N[k][0]}</b></button>`).join('')}</div>
        <div id="cform" class="col g10"><div class="fld"><label for="cnum">Numéro de carte</label><input id="cnum" inputmode="numeric" placeholder="4970 1234 5678 2026"></div><div class="row g10"><div class="fld f1"><label for="cexp">Expiration</label><input id="cexp" placeholder="08/29"></div><div class="fld f1"><label for="ccvv">CVV</label><input id="ccvv" placeholder="123"></div></div><button class="row g8 s13 b" data-act="fill" style="color:var(--blue)">${ic('zap', 15)} Utiliser ma carte enregistrée ••2026</button></div>
        <div class="row g10"><div class="fld f1"><label for="wpromo">Code promo</label><input id="wpromo" value="${esc(Q.promo)}" placeholder="BIENVENUE10" style="text-transform:uppercase"></div><button class="btn btn-s" data-act="promo" style="height:58px">Appliquer</button></div>
        <p class="s14 muted" style="line-height:1.6">Annulation gratuite jusqu’à 5 jours avant l’arrivée. Paiement 3-D Secure, facture électronique par e-mail.</p>
        <button class="btn btn-o" id="wpay" style="height:58px;font-size:17px;align-self:flex-start;padding:0 34px">${ic('lock', 18)} ${l.instant ? 'Confirmer et payer' : 'Envoyer la demande'}</button></div>
      <aside class="wbook" style="position:sticky"><div class="row g14"><img src="${l.photos[0]}" alt="" style="width:120px;height:100px;border-radius:14px;object-fit:cover"><div class="col g4"><span class="muted s13">${esc(l.type)}</span><b class="s16">${esc(l.short)}</b>${stars(l.r, l.n)}</div></div><div class="hr" style="margin:16px 0"></div><b class="s18">Détail du prix</b><div id="ckprice" style="margin-top:12px"></div></aside></div>${foot()}`;
  }
  function trips(tabk = 'up') {
    const today = St.day(0), mine = St.myBookings(), G = { up: mine.filter(b => ['confirmed', 'pending'].includes(b.status) && b.end >= today), past: mine.filter(b => b.status === 'completed' || (b.status === 'confirmed' && b.end < today)), cancel: mine.filter(b => b.status === 'cancelled') };
    return `${nav('trips')}<div class="wrapx page-in" style="max-width:1100px;margin:0 auto;padding-top:30px;padding-bottom:60px"><h1 class="s32 xb" style="letter-spacing:-.03em">Mes voyages</h1><p class="muted s15" style="margin-top:6px">Synchronisés avec l’app mobile Darna.</p>
      <div class="ttab">${[['up', 'À venir'], ['past', 'Passés'], ['cancel', 'Annulés']].map(([k, n]) => `<button class="${tabk === k ? 'on' : ''}" data-ttab="${k}">${n} · ${G[k].length}</button>`).join('')}</div>
      <div class="wgrid">${G[tabk].map((b, i) => { const l = St.listing(b.lid); return `<div class="card rv" style="overflow:hidden;--d:${i * 60}ms"><img src="${l.photos[0]}" alt="" style="height:170px;width:100%;object-fit:cover"><div style="padding:16px" class="col g8"><div class="row sb"><b class="s16">${esc(l.short)}</b><span class="st st-${{ confirmed: 'ok', pending: 'wait', cancelled: 'ko', completed: 'info' }[b.status]}">${{ confirmed: 'Confirmée', pending: 'En attente', cancelled: 'Annulée', completed: 'Terminée' }[b.status]}</span></div><span class="muted s14">${esc(l.city)} · ${dshort(b.start)} – ${dshort(b.end)} · ${money(b.total)}</span><span class="muted s12">${b.code}</span>${tabk === 'up' ? `<button class="btn btn-r btn-sm" data-cancel="${b.code}" style="align-self:flex-start">Annuler</button>` : ''}</div></div>`; }).join('') || '<p class="muted">Rien ici pour le moment.</p>'}</div></div>${foot()}`;
  }
  function favs() {
    const L = S().favs.map(id => St.listing(id)).filter(Boolean);
    return `${nav()}<div class="wrapx page-in" style="padding-top:30px;padding-bottom:40px"><h1 class="s32 xb" style="letter-spacing:-.03em">Favoris</h1><p class="muted s15" style="margin:6px 0 24px">${L.length} logement(s) · partagés avec l’app mobile</p><div class="wgrid">${L.map(card).join('') || '<p class="muted">Clique sur un cœur pour enregistrer un logement.</p>'}</div></div>${foot()}`;
  }
  function host() {
    return `${nav('host')}<div class="wrapx page-in" style="max-width:1100px;margin:0 auto;padding-top:40px;padding-bottom:60px"><div class="row g32 wrap" style="align-items:center">
      <div class="col g16" style="flex:1 1 400px"><span class="eyebrow">Devenir hôte</span><h1 style="font-size:48px;line-height:1.05;letter-spacing:-.04em" class="xb">Ta dar, tes revenus, <span style="color:var(--blue)">ton rythme</span>.</h1><p class="s16 muted" style="line-height:1.6">Publie gratuitement. Darna prend ${S().settings.hostFee} % par réservation, tu fixes tes prix et tes dates.</p>
        <div class="box col g16" style="padding:22px"><b class="s18">Estime tes revenus</b><div class="fld"><label for="hcity">Ville</label><select id="hcity">${['Sidi Bou Saïd', 'Hammamet', 'Djerba', 'Tunis', 'Sousse', 'Tozeur', 'Mahdia', 'Nabeul'].map(c => `<option>${c}</option>`).join('')}</select></div><div class="col g6"><div class="row sb s14"><b>Nuits louées par mois</b><b id="hnv">15</b></div><input type="range" id="hn" min="4" max="28" value="15" style="accent-color:var(--blue)" aria-label="Nuits par mois"></div>
          <div class="col" style="align-items:flex-start"><span class="muted s13">Revenu estimé par mois</span><b style="font-size:42px;letter-spacing:-.03em;color:var(--blue)" id="hest" class="tnum">0 DT</b><span class="muted s12" id="hsub"></span></div>
          <a class="btn btn-o" href="app.html" target="_blank">${ic('phone', 18)} Publier mon logement dans l’app</a></div></div>
      <div style="flex:1 1 380px;height:520px;border-radius:30px;overflow:hidden;position:relative"><img src="img/patio-big.jpg" alt="" style="width:100%;height:100%;object-fit:cover"><div class="card row g10" style="position:absolute;left:20px;bottom:20px;padding:12px 16px">${ic('shield', 22)}<span class="col"><b class="s14">Assurance hôte incluse</b><span class="muted s12">Jusqu’à 10 000 DT de dommages couverts</span></span></div></div></div></div>${foot()}`;
  }

  /* ---------- router ---------- */
  function route() {
    const h = (location.hash || '#home').slice(1); const [pg, id] = h.split('-');
    const html = pg === 'search' ? search() : pg === 'room' ? room(+id) : pg === 'checkout' ? checkout(+id) : pg === 'trips' ? trips(root.dataset.tt || 'up') : pg === 'favs' ? favs() : pg === 'host' ? host() : home();
    const keep = root.dataset.page === h ? window.scrollY : 0; root.dataset.page = h;
    root.innerHTML = html; window.scrollTo(0, keep);
    $$('.car', root).forEach(carousel); reveal(root); countUp($('.whero', root) || document.createElement('i'));
    if (pg === 'home' || !pg) { const m = TnMap($('#hmap', root), { uid: 'wh', fitW: 560, center: [390, 330], heat: [{ c: 'Hammamet', r: 34 }, { c: 'Tunis', r: 30 }, { c: 'Sousse', r: 26 }, { c: 'Djerba', r: 30 }, { c: 'Tozeur', r: 18 }] }); m.setPins(St.listings().slice(0, 9).map(l => ({ id: l.id, x: l.xy[0], y: l.xy[1], label: money(l.p) })), 1); }
    if (pg === 'search') {
      const L = list(); mapApi = TnMap($('#smap', root), { uid: 'ws', fitW: 470, center: [370, 400], onPin: pop }); mapApi.setPins(L.map(l => ({ id: l.id, x: l.xy[0], y: l.xy[1], label: Q.total ? money(St.quote(l, Q.start, Q.end, Q.g).total) : money(l.p) })));
      if (Q.city) { const c = St.proj(...St.CITIES[Q.city]); setTimeout(() => mapApi.flyTo(c[0], c[1], 220), 400); }
      $('#scity', root).onchange = (e) => { Q.city = e.target.value; route(); }; $('#ssort', root).onchange = (e) => { Q.sort = e.target.value; route(); };
    }
    if (pg === 'room') {
      const l = St.listing(+id); if (!l) return; const m = TnMap($('#dmap', root), { uid: 'wd', fitW: 160, center: l.xy }); m.setPins([{ id: l.id, x: l.xy[0], y: l.xy[1], label: '⌂ ' + l.short }], l.id);
      const upd = () => { $('#wbook', root).innerHTML = bookBox(l); $('#rcal', root).innerHTML = cal(l.id); ['bin', 'bout', 'bg'].forEach(k => $('#' + k, root).onchange = () => { Q.start = $('#bin', root).value; Q.end = $('#bout', root).value <= Q.start ? (() => { const d = new Date(Q.start); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })() : $('#bout', root).value; Q.g = +$('#bg', root).value; upd(); }); };
      upd(); let picking = 'start';
      $('#rcal', root).onclick = (e) => { const b = e.target.closest('[data-day]'); if (!b || b.classList.contains('dis')) return; const d = b.dataset.day; if (picking === 'start' || d <= Q.start) { Q.start = d; const n = new Date(d); n.setDate(n.getDate() + 1); Q.end = n.toISOString().slice(0, 10); picking = 'end'; } else { Q.end = d; picking = 'start'; } upd(); };
    }
    if (pg === 'checkout') ckBind(+id);
    if (pg === 'host') { const upd = () => { const c = $('#hcity', root).value, n = +$('#hn', root).value; $('#hnv', root).textContent = n; const near = St.listings().filter(l => St.GOV[l.city] === St.GOV[c]); const avg = near.length ? near.reduce((a, l) => a + l.p, 0) / near.length : 220; const v = Math.round(avg * n * (1 - S().settings.hostFee / 100)); const el = $('#hest', root); el.dataset.count = v; el.dataset.suffix = ' DT'; countUp(el.parentNode); $('#hsub', root).textContent = `Prix moyen à ${c} : ${fmt(avg)} DT / nuit, après ${S().settings.hostFee} % de commission`; }; $('#hcity', root).onchange = upd; $('#hn', root).oninput = upd; upd(); }
    const nv = $('#wnav', root); window.onscroll = () => nv && nv.classList.toggle('stuck', window.scrollY > 10);
    const f = $('#wsearch', root); if (f) f.onsubmit = (e) => { e.preventDefault(); Q.city = $('#wcity', root).value; Q.start = $('#win', root).value || Q.start; Q.end = $('#wout', root).value > Q.start ? $('#wout', root).value : Q.end; Q.g = +$('#wg', root).value; location.hash = 'search'; };
  }
  function cal(lid) {
    const bk = St.booked(lid), today = new Date(St.day(0)); let h = '';
    for (let k = 0; k < 2; k++) { const m = new Date(today.getFullYear(), today.getMonth() + k, 1), first = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); h += `<div><b class="s15" style="display:block;margin-bottom:10px">${['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'][m.getMonth()]} ${m.getFullYear()}</b><div class="cal-h">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${'<span></span>'.repeat(first)}`; for (let d = 1; d <= days; d++) { const dt = new Date(m.getFullYear(), m.getMonth(), d); const iso = new Date(dt.getTime() - dt.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); const dis = dt < today || bk.has(iso); h += `<button class="${dis ? 'dis' : (iso === Q.start ? 'st ' : '') + (iso === Q.end ? 'en ' : '') + (iso > Q.start && iso < Q.end ? 'in' : '')}" data-day="${iso}">${d}</button>`; } h += '</div></div>'; }
    return h;
  }
  function ckBind(id) {
    const l = St.listing(id); let pay = Object.entries(S().settings.payments).find(([, v]) => v)[0];
    const pr = () => { const q = St.quote(l, Q.start, Q.end, Q.g, Q.promo); $('#ckprice', root).innerHTML = `<div class="price-lines">${[[`${money(l.p)} × ${q.n} nuits`, q.sub], q.disc ? ['Réduction longue durée', -q.disc] : 0, q.promo ? [`Code ${q.promoCode}`, -q.promo] : 0, ['Frais de ménage', q.clean], ['Frais de service', q.serv], ['Taxe de séjour', q.tax]].filter(Boolean).map(([a, v]) => `<div class="row ${v < 0 ? 'neg' : ''}"><span>${a}</span><span>${v < 0 ? '-' : ''}${money(Math.abs(v))}</span></div>`).join('')}<div class="row tot"><span>Total</span><span>${money(q.total)}</span></div></div>`; };
    pr();
    root.onclick2 = (e) => {
      const po = e.target.closest('[data-pay]'); if (po) { pay = po.dataset.pay; $$('[data-pay]', root).forEach(b => b.classList.toggle('on', b === po)); $('#cform', root).style.display = ['card', 'x3'].includes(pay) ? '' : 'none'; }
      const a = e.target.closest('[data-act]')?.dataset.act;
      if (a === 'fill') { $('#cnum', root).value = '4970 1234 5678 2026'; $('#cexp', root).value = '08/29'; $('#ccvv', root).value = '123'; }
      if (a === 'promo') { const v = $('#wpromo', root).value.trim().toUpperCase(); if (St.promo(v)) { Q.promo = v; pr(); toast(`Code ${v} appliqué`, 'tag'); } else { Q.promo = ''; pr(); toast('Code promo invalide', 'x'); } }
    };
    $('#wpay', root).onclick = () => {
      if (['card', 'x3'].includes(pay) && $('#cnum', root).value.replace(/\D/g, '').length < 16) { toast('Saisis ta carte ou utilise ta carte enregistrée', 'card'); return; }
      if (!St.isFree(l.id, Q.start, Q.end)) { toast('Ces dates viennent d’être réservées', 'alert'); return; }
      const b = $('#wpay', root); b.innerHTML = '<span class="spin"></span> Paiement sécurisé…'; b.disabled = true;
      setTimeout(() => {
        const bk = St.book({ lid: l.id, start: Q.start, end: Q.end, guests: Q.g, pay: { card: 'Carte', x3: '3× sans frais', d17: 'D17', flouci: 'Flouci', cash: 'Espèces' }[pay], code: Q.promo }); Q.promo = '';
        const m = modal(`<svg class="check" viewBox="0 0 110 110" style="margin:0 auto" aria-hidden="true"><circle cx="55" cy="55" r="50"/><path d="M33 57l15 15 30-32"/></svg><b class="s24" style="display:block;margin-top:16px;text-align:center">${bk.status === 'confirmed' ? 'Mabrouk, c’est réservé !' : 'Demande envoyée'}</b><p class="muted s15" style="margin:8px 0 6px;text-align:center">${esc(l.short)} · ${dshort(bk.start)} – ${dshort(bk.end)} · ${money(bk.total)}</p><p class="muted s13" style="text-align:center">Code ${bk.code} · visible dans l’app et l’admin.</p><div class="row g10" style="margin-top:22px"><a class="btn btn-l f1" href="app.html" target="_blank">Ouvrir l’app</a><a class="btn btn-b f1" href="#trips" data-close>Mes voyages</a></div>`);
        petals(m.querySelector('.mbox'), 30);
      }, 1400);
    };
  }
  function pop(id) { const l = St.listing(id), el = $('#spop', root); el.innerHTML = `<a class="card" href="#room-${l.id}" style="overflow:hidden;display:block;box-shadow:var(--sh2);color:var(--ink)"><img src="${l.photos[0]}" alt="" style="height:150px;width:100%;object-fit:cover"><div style="padding:12px" class="col g4"><div class="row sb"><b class="s14">${esc(l.short)} · ${esc(l.city)}</b>${stars(l.r)}</div><span class="s14">${price(l)}</span></div></a>`; el.style.transform = 'translateY(130%)'; requestAnimationFrame(() => requestAnimationFrame(() => el.style.transform = 'none')); }
  function modal(html) { let m = $('#wmodal'); if (!m) { m = document.createElement('div'); m.id = 'wmodal'; m.className = 'modal'; document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.classList.remove('on'); }); } m.innerHTML = `<div class="mbox">${html}</div>`; requestAnimationFrame(() => m.classList.add('on')); return m; }
  function lightbox(photos, i) {
    let lb = $('#lb'); if (!lb) { lb = document.createElement('div'); lb.id = 'lb'; lb.className = 'lightbox'; document.body.appendChild(lb); }
    const show = () => { lb.innerHTML = `<img src="${photos[i]}" alt=""><button class="nav" style="left:20px" data-d="-1" aria-label="Précédente">${ic('back', 24)}</button><button class="nav" style="right:20px" data-d="1" aria-label="Suivante">${ic('chev', 24)}</button><button class="nav" style="top:40px;right:20px;transform:none" data-x aria-label="Fermer">${ic('x', 22)}</button><span style="position:absolute;bottom:24px;color:#fff" class="b">${i + 1} / ${photos.length}</span>`; };
    lb.onclick = (e) => { const d = e.target.closest('[data-d]'); if (d) { i = (i + +d.dataset.d + photos.length) % photos.length; show(); return; } if (e.target === lb || e.target.closest('[data-x]')) lb.classList.remove('on'); };
    show(); lb.classList.add('on');
  }

  function bind() {
    document.addEventListener('keydown', (e) => { const lb = $('#lb.on'); if (!lb) return; if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowRight') $('[data-d="1"]', lb).click(); if (e.key === 'ArrowLeft') $('[data-d="-1"]', lb).click(); });
    root.addEventListener('click', (e) => {
      root.onclick2 && root.dataset.page.startsWith('checkout') && root.onclick2(e);
      const fv = e.target.closest('[data-fav]'); if (fv) { e.preventDefault(); e.stopPropagation(); const on = St.toggleFav(+fv.dataset.fav); if (on) burst(fv); $$(`[data-fav="${fv.dataset.fav}"]`, root).forEach(x => x.classList.toggle('on', on)); toast(on ? 'Ajouté aux favoris · aussi dans l’app' : 'Retiré des favoris', 'heart'); const nb = $('.wnav [aria-label=Favoris]', root); if (nb) nb.innerHTML = ic('heart', 18) + (S().favs.length ? `<b class="dotn" style="position:absolute;top:-4px;right:-4px">${S().favs.length}</b>` : ''); return; }
      const ct = e.target.closest('[data-cat]'); if (ct) { Q.cat = ct.dataset.cat; route(); return; }
      const op = e.target.closest('[data-open]'); if (op && !e.target.closest('.car[data-dragged]') && !e.target.closest('.car-nav')) { location.hash = 'room-' + op.dataset.open; return; }
      const fl = e.target.closest('[data-f]'); if (fl) { const k = fl.dataset.f; Q.f.has(k) ? Q.f.delete(k) : Q.f.add(k); route(); return; }
      const lb = e.target.closest('[data-lb]'); if (lb) { const id = +location.hash.split('-')[1]; const l = St.listing(id); lightbox([...l.photos, ...St.listing(id % 12 + 1).photos].slice(0, 5), +lb.dataset.lb); return; }
      const tt = e.target.closest('[data-ttab]'); if (tt) { root.dataset.tt = tt.dataset.ttab; route(); return; }
      const cn = e.target.closest('[data-cancel]'); if (cn) { St.setBooking(cn.dataset.cancel, 'cancelled'); toast('Réservation annulée · remboursement lancé', 'check'); route(); return; }
      const a = e.target.closest('[data-act]'); if (!a) { if (!e.target.closest('.umenu')) $('#umenu')?.classList.remove('on'); return; }
      const act = a.dataset.act;
      if (act === 'menu') { $('#umenu', root).classList.toggle('on'); return; }
      if (act === 'ban') { banClosed = true; a.parentNode.remove(); }
      if (act === 'total') { Q.total = !Q.total; route(); }
      if (act === 'clearf') { Q.f.clear(); Q.city = ''; route(); }
      if (act === 'zin') $('#smap', root).zoomBy(.7); if (act === 'zout') $('#smap', root).zoomBy(1.4);
      if (act === 'share') { try { navigator.clipboard.writeText(location.href).catch(() => { }); } catch (er) { } toast('Lien copié', 'share'); }
      if (act === 'cur') { St.setPref('cur', S().prefs.cur === 'TND' ? 'EUR' : 'TND'); route(); toast('Prix en ' + S().prefs.cur, 'cash'); }
      if (act === 'theme') { St.setPref('theme', S().prefs.theme === 'dark' ? 'light' : 'dark'); document.documentElement.classList.toggle('dark', S().prefs.theme === 'dark'); route(); }
    });
    root.addEventListener('mouseover', (e) => { const h = e.target.closest('[data-hover]'); if (h && mapApi && root.dataset.page === 'search') mapApi.highlight(+h.dataset.hover); });
    addEventListener('hashchange', route);
    St.on((evt, local) => { if (local) return; if (!(root.dataset.page || '').startsWith('checkout')) route(); if (evt.text) live(document.body, evt.text); });
  }
  window.DarnaWeb = { mount(el) { root = el; document.documentElement.classList.toggle('dark', S().prefs.theme === 'dark'); bind(); route(); } };
})();
