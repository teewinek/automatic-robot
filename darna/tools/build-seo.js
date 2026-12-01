#!/usr/bin/env node
/* Darna — builds the static pages that search engines index:
   info/<page>.html, location-vacances/<city>.html, logement/<id>-<name>.html, sitemap.xml and robots.txt.
   Run again after changing shared/pages.js or the listings:  node tools/build-seo.js
   The public address of the site comes from DARNA_SITE (default https://darna.tn). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = (process.env.DARNA_SITE || 'https://darna.tn').replace(/\/$/, '');
const P = require('../shared/pages.js'), R = require('../shared/seed.js');
const fx = fs.readFileSync(path.join(ROOT, 'shared/fx.js'), 'utf8');
const ICONS = Function('return ' + fx.slice(fx.indexOf('const P = {') + 10, fx.indexOf('\n  };', fx.indexOf('const P = {')) + 4))();
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const { esc } = P;
const S = R.seed(), LISTINGS = S.listings.filter(l => l.status === 'active');
const TODAY = new Date().toISOString().slice(0, 10);
const urls = [];
const CITY_IMG = { 'Sidi Bou Saïd': 'sidi-house', 'Hammamet': 'villa-pool', 'Tunis': 'medina-patio', 'Djerba': 'left-flowers', 'Tataouine': 'ksar-flag', 'Nabeul': 'phone-villa', 'Mahdia': 'phone-sidi', 'Tozeur': 'patio-big', 'Kairouan': 'hero-door', 'La Marsa': 'phone-sidi', 'Carthage': 'hero-door', 'Douz': 'ksar-flag', 'Matmata': 'ksar-flag', 'Sousse': 'medina-patio', 'Monastir': 'villa-pool', 'Tabarka': 'left-flowers', 'Kélibia': 'villa-pool', 'Bizerte': 'sidi-house' };
const cityImg = (c) => CITY_IMG[c] || ['sidi-house', 'medina-patio', 'patio-big', 'hero-door', 'left-flowers'][c.length % 5];
const listingSlug = (l) => `${l.id}-${P.slug(l.short)}`;
const price = (v) => new Intl.NumberFormat('fr-FR').format(Math.round(v)).replace(/\u202f/g, ' ');
const GUIDES = P.cities(R.CITIES, R.GOV);

function write(rel, html, prio = 0.6, freq = 'weekly', imgs = []) {
  const file = path.join(ROOT, rel); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html);
  urls.push([rel.replace(/index\.html$/, ''), prio, freq, imgs]);
}
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const ORG = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Darna', alternateName: 'دارنا', url: SITE + '/', logo: SITE + '/img/icon-512.png', areaServed: 'TN', description: 'Plateforme tunisienne de location de vacances : dars, villas et houchs vérifiés.' };
const crumbsLD = (list) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + '/' + u })) });
const faqLD = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

function shell({ rel, title, desc, img, body, jsonld = [], extraScripts = '', lang = 'fr-TN', alts = null }) {
  const depth = rel.split('/').length - 1, base = '../'.repeat(depth), url = SITE + '/' + rel.replace(/index\.html$/, '');
  return `<!doctype html>
<html lang="${lang}"${lang.startsWith('ar') ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${(alts || [[lang, url], ['x-default', url]]).map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${u}">`).join('')}
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#0E3B4A">
<meta property="og:type" content="website"><meta property="og:site_name" content="Darna"><meta property="og:locale" content="${lang.replace('-', '_')}"><meta property="og:locale:alternate" content="${lang.startsWith('ar') ? 'fr_TN' : 'ar_TN'}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/img/${img}.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}/img/${img}.jpg">
<link rel="icon" href="${base}img/icon-192.png"><link rel="apple-touch-icon" href="${base}img/icon-192.png"><link rel="manifest" href="${base}manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Tajawal:wght@500;700;800&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${base}img/${img}.jpg">
<link rel="stylesheet" href="${base}shared/core.css"><link rel="stylesheet" href="${base}web/web.css"><link rel="stylesheet" href="${base}shared/pages.css">
${[ORG, ...jsonld].map(ld).join('\n')}
</head>
<body class="static" data-base="${base}">
<div class="reading" id="reading"></div>
<header class="shead" id="shead"><div class="wrapx in"><a href="${base}web.html" class="row g10" style="color:inherit;text-decoration:none" aria-label="Darna, accueil"><img src="${base}img/icon-192.png" alt="" width="36" height="36" style="border-radius:10px"><span class="wm" style="font-size:26px">darna<i>.</i></span></a>
  <nav class="links" aria-label="Navigation principale"><a href="${base}web.html">Logements</a><a href="${base}location-vacances/">Destinations</a><a href="${base}web.html#exp">Expériences</a><a href="${base}info/devenir-hote.html">Devenir hôte</a><a href="${base}info/aide.html">Aide</a></nav>
  <a class="btn btn-o btn-sm" href="${base}web.html" style="margin-left:auto">${ic('search', 16)} Réserver</a></div></header>
<main>${body}</main>
${P.footer(base, ic)}
<script src="${base}shared/seed.js" defer></script><script src="${base}shared/domain.js" defer></script><script src="${base}shared/store.js" defer></script><script src="${base}shared/fx.js" defer></script><script src="${base}shared/ui.js" defer></script><script src="${base}shared/pages.js" defer></script>${extraScripts}<script src="${base}shared/site.js" defer></script>
</body>
</html>
`;
}
const hero = (img, base, crumbs, kicker, title, lead, extra = '') => `<section class="pg-hero"><div class="bgw"><div class="bg" style="background-image:url('${base}img/${img}.jpg')"></div></div><div class="wrapx">
  <nav class="crumbs" aria-label="Fil d’Ariane">${crumbs.map(([n, u], i) => i < crumbs.length - 1 ? `<a href="${base}${u}">${esc(n)}</a> ›` : `<span aria-current="page">${esc(n)}</span>`).join(' ')}</nav>
  <span class="pg-kick">${esc(kicker)}</span><h1>${esc(title).split(' ').map((w, i) => `<span class="w"><span style="animation-delay:${.1 + i * .06}s">${w}</span></span>`).join(' ')}</h1><p class="pg-lead">${esc(lead)}</p>${extra}</div></section>`;
const card = (l, base) => `<a class="lcard rv" href="${base}logement/${listingSlug(l)}.html"><div class="ph"><img src="${base}${l.photos[0]}" alt="${esc(l.short)}, ${esc(l.type)} à ${esc(l.city)}" loading="lazy">${l.badge ? `<span class="badge">${esc(l.badge)}</span>` : ''}</div><div class="row sb"><b>${esc(l.city)}, Tunisie</b>${l.r ? `<span class="row g4 s14">${ic('star', 13)} ${String(l.r).replace('.', ',')}</span>` : ''}</div><span class="muted s14">${esc(l.short)} · ${esc(l.type)} · ${l.g} voyageurs</span><span class="s15"><b>${price(l.p)} DT</b> <span class="muted">par nuit</span></span></a>`;

/* ---------- info pages ---------- */
const sideNav = (cur, base) => `<aside class="pg-side" aria-label="Pages d’aide">${P.GROUPS.map(([g, n]) => `<b>${esc(n)}</b>${P.PAGES.filter(p => p.g === g).map(p => `<a href="${base}info/${p.slug}.html" class="${p.slug === cur ? 'on' : ''}">${esc(p.nav)}</a>`).join('')}`).join('')}</aside>`;
P.PAGES.forEach(p => {
  const rel = `info/${p.slug}.html`, base = '../', group = P.GROUPS.find(g => g[0] === p.g);
  const crumbs = [['Accueil', 'web.html'], [group[1], `info/${P.PAGES.find(x => x.g === p.g).slug}.html`], [p.nav, rel]];
  const related = P.PAGES.filter(x => x.g === p.g && x.slug !== p.slug).slice(0, 6);
  const hub = p.slug === 'aide' ? `<section class="pg-sec rv"><h2>Toutes les rubriques</h2><div class="hub">${P.GROUPS.map(([g, n, d]) => `<div class="hub-g"><h3>${esc(n)}</h3><span class="muted s13" style="margin-bottom:6px">${esc(d)}</span>${P.PAGES.filter(x => x.g === g).map(x => `<a href="${base}info/${x.slug}.html">${esc(x.nav)} <span>›</span></a>`).join('')}</div>`).join('')}</div></section>` : '';
  const search = p.slug === 'aide' ? `<div class="help-search" role="search"><label for="hq" class="sr-only" style="position:absolute;left:-9999px">Rechercher dans l’aide</label>${ic('search', 22)}<input id="hq" type="search" placeholder="Rechercher : annulation, paiement D17, badge bleu…" autocomplete="off"><div class="help-res" id="hres"></div></div>` : '';
  const body = hero(p.img, base, crumbs, p.k, p.t, p.lead, search) + `<div class="wrapx pg-layout">${sideNav(p.slug, base)}<div class="pg-main" data-page="${p.slug}">${P.render(p, ic, { base })}${hub}
    ${p.cta ? `<div class="pg-cta rv"><b>${esc(p.t)}</b><a class="btn btn-o" href="${base}${p.cta[1]}">${esc(p.cta[0])}</a></div>` : ''}
    <section class="pg-sec rv"><h2>À lire aussi</h2><div class="pg-related">${related.map(x => `<a class="pg-rel" href="${base}info/${x.slug}.html"><span class="pg-ic">${ic(x.ic, 18)}</span><span class="col"><b class="s14">${esc(x.nav)}</b><span class="muted s12">${esc(group[1])}</span></span></a>`).join('')}</div></section></div></div>`;
  const jsonld = [crumbsLD(crumbs), ...(p.faq ? [faqLD(p.faq)] : []), { '@context': 'https://schema.org', '@type': 'WebPage', name: p.t, description: p.d, inLanguage: 'fr-TN', url: SITE + '/' + rel }];
  write(rel, shell({ rel, title: `${p.t} | Darna`, desc: p.d, img: p.img, body, jsonld }), p.g === 'legal' ? 0.3 : p.slug === 'aide' || p.slug === 'devenir-hote' ? 0.8 : 0.6, 'monthly');
});

/* ---------- city guides ---------- */
GUIDES.forEach(g => {
  const rel = `location-vacances/${g.slug}.html`, base = '../';
  const near = LISTINGS.filter(l => l.city === g.city), region = LISTINGS.filter(l => l.city !== g.city && R.GOV[l.city] === g.gov), other = near.length + region.length ? [] : LISTINGS.slice().sort((a, b) => b.r - a.r).slice(0, 4);
  const shown = [...near, ...region, ...other].slice(0, 8), avg = shown.length ? shown.reduce((a, l) => a + l.p, 0) / shown.length : 0;
  const crumbs = [['Accueil', 'web.html'], ['Destinations', 'location-vacances/'], [g.city, rel]];
  const faq = [[`Combien coûte une location de vacances à ${g.city} ?`, avg ? `Sur Darna, les logements ${near.length ? 'à ' + g.city : 'de la région'} coûtent en moyenne ${price(avg)} DT par nuit. Le prix total, frais et taxe de séjour compris, est affiché avant de payer.` : `Les prix dépendent de la saison et du type de logement. Le prix total est toujours affiché avant de payer.`],
    [`Quelle est la meilleure période pour aller à ${g.city} ?`, g.season], ...(g.airport ? [[`Quel aéroport pour ${g.city} ?`, `L’aéroport le plus pratique est ${g.airport}.`]] : []),
    [`Peut-on payer en dinars avec D17 ou Flouci ?`, 'Oui. Darna accepte la carte bancaire, D17, Flouci et le paiement en 3 fois, en dinars tunisiens.']];
  const others = GUIDES.filter(x => x.gov === g.gov && x.slug !== g.slug).concat(GUIDES.filter(x => x.featured && x.gov !== g.gov)).slice(0, 8);
  const body = hero(cityImg(g.city), base, crumbs, g.k, g.t, g.lead, `<div class="row g10 wrap" style="margin-top:22px;animation:pgUp .9s var(--ease) .5s both"><a class="btn btn-o" href="${base}web.html?q=${encodeURIComponent(g.city)}#search">${ic('search', 16)} Voir les disponibilités</a><a class="btn btn-l" style="background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.3)" href="${base}app.html">${ic('phone', 16)} Dans l’app</a></div>`)
    + `<div class="wrapx pg-main" style="padding-top:56px;padding-bottom:20px">
      <div class="facts rv">${[['Prix moyen / nuit', avg ? price(avg) + ' DT' : '—'], ['Logements', shown.length + (near.length ? ' à ' + g.city : ' dans la région')], ['Meilleure période', g.season.split(',')[0].replace(/\.$/, '')], ['Aéroport', g.airport || 'Tunis-Carthage (TUN)']].map(([a, b]) => `<div class="fact"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
      <section class="pg-sec rv"><h2>${near.length ? `Logements à ${esc(g.city)}` : region.length ? `Logements dans le gouvernorat de ${esc(g.gov)}` : 'Nos coups de cœur en Tunisie'}</h2><div class="lcards">${shown.map(l => card(l, base)).join('')}</div></section>
      <section class="pg-sec rv"><h2>Météo à ${esc(g.city)} cette semaine</h2><div id="lwx" data-city="${esc(g.city)}"></div></section>
      <section class="pg-sec rv"><h2>Que faire à ${esc(g.city)} ?</h2><ul class="pg-list">${g.todo.map(t => `<li>${ic('check', 16)}<span>${esc(t)}</span></li>`).join('')}</ul></section>
      <section class="pg-sec rv" style="position:relative"><h2>Sur la carte</h2><div class="tnmap" id="citymap" data-city="${esc(g.city)}" style="height:380px;border-radius:24px;overflow:hidden;position:relative;background:var(--soft)"></div></section>
      <section class="pg-sec rv"><h2>Questions fréquentes</h2><div class="pg-faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}${ic('chev', 18)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
      <section class="pg-sec rv"><h2>Autres destinations</h2><div class="city-grid">${others.map(o => `<a class="city-card" href="${base}location-vacances/${o.slug}.html"><img src="${base}img/${cityImg(o.city)}.jpg" alt="${esc(o.city)}" loading="lazy"><span class="cc-go">${ic('chev', 18)}</span><span class="cc"><b>${esc(o.city)}</b><span>${esc(o.k)}</span></span></a>`).join('')}</div></section></div>`;
  const jsonld = [crumbsLD(crumbs), faqLD(faq), { '@context': 'https://schema.org', '@type': 'TouristDestination', name: g.city, description: g.lead, geo: { '@type': 'GeoCoordinates', latitude: R.CITIES[g.city][1], longitude: R.CITIES[g.city][0] }, containedInPlace: { '@type': 'Country', name: 'Tunisie' } },
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: shown.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/logement/${listingSlug(l)}.html`, name: l.t })) }];
  write(rel, shell({ rel, alts: [['fr-TN', `${SITE}/${rel}`], ['ar-TN', `${SITE}/ar/location-vacances/${g.slug}.html`], ['x-default', `${SITE}/${rel}`]], title: `Location de vacances ${g.city} : dars, villas, appartements | Darna`, desc: g.d, img: cityImg(g.city), body, jsonld, extraScripts: '<script src="../shared/geo.js" defer></script><script src="../shared/world.js" defer></script><script src="../shared/weather.js" defer></script>' }), g.featured ? 0.8 : 0.5);
});

/* destinations index */
(() => {
  const rel = 'location-vacances/index.html', base = '../', crumbs = [['Accueil', 'web.html'], ['Destinations', 'location-vacances/']];
  const byGov = {}; GUIDES.forEach(g => (byGov[g.gov] = byGov[g.gov] || []).push(g));
  const body = hero('sidi-house', base, crumbs, '24 gouvernorats', 'Location de vacances en Tunisie', 'Dars de médina, villas avec piscine, houchs de Djerba et maisons du Sud : choisis ta destination et réserve chez un hôte vérifié.')
    + `<div class="wrapx pg-main" style="padding-top:56px;padding-bottom:20px"><section class="pg-sec rv"><h2>Destinations populaires</h2><div class="city-grid">${GUIDES.filter(g => g.featured).slice(0, 12).map(o => `<a class="city-card" href="${o.slug}.html"><img src="${base}img/${cityImg(o.city)}.jpg" alt="${esc(o.city)}" loading="lazy"><span class="cc-go">${ic('chev', 18)}</span><span class="cc"><b>${esc(o.city)}</b><span>${esc(o.k)}</span></span></a>`).join('')}</div></section>
      <section class="pg-sec rv"><h2>Par gouvernorat</h2><div class="hub">${Object.keys(byGov).sort().map(gv => `<div class="hub-g"><h3>${esc(gv)}</h3>${byGov[gv].map(g => `<a href="${g.slug}.html">Location à ${esc(g.city)} <span>›</span></a>`).join('')}</div>`).join('')}</div></section></div>`;
  write(rel, shell({ rel, title: 'Location de vacances en Tunisie : toutes les destinations | Darna', desc: 'Location de vacances dans les 24 gouvernorats de Tunisie : Sidi Bou Saïd, Hammamet, Djerba, Tozeur, Sousse, Tabarka… Logements vérifiés, paiement en dinars.', img: 'sidi-house', body, jsonld: [crumbsLD(crumbs)] }), 0.9, 'weekly');
})();

/* ---------- listing pages ---------- */
LISTINGS.forEach(l => {
  const rel = `logement/${listingSlug(l)}.html`, base = '../', H = R.HOSTS[l.host] || { name: 'Hôte Darna', short: 'Hôte' }, g = P.cityGuide(l.city, R.GOV[l.city]);
  const revs = S.reviews.filter(r => r.lid === l.id).slice(0, 6), am = (l.am || []).filter(k => R.AMEN[k]);
  const crumbs = [['Accueil', 'web.html'], ['Destinations', 'location-vacances/'], [l.city, `location-vacances/${g.slug}.html`], [l.short, rel]];
  const ph = [...l.photos, ...LISTINGS.filter(x => x.id !== l.id).flatMap(x => x.photos)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 5);
  const body = `<div style="height:84px"></div><div class="wrapx pg-main" style="padding-top:20px;padding-bottom:20px;gap:28px">
      <nav class="crumbs" style="opacity:1;color:var(--mute)" aria-label="Fil d’Ariane">${crumbs.map(([n, u], i) => i < crumbs.length - 1 ? `<a href="${base}${u}">${esc(n)}</a> ›` : `<span aria-current="page">${esc(n)}</span>`).join(' ')}</nav>
      <div class="col g6"><h1 class="xb" style="font-size:clamp(26px,3.4vw,40px);letter-spacing:-.03em">${esc(l.t)}</h1><span class="row g10 wrap s15">${l.r ? `${ic('star', 15)} <b>${String(l.r).replace('.', ',')}</b> · ${l.n} avis ·` : ''} ${esc(l.city)}, ${esc(R.GOV[l.city] || '')}, Tunisie</span></div>
      <div class="gal5">${ph.map((p, i) => `<img src="${base}${p}" alt="${esc(l.short)} · photo ${i + 1}" ${i ? 'loading="lazy"' : ''}>`).join('')}</div>
      <div class="pg-layout" style="grid-template-columns:minmax(0,1fr) 340px;padding:10px 0">
        <div class="col" style="gap:34px"><section class="pg-sec"><h2>${esc(l.type)} · hôte : ${esc(H.short)}</h2><p>${l.g} voyageurs · ${l.bd} chambre${l.bd > 1 ? 's' : ''} · ${l.bt} salle${l.bt > 1 ? 's' : ''} de bain${l.minNights > 1 ? ` · ${l.minNights} nuits minimum` : ''}</p><p>${esc(l.desc || '')}</p></section>
          <section class="pg-sec"><h2>Équipements</h2><div class="amen">${am.map(k => `<span>${ic(R.AMEN[k][0], 20)} ${esc(R.AMEN[k][1])}</span>`).join('')}</div></section>
          ${revs.length ? `<section class="pg-sec"><h2>Avis des voyageurs</h2><div class="pg-cards">${revs.map(r => `<div class="rev"><b>${esc(r.who || 'Voyageur')}${r.from ? ' · ' + esc(r.from) : ''}</b><span class="row g4 s13">${ic('star', 13)} ${r.r || 5}/5</span><p style="margin:0;font-size:14.5px">${esc(r.t || '')}</p></div>`).join('')}</div></section>` : ''}
          <section class="pg-sec"><h2>Météo à ${esc(l.city)}</h2><div id="lwx" data-city="${esc(l.city)}"></div></section>
          <section class="pg-sec"><h2>À découvrir autour</h2><ul class="pg-list">${g.todo.slice(0, 4).map(t => `<li>${ic('check', 16)}<span>${esc(t)}</span></li>`).join('')}</ul><p><a href="${base}location-vacances/${g.slug}.html">Guide de ${esc(l.city)} ›</a></p></section></div>
        <aside class="sticky-book"><span class="s15"><b class="s24">${price(l.p)} DT</b> <span class="muted">par nuit</span></span>${l.instant ? `<span class="row g6 s13">${ic('zap', 15)} Réservation instantanée</span>` : ''}<span class="row g6 s13">${ic('shield', 15)} Inclus : Darna Protect</span><a class="btn btn-o btn-w" href="${base}web.html#room-${l.id}">Voir les dates et réserver</a><a class="btn btn-l btn-w" href="${base}app.html">${ic('phone', 16)} Ouvrir dans l’app</a><span class="muted s12">Paiement en dinars : carte, D17, Flouci, 3 fois.</span></aside></div></div>`;
  const [lon, lat] = R.CITIES[l.city];
  const jsonld = [crumbsLD(crumbs), { '@context': 'https://schema.org', '@type': 'VacationRental', name: l.t, identifier: String(l.id), url: SITE + '/' + rel, description: l.desc, image: ph.map(p => SITE + '/' + p), brand: { '@type': 'Brand', name: 'Darna' },
    latitude: lat, longitude: lon, address: { '@type': 'PostalAddress', addressLocality: l.city, addressRegion: R.GOV[l.city], addressCountry: 'TN' },
    containsPlace: { '@type': 'Accommodation', additionalType: 'EntirePlace', occupancy: { '@type': 'QuantitativeValue', value: l.g }, numberOfBedrooms: l.bd, numberOfBathroomsTotal: l.bt, amenityFeature: am.map(k => ({ '@type': 'LocationFeatureSpecification', name: R.AMEN[k][1], value: true })) },
    ...(l.r && l.n ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: l.r, ratingCount: l.n, bestRating: 5 } } : {}),
    makesOffer: { '@type': 'Offer', priceCurrency: 'TND', price: l.p, priceSpecification: { '@type': 'UnitPriceSpecification', price: l.p, priceCurrency: 'TND', unitText: 'nuit' } } }];
  write(rel, shell({ rel, extraScripts: '<script src="../shared/weather.js" defer></script>', title: `${l.t} · ${l.city} | Darna`, desc: `${l.type} à ${l.city} pour ${l.g} voyageurs, ${l.bd} chambre(s), à partir de ${l.p} DT la nuit.${l.r ? ' Noté ' + String(l.r).replace('.', ',') + '/5.' : ''} Réservation en ligne, paiement en dinars.`.slice(0, 160), img: l.photos[0].replace(/^img\/|\.jpg$/g, ''), body, jsonld }), 0.7, 'daily', l.photos);
});

/* ---------- experiences and services ---------- */
const EXPS = S.exps.filter(e => e.active !== false), expSlug = (e) => `${e.id}-${P.slug(e.t)}`;
EXPS.forEach(e => {
  const rel = `experience/${expSlug(e)}.html`, base = '../', svc = e.kind === 'service', g = P.cityGuide(e.city, R.GOV[e.city]);
  const crumbs = [['Accueil', 'web.html'], [svc ? 'Services' : 'Expériences', 'experience/'], [e.t, rel]];
  const body = hero(e.img, base, crumbs, `${svc ? 'Service' : 'Expérience'} · ${e.cat} · ${e.city}`, e.t, e.desc, `<div class="row g10 wrap" style="margin-top:22px"><a class="btn btn-o" href="${base}web.html">${ic('calendar', 16)} Réserver · ${price(e.p)} DT / ${esc(e.unit || 'pers.')}</a><a class="btn btn-l" style="background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.3)" href="${base}app.html">${ic('phone', 16)} Dans l’app</a></div>`)
    + `<div class="wrapx pg-main" style="padding-top:50px;padding-bottom:20px"><div class="facts rv">${[['Durée', e.dur], ['Prix', price(e.p) + ' DT / ' + (e.unit || 'pers.')], ['Note', e.r ? String(e.r).replace('.', ',') + ' / 5 (' + e.n + ' avis)' : 'Nouveau'], ['Ville', e.city]].map(([a, b]) => `<div class="fact"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
      <section class="pg-sec rv"><h2>À propos</h2><p>${esc(e.desc)}</p><p>Avec ${esc((R.HOSTS[e.host] || {}).name || 'un hôte Darna')}, ${svc ? 'prestataire' : 'guide'} à l’identité vérifiée. Paiement en dinars par carte, D17 ou Flouci, annulation gratuite jusqu’à 24 h avant.</p></section>
      <section class="pg-sec rv"><h2>Autour de ${esc(e.city)}</h2><ul class="pg-list">${g.todo.slice(0, 4).map(t => `<li>${ic('check', 16)}<span>${esc(t)}</span></li>`).join('')}</ul><p><a href="${base}location-vacances/${g.slug}.html">Location de vacances à ${esc(e.city)} ›</a></p></section></div>`;
  const offer = { '@type': 'Offer', price: e.p, priceCurrency: 'TND', availability: 'https://schema.org/InStock', url: SITE + '/' + rel };
  const jsonld = [crumbsLD(crumbs), svc ? { '@context': 'https://schema.org', '@type': 'Service', name: e.t, serviceType: e.cat, description: e.desc, areaServed: { '@type': 'City', name: e.city }, provider: { '@type': 'Organization', name: 'Darna' }, offers: offer, image: SITE + '/img/' + e.img + '.jpg' }
    : { '@context': 'https://schema.org', '@type': 'TouristTrip', name: e.t, description: e.desc, touristType: e.cat, offers: offer, image: SITE + '/img/' + e.img + '.jpg', itinerary: { '@type': 'Place', name: e.city, address: { '@type': 'PostalAddress', addressLocality: e.city, addressCountry: 'TN' } } }];
  write(rel, shell({ rel, title: `${e.t} · ${e.city} | Darna`, desc: `${e.t} à ${e.city}, Tunisie : ${e.desc}`.slice(0, 158), img: e.img, body, jsonld }), 0.6, 'weekly', ['img/' + e.img + '.jpg']);
});
(() => {
  const rel = 'experience/index.html', base = '../', crumbs = [['Accueil', 'web.html'], ['Expériences et services', 'experience/']];
  const grid = (L) => `<div class="city-grid">${L.map(e => `<a class="city-card" href="${expSlug(e)}.html"><img src="${base}img/${e.img}.jpg" alt="${esc(e.t)}" loading="lazy"><span class="cc-go">${ic('chev', 18)}</span><span class="cc"><b style="font-size:18px">${esc(e.t)}</b><span>${esc(e.city)} · ${price(e.p)} DT</span></span></a>`).join('')}</div>`;
  const body = hero('ksar-flag', base, crumbs, 'Guides et prestataires vérifiés', 'Expériences et services en Tunisie', 'Désert, artisanat, cuisine, patrimoine, mais aussi chef à domicile, transfert aéroport, photographe et hammam.')
    + `<div class="wrapx pg-main" style="padding-top:50px;padding-bottom:20px"><section class="pg-sec rv"><h2>Expériences</h2>${grid(EXPS.filter(e => e.kind !== 'service'))}</section><section class="pg-sec rv"><h2>Services</h2>${grid(EXPS.filter(e => e.kind === 'service'))}</section></div>`;
  write(rel, shell({ rel, title: 'Expériences et services en Tunisie | Darna', desc: 'Expériences locales (désert, artisanat, cuisine) et services (chef à domicile, transfert aéroport, photographe, hammam) réservables en dinars en Tunisie.', img: 'ksar-flag', body, jsonld: [crumbsLD(crumbs), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: EXPS.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/experience/${expSlug(e)}.html`, name: e.t })) }] }), 0.8, 'weekly');
})();

/* ---------- Arabic city guides (searches in Arabic from Tunisia and abroad) ---------- */
const AR = { 'Tunis': 'تونس', 'Sidi Bou Saïd': 'سيدي بوسعيد', 'La Marsa': 'المرسى', 'Carthage': 'قرطاج', 'Bizerte': 'بنزرت', 'Tabarka': 'طبرقة', 'Aïn Draham': 'عين دراهم', 'Hammamet': 'الحمامات', 'Nabeul': 'نابل', 'Kélibia': 'قليبية', 'Sousse': 'سوسة', 'Monastir': 'المنستير', 'Mahdia': 'المهدية', 'Kairouan': 'القيروان', 'El Jem': 'الجم', 'Sfax': 'صفاقس', 'Gabès': 'قابس', 'Djerba': 'جربة', 'Matmata': 'مطماطة', 'Douz': 'دوز', 'Tozeur': 'توزر', 'Tataouine': 'تطاوين', 'Gafsa': 'قفصة', 'Le Kef': 'الكاف', 'Kerkennah': 'قرقنة', 'Ariana': 'أريانة', 'Ben Arous': 'بن عروس', 'La Manouba': 'منوبة', 'Zaghouan': 'زغوان', 'Béja': 'باجة', 'Siliana': 'سليانة', 'Kasserine': 'القصرين', 'Sidi Bouzid': 'سيدي بوزيد', 'Médenine': 'مدنين', 'Kébili': 'قبلي' };
GUIDES.filter(g => AR[g.city]).forEach(g => {
  const a = AR[g.city], rel = `ar/location-vacances/${g.slug}.html`, base = '../../', fr = `${SITE}/location-vacances/${g.slug}.html`;
  const near = LISTINGS.filter(l => l.city === g.city || R.GOV[l.city] === g.gov), shown = (near.length ? near : LISTINGS.slice().sort((x, y) => y.r - x.r).slice(0, 4)).slice(0, 8);
  const avg = shown.length ? shown.reduce((s0, l) => s0 + l.p, 0) / shown.length : 0, south = R.CITIES[g.city][1] < 34.5;
  const faq = [[`كم يكلف كراء منزل للعطلة في ${a}؟`, `على دارنا، معدل السعر حوالي ${price(avg)} دينار لليلة، والسعر الجملي مع المصاريف يظهر قبل الدفع.`], [`ما هو أفضل وقت لزيارة ${a}؟`, south ? 'من أكتوبر إلى أفريل، عندما يكون الطقس معتدلاً.' : 'من ماي إلى أكتوبر للبحر والشواطئ، والربيع للتجوال.'], ['هل يمكن الدفع بالدينار التونسي؟', 'نعم: بالبطاقة البنكية، D17، Flouci أو الدفع على ثلاث مرات.']];
  const crumbs = [['الرئيسية', 'web.html'], ['الوجهات', 'location-vacances/'], [a, rel]];
  const body = hero(cityImg(g.city), base, crumbs, `ولاية ${AR[g.gov] || g.gov || ''}`.trim(), `كراء منازل للعطلة في ${a}`, `ديار وفيلات وشقق ونزل تم التحقق منها في ${a}، مع مضيفين تونسيين بهويات موثّقة. الدفع بالدينار وإلغاء مرن.`, `<div class="row g10 wrap" style="margin-top:22px"><a class="btn btn-o" href="${base}web.html?q=${encodeURIComponent(g.city)}#search">${ic('search', 16)} شوف التواريخ المتاحة</a><a class="btn btn-l" style="background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.3)" href="${base}location-vacances/${g.slug}.html" hreflang="fr">Version française</a></div>`)
    + `<div class="wrapx pg-main" style="padding-top:50px;padding-bottom:20px"><section class="pg-sec rv"><h2>منازل في ${a} وما جاورها</h2><div class="lcards">${shown.map(l => card(l, base)).join('')}</div></section>
      <section class="pg-sec rv"><h2>أسئلة متكررة</h2><div class="pg-faq">${faq.map(([q, x]) => `<details><summary>${esc(q)}${ic('chev', 18)}</summary><p>${esc(x)}</p></details>`).join('')}</div></section></div>`;
  write(rel, shell({ rel, lang: 'ar-TN', alts: [['ar-TN', `${SITE}/${rel}`], ['fr-TN', fr], ['x-default', fr]], title: `كراء منازل للعطلة في ${a} · ديار وفيلات | دارنا Darna`, desc: `كراء ديار وفيلات وشقق للعطلة في ${a}، تونس: مضيفون موثّقون، الدفع بالدينار، إلغاء مرن.`, img: cityImg(g.city), body, jsonld: [crumbsLD(crumbs), faqLD(faq)] }), g.featured ? 0.7 : 0.4, 'weekly', ['img/' + cityImg(g.city) + '.jpg']);
});
AR['Médenine'] = AR['Médenine'];

/* ---------- plan du site ---------- */
(() => {
  const rel = 'info/plan-du-site.html', base = '../';
  const body = hero('hero-door', base, [['Accueil', 'web.html'], ['Plan du site', rel]], 'Toutes les pages', 'Plan du site', 'Toutes les pages de Darna, au même endroit.')
    + `<div class="wrapx pg-main" style="padding-top:50px;padding-bottom:50px"><div class="hub">${P.GROUPS.map(([g, n]) => `<div class="hub-g"><h3>${esc(n)}</h3>${P.PAGES.filter(p => p.g === g).map(p => `<a href="${p.slug}.html">${esc(p.nav)}</a>`).join('')}</div>`).join('')}<div class="hub-g"><h3>Applications</h3><a href="${base}web.html">Site de réservation</a><a href="${base}app.html">Application mobile</a></div></div>
      <section class="pg-sec"><h2>Destinations</h2><div class="city-list">${GUIDES.map(g => `<a href="${base}location-vacances/${g.slug}.html">Location à ${esc(g.city)}</a>`).join('')}</div></section>
      <section class="pg-sec"><h2>Logements</h2><div class="city-list">${LISTINGS.map(l => `<a href="${base}logement/${listingSlug(l)}.html">${esc(l.short)} · ${esc(l.city)}</a>`).join('')}</div></section></div>`;
  write(rel, shell({ rel, title: 'Plan du site | Darna', desc: 'Plan du site Darna : aide, accueil de voyageurs, entreprise, destinations et logements en Tunisie.', img: 'hero-door', body }), 0.3, 'monthly');
})();

/* ---------- sitemap and robots ---------- */
urls.unshift(['web.html', 1, 'daily'], ['', 0.9, 'weekly'], ['app.html', 0.6, 'monthly']);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map(([u, p, f, i]) => `  <url><loc>${SITE}/${u}</loc><lastmod>${TODAY}</lastmod><changefreq>${f}</changefreq><priority>${p.toFixed(1)}</priority>${(i || []).map(x => `<image:image><image:loc>${SITE}/${x}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /api/\nDisallow: /server/\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${urls.length} pages dans sitemap.xml (${P.PAGES.length} pages d’info, ${GUIDES.length} destinations, ${LISTINGS.length} logements) · site ${SITE}`);
