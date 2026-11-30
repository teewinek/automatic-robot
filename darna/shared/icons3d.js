/* Darna — illustrated "3D" icons for the main sections (Tout voir, Logements, Hôtels, Expériences, Services).
   Pure SVG with gradients and highlights; animated with CSS (.i3d) on hover and when the tab is active. */
(function (root) {
  const D = `<defs>
    <radialGradient id="i3-sea" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8fd3ff"/><stop offset=".55" stop-color="#2f8fd8"/><stop offset="1" stop-color="#0b4f8a"/></radialGradient>
    <linearGradient id="i3-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8e07a"/><stop offset="1" stop-color="#4f9a3a"/></linearGradient>
    <linearGradient id="i3-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#f2b33d"/><stop offset="1" stop-color="#b9781a"/></linearGradient>
    <linearGradient id="i3-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e6dccb"/></linearGradient>
    <linearGradient id="i3-wall2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9cdb8"/><stop offset="1" stop-color="#c5b79c"/></linearGradient>
    <linearGradient id="i3-roof" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8f5a"/><stop offset="1" stop-color="#c8431e"/></linearGradient>
    <linearGradient id="i3-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fb1f5"/><stop offset="1" stop-color="#0b5fa5"/></linearGradient>
    <linearGradient id="i3-bal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".5" stop-color="#e8475b"/><stop offset="1" stop-color="#9e1f35"/></linearGradient>
    <linearGradient id="i3-bal2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffc066"/><stop offset="1" stop-color="#f07f2d"/></linearGradient>
    <linearGradient id="i3-silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9d3dd"/><stop offset="1" stop-color="#6b7b8c"/></linearGradient>
    <linearGradient id="i3-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4552"/><stop offset="1" stop-color="#151c24"/></linearGradient>
    <linearGradient id="i3-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98b4e"/><stop offset="1" stop-color="#7a4a20"/></linearGradient>
    <radialGradient id="i3-shadow"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>`;
  const shadow = (cx, w) => `<ellipse class="i3-sh" cx="${cx}" cy="60" rx="${w}" ry="3.2" fill="url(#i3-shadow)"/>`;
  const ART = {
    all: () => `${shadow(32, 16)}<g class="i3-b"><rect x="29" y="44" width="6" height="9" rx="1" fill="url(#i3-gold)"/><ellipse cx="32" cy="55" rx="12" ry="3.4" fill="url(#i3-gold)"/><path d="M14 27a18 18 0 0 0 36 0" fill="none" stroke="url(#i3-gold)" stroke-width="2.6" stroke-linecap="round"/>
      <g class="i3-spin"><circle cx="32" cy="27" r="15" fill="url(#i3-sea)"/><path d="M22 18c4-3 8-2 9 1s-2 5-5 5-3 4-6 4-3-6 2-10zM34 30c3-2 8-1 9 2s-1 6-4 7-6 0-6-3 0-4 1-6zM37 14c3 0 6 2 5 4s-4 1-6 0-2-4 1-4z" fill="url(#i3-land)"/></g>
      <ellipse cx="26" cy="20" rx="5" ry="3" fill="#fff" opacity=".45" transform="rotate(-30 26 20)"/></g>`,
    stays: () => `${shadow(32, 20)}<g class="i3-b"><path d="M14 32 32 18l18 14v22H14z" fill="url(#i3-wall)"/><path d="M50 32v22h4V35z" fill="url(#i3-wall2)"/><path d="M9 33 32 14l23 19-3 3-20-16-20 16z" fill="url(#i3-roof)"/><path d="M32 14l23 19-3 3" fill="#9e3214" opacity=".35"/>
      <path d="M27 54V42a5 5 0 0 1 10 0v12z" fill="url(#i3-blue)"/><circle cx="35" cy="48" r=".9" fill="#ffe08a"/><rect x="18" y="37" width="6" height="7" rx="1.2" fill="#8fd3ff" stroke="#0b5fa5" stroke-width="1"/><rect x="40" y="37" width="6" height="7" rx="1.2" fill="#8fd3ff" stroke="#0b5fa5" stroke-width="1"/>
      <g class="i3-leaf"><circle cx="52" cy="22" r="6" fill="url(#i3-land)"/><circle cx="56" cy="27" r="4.5" fill="#4f9a3a"/><rect x="51.2" y="27" width="1.6" height="8" fill="#7a4a20"/></g></g>`,
    hotels: () => `${shadow(32, 18)}<g class="i3-b"><rect x="17" y="12" width="26" height="42" rx="2" fill="url(#i3-blue)"/><rect x="43" y="16" width="5" height="38" fill="#0a3f6e"/>
      ${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect class="i3-win" style="animation-delay:${(r * 3 + c) * .23}s" x="${20 + c * 7.5}" y="${17 + r * 8}" width="5" height="5" rx="1" fill="#ffe08a"/>`).join('')).join('')}
      <rect x="27" y="47" width="7" height="7" rx="1" fill="#0a2f50"/><rect x="21" y="8" width="18" height="6" rx="2" fill="url(#i3-roof)"/><text x="30" y="12.8" text-anchor="middle" font-size="4.6" font-weight="800" fill="#fff" font-family="Arial">HÔTEL</text>
      <g class="i3-flag"><rect x="39.5" y="2" width="1" height="7" fill="#555"/><path d="M40.5 2h6l-1.5 2 1.5 2h-6z" fill="#e8475b"/></g></g>`,
    exps: () => `${shadow(32, 10)}<g class="i3-b i3-float"><path d="M32 6c-11 0-18 8-18 17 0 8 7 13 12 18h12c5-5 12-10 12-18 0-9-7-17-18-17z" fill="url(#i3-bal)"/><path d="M32 6c-4 0-7 8-7 17 0 8 3 13 4 18h6c1-5 4-10 4-18 0-9-3-17-7-17z" fill="url(#i3-bal2)"/>
      <path d="M32 6c-1.5 0-2.5 8-2.5 17s1 13 1.4 18h2.2c.4-5 1.4-9 1.4-18S33.5 6 32 6z" fill="#fff" opacity=".9"/><ellipse cx="24" cy="15" rx="3" ry="5" fill="#fff" opacity=".35" transform="rotate(20 24 15)"/>
      <path d="M26 41l2 7M38 41l-2 7" stroke="#7a4a20" stroke-width="1"/><rect x="27" y="47" width="10" height="7" rx="1.6" fill="url(#i3-wood)"/></g>`,
    services: () => `${shadow(32, 20)}<g class="i3-b"><g class="i3-ding"><rect x="30.5" y="13" width="3" height="5" rx="1.5" fill="url(#i3-silver)"/><circle cx="32" cy="12.5" r="2.6" fill="url(#i3-silver)"/>
      <path d="M12 45a20 20 0 0 1 40 0z" fill="url(#i3-silver)"/><path d="M18 40a15 15 0 0 1 9-16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g>
      <rect x="9" y="45" width="46" height="6" rx="3" fill="url(#i3-dark)"/><rect x="13" y="51" width="38" height="4" rx="2" fill="#0d1218"/></g>`
  };
  const LABEL = { all: 'Tout voir', stays: 'Logements', hotels: 'Hôtels', exps: 'Expériences', services: 'Services' };
  let defs = false;
  function svg(k, s = 44) { const d = defs ? '' : D; defs = true; return `<svg class="i3d i3-${k}" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${d}${ART[k]()}</svg>`; }
  /* the gradient definitions must exist once in the document: inject them in a hidden sprite */
  function ensureDefs() { if (document.getElementById('i3defs')) return; const d = document.createElement('div'); d.id = 'i3defs'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = `<svg width="0" height="0" aria-hidden="true">${D}</svg>`; document.body.prepend(d); }
  root.I3D = { svg: (k, s) => { if (typeof document !== 'undefined') ensureDefs(); defs = true; return svg(k, s); }, LABEL, KEYS: Object.keys(LABEL) };
})(typeof window !== 'undefined' ? window : globalThis);
