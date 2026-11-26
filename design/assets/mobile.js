/* Darna — mobile app screens (390×844) */
(function () {
  const { C, ic, star, logo, wordmark, scene, tnMap, LISTINGS: L } = window.Darna;
  const status = (light) => `<div class="island"></div><div class="status" style="color:${light ? '#fff' : C.ink}"><span>9:41</span><span class="row g6">${ic('wifi', 16, 'currentColor', 2.2)}<span class="bat"></span></span></div>`;
  const tabs = (on) => `<nav class="tabbar">${[['search', 'Explorer'], ['heart', 'Favoris'], ['map', 'Voyages'], ['chat', 'Messages'], ['user', 'Profil']].map(([i, t], k) => `<div class="tab${k === on ? ' on' : ''}">${ic(i, 24, 'currentColor', k === on ? 2.2 : 1.8)}<span>${t}</span></div>`).join('')}</nav><div class="homebar"></div>`;
  const phone = (inner, bg) => `<div class="phone" style="${bg ? 'background:' + bg : ''}">${inner}</div>`;
  const heart = (on) => `<span class="heart">${ic('heart', 24, '#fff', 2, on ? C.harissa : 'rgba(14,27,44,.35)')}</span>`;

  const S = {};

  S['m01-splash'] = () => phone(`${status(true)}
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,#0A4FA3 0%,#0d3f84 60%,#082c5e 100%)"></div>
    <svg style="position:absolute;inset:0;opacity:.12" viewBox="0 0 390 844" aria-hidden="true"><defs><pattern id="zl" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M24 0 48 24 24 48 0 24z" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="24" cy="24" r="4" fill="#fff"/></pattern></defs><rect width="390" height="844" fill="url(#zl)"/></svg>
    <div class="col" style="position:absolute;inset:0;align-items:center;justify-content:center;gap:22px">
      <div class="floaty">${logo(112, true)}</div>
      ${wordmark(54, '#fff')}
      <div class="ar" style="color:#cfe0f7;font-size:22px;font-weight:700">دارنا · دارك في تونس</div>
    </div>
    <div class="col" style="position:absolute;left:0;right:0;bottom:70px;align-items:center;gap:14px">
      <div class="row g8">${[1, .5, .25].map(o => `<i style="width:8px;height:8px;border-radius:50%;background:#fff;opacity:${o};display:block"></i>`).join('')}</div>
      <span style="color:#a9c3e6;font-size:13px;font-weight:600">Chargement de ta prochaine escapade…</span>
    </div><div class="homebar" style="background:#fff"></div>`, '#0A4FA3');

  S['m02-onboarding'] = () => phone(`${status(true)}
    <div style="position:absolute;inset:0 0 340px 0">${scene('sidi')}</div>
    <div style="position:absolute;inset:0 0 340px 0;background:linear-gradient(180deg,rgba(10,79,163,.0) 50%,rgba(255,251,243,1) 100%)"></div>
    <div class="col g16" style="position:absolute;left:0;right:0;bottom:0;padding:0 28px 48px">
      <div class="row g8"><i style="width:26px;height:6px;border-radius:3px;background:${C.blue};display:block"></i><i style="width:6px;height:6px;border-radius:3px;background:#cfc7b6;display:block"></i><i style="width:6px;height:6px;border-radius:3px;background:#cfc7b6;display:block"></i></div>
      <h1 style="font-size:34px;line-height:1.1;letter-spacing:-.03em;font-weight:800">Ahla bik!<br>Lqa <span style="color:${C.blue}">darek</span> fi Tounes.</h1>
      <p class="muted s16" style="line-height:1.5">Dars de Sidi Bou Saïd, houchs de Djerba, campements à Douz : plus de 12 000 logements vérifiés, sur la carte de toute la Tunisie.</p>
      <button class="btn btn-p" style="height:56px;width:100%;font-size:16px">Commencer</button>
      <div class="row g10">
        <button class="btn btn-o f1" style="height:52px">${ic('phone', 18)} Téléphone</button>
        <button class="btn btn-o f1" style="height:52px"><b style="color:#4285F4">G</b> Google</button>
      </div>
      <div class="row sb s13 muted"><span>Langue : <b style="color:${C.ink}">FR</b> · <span class="ar">عربي</span> · EN</span><span>Passer</span></div>
    </div><div class="homebar"></div>`);

  const lcard = (x, i, big) => `<div class="lcard col g10" style="animation-delay:${i * .08}s">
      <div class="ph">${scene(x.s)}<span class="tg badge">${x.tag === 'Superhôte' ? ic('shield', 13, C.blue, 2.2) : ''}${x.tag}</span>${heart(i === 0)}<div class="dots"><i></i><i></i><i></i><i></i><i></i></div></div>
      <div class="row sb"><b class="s15">${x.t}, ${x.loc}</b><span class="row g4 s14 b">${star(13)}${x.r.toFixed(2)}</span></div>
      <span class="muted s14" style="margin-top:-6px">${x.type} · 12–17 juil.</span>
      <span class="s15" style="margin-top:-4px"><b>${x.p} DT</b> <span class="muted">/ nuit</span></span></div>`;

  const cats = (on) => `<div class="catbar">${[['wave', 'Bord de mer'], ['arch', 'Dars & Médinas'], ['dune', 'Sahara'], ['pool', 'Piscine'], ['island', 'Îles'], ['mountain', 'Montagne']].map(([i, t], k) => `<div class="cat${k === on ? ' on' : ''}">${ic(i, 26, 'currentColor', 1.6)}<span>${t}</span></div>`).join('')}</div>`;

  S['m03-home'] = () => phone(`${status()}<div class="scroll anim">
    <div style="padding:8px 20px 14px"><div class="searchbar">${ic('search', 22, C.ink, 2.2)}<div class="col f1"><b class="s15">Win t7eb tetsaffar?</b><span class="muted s12">Partout · N’importe quand · Voyageurs</span></div><button aria-label="Filtres" style="width:40px;height:40px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center">${ic('filter', 18)}</button></div></div>
    ${cats(0)}<div class="hr"></div>
    <div style="padding:16px 20px 0" class="col g16">
      <div class="card row g12" style="padding:14px;background:linear-gradient(110deg,#0A4FA3,#1B8FD6);color:#fff;border-radius:20px">
        <div style="width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.18);display:grid;place-items:center">${ic('sparkle', 24, '#fff')}</div>
        <div class="col f1"><b class="s15">Darna AI · Planificateur</b><span class="s12" style="opacity:.85">« Weekend romantique près de la mer, budget 600 DT »</span></div>${ic('chev', 20, '#fff')}
      </div>
      ${lcard(L[0], 0, true)}${lcard(L[1], 1, true)}
    </div></div>
    <div class="fab" style="bottom:104px">${ic('map', 18, '#fff')} Carte</div>${tabs(0)}`);

  S['m04-map'] = () => phone(`<div style="position:absolute;inset:0" class="anim">${tnMap({ zoom: { lon: 9.6, lat: 35.0, span: 5.2, ratio: 2.16 }, labels: ['Tunis', 'Bizerte', 'Sfax', 'Gabès', 'Kairouan', 'Gafsa', 'Monastir', 'Kélibia'], pins: [{ city: 'Sidi Bou Saïd', label: '320 DT', active: true }, { city: 'Hammamet', label: '450 DT' }, { city: 'Sousse', label: '150 DT' }, { city: 'Djerba', label: '210 DT' }, { city: 'Douz', label: '140 DT' }, { city: 'Mahdia', label: '230 DT' }, { city: 'Aïn Draham', label: '160 DT' }, { city: 'Tozeur', label: '260 DT' }, { city: 'Tataouine', label: '120 DT' }, { city: 'Kef', label: '110 DT' }], pinScale: 1.15, grid: true })}</div>
    ${status()}
    <div style="position:absolute;top:58px;left:16px;right:16px;z-index:20" class="col g10">
      <div class="searchbar" style="height:54px">${ic('back', 20)}<div class="col f1"><b class="s14">Toute la Tunisie</b><span class="muted s12">12–17 juil. · 2 voyageurs</span></div><button aria-label="Filtres" style="width:38px;height:38px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center">${ic('filter', 17)}</button></div>
      <div class="row g8">${['Prix', 'Réservation instantanée', 'Piscine', 'Famille'].map((t, i) => `<span class="chip${i === 1 ? ' on' : ''}">${t}</span>`).join('')}</div>
    </div>
    <div class="col g10" style="position:absolute;right:16px;top:300px;z-index:20">${['globe', 'route'].map(i => `<button aria-label="${i}" style="width:44px;height:44px;border-radius:14px;background:#fff;box-shadow:var(--sh-1);display:grid;place-items:center">${ic(i, 20)}</button>`).join('')}</div>
    <div class="sheet" style="height:250px;z-index:25"><div class="grab"></div>
      <div style="padding:0 20px" class="col g12"><b class="s16" style="text-align:center">1 284 logements · carte de Tounes</b>
        <div class="card row g12" style="padding:10px;border-radius:20px">
          <div style="width:110px;height:110px;border-radius:14px;overflow:hidden">${scene('sidi')}</div>
          <div class="col g4 f1"><span class="badge" style="background:${C.bluesoft};color:${C.blue};align-self:flex-start">${ic('shield', 12, C.blue, 2.2)} Dar certifiée</span><b class="s15">Dar Yasmine</b><span class="muted s13">Sidi Bou Saïd · 3 ch. · 6 pers.</span><div class="row sb"><span class="s14"><b>320 DT</b> <span class="muted">/ nuit</span></span><span class="row g4 s13 b">${star(12)}4,97</span></div></div>
        </div></div></div>
    <div class="homebar"></div>`);

  S['m05-filters'] = () => phone(`${status()}<div style="position:absolute;inset:0;background:rgba(14,27,44,.4)"></div>
    <div class="sheet col" style="top:70px;padding:0 22px">
      <div class="row sb" style="height:60px;border-bottom:1px solid var(--line)">${ic('x', 22)}<b class="s16">Filtres</b><span style="width:22px"></span></div>
      <div class="col g20" style="padding-top:18px">
        <div class="col g10"><b class="s18">Type de logement</b><div class="seg"><span class="on">Tout</span><span>Logement entier</span><span>Chambre</span></div></div>
        <div class="col g10"><b class="s18">Fourchette de prix</b><span class="muted s13">Prix par nuit, taxes de séjour incluses</span>
          <div class="row" style="height:60px;align-items:flex-end;gap:3px">${[8, 14, 20, 30, 42, 55, 48, 60, 52, 40, 34, 28, 22, 18, 12, 9, 7, 5, 4, 3].map((h, i) => `<i style="flex:1;height:${h}px;background:${i > 2 && i < 13 ? C.blue : '#d9d3c6'};border-radius:3px 3px 0 0;display:block"></i>`).join('')}</div>
          <div style="height:4px;background:${C.blue};margin:0 14% 0 14%;border-radius:2px;position:relative"><i style="position:absolute;left:-14px;top:-12px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:var(--sh-2);display:block"></i><i style="position:absolute;right:-14px;top:-12px;width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:var(--sh-2);display:block"></i></div>
          <div class="row g12" style="margin-top:8px"><div class="inp f1 col" style="align-items:flex-start;justify-content:center;gap:0;height:58px"><span class="muted s12">Minimum</span><b>80 DT</b></div><div class="inp f1 col" style="align-items:flex-start;justify-content:center;gap:0;height:58px"><span class="muted s12">Maximum</span><b>600 DT</b></div></div></div>
        <div class="col g10"><b class="s18">Équipements</b><div class="row g8" style="flex-wrap:wrap">${['Wi-Fi', 'Climatisation', 'Piscine', 'Vue mer', 'Parking', 'Cuisine', 'Accès plage', 'Barbecue', 'Hammam'].map((t, i) => `<span class="chip${[1, 2, 3].includes(i) ? ' on' : ''}">${t}</span>`).join('')}</div></div>
        <div class="col g12"><b class="s18">Options de réservation</b>
          ${[['Réservation instantanée', true], ['Annulation gratuite', true], ['Adapté aux familles', false], ['Paiement à l’arrivée', false]].map(([t, on]) => `<div class="row sb s15"><span>${t}</span><span style="width:50px;height:30px;border-radius:15px;background:${on ? C.blue : '#d9d3c6'};position:relative;display:block"><i style="position:absolute;top:3px;${on ? 'right:3px' : 'left:3px'};width:24px;height:24px;border-radius:50%;background:#fff;display:block"></i></span></div>`).join('')}</div>
      </div>
      <div class="row sb" style="position:absolute;left:0;right:0;bottom:0;padding:16px 22px 34px;border-top:1px solid var(--line);background:#fff"><b style="text-decoration:underline">Tout effacer</b><button class="btn btn-p">Afficher 342 logements</button></div>
    </div><div class="homebar"></div>`);

  S['m06-listing'] = () => phone(`<div style="position:absolute;inset:0 0 auto 0;height:330px">${scene('sidi')}</div>${status()}
    <div class="row sb" style="position:absolute;top:58px;left:16px;right:16px">${['back', ''].map(i => i ? `<button aria-label="Retour" style="width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:var(--sh-1)">${ic(i, 20)}</button>` : `<div class="row g10"><button aria-label="Partager" style="width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:var(--sh-1)">${ic('share', 18)}</button><button aria-label="Favori" style="width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:var(--sh-1)">${ic('heart', 18, C.harissa, 2, C.harissa)}</button></div>`).join('')}</div>
    <span class="badge" style="position:absolute;top:290px;right:16px;background:rgba(14,27,44,.7);color:#fff">1 / 24</span>
    <div style="position:absolute;top:310px;left:0;right:0;bottom:0;background:var(--jasmine);border-radius:26px 26px 0 0;padding:22px 22px 0" class="col g14">
      <h2 style="font-size:25px;letter-spacing:-.02em;line-height:1.15">Dar Yasmine, patio & terrasse vue sur le golfe</h2>
      <span class="muted s14">Dar entier · Sidi Bou Saïd, Tunis · 6 voyageurs · 3 chambres · 2 sdb</span>
      <div class="row card" style="padding:12px 4px;margin-top:12px">
        ${[['4,97', 'étoiles'], ['Coup de', 'cœur'], ['214', 'avis']].map(([a, b], i) => `<div class="col f1" style="align-items:center;${i ? 'border-left:1px solid var(--line)' : ''}"><b class="s16">${a}</b><span class="muted s12">${b}</span></div>`).join('')}</div>
      <div class="row g12" style="margin-top:14px"><div class="av" style="background:${C.sahara};width:48px;height:48px">S</div><div class="col"><b>Hôte : Selma</b><span class="muted s13">Superhôte · CIN vérifiée · répond en 1 h</span></div></div>
      <div class="hr" style="margin:14px 0"></div>
      <div class="col g12">${[['key', 'Arrivée autonome', 'Boîte à clé sécurisée, code envoyé par l’app'], ['wave', 'À 400 m de la plage', 'Plage de Sidi Bou Saïd, 5 min à pied'], ['shield', 'Darna Cover inclus', 'Protection dommages jusqu’à 10 000 DT']].map(([i, t, d]) => `<div class="row g12">${ic(i, 26, C.blue, 1.6)}<div class="col"><b class="s15">${t}</b><span class="muted s13">${d}</span></div></div>`).join('')}</div>
    </div>
    <div class="row sb" style="position:absolute;left:0;right:0;bottom:0;padding:14px 22px 34px;background:#fff;border-top:1px solid var(--line)"><div class="col"><span class="s16"><b>320 DT</b> <span class="muted">/ nuit</span></span><span class="s13" style="text-decoration:underline;font-weight:600">12 – 17 juil.</span></div><button class="btn btn-h" style="height:52px;padding:0 30px">Réserver</button></div><div class="homebar"></div>`);

  S['m07-checkout'] = () => phone(`${status()}<div class="scroll" style="padding:0 20px">
    <div class="row g12" style="height:52px">${ic('back', 22)}<b class="s18">Confirmer et payer</b></div>
    <div class="card row g12" style="padding:12px;margin-top:6px"><div style="width:96px;height:80px;border-radius:12px;overflow:hidden">${scene('sidi')}</div><div class="col g4"><span class="muted s12">Dar entier</span><b class="s15">Dar Yasmine</b><span class="row g4 s13">${star(12)}<b>4,97</b> <span class="muted">(214)</span></span></div></div>
    <div class="col g12" style="margin-top:18px"><b class="s18">Ton voyage</b>
      <div class="row sb"><div class="col"><b class="s14">Dates</b><span class="muted s14">12 – 17 juil. 2027</span></div><b style="text-decoration:underline">Modifier</b></div>
      <div class="row sb"><div class="col"><b class="s14">Voyageurs</b><span class="muted s14">2 adultes, 1 enfant</span></div><b style="text-decoration:underline">Modifier</b></div></div>
    <div class="hr" style="margin:16px 0"></div>
    <div class="col g10"><b class="s18">Détail du prix</b>
      ${[['320 DT × 5 nuits', '1 600 DT'], ['Réduction semaine (-8 %)', '-128 DT'], ['Frais de ménage', '60 DT'], ['Frais de service Darna', '95 DT'], ['Taxe de séjour', '15 DT']].map(([a, b], i) => `<div class="row sb s14"><span style="${i === 1 ? 'color:' + C.olive : ''}">${a}</span><span style="${i === 1 ? 'color:' + C.olive : ''}">${b}</span></div>`).join('')}
      <div class="hr"></div><div class="row sb s16"><b>Total (TND)</b><b>1 642 DT</b></div></div>
    <div class="col g10" style="margin-top:18px"><b class="s18">Payer avec</b>
      ${[['Carte bancaire', 'Visa · Mastercard · CIB', true], ['D17', 'Paiement mobile La Poste', false], ['Flouci', 'Wallet', false], ['Payer en 3 fois', '3 × 547 DT sans frais', false]].map(([t, d, on]) => `<div class="row g12" style="padding:12px 14px;border-radius:14px;border:1.5px solid ${on ? C.ink : 'var(--line)'};background:#fff"><div style="width:42px;height:30px;border-radius:7px;background:${on ? C.blue : C.soft};display:grid;place-items:center">${ic(on ? 'cash' : 'phone', 18, on ? '#fff' : C.ink)}</div><div class="col f1"><b class="s14">${t}</b><span class="muted s12">${d}</span></div><span style="width:22px;height:22px;border-radius:50%;border:${on ? '7px solid ' + C.ink : '2px solid #c9c2b3'};display:block"></span></div>`).join('')}</div>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:0;padding:14px 20px 34px;background:#fff;border-top:1px solid var(--line)"><button class="btn btn-h" style="width:100%;height:56px">${ic('lock', 18, '#fff')} Confirmer · 1 642 DT</button></div><div class="homebar"></div>`);

  S['m08-trips'] = () => phone(`${status()}<div class="scroll anim" style="padding:0 20px">
    <h1 class="s32 xb" style="letter-spacing:-.03em;margin:8px 0 14px">Voyages</h1>
    <div class="seg" style="margin-bottom:16px"><span class="on">À venir</span><span>Passés</span><span>Annulés</span></div>
    <div class="card" style="overflow:hidden;border-radius:22px"><div style="height:170px;position:relative">${scene('djerba')}<span class="badge" style="position:absolute;top:12px;left:12px;background:${C.olive};color:#fff">${ic('check', 13, '#fff', 2.6)} Confirmé</span></div>
      <div style="padding:16px" class="col g10"><div class="row sb"><b class="s18">Houch El Bahr · Djerba</b></div><span class="muted s14">Dans 12 jours · 24 – 29 juil.</span>
        <div class="row g8">${[['key', 'Arrivée'], ['route', 'Itinéraire'], ['chat', 'Hôte']].map(([i, t]) => `<button class="btn btn-g f1" style="height:42px;font-size:13px">${ic(i, 16)} ${t}</button>`).join('')}</div></div></div>
    <b class="s18" style="display:block;margin:20px 0 10px">Ton itinéraire Darna AI</b>
    <div class="card" style="height:150px;overflow:hidden;border-radius:20px">${tnMap({ zoom: { lon: 10.3, lat: 34.6, span: 3.2, ratio: .45 }, route: ['Tunis', 'Sousse', 'Sfax', 'Gabès', 'Djerba'], labels: ['Tunis', 'Sousse', 'Sfax', 'Gabès', 'Djerba'], grid: false, compass: false, labelScale: 1.6 })}</div>
    <div class="row g12" style="margin-top:14px">${['sahara', 'medina', 'oasis'].map(s => `<div class="f1 col g6"><div style="height:84px;border-radius:14px;overflow:hidden">${scene(s)}</div><span class="s12 b">${{ sahara: 'Nuit à Douz', medina: 'Médina de Sfax', oasis: 'Chebika' }[s]}</span></div>`).join('')}</div>
    </div>${tabs(2)}`);

  S['m09-messages'] = () => phone(`${status()}<div class="scroll" style="background:#fff">
    <div class="row g12" style="padding:6px 16px 12px;border-bottom:1px solid var(--line)">${ic('back', 22)}<div class="av" style="background:${C.sahara}">S</div><div class="col f1"><b>Selma · Dar Yasmine</b><span class="s12" style="color:${C.olive}">● En ligne · répond en ~1 h</span></div>${ic('phone', 20)}</div>
    <div class="col g12" style="padding:16px">
      <div class="card row g10" style="padding:10px;background:${C.soft};box-shadow:none"><div style="width:52px;height:52px;border-radius:10px;overflow:hidden">${scene('sidi')}</div><div class="col"><b class="s13">Réservation confirmée</b><span class="muted s12">12 – 17 juil. · 3 voyageurs · #DRN-48213</span></div></div>
      <span class="muted s12" style="text-align:center">Aujourd’hui</span>
      <div style="align-self:flex-start;max-width:78%;background:${C.soft};padding:12px 14px;border-radius:18px 18px 18px 4px" class="s14">Ahla bikom! Mar7ba bikom fi Dar Yasmine 🌿 L’arrivée est possible dès 15 h.</div>
      <div style="align-self:flex-end;max-width:78%;background:${C.blue};color:#fff;padding:12px 14px;border-radius:18px 18px 4px 18px" class="s14">Merci Selma! Est-ce qu’il y a un parking près de la maison ?</div>
      <div style="align-self:flex-start;max-width:78%;background:${C.soft};padding:12px 14px;border-radius:18px 18px 18px 4px" class="s14">Oui, gratuit, à 50 m. Je vous envoie la localisation 👇</div>
      <div style="align-self:flex-start;width:230px;height:130px;border-radius:16px;overflow:hidden;border:1px solid var(--line)">${tnMap({ zoom: { lon: 10.35, lat: 36.85, span: .5, ratio: .56 }, pins: [{ city: 'Sidi Bou Saïd', label: 'P · Parking', active: true }], grid: true, compass: false, pinScale: 1 })}</div>
      <div class="row g6" style="align-self:flex-end"><span class="chip">Traduire en français</span><span class="chip">${ic('sparkle', 14, C.blue)} Réponse rapide</span></div>
    </div>
    <div class="row g10" style="position:absolute;left:0;right:0;bottom:0;padding:12px 16px 34px;border-top:1px solid var(--line);background:#fff"><button aria-label="Ajouter" style="width:40px;height:40px;border-radius:50%;background:${C.soft};display:grid;place-items:center">${ic('plus', 20)}</button><div class="inp f1" style="height:44px;border-radius:22px"><span class="muted">Écris un message…</span></div><button aria-label="Envoyer" style="width:44px;height:44px;border-radius:50%;background:${C.blue};display:grid;place-items:center">${ic('send', 18, '#fff')}</button></div>
    </div><div class="homebar"></div>`);

  S['m10-wishlists'] = () => phone(`${status()}<div class="scroll anim" style="padding:0 20px">
    <div class="row sb" style="margin:8px 0 18px"><h1 class="s32 xb" style="letter-spacing:-.03em">Favoris</h1><b style="text-decoration:underline">Modifier</b></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px 14px">
      ${[['Été 2027 · Djerba', ['djerba', 'pool', 'sousse', 'sidi'], 8], ['Weekends Sahara', ['sahara', 'oasis', 'ksar', 'sahara'], 5], ['Médinas', ['medina', 'sidi', 'medina', 'ksar'], 11], ['Nature & Nord', ['forest', 'forest', 'sidi', 'pool'], 3], ['Partagé avec Amine', ['pool', 'djerba', 'sidi', 'sousse'], 6]].map(([t, ss, n], i) => `<div class="col g8 lcard" style="animation-delay:${i * .07}s"><div style="aspect-ratio:1;border-radius:20px;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:2px;box-shadow:var(--sh-1)">${ss.map(s => `<div style="overflow:hidden">${scene(s)}</div>`).join('')}</div><b class="s15">${t}</b><span class="muted s13" style="margin-top:-6px">${n} enregistrements</span></div>`).join('')}
      <div class="col g8"><div style="aspect-ratio:1;border-radius:20px;border:2px dashed #cfc7b6;display:grid;place-items:center">${ic('plus', 34, '#9a927f')}</div><b class="s15">Nouvelle liste</b></div>
    </div></div>${tabs(1)}`);

  S['m11-profile'] = () => phone(`${status()}<div class="scroll" style="padding:0 20px">
    <div class="row sb" style="margin:8px 0 16px"><h1 class="s32 xb" style="letter-spacing:-.03em">Profil</h1>${ic('bell', 24)}</div>
    <div class="card row g16" style="padding:18px;border-radius:22px"><div class="av" style="width:72px;height:72px;font-size:28px;background:${C.blue}">A</div><div class="col f1"><b class="s20">Amine B.</b><span class="muted s13">Voyageur depuis 2025 · Tunis</span><span class="badge" style="background:#e5f3e7;color:#2f6b37;align-self:flex-start;margin-top:6px">${ic('shield', 12, '#2f6b37', 2.2)} Identité vérifiée</span></div></div>
    <div class="card row g12" style="padding:16px;margin-top:14px;border-radius:20px;background:linear-gradient(120deg,#F2B33D,#f7cf7a)"><div class="col f1"><b class="s16">Deviens hôte Darna</b><span class="s13">Gagne jusqu’à 4 500 DT / mois avec ta dar.</span></div><div style="width:70px;height:60px;border-radius:12px;overflow:hidden">${scene('medina')}</div></div>
    <div class="row g10" style="margin-top:14px">${[['Points Yasmine', '2 340'], ['Voyages', '7'], ['Avis', '12']].map(([a, b]) => `<div class="card col f1" style="padding:12px;align-items:center"><b class="s18">${b}</b><span class="muted s12">${a}</span></div>`).join('')}</div>
    <div class="col" style="margin-top:12px">${[['user', 'Informations personnelles'], ['cash', 'Paiements & versements'], ['shield', 'Connexion & sécurité'], ['globe', 'Langue · Devise (FR · TND)'], ['bell', 'Notifications'], ['tag', 'Codes promo & parrainage'], ['chat', 'Centre d’aide 24/7']].map(([i, t]) => `<div class="row g14" style="height:54px;border-bottom:1px solid var(--line);gap:14px">${ic(i, 22, C.ink, 1.6)}<span class="f1 s15">${t}</span>${ic('chev', 18, C.mute)}</div>`).join('')}</div>
    </div>${tabs(4)}`);

  S['m12-host-dashboard'] = () => phone(`${status()}<div class="scroll anim" style="padding:0 20px">
    <div class="row sb" style="margin:8px 0 6px"><div class="col"><span class="muted s13">Mode hôte</span><h1 class="s28 xb" style="letter-spacing:-.03em">Sbah el khir, Selma</h1></div><div class="av" style="background:${C.sahara}">S</div></div>
    <div class="card col g6" style="padding:18px;margin-top:10px;background:${C.ink};color:#fff;border-radius:22px">
      <span class="s13" style="opacity:.7">Revenus · juillet 2027</span><b style="font-size:34px;letter-spacing:-.02em">6 840 DT</b><span class="s13" style="color:#8fe0a0">+18 % vs juin · versement le 3 août</span>
      <svg viewBox="0 0 300 70" style="width:100%;height:70px;margin-top:6px" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B33D" stop-opacity=".5"/><stop offset="1" stop-color="#F2B33D" stop-opacity="0"/></linearGradient></defs><path d="M0 55 C30 50 40 40 60 42 S100 30 120 34 160 20 180 24 220 10 240 14 280 4 300 6 V70H0Z" fill="url(#hg)"/><path d="M0 55 C30 50 40 40 60 42 S100 30 120 34 160 20 180 24 220 10 240 14 280 4 300 6" stroke="#F2B33D" stroke-width="3" fill="none"/></svg></div>
    <div class="row g10" style="margin-top:12px">${[['Occupation', '87 %'], ['Note', '4,97'], ['Vues', '3,2 k']].map(([a, b]) => `<div class="kpi col f1" style="padding:12px"><span class="muted s12">${a}</span><b class="s18">${b}</b></div>`).join('')}</div>
    <b class="s18" style="display:block;margin:16px 0 8px">Aujourd’hui</b>
    ${[['Arrivée · 15:00', 'Famille Ben Salah · 3 nuits', C.olive, 'key'], ['Départ · 11:00', 'Clara M. · ménage programmé', C.sea, 'route'], ['Demande en attente', 'Youssef K. · 20–22 août · 640 DT', C.harissa, 'alert']].map(([t, d, c, i]) => `<div class="card row g12" style="padding:12px;margin-bottom:10px"><div style="width:42px;height:42px;border-radius:12px;background:${c}1f;display:grid;place-items:center">${ic(i, 20, c)}</div><div class="col f1"><b class="s14">${t}</b><span class="muted s13">${d}</span></div>${ic('chev', 18, C.mute)}</div>`).join('')}
    </div>
    <nav class="tabbar">${[['grid', 'Aujourd’hui'], ['calendar', 'Calendrier'], ['home', 'Annonces'], ['chat', 'Messages'], ['menu', 'Menu']].map(([i, t], k) => `<div class="tab${k === 0 ? ' on' : ''}">${ic(i, 24)}<span>${t}</span></div>`).join('')}</nav><div class="homebar"></div>`);

  S['m13-add-listing'] = () => phone(`${status()}<div class="scroll" style="padding:0 22px">
    <div class="row sb" style="height:50px"><span class="chip">Enregistrer & quitter</span><span class="chip">${ic('sparkle', 14, C.blue)} Aide IA</span></div>
    <span class="muted s13 b" style="display:block;margin-top:10px">Étape 2 sur 6</span>
    <h1 class="s28 xb" style="letter-spacing:-.03em;line-height:1.15;margin:6px 0 6px">Où se trouve ton logement ?</h1>
    <p class="muted s14">L’adresse exacte n’est partagée qu’après la réservation.</p>
    <div class="inp" style="margin-top:16px">${ic('pin', 20, C.blue)}<span>Rue Habib Thameur, Sidi Bou Saïd</span></div>
    <div class="card" style="height:280px;margin-top:14px;overflow:hidden;border-radius:22px;position:relative">${tnMap({ zoom: { lon: 10.3, lat: 36.82, span: .9, ratio: 1 }, labels: ['Tunis', 'Sidi Bou Saïd'], grid: true, compass: false, labelScale: .5 })}
      <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-100%)" class="col g4"><div style="background:${C.blue};width:54px;height:54px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:grid;place-items:center;box-shadow:var(--sh-2)"><span style="transform:rotate(45deg)">${ic('home', 24, '#fff', 2.2)}</span></div></div>
      <span class="badge" style="position:absolute;left:12px;bottom:12px;box-shadow:var(--sh-1)">Gouvernorat : Tunis · Délégation : Carthage</span></div>
    <div class="col g10" style="margin-top:16px">${[['Gouvernorat', 'Tunis'], ['Code postal', '2026']].map(([a, b]) => `<div class="inp col" style="align-items:flex-start;justify-content:center;gap:0;height:60px"><span class="muted s12">${a}</span><b class="s15">${b}</b></div>`).join('')}</div>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:0;background:#fff"><div style="height:4px;background:var(--line)"><div style="width:33%;height:4px;background:${C.ink}"></div></div><div class="row sb" style="padding:14px 22px 34px"><b style="text-decoration:underline">Retour</b><button class="btn btn-p" style="background:${C.ink};box-shadow:none">Suivant</button></div></div><div class="homebar"></div>`);

  S['m14-experiences'] = () => phone(`${status(true)}<div style="position:absolute;inset:0 0 auto 0;height:400px">${scene('sahara')}</div>
    <div style="position:absolute;inset:0 0 auto 0;height:400px;background:linear-gradient(180deg,rgba(14,27,44,.35),rgba(14,27,44,0) 40%,rgba(255,251,243,1) 100%)"></div>
    <div class="col g8" style="position:absolute;top:70px;left:22px;right:22px;color:#fff"><span class="badge" style="align-self:flex-start;background:${C.harissa};color:#fff">${ic('play', 11, '#fff', 2, '#fff')} Expériences</span><h1 style="font-size:32px;line-height:1.1;letter-spacing:-.03em;text-shadow:0 2px 12px rgba(0,0,0,.25)">Vis la Tunisie<br>avec ceux qui la connaissent</h1></div>
    <div class="scroll anim" style="top:330px;padding:0 20px">
      ${[['sahara', 'Coucher de soleil en dromadaire', 'Douz · 3 h', '85 DT', 4.96], ['medina', 'Atelier chéchia & souks', 'Médina de Tunis · 2 h', '60 DT', 4.92], ['djerba', 'Poterie de Guellala', 'Djerba · 2 h 30', '55 DT', 4.9], ['oasis', 'Cuisine en famille : couscous', 'Tozeur · 4 h', '70 DT', 4.98]].map(([s, t, d, p, r], i) => `<div class="card row g12 lcard" style="padding:10px;margin-bottom:12px;border-radius:20px;animation-delay:${i * .08}s"><div style="width:96px;height:96px;border-radius:14px;overflow:hidden">${scene(s)}</div><div class="col g4 f1"><b class="s15">${t}</b><span class="muted s13">${d}</span><div class="row sb" style="margin-top:6px"><span class="s14"><b>${p}</b> <span class="muted">/ pers.</span></span><span class="row g4 s13 b">${star(12)}${r}</span></div></div></div>`).join('')}
    </div>${tabs(0)}`);

  window.DarnaMobile = S;
})();
