/* Darna — UI pieces shared by the app and the website: verified badge, links and
   attachments in messages, promotional popup, maintenance screen, identity verification form. */
(function () {
  const { ic, $, $$, esc, toast, logo } = FX;
  const St = () => window.Store;

  const badge = (s = 16, label = 'Identité vérifiée') => `<span class="vbadge" title="${label}" aria-label="${label}"><svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1D9BF0" d="M12 1.6l2.4 1.9 3-.4 1.1 2.8 2.8 1.1-.4 3 1.9 2.4-1.9 2.4.4 3-2.8 1.1-1.1 2.8-3-.4L12 22.4l-2.4-1.9-3 .4-1.1-2.8-2.8-1.1.4-3L1.2 12l1.9-2.4-.4-3 2.8-1.1 1.1-2.8 3 .4z"/><path d="m7.6 12.3 3 3 5.8-6.2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  const isVerified = (uid) => { const u = St().user(uid); return !!(u && (u.kyc === 'ok' || u.verified)); };
  const nameWithBadge = (uid, name) => `${esc(name || St().userName(uid))}${isVerified(uid) ? ' ' + badge(15) : ''}`;

  /* text with clickable links */
  const linkify = (t) => esc(t).replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)]/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u.length > 46 ? u.slice(0, 44) + '…' : u}</a>`);
  function attHTML(att) {
    if (!att || !att.length) return '';
    return `<div class="atts">${att.map(a => {
      const url = a.url || St().fileUrl(a.ref);
      if (/^image\//.test(a.mime) || /^data:image/.test(a.ref || '')) return `<a class="att img" href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${esc(a.name)}"></a>`;
      if (/^video\//.test(a.mime)) return `<video class="att vid" src="${url}" controls playsinline preload="metadata"></video>`;
      return `<a class="att doc" href="${url}" target="_blank" rel="noopener" download="${esc(a.name)}">${ic(a.url ? 'ext' : 'file', 18)}<span class="ell">${esc(a.name)}</span></a>`;
    }).join('')}</div>`;
  }
  /* file picker + link composer for chats; returns a controller */
  function composer(root, opts = {}) {
    const box = document.createElement('div'); box.className = 'pending-att'; root.prepend(box);
    let att = []; const draw = () => { box.innerHTML = att.map((a, i) => `<span class="chip">${ic(a.url ? 'ext' : /^image/.test(a.mime) ? 'image' : 'file', 14)}<span class="ell" style="max-width:140px">${esc(a.name)}</span><button type="button" data-rm="${i}" aria-label="Retirer">${ic('x', 13)}</button></span>`).join(''); box.style.display = att.length ? 'flex' : 'none'; };
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { att.splice(+b.dataset.rm, 1); draw(); } });
    const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm'; input.hidden = true; root.appendChild(input);
    input.onchange = async () => { const f = input.files[0]; input.value = ''; if (!f) return; try { toast('Envoi du fichier…', 'download', opts.host); const r = await St().upload(f, { for: opts.audience }); att.push({ ref: r.ref, name: f.name, mime: r.mime }); draw(); toast('Fichier prêt à envoyer', 'check', opts.host); } catch (e) { toast(esc(e.message), 'alert', opts.host); } };
    draw();
    return { pickFile: () => input.click(), addLink: (url, name) => { if (!/^https?:\/\/\S+\.\S+/.test(url)) { toast('Lien invalide : il doit commencer par https://', 'alert', opts.host); return false; } att.push({ url, name: name || url.replace(/^https?:\/\//, '').slice(0, 40), mime: 'link' }); draw(); return true; }, take: () => { const a = att; att = []; draw(); return a; } };
  }

  /* promotional popup managed from Admin › Contenu */
  function popup(target, host, onLink) {
    const c = St().s.settings.cms && St().s.settings.cms.popup; if (!c || !c.on || !(c.target === 'both' || c.target === target)) return;
    const key = 'darna.popup.' + target; let seen = null; try { seen = localStorage.getItem(key); } catch (e) { }
    if (seen === String(c.v)) return;
    const m = document.createElement('div'); m.className = 'promo-pop'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', c.title || 'Annonce');
    const media = c.media ? (c.mediaType === 'video' ? `<video src="${St().fileUrl(c.media)}" autoplay muted loop playsinline></video>` : `<img src="${St().fileUrl(c.media)}" alt="">`) : '';
    m.innerHTML = `<div class="pp-card">${media ? `<div class="pp-media">${media}<span class="pp-shine"></span></div>` : ''}<div class="pp-body"><span class="badge" style="background:var(--sahara);align-self:flex-start">${ic('sparkle', 12)} ${esc(St().s.settings.brand.name || 'Darna')}</span><b class="pp-title">${esc(c.title)}</b><p>${linkify(c.text || '')}</p><div class="row g10"><button class="btn btn-o f1" data-pp="go">${esc(c.cta || 'Découvrir')}</button><button class="btn btn-s" data-pp="x">Plus tard</button></div></div><button class="pp-close" data-pp="x" aria-label="Fermer">${ic('x', 18)}</button></div>`;
    (host || document.body).appendChild(m); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('on')));
    const close = () => { try { localStorage.setItem(key, String(c.v)); } catch (e) { } m.classList.remove('on'); setTimeout(() => m.remove(), 500); };
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-pp]'); if (!b && e.target !== m) return; close(); if (b && b.dataset.pp === 'go' && c.link) { if (/^https?:/.test(c.link)) window.open(c.link, '_blank', 'noopener'); else onLink && onLink(c.link); } });
  }
  /* maintenance screen per channel */
  function maintenance(target, host) {
    const m = St().s.settings.maintenance; const on = m && m[target]; const old = (host || document.body).querySelector('.maint');
    if (!on) { old && old.remove(); return false; } if (old) return true;
    const el = document.createElement('div'); el.className = 'maint'; el.innerHTML = `<div class="col g16" style="align-items:center;text-align:center;max-width:420px;padding:24px"><div class="maint-logo">${logo(84, true)}</div><b class="s24">On revient très vite</b><p style="opacity:.85;line-height:1.6">${esc(m.msg || 'Maintenance en cours.')}</p><div class="maint-bar"><i></i></div></div>`;
    (host || document.body).appendChild(el); return true;
  }

  /* identity verification form (profile + documents), used in the app and on the website */
  const DOCS = [['cin_recto', 'Carte d’identité · recto', 'card'], ['cin_verso', 'Carte d’identité · verso', 'card'], ['selfie', 'Selfie avec ta pièce', 'camera'], ['domicile', 'Justificatif de domicile (hôtes)', 'home'], ['propriete', 'Titre de propriété ou contrat (hôtes)', 'file']];
  const KYC_LABEL = { none: ['info', 'Non vérifié'], pending: ['wait', 'En attente de vérification'], review: ['info', 'En cours d’examen'], info: ['wait', 'Documents à compléter'], ok: ['ok', 'Identité vérifiée'], ko: ['ko', 'Refusée'] };
  function kycStatus(u) { const [k, t] = KYC_LABEL[u.kyc || 'none'] || KYC_LABEL.none; return `<span class="st st-${k}">${t}</span>`; }
  function kycForm(el, opts = {}) {
    const S = St(); const u = S.user(S.s.me); if (!u) { el.innerHTML = '<p class="muted">Connecte-toi pour vérifier ton identité.</p>'; return; }
    const host = !!S.s.hostMe; const picked = {}; const cities = Object.keys(S.CITIES).sort((a, b) => a.localeCompare(b));
    const note = (u.kycNotes || []).slice(-1)[0];
    el.innerHTML = `<div class="col g16">
      <div class="kyc-head"><div class="row g12"><span class="av" style="width:54px;height:54px;font-size:20px;background:linear-gradient(135deg,var(--blue2),var(--deep));overflow:hidden" id="kav">${u.avatar ? `<img src="${S.fileUrl(u.avatar)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(u.name[0])}</span><div class="col f1 g4"><b class="s18">${nameWithBadge(u.id, u.name)}</b>${kycStatus(u)}</div><label class="btn btn-l btn-sm" style="cursor:pointer">${ic('camera', 15)} Photo<input type="file" accept="image/jpeg,image/png,image/webp" id="kavf" hidden></label></div>
        ${u.kyc === 'ok' ? `<p class="s14" style="color:var(--okfg)">${ic('shield', 15)} Ton badge bleu est actif : les hôtes et les voyageurs voient que ton identité a été vérifiée par Darna.</p>` : `<p class="s14 muted" style="line-height:1.5">La vérification protège tout le monde. ${host ? 'Elle est <b>obligatoire pour publier une annonce</b>.' : 'Elle rassure les hôtes et donne le badge bleu.'} Tes documents ne sont visibles que par l’équipe de vérification de Darna.</p>`}
        ${note && ['info', 'ko'].includes(u.kyc) ? `<div class="row g10" style="padding:12px;border-radius:12px;background:var(--wbg);color:var(--wfg)">${ic('alert', 18)}<span class="s13"><b>Message de Darna :</b> ${esc(note.t)}</span></div>` : ''}</div>
      <b class="s16">Tes informations</b>
      <div class="kyc-grid">${[['name', 'Nom complet', 'text', 'name'], ['phone', 'Téléphone', 'tel', 'tel'], ['birth', 'Date de naissance', 'date', 'bday'], ['cin', 'N° de CIN ou passeport', 'text', 'off'], ['address', 'Adresse', 'text', 'street-address']].map(([k, l, t, ac]) => `<div class="fld"><label for="kf-${k}">${l}</label><input id="kf-${k}" type="${t}" autocomplete="${ac}" value="${esc(u[k] || '')}"></div>`).join('')}
        <div class="fld"><label for="kf-city">Ville de résidence</label><select id="kf-city">${cities.map(c => `<option ${u.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="fld"><label for="kf-origin">Ville d’origine</label><input id="kf-origin" value="${esc(u.origin || '')}" placeholder="Ex : Sfax"></div>
        <div class="fld"><label for="kf-langs">Langues parlées</label><input id="kf-langs" value="${esc(u.langs || '')}" placeholder="Arabe, français"></div>
        <div class="fld" style="grid-column:1/-1"><label for="kf-bio">À propos de toi</label><textarea id="kf-bio" rows="2" maxlength="500">${esc(u.bio || '')}</textarea></div></div>
      <b class="s16">Tes documents</b>
      <div class="kyc-docs">${DOCS.filter(d => host || !['domicile', 'propriete'].includes(d[0])).map(([type, label, i]) => { const d = (u.kycDocs || []).find(x => x.type === type); return `<label class="kdoc ${d ? 'has' : ''} ${d ? 'st-' + d.status : ''}" data-type="${type}">${d && d.ref ? `<img src="${S.fileUrl(d.ref, u.name)}" alt="" onerror="this.remove()">` : ''}<span class="kd-ic">${ic(i, 22)}</span><b class="s13">${label}</b><span class="s12 kd-st">${d ? { ok: 'Validé', ko: 'Refusé, renvoie-le', pending: 'Envoyé · en attente' }[d.status] : 'Ajouter un fichier'}</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden></label>`; }).join('')}</div>
      <button class="btn btn-b" id="ksend" ${u.kyc === 'ok' ? 'disabled' : ''}>${u.kyc === 'ok' ? 'Identité déjà vérifiée' : u.kyc === 'pending' || u.kyc === 'review' ? 'Mettre à jour mon dossier' : 'Envoyer pour vérification'}</button>
      <p class="muted s12">${ic('lock', 13)} Fichiers chiffrés en transit, conservés de façon privée et utilisés uniquement pour vérifier ton identité.</p></div>`;
    $$('.kdoc', el).forEach(lab => { const inp = $('input', lab); inp.onchange = async () => { const f = inp.files[0]; if (!f) return; lab.classList.add('loading'); try { const r = await S.upload(f, {}); picked[lab.dataset.type] = { type: lab.dataset.type, ref: r.ref, name: f.name }; lab.classList.add('has'); lab.querySelector('.kd-st').textContent = 'Prêt à envoyer'; const img = lab.querySelector('img') || lab.insertBefore(document.createElement('img'), lab.firstChild); if (/^image/.test(f.type)) img.src = S.fileUrl(r.ref); else img.remove(); } catch (e) { toast(esc(e.message), 'alert', opts.host); } lab.classList.remove('loading'); }; });
    $('#kavf', el).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const r = await S.upload(f, {}); await S.updateProfile({ avatar: r.ref }); $('#kav', el).innerHTML = `<img src="${S.fileUrl(r.ref)}" alt="" style="width:100%;height:100%;object-fit:cover">`; toast('Photo de profil mise à jour', 'check', opts.host); } catch (er) { toast(esc(er.message), 'alert', opts.host); } };
    $('#ksend', el).onclick = async () => {
      const profile = {}; ['name', 'phone', 'birth', 'cin', 'address', 'city', 'origin', 'langs', 'bio'].forEach(k => { const v = $('#kf-' + k, el).value.trim(); if (v !== (u[k] || '')) profile[k] = v; });
      const b = $('#ksend', el); b.innerHTML = '<span class="spin"></span>'; b.disabled = true;
      try { await S.submitKyc(Object.values(picked), profile); toast('Dossier envoyé · l’équipe Darna le vérifie', 'shield', opts.host); opts.done && opts.done(); }
      catch (e) { b.textContent = 'Envoyer pour vérification'; b.disabled = false; }
    };
  }
  /* photo manager for listings and hotels: add (upload or gallery), delete, drag to reorder, choose the cover */
  function photoManager(el, opts = {}) {
    const S = St(), max = opts.max || 12, min = opts.min || 1; let photos = [...(opts.photos || [])], gal = false;
    const src = (p) => (S.PHOTOS.includes(p) ? `img/${p}.jpg` : S.fileUrl(p));
    const changed = () => opts.onChange && opts.onChange([...photos]);
    function draw(flipFrom) {
      el.innerHTML = `<div class="pm"><div class="pm-head"><b class="s15">${photos.length} photo${photos.length > 1 ? 's' : ''}</b><span class="muted s12">Glisse pour réordonner · la première est la couverture</span></div>
        <div class="pm-grid">${photos.map((p, i) => `<div class="pm-tile ${i ? '' : 'cover'}" data-i="${i}" style="--d:${i * 40}ms"><img src="${src(p)}" alt="Photo ${i + 1}" draggable="false"><span class="pm-n">${i ? i + 1 : ic('star', 12) + ' Couverture'}</span>
          <div class="pm-acts">${i ? `<button type="button" data-pm="cover" title="Mettre en couverture" aria-label="Mettre en couverture">${ic('star', 15)}</button><button type="button" data-pm="left" aria-label="Avancer">${ic('back', 15)}</button>` : ''}${i < photos.length - 1 ? `<button type="button" data-pm="right" aria-label="Reculer">${ic('chev', 15)}</button>` : ''}<button type="button" data-pm="del" class="pm-del" aria-label="Supprimer la photo">${ic('trash', 15)}</button></div><span class="pm-grip" aria-hidden="true">⋮⋮</span></div>`).join('')}
          ${photos.length < max ? `<label class="pm-add">${ic('camera', 24)}<b class="s13">Ajouter</b><span class="s12 muted">JPG, PNG, WEBP</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></label>` : ''}</div>
        <button type="button" class="pm-galbtn" data-pm="gal">${ic('image', 16)} ${gal ? 'Fermer la galerie' : 'Choisir dans la galerie Darna'}</button>
        ${gal ? `<div class="pm-gal">${S.PHOTOS.map(p => `<button type="button" class="${photos.includes('img/' + p + '.jpg') ? 'on' : ''}" data-add="img/${p}.jpg"><img src="img/${p}.jpg" alt=""></button>`).join('')}</div>` : ''}</div>`;
      if (flipFrom) $$('.pm-tile', el).forEach(t => { const r0 = flipFrom[photos[+t.dataset.i]]; if (!r0) return; const r1 = t.getBoundingClientRect(); const dx = r0.left - r1.left, dy = r0.top - r1.top; if (dx || dy) t.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.4,.5,1)' }); });
      const inp = $('.pm-add input', el); if (inp) inp.onchange = async () => {
        const files = [...inp.files].slice(0, max - photos.length); if (!files.length) return; const add = $('.pm-add', el); add.classList.add('loading');
        for (const f of files) { try { const r = await S.upload(f, { public: true }); photos.push(r.ref); } catch (e) { toast(esc(e.message), 'alert', opts.host); } }
        draw(); changed(); toast(files.length > 1 ? files.length + ' photos ajoutées' : 'Photo ajoutée', 'image', opts.host);
      };
    }
    const rects = () => { const m = {}; $$('.pm-tile', el).forEach(t => m[photos[+t.dataset.i]] = t.getBoundingClientRect()); return m; };
    const move = (from, to) => { if (to < 0 || to >= photos.length || from === to) return; const r = rects(); const [x] = photos.splice(from, 1); photos.splice(to, 0, x); draw(r); changed(); };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pm]'), add = e.target.closest('[data-add]');
      if (add) { const p = add.dataset.add; if (photos.includes(p)) { if (photos.length <= min) return toast(`Garde au moins ${min} photo${min > 1 ? 's' : ''}`, 'alert', opts.host); photos = photos.filter(x => x !== p); } else if (photos.length < max) photos.push(p); draw(); changed(); return; }
      if (!b) return; const t = b.closest('.pm-tile'), i = t ? +t.dataset.i : -1, k = b.dataset.pm;
      if (k === 'gal') { gal = !gal; draw(); return; }
      if (k === 'cover') move(i, 0); if (k === 'left') move(i, i - 1); if (k === 'right') move(i, i + 1);
      if (k === 'del') { if (photos.length <= min) return toast(`Garde au moins ${min} photo${min > 1 ? 's' : ''}`, 'alert', opts.host); t.classList.add('out'); setTimeout(() => { const r = rects(); photos.splice(i, 1); draw(r); changed(); }, 260); }
    });
    /* drag to reorder (mouse and touch) */
    let drag = null;
    el.addEventListener('pointerdown', (e) => { const t = e.target.closest('.pm-tile'); if (!t || e.target.closest('button')) return; drag = { i: +t.dataset.i, t, x: e.clientX, y: e.clientY, on: false }; });
    addEventListener('pointermove', (e) => {
      if (!drag || !el.isConnected) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on && Math.hypot(dx, dy) > 8) { drag.on = true; drag.t.classList.add('dragging'); el.classList.add('sorting'); }
      if (!drag.on) return; e.preventDefault(); drag.t.style.transform = `translate(${dx}px,${dy}px) scale(1.06) rotate(-2deg)`;
      drag.t.style.pointerEvents = 'none'; const over = document.elementFromPoint(e.clientX, e.clientY); drag.t.style.pointerEvents = '';
      const ot = over && over.closest('.pm-tile'); $$('.pm-tile', el).forEach(x => x.classList.toggle('over', x === ot && x !== drag.t)); drag.to = ot && ot !== drag.t ? +ot.dataset.i : null;
    }, { passive: false });
    addEventListener('pointerup', () => { if (!drag) return; const d = drag; drag = null; el.classList.remove('sorting'); if (!d.on) return; d.t.classList.remove('dragging'); d.t.style.transform = ''; if (d.to != null) move(d.i, d.to); else $$('.pm-tile', el).forEach(x => x.classList.remove('over')); });
    draw();
    return { get photos() { return [...photos]; }, set(p) { photos = [...p]; draw(); } };
  }
  /* ---------- Airbnb-style listing blocks: guest favourite, ratings by category, things to know ---------- */
  const CAT_L = { proprete: ['Propreté', 'sparkle'], exactitude: ['Exactitude', 'check'], arrivee: ['Arrivée', 'key'], communication: ['Communication', 'chat'], emplacement: ['Emplacement', 'pin'], qualite: ['Qualité-prix', 'tag'] };
  const isFavGuest = (l) => (l.r || 0) >= 4.9 && (l.n || 0) >= 50;
  function reviewBlock(l, reviews) {
    const R0 = (reviews || []).filter(r => r.status !== 'hidden'), cats = Object.keys(CAT_L).map(k => { const v = R0.filter(r => r.cats && r.cats[k]).map(r => r.cats[k]); return [k, v.length ? v.reduce((a, b) => a + b, 0) / v.length : null]; }).filter(x => x[1] != null);
    const dist = [5, 4, 3, 2, 1].map(n => [n, R0.filter(r => Math.round(r.r) === n).length]), max = Math.max(1, ...dist.map(d => d[1]));
    const head = isFavGuest(l) ? `<div class="gfav"><span class="gf-l">${laurel()}</span><div class="gf-c"><b>${String(l.r).replace('.', ',')}</b></div><span class="gf-l r">${laurel()}</span><div class="gf-t"><b>Coup de cœur voyageurs</b><span>Un des logements préférés des voyageurs sur Darna, d’après les notes, les avis et la fiabilité.</span></div></div>`
      : `<b class="s20">${ic('star', 18)} ${l.r ? String(l.r).replace('.', ',') + ' · ' + l.n + ' avis' : 'Pas encore d’avis'}</b>`;
    return `<div class="revblock">${head}${cats.length ? `<div class="rcats"><div class="rdist"><b class="s13">Note globale</b>${dist.map(([n, c]) => `<div class="rd-r"><span>${n}</span><i><em style="--w:${c / max * 100}%"></em></i></div>`).join('')}</div>${cats.map(([k, v], i) => `<div class="rc" style="--d:${i * 70}ms"><span class="s13">${CAT_L[k][0]}</span><b class="s18">${v.toFixed(1).replace('.', ',')}</b>${ic(CAT_L[k][1], 26)}</div>`).join('')}</div>` : ''}</div>`;
  }
  function laurel() { return `<svg viewBox="0 0 24 40" width="26" height="44" aria-hidden="true"><path d="M18 38C8 32 4 22 6 8" fill="none" stroke="currentColor" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${7 + i * .6}" cy="${10 + i * 6}" rx="4.2" ry="2" transform="rotate(${-50 + i * 8} ${7 + i * .6} ${10 + i * 6})" fill="currentColor" style="animation-delay:${i * .08}s"/>`).join('')}</svg>`; }
  function thingsToKnow(l, start) {
    const S = St(), days = (S.s.settings.booking || {}).freeCancelDays ?? 5, d = new Date(start || S.day(14)); d.setDate(d.getDate() - days);
    const free = d > new Date() ? `Annulation gratuite avant le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}.` : 'Cette réservation n’est plus remboursable intégralement.';
    const col = (i, t, items, link) => `<div class="tk"><span class="tk-i">${ic(i, 22)}</span><b class="s16">${t}</b>${items.map(x => `<span class="s14 muted">${esc(x)}</span>`).join('')}${link ? `<a class="s14 b u" href="${link[1]}">${link[0]} ›</a>` : ''}</div>`;
    return `<div class="tknow">${col('home', 'Règlement intérieur', [`Arrivée à partir de ${l.checkin || '15:00'}`, 'Départ avant 11:00', `${l.g} voyageurs maximum`, ...(l.rules || []).filter(r => !/Arrivée|Départ/.test(r)).slice(0, 2), (l.am || []).includes('animaux') ? 'Animaux acceptés' : 'Pas d’animaux (sauf assistance)'], null)}
      ${col('shield', 'Sécurité et logement', ['Hôte à l’identité vérifiée', 'Darna Protect inclus', 'Urgences : Police 197 · SAMU 190'], ['Assistance sécurité', 'info/securite.html'])}
      ${col('calendar', 'Conditions d’annulation', [free, `Remboursement de 50 % des nuits restantes ensuite.`], ['Options d’annulation', 'info/annulation.html'])}</div>`;
  }
  /* ---------- wishlists: save a listing in a named list (like Airbnb) ---------- */
  function wishSheet(lid, opts = {}) {
    const S = St(); if (S.needsLogin()) return opts.login && opts.login();
    const host = opts.host || document.body; let m = host.querySelector('.wsheet'); if (m) m.remove();
    m = document.createElement('div'); m.className = 'wsheet'; host.appendChild(m);
    const cover = (w) => { const ph = w.ids.slice(0, 1).map(id => (S.listing(id) || {}).photos).filter(Boolean)[0]; return ph ? `<img src="${S.fileUrl(ph[0])}" alt="">` : `<span>${ic('heart', 22)}</span>`; };
    const draw = () => { const L = S.lists();
      m.innerHTML = `<div class="ws-box" role="dialog" aria-label="Enregistrer dans une liste"><div class="row sb"><b class="s18">Enregistrer dans une liste</b><button class="icon-btn flat" data-wx aria-label="Fermer">${ic('x', 18)}</button></div>
        <div class="ws-grid">${L.map((w, i) => `<button class="ws-it" data-wl="${w.id}" style="--d:${i * 50}ms"><span class="ws-cov">${cover(w)}</span><b class="s14">${esc(w.name)}</b><span class="muted s12">${w.ids.length} enregistré${w.ids.length > 1 ? 's' : ''}</span></button>`).join('')}
        <form class="ws-new" data-wn><span class="ws-cov plus">${ic('plus', 24)}</span><input name="n" maxlength="50" placeholder="Nouvelle liste : Été à Djerba…" aria-label="Nom de la nouvelle liste" required><button class="btn btn-b btn-sm">Créer</button></form></div></div>`;
      requestAnimationFrame(() => m.classList.add('on')); };
    const close = () => { m.classList.remove('on'); setTimeout(() => m.remove(), 350); };
    m.addEventListener('click', async (e) => { if (e.target === m || e.target.closest('[data-wx]')) return close(); const w = e.target.closest('[data-wl]'); if (w) { w.classList.add('pick'); try { const r = await S.wishlist('add', { list: w.dataset.wl, lid }); toast(`Enregistré dans « ${esc(r.list.name)} »`, 'heart', opts.toastHost); opts.onDone && opts.onDone(true); close(); } catch (er) { } } });
    m.addEventListener('submit', async (e) => { e.preventDefault(); const n = e.target.n.value.trim(); if (!n) return; try { const r = await S.wishlist('create', { name: n, lid }); toast(`Liste « ${esc(r.list.name)} » créée`, 'heart', opts.toastHost); opts.onDone && opts.onDone(true); close(); } catch (er) { } });
    draw();
  }
  async function unfav(lid) { const S = St(); const L = S.lists().filter(w => w.ids.includes(+lid)); for (const w of L) await S.wishlist('remove', { list: w.id, lid }); if (S.s.favs.includes(+lid)) S.toggleFav(+lid); }
  function listsGrid() {
    const S = St(), L = S.lists(), all = S.s.favs;
    const col = (ids) => { const ph = ids.map(id => S.listing(id)).filter(Boolean).slice(0, 4).map(l => `<img src="${S.fileUrl(l.photos[0])}" alt="">`); return `<span class="lg-col n${Math.min(4, ph.length)}">${ph.join('') || `<span class="lg-empty">${ic('heart', 28)}</span>`}</span>`; };
    return `<div class="lgrid">${[{ id: '', name: 'Tous les favoris', ids: all }, ...L].map((w, i) => `<button class="lg-it" data-wopen="${w.id}" style="--d:${i * 60}ms">${col(w.ids)}<b class="s15">${esc(w.name)}</b><span class="muted s13">${w.ids.length} enregistré${w.ids.length > 1 ? 's' : ''}</span></button>`).join('')}</div>`;
  }
  /* request forms and gift cards on the content pages (app, site and static pages) */
  function pageForms(el, opts = {}) {
    const host = opts.host;
    $$('form[data-req]', el).forEach(f => f.onsubmit = async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const b = $('button', f); b.disabled = true; b.innerHTML = '<span class="spin"></span>';
      try { const r = await St().submitRequest({ kind: f.dataset.req, ...d }); f.outerHTML = `<div class="pg-done"><span class="pg-check">${ic('check', 30)}</span><b>Demande envoyée</b><span>Référence ${esc(r.id)}. Notre équipe te répond par e-mail${St().needsLogin() ? '' : ' et dans l’app'} rapidement.</span></div>`; }
      catch (er) { b.disabled = false; b.innerHTML = `${ic('send', 16)} Envoyer à l’équipe Darna`; toast(esc(er.message || 'Envoi impossible'), 'alert', host); }
    });
    $$('form[data-gift]', el).forEach(f => {
      const amt = () => +((f.querySelector('input[name=amount]:checked') || {}).value || 100);
      f.addEventListener('change', () => { const g = $('[data-gc]', f); g.textContent = amt() + ' DT'; g.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.3,1.6,.5,1)' }); });
      f.onsubmit = async (e) => {
        e.preventDefault(); if (St().needsLogin()) { toast('Connecte-toi pour acheter une carte cadeau', 'lock', host); return opts.login && opts.login(); }
        const d = Object.fromEntries(new FormData(f)); const b = $('button', f); b.disabled = true; b.innerHTML = '<span class="spin"></span> Paiement…';
        try {
          const r = await St().buyGift({ amount: amt(), to: d.to, email: d.email, msg: d.msg });
          f.outerHTML = `<div class="pg-done gift-ok"><div class="giftcard on"><span class="gc-logo">darna<i>.</i></span><b class="gc-amt">${r.amount} DT</b><span>Pour ${esc(d.to)}</span><code class="gc-code">${esc(r.code)}</code></div><button class="btn btn-l" data-copy="${esc(r.code)}">${ic('download', 15)} Copier le code</button><span>Le code est aussi dans tes notifications. Il s’utilise une fois, au paiement d’un séjour.</span></div>`;
          if (FX.petals) FX.petals(document.body, 26);
          const c = $('[data-copy]', el); if (c) c.onclick = () => { try { navigator.clipboard.writeText(r.code); } catch (er) { } toast('Code copié', 'check', host); };
        } catch (er) { b.disabled = false; b.innerHTML = `${ic('gift', 16)} Payer et recevoir le code`; toast(esc(er.message || 'Paiement impossible'), 'alert', host); }
      };
    });
  }
  window.UI = { reviewBlock, thingsToKnow, wishSheet, unfav, listsGrid, isFavGuest, photoManager, pageForms, badge, isVerified, nameWithBadge, linkify, attHTML, composer, popup, maintenance, kycForm, kycStatus, KYC_LABEL, DOCS };
})();
