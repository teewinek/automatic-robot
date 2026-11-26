/* Darna — shared mockup kit: icons, Tunisia map, illustrated "photos", data */
(function () {
  const C = {
    blue: '#0A4FA3', sea: '#1B8FD6', jasmine: '#FFFBF3', harissa: '#E63946',
    sahara: '#F2B33D', olive: '#4F7A3A', ink: '#0E1B2C', mute: '#5B6677', line: '#E7E2D6'
  };

  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0"/><circle cx="12" cy="20" r="1"/>',
    pool: '<path d="M2 19c2 0 2-1.5 4-1.5S8 19 10 19s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><path d="M8 16V6a2 2 0 0 1 4 0M16 16V6a2 2 0 0 0-4 0M8 10h8"/>',
    car: '<path d="M5 16v-5l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/>',
    snow: '<path d="M12 2v20M4 7l16 10M20 7 4 17"/>',
    cup: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2.4.6 4 2.4 4 5.2"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="m15 6-6 6 6 6"/>',
    share: '<path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    sparkle: '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/><path d="M19 3v4M17 5h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2"/>',
    alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    bed: '<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.5"/>',
    bath: '<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M6 12V5a2 2 0 0 1 4 0"/>',
    send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
    wave: '<path d="M2 12c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
    dune: '<path d="M2 18c4-6 8-8 12-6s6 4 8 6"/><path d="M2 21h20"/><circle cx="17" cy="6" r="2.5"/>',
    arch: '<path d="M5 21V11a7 7 0 0 1 14 0v10"/><path d="M9 21v-8a3 3 0 0 1 6 0v8M3 21h18"/>',
    palm: '<path d="M12 22c0-6 1-10 0-14"/><path d="M12 8c-2-3-6-3-8-1 3 0 5 1 8 1zM12 8c2-3 6-3 8-1-3 0-5 1-8 1zM12 8c-1-3-4-5-7-4 2 1 5 2 7 4zM12 8c1-3 4-5 7-4-2 1-5 2-7 4z"/>',
    mountain: '<path d="m2 20 7-12 4 6 3-4 6 10z"/>',
    island: '<path d="M3 18c3-2 15-2 18 0"/><path d="M12 17c0-4 .5-7 0-10"/><path d="M12 7c-2-2-5-2-6 0 2 0 4 .3 6 0zM12 7c2-2 5-2 6 0-2 0-4 .3-6 0z"/>',
    tower: '<path d="M8 21V9l4-5 4 5v12M5 21h14M10 13h4M10 17h4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
  };
  function ic(name, size, color, sw, fill) {
    return `<svg class="ic" width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="${fill || 'none'}" stroke="${color || 'currentColor'}" stroke-width="${sw || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
  }
  const star = (s) => ic('star', s || 14, C.ink, 1.2, C.ink);

  function logo(size, light) {
    const s = size || 40;
    const bg = light ? C.jasmine : C.blue, arch = light ? C.blue : C.jasmine, door = light ? C.jasmine : C.blue;
    const studs = [[24,20],[20,22],[28,22],[18,27],[30,27],[18,32],[30,32],[24,26]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.15" fill="${C.sahara}"/>`).join('');
    return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="Darna"><rect width="48" height="48" rx="14" fill="${bg}"/><path d="M11 40V22a13 13 0 0 1 26 0v18z" fill="${arch}"/><path d="M15.5 40V23a8.5 8.5 0 0 1 17 0v17z" fill="${door}"/>${studs}<circle cx="29.5" cy="35" r="1.4" fill="${C.sahara}"/></svg>`;
  }
  function wordmark(size, color) {
    return `<span class="wm" style="font-size:${size || 26}px;color:${color || C.blue}">darna<span style="color:${C.harissa}">.</span></span>`;
  }

  /* ---------- illustrated photos ---------- */
  let uid = 0;
  function scene(kind, w, h, extra) {
    const id = 's' + (uid++);
    const W = 400, H = 300;
    const S = {
      sidi: `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4f2"/><stop offset="1" stop-color="#d8eefb"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#${id}a)"/><circle cx="330" cy="60" r="26" fill="#fff4c9"/>
        <rect y="190" width="400" height="110" fill="#1B8FD6"/><path d="M0 205h400" stroke="#9fd3f5" stroke-width="2" opacity=".6"/>
        <rect x="30" y="95" width="200" height="205" fill="#fffdf7"/><rect x="230" y="135" width="150" height="165" fill="#f4efe4"/>
        <path d="M95 300v-110a35 35 0 0 1 70 0v110z" fill="#0A4FA3"/><g fill="#F2B33D"><circle cx="130" cy="180" r="2.4"/><circle cx="115" cy="195" r="2.4"/><circle cx="145" cy="195" r="2.4"/><circle cx="110" cy="215" r="2.4"/><circle cx="150" cy="215" r="2.4"/><circle cx="130" cy="205" r="2.4"/></g>
        <rect x="270" y="170" width="34" height="46" rx="3" fill="#0A4FA3"/><path d="M262 170h50" stroke="#0A4FA3" stroke-width="5"/>
        <path d="M30 95h200" stroke="#e8e0cf" stroke-width="6"/><circle cx="60" cy="80" r="30" fill="#3f8f4a"/><circle cx="40" cy="95" r="20" fill="#e04f8b"/><circle cx="70" cy="100" r="14" fill="#f06aa3"/>`,
      pool: `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd8a8"/><stop offset="1" stop-color="#ffefd9"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#${id}a)"/><circle cx="80" cy="70" r="30" fill="#fff1c1"/>
        <rect x="150" y="70" width="230" height="140" fill="#fffaf1"/><rect x="180" y="110" width="50" height="60" fill="#0A4FA3"/><rect x="260" y="110" width="90" height="60" fill="#9fd3f5"/><path d="M140 70h250" stroke="#e8dcc4" stroke-width="8"/>
        <rect y="200" width="400" height="100" fill="#efe3cc"/><path d="M30 215h340l20 70H10z" fill="#27a4e0"/><path d="M50 240c30-8 60 8 90 0s60 8 90 0 60 8 90 0" stroke="#bfe8fb" stroke-width="4" fill="none"/>
        <g transform="translate(40 120)"><path d="M10 90c2-35 0-60-4-82" stroke="#6b4a2b" stroke-width="5" fill="none"/><path d="M6 8c-20-6-36 2-40 14 16-8 26-8 40-14zM6 8c16-12 34-10 40 2-16-4-26-2-40-2zM6 8c-6-14-2-26 8-30-2 12-4 20-8 30z" fill="#3f8f4a"/></g>`,
      djerba: `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad7f5"/><stop offset="1" stop-color="#e9f7fd"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#${id}a)"/><rect y="170" width="400" height="60" fill="#38b6d8"/><path d="M0 225c80-15 150 10 220 0s120-10 180 0v75H0z" fill="#f3dfb5"/>
        <path d="M160 175v-45h120v45z" fill="#fffdf7"/><path d="M190 130a30 30 0 0 1 60 0z" fill="#fffdf7"/><rect x="208" y="148" width="24" height="27" rx="12" fill="#1B8FD6"/>
        <g transform="translate(300 90)"><path d="M10 140c4-50 2-90-6-130" stroke="#7a5532" stroke-width="6" fill="none"/><path d="M4 10c-22-8-42 2-46 16 18-10 30-10 46-16zM4 10c18-14 38-12 46 2-18-4-30-2-46-2zM4 10c-8-16-2-30 10-34-2 14-6 22-10 34z" fill="#2f7d3f"/></g>
        <g transform="translate(60 120)"><path d="M8 110c3-40 1-70-5-100" stroke="#7a5532" stroke-width="5" fill="none"/><path d="M3 10c-18-6-34 2-38 12 15-8 24-8 38-12zM3 10c15-11 31-9 38 2-15-3-24-2-38-2z" fill="#2f7d3f"/></g>`,
      sahara: `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7a55a"/><stop offset=".6" stop-color="#ffd59a"/><stop offset="1" stop-color="#ffe7c2"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#${id}a)"/><circle cx="270" cy="120" r="40" fill="#fff0c4"/>
        <path d="M0 200c70-50 140-50 220-10s130 20 180-10v120H0z" fill="#e9a74a"/><path d="M0 240c90-40 170-30 250 0s110 10 150-10v70H0z" fill="#d78a2e"/>
        <g fill="#7a4a1d" transform="translate(70 168)"><path d="M0 22h40l4-10c6-8 14-6 16 0l2 6h6l-2 6H62l-4 14h-4l-2-12H20l-4 12h-4l2-16z"/></g>
        <g transform="translate(300 190)"><path d="M0 30 25 0l25 30z" fill="#fff6e6"/><path d="M25 0v30" stroke="#d78a2e" stroke-width="2"/></g>`,
      medina: `<rect width="400" height="300" fill="#e8d4b0"/><rect x="0" y="0" width="400" height="60" fill="#f2b33d" opacity=".25"/>
        <path d="M40 300V130a80 80 0 0 1 160 0v170z" fill="#c98f4f"/><path d="M60 300V135a60 60 0 0 1 120 0v165z" fill="#2a1d14"/>
        <path d="M220 300V130a80 80 0 0 1 160 0v170z" fill="#c98f4f"/><path d="M240 300V135a60 60 0 0 1 120 0v165z" fill="#0A4FA3"/>
        <g fill="#F2B33D"><circle cx="300" cy="150" r="3"/><circle cx="280" cy="170" r="3"/><circle cx="320" cy="170" r="3"/><circle cx="270" cy="200" r="3"/><circle cx="330" cy="200" r="3"/><circle cx="300" cy="185" r="3"/><circle cx="270" cy="230" r="3"/><circle cx="330" cy="230" r="3"/></g>
        <g transform="translate(120 80)"><path d="M0 0v30" stroke="#5a3a1a" stroke-width="2"/><path d="M-14 30h28l-6 26h-16z" fill="#e63946"/><circle cy="44" r="6" fill="#ffd36b"/></g>
        <path d="M0 290h400" stroke="#a87a42" stroke-width="20"/>`,
      forest: `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3d0"/><stop offset="1" stop-color="#eaf6ef"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#${id}a)"/><path d="M0 170 80 90l70 60 70-80 90 90 90-50v190H0z" fill="#5f9a6a"/><path d="M0 220l90-60 80 50 90-70 140 90v70H0z" fill="#3c7a4a"/>
        <path d="M150 230v-50l50-35 50 35v50z" fill="#fff8ec"/><path d="M140 182l60-45 60 45" stroke="#c0392b" stroke-width="10" fill="none" stroke-linejoin="round"/><rect x="188" y="195" width="24" height="35" fill="#7a5532"/>
        <g fill="#2a5e36"><path d="M40 250l18-50 18 50z"/><path d="M300 255l20-60 20 60z"/><path d="M340 260l15-45 15 45z"/></g><rect y="250" width="400" height="50" fill="#2f6b3d"/>`,
      sousse: `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4a8a"/><stop offset="1" stop-color="#f08c6a"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#${id}a)"/><circle cx="200" cy="200" r="46" fill="#ffd38a"/><rect y="200" width="400" height="100" fill="#1d3f7a"/>
        <path d="M150 215h100M170 235h60M185 255h30" stroke="#ffd38a" stroke-width="3" opacity=".7"/>
        <rect x="20" y="110" width="90" height="190" fill="#f6eee0"/><g fill="#ffd38a"><rect x="35" y="130" width="18" height="18"/><rect x="75" y="130" width="18" height="18"/><rect x="35" y="170" width="18" height="18"/><rect x="75" y="170" width="18" height="18"/></g><path d="M20 110h90" stroke="#0A4FA3" stroke-width="6"/>`,
      ksar: `<rect width="400" height="300" fill="#f9d9a6"/><circle cx="320" cy="70" r="28" fill="#fff3d0"/>
        <g fill="#c8814a"><path d="M20 300V170a26 26 0 0 1 52 0v130z"/><path d="M80 300V140a26 26 0 0 1 52 0v160z"/><path d="M140 300V180a26 26 0 0 1 52 0v120z"/><path d="M200 300V150a26 26 0 0 1 52 0v150z"/><path d="M260 300V190a26 26 0 0 1 52 0v110z"/><path d="M320 300V160a26 26 0 0 1 52 0v140z"/></g>
        <g fill="#7a3e1a"><rect x="38" y="200" width="16" height="22" rx="8"/><rect x="98" y="170" width="16" height="22" rx="8"/><rect x="98" y="230" width="16" height="22" rx="8"/><rect x="158" y="210" width="16" height="22" rx="8"/><rect x="218" y="180" width="16" height="22" rx="8"/><rect x="218" y="240" width="16" height="22" rx="8"/><rect x="278" y="220" width="16" height="22" rx="8"/><rect x="338" y="190" width="16" height="22" rx="8"/></g>`,
      oasis: `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf7a"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs>
        <rect width="400" height="300" fill="url(#${id}a)"/><path d="M0 220c100-30 300-30 400 0v80H0z" fill="#e0b16a"/><ellipse cx="200" cy="240" rx="120" ry="22" fill="#2fa8c9"/>
        ${[60,130,250,330].map((x,i)=>`<g transform="translate(${x} ${110+i%2*20})"><path d="M6 120c3-45 1-80-4-112" stroke="#7a5532" stroke-width="5" fill="none"/><path d="M2 8c-18-7-36 1-40 13 16-9 26-9 40-13zM2 8c16-12 34-10 40 2-16-4-26-2-40-2zM2 8c-6-14-2-26 8-30-2 12-4 20-8 30z" fill="#2f7d3f"/></g>`).join('')}`
    };
    return `<svg class="photo" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" style="width:${w || '100%'};height:${h || '100%'};display:block;${extra || ''}" aria-hidden="true">${S[kind] || S.sidi}</svg>`;
  }

  /* ---------- Tunisia map ---------- */
  const OUTLINE = [[8.62,36.94],[8.95,37.03],[9.2,37.2],[9.6,37.33],[9.87,37.27],[10.05,37.25],[10.2,37.1],[10.3,36.95],[10.18,36.83],[10.3,36.76],[10.45,36.72],[10.6,36.86],[10.8,37.0],[11.05,37.08],[11.12,36.9],[10.95,36.62],[10.7,36.45],[10.55,36.38],[10.48,36.1],[10.6,35.86],[10.85,35.74],[11.05,35.5],[11.1,35.24],[10.9,35.0],[10.65,34.7],[10.2,34.35],[10.03,34.12],[10.12,33.8],[10.4,33.66],[10.72,33.6],[11.1,33.45],[11.3,33.3],[11.56,33.17],[11.5,32.6],[11.4,32.3],[10.6,31.8],[10.25,31.4],[10.25,30.9],[9.9,30.4],[9.53,30.23],[9.3,30.6],[9.05,31.3],[9.0,32.1],[8.35,32.6],[7.75,33.2],[7.5,33.8],[7.75,34.2],[8.25,34.65],[8.3,35.2],[8.42,35.8],[8.33,36.45],[8.62,36.94]];
  const CITIES = {
    'Tunis':[10.18,36.8],'Bizerte':[9.87,37.27],'Tabarka':[8.76,36.95],'Hammamet':[10.61,36.40],'Sousse':[10.64,35.83],'Monastir':[10.83,35.76],
    'Mahdia':[11.06,35.5],'Sfax':[10.76,34.74],'Kairouan':[10.1,35.68],'Tozeur':[8.13,33.92],'Douz':[9.02,33.46],'Djerba':[10.86,33.81],
    'Tataouine':[10.45,32.93],'Gabès':[10.1,33.88],'Kélibia':[11.09,36.85],'Sidi Bou Saïd':[10.35,36.87],'Aïn Draham':[8.69,36.78],'El Jem':[10.71,35.3],'Kef':[8.71,36.18],'Gafsa':[8.78,34.42]
  };
  const K = 100, LON0 = 7.25, LAT0 = 37.5;
  const pr = ([lo, la]) => [((lo - LON0) * K), ((LAT0 - la) * K * 1.1)];
  const MW = (11.8 - LON0) * K, MH = (LAT0 - 30.1) * K * 1.1;
  function tunisiaPath() { return 'M' + OUTLINE.map(pr).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'; }

  /* opts: {pins:[{city,label,active}], labels:[city], heat:[{city,r}], route:[cities], dark:bool, grid:bool, zoom:{lon,lat,span}} */
  function tnMap(opts) {
    opts = opts || {};
    const dark = !!opts.dark;
    const sea = dark ? '#0b2547' : '#d6ecfa', land = dark ? '#14325c' : '#fbf6ea', stroke = dark ? '#2a5a96' : '#c9bfa8', txt = dark ? '#cfe2fa' : '#5b6677';
    let vb = `0 0 ${MW.toFixed(0)} ${MH.toFixed(0)}`;
    if (opts.zoom) { const [x, y] = pr([opts.zoom.lon, opts.zoom.lat]); const s = opts.zoom.span * K; const r = opts.zoom.ratio || 1; vb = `${(x - s / 2).toFixed(0)} ${(y - s * r / 2).toFixed(0)} ${s.toFixed(0)} ${(s * r).toFixed(0)}`; }
    const isl = [[10.9,33.8,.24,.17],[11.22,34.72,.13,.07]].map(([lo,la,rx,ry]) => { const [x,y]=pr([lo,la]); return `<ellipse cx="${x}" cy="${y}" rx="${rx*K}" ry="${ry*K*1.1}" fill="${land}" stroke="${stroke}" stroke-width="1.5"/>`; }).join('');
    const sc = opts.pinScale || 1;
    const gridL = opts.grid !== false ? Array.from({ length: 12 }, (_, i) => `<path d="M${i * 40} 0V${MH}" stroke="${dark ? '#123a6b' : '#c3e0f4'}" stroke-width="1"/>`).join('') + Array.from({ length: 22 }, (_, i) => `<path d="M0 ${i * 40}H${MW}" stroke="${dark ? '#123a6b' : '#c3e0f4'}" stroke-width="1"/>`).join('') : '';
    const roads = [['Bizerte','Tunis','Hammamet','Sousse','El Jem','Sfax','Gabès','Djerba'],['Tunis','Kairouan','Gafsa','Tozeur'],['Gabès','Douz','Tozeur'],['Tunis','Aïn Draham','Tabarka'],['Gabès','Tataouine']]
      .map(r => `<path d="M${r.map(c => pr(CITIES[c]).join(' ')).join('L')}" fill="none" stroke="${dark ? '#2c6bb3' : '#e3c48a'}" stroke-width="${2.2}" stroke-dasharray="1 0" opacity=".9"/>`).join('');
    const heat = (opts.heat || []).map(h => { const [x, y] = pr(CITIES[h.city]); return `<circle cx="${x}" cy="${y}" r="${h.r}" fill="${C.harissa}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${h.r * .55}" fill="${C.harissa}" opacity=".28"/><circle cx="${x}" cy="${y}" r="5" fill="${C.harissa}"/>`; }).join('');
    const route = opts.route ? `<path d="M${opts.route.map(c => pr(CITIES[c]).join(' ')).join('L')}" fill="none" stroke="${C.blue}" stroke-width="5" stroke-dasharray="10 8" stroke-linecap="round"/>` : '';
    const labels = (opts.labels || []).map(c => { const [x, y] = pr(CITIES[c]); return `<circle cx="${x}" cy="${y}" r="3.5" fill="${txt}"/><text x="${x + 7}" y="${y + 4}" font-size="${13 * (opts.labelScale || 1)}" fill="${txt}" font-weight="600">${c}</text>`; }).join('');
    const pins = (opts.pins || []).map(p => {
      const [x, y] = pr(CITIES[p.city]); const t = p.label; const w = (t.length * 8.2 + 22) * sc, h = 28 * sc;
      const bg = p.active ? C.ink : '#fff', fg = p.active ? '#fff' : C.ink;
      const dx = (p.dx || 0), dy = (p.dy || 0);
      return `<g class="pin${p.active ? ' pin-on' : ''}" transform="translate(${x + dx - w / 2} ${y + dy - h - 6 * sc})"><rect width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${p.active ? C.ink : '#00000022'}" filter="url(#mshadow)"/><text x="${w / 2}" y="${h / 2 + 5 * sc}" text-anchor="middle" font-size="${13.5 * sc}" font-weight="800" fill="${fg}">${t}</text></g>`;
    }).join('');
    return `<svg class="tnmap" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block" role="img" aria-label="Carte de la Tunisie">
      <defs><filter id="mshadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-opacity=".22"/></filter></defs>
      <rect x="-500" y="-500" width="${MW + 1000}" height="${MH + 1000}" fill="${sea}"/>${gridL}
      <path d="${tunisiaPath()}" fill="${land}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>${isl}
      <path d="M${pr([8.3,35.2]).join(' ')}Q${pr([9.4,34.9]).join(' ')} ${pr([10.6,35.86]).join(' ')}" stroke="${stroke}" stroke-dasharray="4 5" fill="none" opacity=".7"/>
      <path d="M${pr([7.75,34.2]).join(' ')}Q${pr([9.2,33.9]).join(' ')} ${pr([10.03,34.12]).join(' ')}" stroke="${stroke}" stroke-dasharray="4 5" fill="none" opacity=".7"/>
      <ellipse cx="${pr([8.6,33.75])[0]}" cy="${pr([8.6,33.75])[1]}" rx="${.55*K}" ry="${.18*K}" fill="${dark ? '#1e4170' : '#f1e6cc'}" opacity=".9"/><text x="${pr([8.25,33.78])[0]}" y="${pr([8.25,33.78])[1]}" font-size="10" fill="${txt}" font-style="italic">Chott el Jérid</text>
      ${roads}${route}${heat}${labels}${pins}
      ${opts.compass !== false ? `<text x="${pr([11.3,31.2])[0]}" y="${pr([11.3,31.2])[1]}" font-size="16" fill="${txt}" font-style="italic" opacity=".7">Libye</text><text x="${pr([7.5,32.4])[0]}" y="${pr([7.5,32.4])[1]}" font-size="16" fill="${txt}" font-style="italic" opacity=".7">Algérie</text><text x="${pr([10.9,37.38])[0]}" y="${pr([10.9,37.38])[1]}" font-size="15" fill="${dark ? '#6ea4e0' : '#4f8fc4'}" font-style="italic">Mer Méditerranée</text>` : ''}
    </svg>`;
  }

  const LISTINGS = [
    { t: 'Dar Yasmine', loc: 'Sidi Bou Saïd', p: 320, r: 4.97, n: 214, s: 'sidi', tag: 'Coup de cœur', type: 'Dar traditionnel' },
    { t: 'Villa Bleue & piscine', loc: 'Hammamet', p: 450, r: 4.92, n: 133, s: 'pool', tag: 'Superhôte', type: 'Villa entière' },
    { t: 'Houch El Bahr', loc: 'Djerba', p: 210, r: 4.95, n: 98, s: 'djerba', tag: 'Vue mer', type: 'Houch djerbien' },
    { t: 'Campement Étoiles', loc: 'Douz', p: 140, r: 4.89, n: 176, s: 'sahara', tag: 'Expérience', type: 'Tente berbère' },
    { t: 'Dar El Medina', loc: 'Tunis', p: 190, r: 4.90, n: 301, s: 'medina', tag: 'Historique', type: 'Maison d’hôtes' },
    { t: 'Chalet des Chênes', loc: 'Aïn Draham', p: 160, r: 4.86, n: 64, s: 'forest', tag: 'Nature', type: 'Chalet' },
    { t: 'Studio Corniche', loc: 'Sousse', p: 150, r: 4.81, n: 88, s: 'sousse', tag: 'Nouveau', type: 'Appartement' },
    { t: 'Ksar Ouled Soltane', loc: 'Tataouine', p: 120, r: 4.93, n: 52, s: 'ksar', tag: 'Unique', type: 'Ghorfa' },
    { t: 'Palmeraie Lodge', loc: 'Tozeur', p: 260, r: 4.88, n: 71, s: 'oasis', tag: 'Oasis', type: 'Lodge' }
  ];

  window.Darna = { C, ic, star, logo, wordmark, scene, tnMap, LISTINGS, CITIES };
})();
