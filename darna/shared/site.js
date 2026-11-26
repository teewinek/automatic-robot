/* Darna — behaviour of the static pages (info/, location-vacances/, logement/):
   header on scroll, reading progress, reveal animations, help search, request forms, gift cards, city map. */
(function () {
  const base = document.body.dataset.base || '';
  const head = document.getElementById('shead'), bar = document.getElementById('reading');
  const onScroll = () => { const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight; if (head) head.classList.toggle('solid', y > 60 || !document.querySelector('.pg-hero')); if (bar) bar.style.width = (h > 0 ? y / h * 100 : 0) + '%'; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const start = () => {
    const { reveal, ic, esc } = FX;
    reveal(document.body);
    if (window.Store && Store.applyBrand) try { Store.applyBrand(); } catch (e) { }
    UI.pageForms(document.body, { login: () => { location.href = base + 'web.html#profil'; } });

    /* help center search over every page, section and question */
    const q = document.getElementById('hq'), res = document.getElementById('hres');
    if (q && window.PAGES) {
      const idx = []; PAGES.PAGES.forEach(p => { idx.push({ t: p.nav, s: p.d, u: `${base}info/${p.slug}.html`, i: p.ic }); (p.faq || []).forEach(([fq, fa]) => idx.push({ t: fq, s: fa, u: `${base}info/${p.slug}.html`, i: 'chat' })); (p.s || []).forEach(s => idx.push({ t: s.h, s: p.nav, u: `${base}info/${p.slug}.html`, i: p.ic })); });
      const norm = (x) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      let act = 0, cur = [];
      const draw = () => { const w = norm(q.value).split(/\s+/).filter(Boolean); if (!w.length) { res.classList.remove('on'); return; } cur = idx.filter(x => w.every(t => norm(x.t + ' ' + x.s).includes(t))).slice(0, 7); res.innerHTML = cur.map((x, k) => `<a href="${x.u}" class="${k === act ? 'act' : ''}">${ic(x.i, 18)}<span><b>${esc(x.t)}</b><small>${esc(x.s.slice(0, 110))}${x.s.length > 110 ? '…' : ''}</small></span></a>`).join('') || '<a href="#contact"><span><b>Aucun résultat</b><small>Écris à notre équipe depuis l’app ou le site.</small></span></a>'; res.classList.add('on'); };
      q.oninput = () => { act = 0; draw(); };
      q.onkeydown = (e) => { if (e.key === 'ArrowDown') { act = Math.min(cur.length - 1, act + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { act = Math.max(0, act - 1); draw(); e.preventDefault(); } if (e.key === 'Enter' && cur[act]) location.href = cur[act].u; if (e.key === 'Escape') res.classList.remove('on'); };
      document.addEventListener('click', (e) => { if (!e.target.closest('.help-search')) res.classList.remove('on'); });
    }

    const lw = document.getElementById('lwx'); if (lw && window.Weather) Weather.card(lw, lw.dataset.city);
    /* interactive map on the city guides */
    const m = document.getElementById('citymap');
    if (m && FX.TnMap && window.DATA) {
      const c = m.dataset.city, xy = Store.proj(...Store.CITIES[c]);
      const api = FX.TnMap(m, { uid: 'city', fitW: 520, center: xy, weather: true, onPin: (id) => { if (+id) location.href = base + 'web.html#room-' + id; } });
      const pins = Store.listings().filter(l => Store.GOV[l.city] === Store.GOV[c] || l.city === c).map(l => ({ id: l.id, x: l.xy[0], y: l.xy[1], label: l.p + ' DT' }));
      if (api && api.setPins) api.setPins(pins.length ? pins : [{ id: 0, x: xy[0], y: xy[1], label: c }], 1);
    }
  };
  const ready = () => { if (window.Store && Store.ready) Store.ready.then(start).catch(start); else start(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
