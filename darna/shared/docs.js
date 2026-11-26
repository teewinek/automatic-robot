/* Darna — real files and links: CSV, calendar (.ics), PDF invoice, map directions. */
(function () {
  function download(name, mime, data) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  const csv = (rows) => '﻿' + rows.map(r => r.map(v => { const s = String(v ?? ''); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n');
  const ymd = (iso) => iso.replace(/-/g, '');
  function ics({ uid, title, start, end, place, desc }) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const esc = (s) => String(s || '').replace(/[,;\\]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Darna//FR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${uid}@darna.tn`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(start)}`, `DTEND;VALUE=DATE:${ymd(end)}`, `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, `DESCRIPTION:${esc(desc)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  /* minimal PDF writer (one A4 page, Helvetica, WinAnsi accents) */
  function pdf(lines) {
    const enc = (s) => String(s).replace(/[\\()]/g, (c) => '\\' + c).replace(/[^\x00-\xff]/g, (c) => ({ '’': "'", '·': '-', '→': '->', '–': '-', '€': 'EUR', '★': '*' }[c] || '?'));
    let y = 800, content = 'BT\n';
    lines.forEach(([txt, size = 11, bold, gap = 18, x = 50]) => { content += `/${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${enc(txt)}) Tj\n`; y -= gap; });
    content += 'ET\n0.04 0.37 0.65 RG 2 w 50 812 m 545 812 l S\n';
    const bytes = Array.from(content, (c) => c.charCodeAt(0) & 255);
    const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
    let out = '%PDF-1.4\n', offs = []; const parts = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    offs.push(out.length); const head6 = `6 0 obj\n<< /Length ${bytes.length} >>\nstream\n`, tail6 = '\nendstream\nendobj\n';
    const xrefAt = out.length + head6.length + bytes.length + tail6.length;
    let xref = `xref\n0 7\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
    const toB = (s) => Array.from(s, (c) => c.charCodeAt(0) & 255);
    return new Blob([new Uint8Array([...toB(out), ...toB(head6), ...bytes, ...toB(tail6), ...toB(xref)])], { type: 'application/pdf' });
  }
  function invoice(b, l, guestName, settings) {
    const n = Math.max(1, Math.round((new Date(b.end) - new Date(b.start)) / 864e5)), fee = Math.round(b.total * settings.serviceFee / (100 + settings.serviceFee));
    const L = [['darna.', 24, true, 30], ['Facture ' + b.code, 16, true, 26], [`Date : ${new Date().toLocaleDateString('fr-FR')}`, 10, false, 14], ['Darna SARL - Tunis, Tunisie - darna.tn', 10, false, 28],
      ['Client', 12, true, 16], [guestName, 11, false, 26], ['Séjour', 12, true, 16], [`${l.short} - ${l.city}`, 11], [`Du ${b.start} au ${b.end} (${n} nuit${n > 1 ? 's' : ''}) - ${b.guests} voyageur(s)`, 11], [`Paiement : ${b.pay}${b.promo ? ' - code ' + b.promo : ''}`, 11, false, 28],
      ['Détail', 12, true, 18], ['Hébergement, ménage et taxe de séjour', 11, false, 16], [`dont frais de service Darna (${settings.serviceFee} %, TVA 19 % incluse)`, 10, false, 16, 70], [`${fee.toLocaleString('fr-FR')} DT`, 10, false, 22, 450],
      [`Total payé : ${b.total.toLocaleString('fr-FR')} DT`, 14, true, 22], b.refund ? [`Remboursé : ${b.refund.toLocaleString('fr-FR')} DT`, 11, false, 22] : ['', 1], [`Statut : ${b.status}`, 10, false, 40], ['Document généré par le prototype Darna. Données de démonstration.', 8, false, 12]];
    return pdf(L);
  }
  const mapsUrl = (lat, lon) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
  async function share(data, fallbackText) { try { if (navigator.share) { await navigator.share(data); return 'shared'; } } catch (e) { if (e.name === 'AbortError') return 'aborted'; } try { await navigator.clipboard.writeText(fallbackText); return 'copied'; } catch (e) { return 'none'; } }
  window.Docs = { download, csv, ics, pdf, invoice, mapsUrl, share };
})();
