/* Darna — shared kit: icons, motion helpers, interactive Tunisia map */
(function () {
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
    globe2: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1"/>',
    pool: '<path d="M2 19c2 0 2-1.5 4-1.5S8 19 10 19s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><path d="M8 16V6a2 2 0 0 1 4 0M16 16V6a2 2 0 0 0-4 0M8 10h8"/>',
    car: '<path d="M5 16v-5l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/>',
    snow: '<path d="M12 2v20M4 7l16 10M20 7 4 17"/>',
    cup: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2.4.6 4 2.4 4 5.2"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    chev: '<path d="m9 6 6 6-6 6"/>', back: '<path d="m15 6-6 6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
    share: '<path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    check: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    sparkle: '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/><path d="M19 3v4M17 5h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2"/>',
    alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    bed: '<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.5"/>',
    bath: '<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M6 12V5a2 2 0 0 1 4 0"/>',
    send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>',
    tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
    wave: '<path d="M2 12c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
    dune: '<path d="M2 18c4-6 8-8 12-6s6 4 8 6"/><path d="M2 21h20"/><circle cx="17" cy="6" r="2.5"/>',
    arch: '<path d="M5 21V11a7 7 0 0 1 14 0v10"/><path d="M9 21v-8a3 3 0 0 1 6 0v8M3 21h18"/>',
    island: '<path d="M3 18c3-2 15-2 18 0"/><path d="M12 17c0-4 .5-7 0-10"/><path d="M12 7c-2-2-5-2-6 0 2 0 4 .3 6 0zM12 7c2-2 5-2 6 0-2 0-4 .3-6 0z"/>',
    tree: '<path d="M12 22v-6M7 16h10l-5-13z"/>',
    flame: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
    play: '<path d="M7 4v16l13-8z"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    logout: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l-5-5 5-5M5 12h11"/>',
    swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>',
    sort: '<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18M12 8S9 3 7 4s0 4 5 4zM12 8s3-5 5-4 0 4-5 4z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8"/><path d="M20 3v5h-5"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    command: '<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    hub: '<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="12" cy="21" r="2"/><path d="M6 6l4 4M18 6l-4 4M12 15v4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eur: '<path d="M17 6a7 7 0 1 0 0 12M4 10h9M4 14h9"/>'
  };
  const ic = (n, s = 20, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
  const customLogo = () => { try { return window.Store && Store.s && Store.s.settings.brand && Store.s.settings.brand.logo; } catch (e) { return null; } };
  /* logo: a Sidi Bou Saïd door under a black-and-white horseshoe arch (classes let the intro animate each part) */
  const logo = (s = 40, mono) => customLogo() ? `<img class="logo" src="${Store.fileUrl(customLogo())}" alt="" width="${s}" height="${s}" style="width:${s}px;height:${s}px;object-fit:cover;border-radius:${Math.round(s * .29)}px;display:inline-block">` : (() => {
    const id = 'dl' + s, ink = '#10212B', studs = (x0, ys) => ys.map(y => [0, 1, 2].map(k => `<circle cx="${x0 + k * 2.1}" cy="${y}" r=".62"/>`).join('')).join('');
    const flower = (y) => `<g class="lg-fl" transform="translate(24 ${y})"><circle r=".7"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(Math.cos(a * Math.PI / 180) * 1.55).toFixed(2)}" cy="${(Math.sin(a * Math.PI / 180) * 1.55).toFixed(2)}" r=".5"/>`).join('')}</g>`;
    return `<svg class="logo dlogo" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><defs>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3FB4F2"/><stop offset="1" stop-color="#1678C9"/></linearGradient>
      <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#F4EADA"/></linearGradient>
      <radialGradient id="${id}g" cx=".5" cy=".62" r=".55"><stop offset="0" stop-color="#FFF4CF"/><stop offset=".55" stop-color="#F2B33D"/><stop offset="1" stop-color="#F07F2D" stop-opacity="0"/></radialGradient>
      <clipPath id="${id}c"><path d="M12.6 43V23.4a11.4 11.4 0 0 1 22.8 0V43z"/></clipPath></defs>
      <rect class="lg-tile" x="1" y="1" width="46" height="46" rx="13" fill="url(#${id}t)" stroke="${mono ? 'rgba(255,255,255,.25)' : '#E6DCCB'}" stroke-width="1"/>
      <path class="lg-arch" d="M8.4 43V23.4a15.6 15.6 0 0 1 31.2 0V43" fill="none" stroke="${ink}" stroke-width="7.2" stroke-linejoin="round"/>
      <path class="lg-arch-w" d="M8.4 43V23.4a15.6 15.6 0 0 1 31.2 0V43" fill="none" stroke="#fff" stroke-width="4.6"/>
      <path class="lg-vous" d="M8.4 25.5a15.6 15.6 0 0 1 31.2 0" fill="none" stroke="${ink}" stroke-width="4.6" pathLength="11" stroke-dasharray="1 1" stroke-dashoffset="-.5"/>
      <circle class="lg-key" cx="24" cy="7.8" r="2.1" fill="#fff" stroke="${ink}" stroke-width="1"/>
      <g clip-path="url(#${id}c)"><rect class="lg-glow" x="10" y="10" width="28" height="34" fill="url(#${id}g)"/>
        <g class="lg-dl"><path d="M12.6 43V23.4A11.4 11.4 0 0 1 24 12V43z" fill="url(#${id}b)" stroke="${ink}" stroke-width=".9"/><g fill="${ink}">${studs(14.6, [19.5, 25, 33, 38.5])}</g><circle cx="20.4" cy="29" r="1.7" fill="none" stroke="${ink}" stroke-width=".9"/><rect x="19.9" y="26.4" width="1" height="1.2" fill="${ink}"/></g>
        <g class="lg-dr"><path d="M35.4 43V23.4A11.4 11.4 0 0 0 24 12V43z" fill="url(#${id}b)" stroke="${ink}" stroke-width=".9"/><g fill="${ink}">${studs(27.2, [19.5, 25, 33, 38.5])}</g><circle cx="27.6" cy="29" r="1.7" fill="none" stroke="${ink}" stroke-width=".9"/><rect x="27.1" y="26.4" width="1" height="1.2" fill="${ink}"/></g>
        <g fill="${ink}">${flower(18)}${flower(26)}${flower(34)}</g></g>
      <path d="M12.6 43V23.4a11.4 11.4 0 0 1 22.8 0V43" fill="none" stroke="${ink}" stroke-width="1.1"/><path d="M5 43.2h38" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" class="lg-sill"/></svg>`; })();
  const wm = (cls = '') => `<span class="wm ${cls}">darna<i>.</i></span>`;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/ /g, ' ');
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* count-up numbers: <b data-count="4820" data-suffix=" DT"> */
  function countUp(root) {
    $$('[data-count]', root).forEach(el => {
      const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
      const t0 = performance.now(), d = reduce() ? 1 : 1200;
      const step = (t) => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 4), v = to * e; el.textContent = pre + (dec ? v.toFixed(dec).replace('.', ',') : fmt(v)) + suf; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
  /* reveal on scroll with stagger */
  let io;
  function reveal(root) {
    if (!io) io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('.rv:not(.in)', root).forEach((el, i) => { el.style.setProperty('--d', (el.dataset.d || (i % 8) * 60) + 'ms'); io.observe(el); });
  }
  /* ripple on press */
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn, .rip'); if (!b || reduce()) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span'); const d = Math.max(r.width, r.height) * 2;
    s.className = 'ripple'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 650);
  });
  /* heart burst */
  function burst(el, color = '#E8475B') {
    const r = el.getBoundingClientRect(), host = document.body;
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('i'); p.className = 'spark';
      const a = (i / 10) * Math.PI * 2, dist = 26 + Math.random() * 14;
      p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${i % 3 ? color : '#F2B33D'};--tx:${Math.cos(a) * dist}px;--ty:${Math.sin(a) * dist}px`;
      host.appendChild(p); setTimeout(() => p.remove(), 700);
    }
    if (navigator.vibrate) navigator.vibrate(12);
  }
  /* jasmine petals confetti */
  function petals(container, n = 36) {
    if (reduce()) return;
    const box = container.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i'); p.className = 'petal';
      const x = box.left + Math.random() * box.width, dur = 2200 + Math.random() * 1800;
      p.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18"><g fill="#fff" stroke="#f3e6c8" stroke-width=".6"><ellipse cx="10" cy="5" rx="3" ry="5"/><ellipse cx="10" cy="15" rx="3" ry="5"/><ellipse cx="5" cy="10" rx="5" ry="3"/><ellipse cx="15" cy="10" rx="5" ry="3"/></g><circle cx="10" cy="10" r="2" fill="#F2B33D"/></svg>';
      p.style.cssText = `left:${x}px;top:${box.top - 30}px;--fall:${box.height + 60}px;--sway:${(Math.random() - .5) * 120}px;--rot:${Math.random() * 720 - 360}deg;animation-duration:${dur}ms;animation-delay:${Math.random() * 600}ms;transform:scale(${.6 + Math.random() * .8})`;
      document.body.appendChild(p); setTimeout(() => p.remove(), dur + 800);
    }
  }
  /* FLIP shared-element: animate a clone from rectA to rectB */
  function flip(src, toRect, html, dur = 520) {
    const a = src.getBoundingClientRect(); if (reduce()) return Promise.resolve();
    const c = document.createElement('div'); c.className = 'flip-clone'; c.innerHTML = html;
    c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;border-radius:${getComputedStyle(src).borderRadius}`;
    document.body.appendChild(c);
    return new Promise(res => {
      requestAnimationFrame(() => {
        c.style.transition = `all ${dur}ms cubic-bezier(.2,.8,.2,1)`;
        Object.assign(c.style, { left: toRect.left + 'px', top: toRect.top + 'px', width: toRect.width + 'px', height: toRect.height + 'px', borderRadius: (toRect.radius || 0) + 'px' });
        setTimeout(() => { res(); c.style.transition = 'opacity .25s'; c.style.opacity = 0; setTimeout(() => c.remove(), 260); }, dur);
      });
    });
  }
  /* toast */
  function toast(msg, icon = 'check', host, action) {
    host = host || document.body;
    $$('.toast', host).forEach(o => { o.classList.remove('on'); setTimeout(() => o.remove(), 300); });
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span class="ti">${ic(icon, 16)}</span><span>${msg}</span>${action ? `<button class="ta">${action.label}</button>` : ''}`;
    if (action) t.querySelector('.ta').onclick = () => { action.fn(); t.classList.remove('on'); };
    host.appendChild(t); requestAnimationFrame(() => t.classList.add('on'));
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, action ? 4200 : 2600);
  }
  /* live sync pulse: small badge saying another app changed data */
  function live(host, text) { toast(`<b>Live</b> · ${text}`, 'activity', host); }
  /* swipe carousel on a .car element containing .car-track > img */
  function carousel(el) {
    const track = $('.car-track', el), dots = $$('.car-dots i', el); if (!track) return;
    const n = track.children.length; let i = 0, x0 = null, dx = 0, w = 0;
    const go = (k) => { i = Math.max(0, Math.min(n - 1, k)); track.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; track.style.transform = `translateX(${-i * 100}%)`; dots.forEach((d, j) => d.classList.toggle('on', j === i)); };
    el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x0 = e.clientX; dx = 0; w = el.offsetWidth; track.style.transition = 'none'; });
    el.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) { el.dataset.dragged = 1; track.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`; } });
    const end = () => { if (x0 === null) return; if (Math.abs(dx) > w * .18) go(i + (dx < 0 ? 1 : -1)); else go(i); x0 = null; setTimeout(() => delete el.dataset.dragged, 50); };
    el.addEventListener('pointerup', end); el.addEventListener('pointerleave', end); el.addEventListener('pointercancel', end);
    $$('.car-nav', el).forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); go(i + (+b.dataset.dir)); }));
  }

  /* ---------- Interactive Tunisia map ---------- */
  const W = 664, H = 900;
  function TnMap(el, opts = {}) {
    const D = window.DATA, G = window.GEO, dark = !!opts.dark;
    let vb = opts.view ? [...opts.view] : [150, 90, 400, 760];
    el.classList.add('tnmap'); if (dark) el.classList.add('dark');
    const cityLabels = (opts.labels || ['Tunis', 'Bizerte', 'Tabarka', 'Hammamet', 'Sousse', 'Kairouan', 'Sfax', 'Gabès', 'Djerba', 'Tozeur', 'Douz', 'Tataouine', 'Gafsa', 'Le Kef', 'Mahdia', 'Kélibia']);
    el.innerHTML = `<svg class="map-svg" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Carte de la Tunisie">
      <defs>
        <linearGradient id="sea${opts.uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark ? '#0b2a3d' : '#bfe3f7'}"/><stop offset="1" stop-color="${dark ? '#081c2a' : '#9fd2f0'}"/></linearGradient>
        <filter id="lsh${opts.uid}" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="${dark ? '#000' : '#2a6f9e'}" flood-opacity=".35"/></filter>
        <pattern id="grid${opts.uid}" width="41.5" height="50" patternUnits="userSpaceOnUse"><path d="M41.5 0H0V50" fill="none" stroke="${dark ? '#123a52' : '#b2d9f0'}" stroke-width=".8"/></pattern>
        <radialGradient id="heat${opts.uid}"><stop offset="0" stop-color="#F07F2D" stop-opacity=".75"/><stop offset=".5" stop-color="#E8475B" stop-opacity=".35"/><stop offset="1" stop-color="#E8475B" stop-opacity="0"/></radialGradient>
      </defs>
      <rect x="-16000" y="-5600" width="32000" height="16000" fill="url(#sea${opts.uid})"/><rect x="-16000" y="-5600" width="32000" height="16000" fill="url(#grid${opts.uid})" class="grid"/>
      ${window.WORLD ? `<path d="${window.WORLD}" class="world"/>` : ''}
      <g class="waves">${[0, 1, 2].map(i => `<path d="M520 ${150 + i * 60} q20 -8 40 0 t40 0" fill="none" stroke="${dark ? '#1d4a66' : '#e6f4fc'}" stroke-width="2" stroke-linecap="round" style="animation-delay:${i * .7}s"/>`).join('')}</g>
      <path d="${G.DZ}" class="nb"/><path d="${G.LY}" class="nb"/><path d="${G.IT}" class="nb"/>
      <path d="${G.TN}" class="tn-glow"/>
      <path d="${G.TN}" class="land" filter="url(#lsh${opts.uid})"/>
      <path d="${G.TN}" class="land-stroke" pathLength="1000"/>
      <g class="wx"></g>
      <ellipse cx="${D.proj(8.6, 33.75)[0]}" cy="${D.proj(8.6, 33.75)[1]}" rx="48" ry="16" class="chott"/>
      <g class="heat">${(opts.heat || []).map(h => { const [x, y] = D.proj(...D.CITIES[h.c]); return `<circle cx="${x}" cy="${y}" r="${h.r}" fill="url(#heat${opts.uid})"><animate attributeName="r" values="${h.r * .85};${h.r * 1.08};${h.r * .85}" dur="3s" repeatCount="indefinite"/></circle>`; }).join('')}</g>
      <g class="route"></g>
      <g class="labels">${cityLabels.map(c => { const [x, y] = D.proj(...D.CITIES[c]); return `<g class="city"><circle cx="${x}" cy="${y}" r="2.6"/><text x="${x + 5}" y="${y + 3.5}">${c}</text></g>`; }).join('')}
        <text x="${D.proj(11.6, 37.9)[0]}" y="${D.proj(11.6, 37.9)[1]}" class="sea-t">Mer Méditerranée</text>${[['ALGÉRIE', 2.6, 28.2], ['LIBYE', 17.5, 27], ['FRANCE', 2.4, 46.6], ['ESPAGNE', -4, 40], ['ITALIE', 12.5, 42.6], ['GRÈCE', 22, 39.4], ['ÉGYPTE', 29.5, 26.6], ['MAROC', -6.5, 32], ['MALI', -2, 17.5], ['NIGER', 9.5, 17.5], ['TCHAD', 18.5, 15.5], ['TURQUIE', 34, 39], ['ALLEMAGNE', 10.3, 51.2], ['ARABIE SAOUDITE', 44, 24]].map(([n, lo, la]) => `<text x="${D.proj(lo, la)[0]}" y="${D.proj(lo, la)[1]}" class="cty far-l" text-anchor="middle">${n}</text>`).join('')}<text x="${D.proj(10.2, 34.2)[0]}" y="${D.proj(10.2, 34.2)[1]}" class="tn-l" text-anchor="middle">TUNISIE</text><text x="${D.proj(6.2, 32.5)[0]}" y="${D.proj(6.2, 32.5)[1]}" class="cty">ALGÉRIE</text><text x="${D.proj(11.9, 31.3)[0]}" y="${D.proj(11.9, 31.3)[1]}" class="cty">LIBYE</text><text x="${D.proj(8.2, 33.62)[0]}" y="${D.proj(8.2, 33.62)[1]}" class="chott-t">Chott el Jérid</text></g>
    </svg><div class="pins"></div>`;
    const svg = $('svg', el), pinsEl = $('.pins', el);
    let pins = [], wxc = [], tools = null, wxOn = false, wxData = null;
    const fx = document.createElement('div'); fx.className = 'map-fx'; fx.innerHTML = '<span class="cl c1"></span><span class="cl c2"></span><span class="cl c3"></span><span class="sunglow"></span>'; el.insertBefore(fx, pinsEl);
    const wxl = document.createElement('div'); wxl.className = 'wxl'; el.appendChild(wxl);
    function place() {
      const r = el.getBoundingClientRect(); const sc = Math.max(r.width / vb[2], r.height / vb[3]);
      const ox = (r.width - vb[2] * sc) / 2, oy = (r.height - vb[3] * sc) / 2;
      pins.forEach(p => { p.el.style.transform = `translate(${ox + (p.x - vb[0]) * sc}px, ${oy + (p.y - vb[1]) * sc}px)`; });
      wxc.forEach(p => { p.el.style.transform = `translate(${ox + (p.x - vb[0]) * sc}px, ${oy + (p.y - vb[1]) * sc}px)`; });
      svg.style.setProperty('--ls', (vb[2] / 400).toFixed(3));
      const far = vb[2] > 1300, world = vb[2] > 5000; el.classList.toggle('far', far); el.classList.toggle('worldv', world);
      if (tools) { const g = $('[data-mt=globe]', tools); if (g) g.classList.toggle('on', far); }
    }
    function setView(v) { vb = v; svg.setAttribute('viewBox', vb.map(n => n.toFixed(2)).join(' ')); place(); }
    function flyTo(cx, cy, w, dur = 900) {
      const r = el.getBoundingClientRect(), ar = r.height / r.width; const h = w * ar;
      const from = [...vb], to = [cx - w / 2, cy - h / 2, w, h], t0 = performance.now();
      const fw = Math.log(from[2]), tw = Math.log(to[2]);
      const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; const wv = Math.exp(fw + (tw - fw) * e), hv = wv * (from[3] / from[2] + (to[3] / to[2] - from[3] / from[2]) * e); const cx2 = from[0] + from[2] / 2 + (to[0] + to[2] / 2 - from[0] - from[2] / 2) * e, cy2 = from[1] + from[3] / 2 + (to[1] + to[3] / 2 - from[1] - from[3] / 2) * e; setView([cx2 - wv / 2, cy2 - hv / 2, wv, hv]); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    function fit(anim, dur) { const r = el.getBoundingClientRect(); if (!r.width) return; const ar = r.height / r.width; const w = opts.fitW || 420; const c = opts.center || [330, 470]; if (anim) return flyTo(c[0], c[1], w, dur || 1500); setView([c[0] - w / 2, c[1] - w * ar / 2, w, w * ar]); }
    function setPins(list, active) {
      pinsEl.innerHTML = ''; pins = list.map((l, i) => {
        const b = document.createElement('button'); b.className = 'mpin' + (l.id === active ? ' on' : ''); b.innerHTML = `<span>${l.label}</span>`; b.style.setProperty('--i', i);
        b.setAttribute('aria-label', l.aria || l.label);
        b.addEventListener('click', (e) => { e.stopPropagation(); $$('.mpin', pinsEl).forEach(x => x.classList.remove('on')); b.classList.add('on'); opts.onPin && opts.onPin(l.id, b); });
        pinsEl.appendChild(b); return { x: l.x, y: l.y, el: b, id: l.id };
      }); place();
    }
    function highlight(id) { pins.forEach(p => p.el.classList.toggle('hov', p.id === id)); }
    function route(cities) { $('.route', svg).innerHTML = cities ? `<path d="M${cities.map(c => D.proj(...D.CITIES[c]).join(' ')).join('L')}" class="rt"/>` : ''; }
    /* interactions: drag, wheel, pinch */
    if (opts.interactive !== false) {
      const ptrs = new Map(); let last = null, lastDist = 0;
      const toWorld = (cx, cy) => { const r = el.getBoundingClientRect(); const sc = Math.max(r.width / vb[2], r.height / vb[3]); const ox = (r.width - vb[2] * sc) / 2, oy = (r.height - vb[3] * sc) / 2; return [vb[0] + (cx - r.left - ox) / sc, vb[1] + (cy - r.top - oy) / sc, sc]; };
      const zoomAt = (cx, cy, f) => { const [wx, wy] = toWorld(cx, cy); const nw = Math.max(40, Math.min(26000, vb[2] * f)); const k = nw / vb[2]; setView([wx - (wx - vb[0]) * k, wy - (wy - vb[1]) * k, nw, vb[3] * k]); };
      el.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1.12 : 1 / 1.12); }, { passive: false });
      el.addEventListener('pointerdown', (e) => { if (e.target.closest('.mpin,.map-ui,.wxchip')) return; el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; el.classList.add('grab'); });
      el.addEventListener('pointermove', (e) => {
        if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
        if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (lastDist) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, lastDist / d); lastDist = d; return; }
        const sc = toWorld(0, 0)[2]; const dx = (e.clientX - last[0]) / sc, dy = (e.clientY - last[1]) / sc; last = [e.clientX, e.clientY]; setView([vb[0] - dx, vb[1] - dy, vb[2], vb[3]]); opts.onMove && opts.onMove();
      });
      const up = (e) => { ptrs.delete(e.pointerId); lastDist = 0; if (!ptrs.size) el.classList.remove('grab'); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('dblclick', (e) => zoomAt(e.clientX, e.clientY, .6));
      el.zoomBy = (f) => { const r = el.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f); };
    }
    /* weather: animated sun, clouds and rain on the map, temperature chips per city */
    function setWeather(data) {
      wxData = data; const g = $('.wx', svg); wxl.innerHTML = ''; wxc = [];
      if (!data || !wxOn) { g.innerHTML = ''; el.classList.remove('wx-on'); fx.style.setProperty('--cloud', 0); place(); return; }
      el.classList.add('wx-on'); let cl = 0, n = 0;
      g.innerHTML = Object.entries(data).filter(([c]) => c[0] !== '_' && D.CITIES[c]).map(([c, w], i) => {
        const [x, y] = D.proj(...D.CITIES[c]), k = window.Weather ? Weather.info(w.code, w.day).k : 'sun'; cl += w.cloud || 0; n++;
        const sun = ['sun', 'part'].includes(k) ? `<circle cx="${x}" cy="${y}" r="16" class="wsunglow" style="animation-delay:${i * .2}s"/>` : '';
        const clouds = ['part', 'partn', 'cloud', 'rain', 'storm', 'fog', 'snow'].includes(k) ? `<g class="wcloud" style="animation-delay:${-i * 1.7}s">${[[-8, -6, 11], [4, -9, 13], [14, -5, 10]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy - 10}" r="${r * (k === 'part' || k === 'partn' ? .7 : 1)}"/>`).join('')}</g>` : '';
        const rain = ['rain', 'storm', 'snow'].includes(k) ? `<g class="wrain ${k}">${Array.from({ length: 7 }, (_, j) => `<line x1="${x - 14 + j * 5}" y1="${y - 6}" x2="${x - 17 + j * 5}" y2="${y + 2}" style="animation-delay:${(j * .13 + i * .07) % 1}s"/>`).join('')}</g>` : '';
        const bolt = k === 'storm' ? `<path class="wbolt2" d="M${x} ${y - 12}l-4 8h4l-3 7 8-10h-4l3-5z"/>` : '';
        return `<g class="wcity" style="--i:${i}">${sun}${rain}${clouds}${bolt}</g>`;
      }).join('');
      Object.entries(data).filter(([c]) => c[0] !== '_' && D.CITIES[c]).forEach(([c, w], i) => {
        const [x, y] = D.proj(...D.CITIES[c]); const b = document.createElement('button'); b.className = 'wxchip'; b.style.setProperty('--i', i);
        const inf = window.Weather ? Weather.info(w.code, w.day) : { t: '' };
        b.innerHTML = `${window.Weather ? Weather.icon(w.code, w.day, 22) : ''}<b>${w.t}°</b>`; b.title = `${c} · ${inf.t} · ${w.t}°C · vent ${w.wind} km/h`; b.setAttribute('aria-label', b.title);
        b.addEventListener('click', (e) => { e.stopPropagation(); showWx(c, w, inf); opts.onWeather && opts.onWeather(c, w); });
        wxl.appendChild(b); wxc.push({ x, y, el: b });
      });
      fx.style.setProperty('--cloud', Math.min(1, (cl / Math.max(1, n)) / 70).toFixed(2));
      let src = $('.wx-src2', el); if (!src) { src = document.createElement('span'); src.className = 'wx-src2 map-ui'; el.appendChild(src); }
      src.textContent = data._real ? 'Météo en direct · Open-Meteo' : 'Météo estimée (hors ligne)'; place();
    }
    function showWx(c, w, inf) {
      let pop = $('.wxpop', el); if (!pop) { pop = document.createElement('div'); pop.className = 'wxpop map-ui'; el.appendChild(pop); }
      pop.innerHTML = `<button class="wxpop-x" aria-label="Fermer">×</button>${window.Weather ? Weather.icon(w.code, w.day, 54) : ''}<div><b>${c}</b><span class="wx-pt">${w.t}°C</span><span>${inf.t} · vent ${w.wind} km/h</span></div>`;
      pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on'); pop.querySelector('.wxpop-x').onclick = () => pop.classList.remove('on');
    }
    async function weather(on) {
      wxOn = on !== undefined ? on : !wxOn; if (tools) $('[data-mt=wx]', tools)?.classList.toggle('on', wxOn);
      if (!wxOn) return setWeather(wxData);
      if (!wxData && window.Weather) { el.classList.add('wx-loading'); try { wxData = await Weather.current(opts.wxCities || cityLabels); } catch (e) { } el.classList.remove('wx-loading'); }
      setWeather(wxData);
    }
    const world = () => { if (vb[2] > 1300) { fit(true); } else flyTo(D.proj(10, 38)[0], D.proj(10, 38)[1], 9000, 1800); };
    if (opts.interactive !== false && opts.tools !== false) {
      tools = document.createElement('div'); tools.className = 'map-tools map-ui';
      tools.innerHTML = `<button data-mt="globe" aria-label="Voir le monde ou revenir à la Tunisie" title="Monde / Tunisie">${ic('globe', 18)}</button><button data-mt="wx" aria-label="Afficher la météo" title="Météo en direct">${ic('sun', 18)}</button>`;
      tools.addEventListener('click', (e) => { const b = e.target.closest('[data-mt]'); if (!b) return; e.stopPropagation(); if (b.dataset.mt === 'globe') world(); else weather(); });
      tools.addEventListener('pointerdown', (e) => e.stopPropagation()); el.appendChild(tools);
    }
    /* cinematic intro: from the Mediterranean down to Tunisia, while the coastline draws itself */
    const intro = opts.intro !== undefined ? opts.intro : opts.interactive !== false;
    new ResizeObserver(() => {
      if (!el._fitted) {
        const r = el.getBoundingClientRect(); if (!r.width) return; el._fitted = 1;
        if (intro && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const c = opts.center || [330, 470], w = (opts.fitW || 420) * 9, ar = r.height / r.width; setView([c[0] - w / 2, c[1] - w * ar / 2 - 900, w, w * ar]); el.classList.add('intro'); setTimeout(() => fit(true, 2200), 250); setTimeout(() => el.classList.remove('intro'), 2800); }
        else fit();
        if (opts.weather) setTimeout(() => weather(true), intro ? 2300 : 0);
      } else place();
    }).observe(el);
    return { setPins, flyTo, fit, highlight, route, weather, setWeather, get view() { return vb; } };
  }

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const dshort = (iso) => { const d = new Date(iso); return d.getDate() + ' ' + MONTHS[d.getMonth()]; };
  const ago = (ts) => { const s = (Date.now() - ts) / 1000; return s < 60 ? 'à l’instant' : s < 3600 ? `il y a ${Math.floor(s / 60)} min` : s < 86400 ? `il y a ${Math.floor(s / 3600)} h` : `il y a ${Math.floor(s / 86400)} j`; };
  /* Suite switcher: the three apps link to each other */
  /* intro: the arch draws itself, the door opens on a warm light, the name appears, then the logo flies to its place */
  function doorIntro(host, opts = {}) {
    const brand = (window.Store && Store.s && Store.s.settings && Store.s.settings.brand) || {};
    const ov = document.createElement('div'); ov.className = 'dintro' + (opts.compact ? ' compact' : ''); ov.setAttribute('role', 'presentation');
    ov.innerHTML = `<span class="di-rays"></span><span class="di-zel"></span><div class="di-stage"><div class="di-logo">${logo(opts.size || 150)}</div><div class="di-word">${(brand.name || 'darna').toLowerCase().split('').map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}<span class="dot" style="--i:6">.</span></div><p class="di-tag">${esc(brand.tagline || 'Tounes, kima f’darek.')}<b>${esc(brand.taglineAr || 'دارنا · دارك في تونس')}</b></p></div>${opts.compact ? '' : '<button class="di-skip" type="button">Passer ›</button>'}`;
    host.appendChild(ov); let done = false;
    const end = () => {
      if (done) return; done = true; const tgt = opts.target && document.querySelector(opts.target), lg = ov.querySelector('.di-logo');
      if (tgt && !reduce()) { const a = lg.getBoundingClientRect(), b = tgt.getBoundingClientRect(); lg.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px,${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(${b.width / a.width})` }], { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }); }
      ov.classList.add('out'); setTimeout(() => { ov.remove(); opts.onDone && opts.onDone(); }, tgt ? 780 : 650);
    };
    const sk = ov.querySelector('.di-skip'); if (sk) sk.onclick = end;
    setTimeout(end, reduce() ? 300 : (opts.duration || 3300));
    return { end, el: ov };
  }
  window.FX = { doorIntro, P, ic, logo, wm, $, $$, fmt, countUp, reveal, burst, petals, flip, toast, live, carousel, TnMap, reduce, esc, dshort, ago, MONTHS };
})();
