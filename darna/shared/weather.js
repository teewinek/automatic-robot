/* Darna — real weather from Open-Meteo (free, no key, open data), with animated icons.
   If the service cannot be reached, a seasonal estimate is shown and clearly labelled as such. */
(function (root) {
  const API = 'https://api.open-meteo.com/v1/forecast';
  const KEY = 'darna.wx.v1', TTL = 20 * 60 * 1000;
  const coords = (c) => { const C = (root.Store && Store.CITIES) || (root.DATA && DATA.CITIES) || {}; return C[c]; };

  /* WMO weather codes */
  function info(code, day = true) {
    if (code == null) return { k: 'cloud', t: 'Inconnu' };
    if (code === 0) return { k: day ? 'sun' : 'moon', t: day ? 'Ensoleillé' : 'Ciel dégagé' };
    if (code <= 2) return { k: day ? 'part' : 'partn', t: 'Peu nuageux' };
    if (code === 3) return { k: 'cloud', t: 'Couvert' };
    if (code === 45 || code === 48) return { k: 'fog', t: 'Brouillard' };
    if (code >= 51 && code <= 57) return { k: 'rain', t: 'Bruine' };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { k: 'rain', t: code >= 80 ? 'Averses' : 'Pluie' };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { k: 'snow', t: 'Neige' };
    if (code >= 95) return { k: 'storm', t: 'Orage' };
    return { k: 'cloud', t: 'Nuageux' };
  }
  /* animated icons (CSS classes in core.css: .wxi) */
  function icon(code, day = true, s = 28) {
    const k = info(code, day).k;
    const sun = (cx, cy, r) => `<g class="wsun"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#F2B33D"/><g class="rays" style="transform-origin:${cx}px ${cy}px">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="${cx}" y1="${cy - r - 3}" x2="${cx}" y2="${cy - r - 7}" stroke="#F2B33D" stroke-width="2.4" stroke-linecap="round" transform="rotate(${a} ${cx} ${cy})"/>`).join('')}</g></g>`;
    const moon = (cx, cy) => `<path d="M${cx + 6} ${cy - 9}a10 10 0 1 0 6 14a8 8 0 0 1-6-14z" fill="#F7D87A" class="wmoon"/>`;
    const cloud = (x, y, c = '#fff', cls = 'wcl') => `<path class="${cls}" d="M${x} ${y}h20a6 6 0 0 0 0-12a8 8 0 0 0-15-3a6 6 0 0 0-5 15z" fill="${c}" stroke="#9fb3c8" stroke-width="1.2"/>`;
    const drops = (n, x0) => Array.from({ length: n }, (_, i) => `<line class="wdrop" style="animation-delay:${i * .25}s" x1="${x0 + i * 6}" y1="30" x2="${x0 + i * 6 - 2}" y2="35" stroke="#3d87bd" stroke-width="2" stroke-linecap="round"/>`).join('');
    const body = {
      sun: sun(20, 20, 7), moon: moon(16, 20),
      part: sun(15, 14, 6) + cloud(12, 30), partn: moon(12, 16) + cloud(12, 30),
      cloud: cloud(6, 24, '#e6edf3') + cloud(12, 30), fog: cloud(10, 22, '#e6edf3') + `<g class="wfog"><line x1="6" y1="30" x2="34" y2="30" stroke="#9fb3c8" stroke-width="2.2" stroke-linecap="round"/><line x1="10" y1="35" x2="30" y2="35" stroke="#9fb3c8" stroke-width="2.2" stroke-linecap="round"/></g>`,
      rain: cloud(10, 24, '#dfe7ef') + drops(4, 13), storm: cloud(10, 24, '#c9d3dd') + `<path class="wbolt" d="M21 25l-4 7h4l-3 6 7-9h-4l3-4z" fill="#F2B33D"/>`,
      snow: cloud(10, 24, '#eef3f7') + [14, 20, 26].map((x, i) => `<circle class="wdrop" style="animation-delay:${i * .3}s" cx="${x}" cy="32" r="1.8" fill="#8fb7d6"/>`).join('')
    }[k];
    return `<svg class="wxi wx-${k}" width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">${body}</svg>`;
  }

  /* seasonal estimate (only when the live service is unavailable) */
  const CLIM = { n: [12, 12, 14, 17, 21, 25, 28, 29, 26, 22, 17, 13], c: [12, 13, 15, 18, 22, 26, 28, 29, 26, 22, 17, 13], s: [11, 13, 17, 21, 26, 31, 34, 33, 29, 23, 16, 12] };
  function estimate(city, offset = 0) {
    const [lon, lat] = coords(city) || [10, 36]; const m = (new Date().getMonth() + Math.floor(offset / 30)) % 12, reg = lat > 36 ? 'n' : lat < 34.5 ? 's' : 'c';
    const t = CLIM[reg][m] + Math.round(Math.sin((lon * 7 + lat * 3 + offset) % 6.28) * 2);
    const wet = reg === 'n' && (m >= 10 || m <= 2), code = wet ? [3, 61, 2, 1][(Math.round(lon * 10) + offset) % 4] : reg === 's' ? 0 : [0, 1, 2][(Math.round(lat * 10) + offset) % 3];
    return { t, code, cloud: code >= 3 ? 80 : code ? 40 : 5, wind: 12 + Math.round(lat % 7), rain: code >= 61 ? 2 : 0, day: true, real: false };
  }

  const cache = () => { try { const c = JSON.parse(sessionStorage.getItem(KEY) || '{}'); return Date.now() - (c.at || 0) < TTL ? c : { at: Date.now(), cur: {}, fc: {} }; } catch (e) { return { at: Date.now(), cur: {}, fc: {} }; } };
  const save = (c) => { try { sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { } };
  async function get(url) { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000); try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error('météo ' + r.status); return await r.json(); } finally { clearTimeout(t); } }

  /* current weather for several cities in one request */
  async function current(cities) {
    const c = cache(), miss = cities.filter(x => !c.cur[x] && coords(x)); let real = true;
    if (miss.length) {
      try {
        const q = new URLSearchParams({ latitude: miss.map(x => coords(x)[1]).join(','), longitude: miss.map(x => coords(x)[0]).join(','), current: 'temperature_2m,weather_code,cloud_cover,wind_speed_10m,precipitation,is_day', timezone: 'Africa/Tunis' });
        const j = await get(API + '?' + q); const arr = Array.isArray(j) ? j : [j];
        arr.forEach((r, i) => { const k = r.current || {}; c.cur[miss[i]] = { t: Math.round(k.temperature_2m), code: k.weather_code, cloud: k.cloud_cover, wind: Math.round(k.wind_speed_10m), rain: k.precipitation, day: k.is_day !== 0, real: true }; });
        save(c);
      } catch (e) { real = false; }
    }
    const out = {}; cities.forEach(x => { out[x] = c.cur[x] || estimate(x); }); out._real = real && cities.every(x => (c.cur[x] || {}).real); return out;
  }
  /* 7-day forecast for one city */
  async function forecast(city) {
    const c = cache(); if (c.fc[city]) return c.fc[city]; const ll = coords(city); if (!ll) return null;
    try {
      const q = new URLSearchParams({ latitude: ll[1], longitude: ll[0], current: 'temperature_2m,weather_code,cloud_cover,wind_speed_10m,precipitation,is_day,relative_humidity_2m', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max', timezone: 'Africa/Tunis', forecast_days: 7 });
      const j = await get(API + '?' + q), k = j.current || {}, d = j.daily || {};
      const r = { real: true, now: { t: Math.round(k.temperature_2m), code: k.weather_code, cloud: k.cloud_cover, wind: Math.round(k.wind_speed_10m), hum: k.relative_humidity_2m, day: k.is_day !== 0 }, days: (d.time || []).map((t, i) => ({ d: t, code: d.weather_code[i], max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]), pp: d.precipitation_probability_max ? d.precipitation_probability_max[i] : null })) };
      c.fc[city] = r; save(c); return r;
    } catch (e) {
      const now = estimate(city); return { real: false, now: { ...now, hum: 60 }, days: Array.from({ length: 7 }, (_, i) => { const e = estimate(city, i); const d = new Date(); d.setDate(d.getDate() + i); return { d: d.toISOString().slice(0, 10), code: e.code, max: e.t + 4, min: e.t - 5, pp: e.code >= 61 ? 60 : 10 }; }) };
    }
  }
  const DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  /* ready-made weather card (listing pages in the app and the site) */
  async function card(el, city) {
    if (!el) return; el.innerHTML = `<div class="wxcard loading"><div class="sk" style="height:120px;border-radius:18px"></div></div>`;
    const f = await forecast(city); if (!f || !el.isConnected) return; const i = info(f.now.code, f.now.day);
    el.innerHTML = `<div class="wxcard ${'wxbg-' + i.k}"><div class="wx-sky"><span class="wx-c1"></span><span class="wx-c2"></span>${['rain', 'storm'].includes(i.k) ? '<span class="wx-rain"></span>' : ''}</div>
      <div class="row g14" style="position:relative"><span class="wx-big">${icon(f.now.code, f.now.day, 64)}</span><div class="col f1"><span class="s13" style="opacity:.85">Météo à ${city.replace(/</g, '')} · maintenant</span><b class="wx-t">${f.now.t}°</b><span class="s14">${i.t} · vent ${f.now.wind} km/h${f.now.hum != null ? ' · humidité ' + f.now.hum + ' %' : ''}</span></div></div>
      <div class="wx-days">${f.days.map((d, k) => `<div class="wx-d" style="--d:${k * 60}ms"><span>${k ? DAYS[new Date(d.d).getDay()] : 'Auj.'}</span>${icon(d.code, true, 30)}<b>${d.max}°</b><span class="muted">${d.min}°</span>${d.pp != null && d.pp >= 30 ? `<small>${d.pp} %</small>` : ''}</div>`).join('')}</div>
      <span class="wx-src">${f.real ? 'Données en direct · Open-Meteo' : 'Estimation saisonnière (service météo injoignable)'}</span></div>`;
  }
  root.Weather = { info, icon, current, forecast, card, estimate };
})(typeof window !== 'undefined' ? window : globalThis);
