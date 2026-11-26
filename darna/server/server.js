/* Darna central server — zero dependency (Node.js 22.13+).
   Serves the three apps, holds the single source of truth in SQLite, checks permissions
   on every action and pushes live changes to every connected app.
   Run:  node server/server.js   then open http://localhost:8080 */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const R = require('../shared/seed.js');
const D = require('../shared/domain.js');

const PORT = +process.env.PORT || 8080;
const ROOT = path.resolve(__dirname, '..');
const DB_FILE = process.env.DARNA_DB || path.join(__dirname, 'darna.db');
const DEMO_PASSWORD = 'darna2027';
const UPLOADS = path.join(__dirname, 'uploads'); fs.mkdirSync(UPLOADS, { recursive: true });
const MAX_UPLOAD = 8 * 1024 * 1024;
/* the file type is read from the first bytes, not trusted from the browser */
function sniff(b) {
  const h = b.subarray(0, 12);
  if (h[0] === 0xFF && h[1] === 0xD8 && h[2] === 0xFF) return 'image/jpeg';
  if (h.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))) return 'image/png';
  if (h.toString('ascii', 0, 4) === 'RIFF' && h.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (h.toString('ascii', 0, 5) === '%PDF-') return 'application/pdf';
  if (h.toString('ascii', 4, 8) === 'ftyp') return 'video/mp4';
  if (h[0] === 0x1A && h[1] === 0x45 && h[2] === 0xDF && h[3] === 0xA3) return 'video/webm';
  return null;
}
const db = new DatabaseSync(DB_FILE);

/* ---------- schema ---------- */
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS doc (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL, updated INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS accounts (email TEXT PRIMARY KEY, uid TEXT UNIQUE NOT NULL, role TEXT NOT NULL, host_key TEXT, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, email TEXT NOT NULL REFERENCES accounts(email), expires INTEGER NOT NULL);
  -- one row per occupied night: the primary key makes a double booking impossible
  CREATE TABLE IF NOT EXISTS nights (lid INTEGER NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('booking','hold','block')), ref TEXT NOT NULL, expires INTEGER, PRIMARY KEY (lid, day));
  CREATE INDEX IF NOT EXISTS nights_ref ON nights(ref);
  -- uploaded files: identity documents are private, listing and CMS media can be public
  CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, owner TEXT NOT NULL, audience TEXT, mime TEXT NOT NULL, size INTEGER NOT NULL, name TEXT, public INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS journal (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, actor TEXT, role TEXT, action TEXT NOT NULL, args TEXT, ok INTEGER NOT NULL, error TEXT);
`);

const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
function loadDoc() { const r = db.prepare('SELECT json FROM doc WHERE id = 1').get(); return r ? JSON.parse(r.json) : null; }
function saveDoc(S) { db.prepare('INSERT INTO doc (id, json, updated) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json, updated = excluded.updated').run(JSON.stringify(S), Date.now()); }
function rebuildNights(S) {
  db.exec('DELETE FROM nights');
  const ins = db.prepare('INSERT INTO nights (lid, day, kind, ref, expires) VALUES (?, ?, ?, ?, ?)');
  S.bookings.filter(b => ['confirmed', 'pending'].includes(b.status)).forEach(b => D.isoDays(b.start, b.end).forEach(d => ins.run(b.lid, d, 'booking', b.code, null)));
  (S.blocks || []).forEach(x => { try { ins.run(x.lid, x.day, 'block', 'block', null); } catch (e) { } });
}
function seedAll() {
  const S = D.backfill(R.seed()); S.me = null; S.hostMe = null;
  R.ACCOUNTS.filter(a => a.name).forEach(a => { if (!S.users.some(u => u.id === a.uid)) S.users.push({ id: a.uid, name: a.name, role: 'Équipe · ' + a.role, kyc: 'ok', match: 100, joined: '2024-01-01', city: 'Tunis', staff: true }); });
  db.exec('BEGIN'); saveDoc(S); rebuildNights(S);
  db.exec('DELETE FROM sessions; DELETE FROM accounts');
  const ins = db.prepare('INSERT INTO accounts (email, uid, role, host_key, name, salt, hash, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  R.ACCOUNTS.forEach(a => { const salt = crypto.randomBytes(16).toString('hex'); ins.run(a.email, a.uid, a.role, a.hostKey, a.name || (S.users.find(u => u.id === a.uid) || {}).name || a.email, salt, hashPw(DEMO_PASSWORD, salt), Date.now()); });
  db.exec('COMMIT'); return S;
}
if (!loadDoc()) seedAll();

/* ---------- sessions & projection ---------- */
const cookie = (req, k) => (req.headers.cookie || '').split(';').map(s => s.trim().split('=')).find(([a]) => a === k)?.[1];
function userOf(req) {
  const t = cookie(req, 'darna_sid'); if (!t) return null;
  const r = db.prepare('SELECT a.email, a.uid, a.role, a.host_key AS hostKey, a.name FROM sessions s JOIN accounts a ON a.email = s.email WHERE s.token = ? AND s.expires > ?').get(t, Date.now());
  return r ? { email: r.email, uid: r.uid, role: r.role, hostKey: r.hostKey, name: r.name } : null;
}
const actorOf = (u) => u ? { id: u.uid, role: u.role, hostKey: u.hostKey, name: u.name } : null;
function project(S, u) {
  const staff = u && D.STAFF.includes(u.role), me = u ? u.uid : null, hk = u ? u.hostKey : null;
  const occ = {}; S.bookings.filter(b => ['confirmed', 'pending'].includes(b.status)).forEach(b => (occ[b.lid] = occ[b.lid] || []).push([b.start, b.end]));
  const base = { v: S.v, exps: S.exps, settings: S.settings, reviews: S.reviews.filter(r => r.status !== 'hidden'), blocks: S.blocks || [], occupancy: occ, me, hostMe: hk, role: u ? u.role : null, userData: me ? { [me]: D.ud(S, me) } : {} };
  if (staff) { const docs = ['admin', 'moderation'].includes(u.role); return { ...S, ...base, userData: base.userData, occupancy: undefined, holds: (S.holds || []).filter(h => h.exp > Date.now()), users: docs ? S.users : S.users.map(x => ({ ...x, kycDocs: (x.kycDocs || []).map(d => ({ ...d, ref: null })), cin: x.cin ? '••••' + x.cin.slice(-2) : '' })) }; }
  const mineB = S.bookings.filter(b => b.guest === me || (hk && (S.listings.find(l => l.id === b.lid) || {}).host === hk));
  const ids = new Set([me, ...mineB.map(b => b.guest), ...Object.keys(R.HOSTS).map(k => 'h-' + k)]);
  return { ...base,
    listings: S.listings.filter(l => l.status === 'active' || (hk && l.host === hk)).map(l => (hk && l.host === hk) ? l : { ...l, modMsgs: undefined, note: undefined, history: undefined }),
    bookings: mineB, expBookings: S.expBookings.filter(b => b.guest === me),
    threads: S.threads.filter(t => t.guest === me || (hk && t.with === hk)), disputes: S.disputes.filter(d => d.by === me),
    users: S.users.filter(x => ids.has(x.id)).map(x => x.id === me ? x : ({ id: x.id, name: x.name, role: x.role, verified: x.kyc === 'ok', avatar: x.avatar, city: x.city, residence: x.residence, langs: x.langs, bio: x.bio, joined: x.joined })),
    requests: me ? (S.requests || []).filter(r => r.by === me) : [],
    promos: S.promos.filter(p => p.active && (!p.gift || p.owner === me)).map(p => ({ code: p.code, type: p.type, v: p.v, active: true, limit: p.limit, uses: p.uses })),
    holds: (S.holds || []).filter(h => h.exp > Date.now()).map(h => ({ ...h, by: h.by === me ? me : 'autre' })),
    activity: [], ledger: [], audit: [], payouts: [] };
}

/* ---------- live events (Server-Sent Events) ---------- */
const clients = new Set(), limits = new Map();
function broadcast(evt) { const msg = `data: ${JSON.stringify(evt)}\n\n`; clients.forEach(c => c.write(msg)); }
setInterval(() => clients.forEach(c => c.write(': ping\n\n')), 25000);

/* ---------- actions ---------- */
const ACTIONS = new Set(Object.keys(D.A).filter(k => k !== 'expire'));
function touchedCodes(name, args, result) { if (result && result.booking && result.booking.code && result.booking.code.startsWith('DRN')) return [result.booking.code]; if (args && args.code && String(args.code).startsWith('DRN')) return [args.code]; return []; }
function syncNights(S, name, args, result, actor) {
  const now = Date.now();
  db.prepare("DELETE FROM nights WHERE kind = 'hold' AND (expires < ? OR ref NOT IN (SELECT value FROM json_each(?)))").run(now, JSON.stringify((S.holds || []).filter(h => h.exp > now).map(h => h.id)));
  // bookings cancelled by expiry or by this action release their nights
  const live = new Set(S.bookings.filter(b => ['confirmed', 'pending'].includes(b.status)).map(b => b.code));
  db.prepare("SELECT DISTINCT ref FROM nights WHERE kind = 'booking'").all().forEach(r => { if (!live.has(r.ref)) db.prepare('DELETE FROM nights WHERE ref = ?').run(r.ref); });
  const ins = db.prepare('INSERT INTO nights (lid, day, kind, ref, expires) VALUES (?, ?, ?, ?, ?)');
  if (name === 'hold') { const h = result.hold; D.isoDays(h.start, h.end).forEach(d => ins.run(h.lid, d, 'hold', h.id, h.exp)); }
  touchedCodes(name, args, result).forEach(code => {
    const b = S.bookings.find(x => x.code === code); db.prepare('DELETE FROM nights WHERE ref = ?').run(code);
    // the guest's own hold was already released above; any other row on these nights makes the insert fail
    if (b && ['confirmed', 'pending'].includes(b.status)) D.isoDays(b.start, b.end).forEach(d => ins.run(b.lid, d, 'booking', code, null));
  });
  if (name === 'block') { db.prepare("DELETE FROM nights WHERE kind = 'block' AND lid = ? AND day IN (SELECT value FROM json_each(?))").run(+args.lid, JSON.stringify(args.days)); if (args.on) args.days.forEach(d => ins.run(+args.lid, d, 'block', 'block', null)); }
}
function runAction(name, args, u) {
  const actor = actorOf(u);
  if (u && !D.STAFF.includes(u.role)) { const d0 = loadDoc(); const me = d0.users.find(x => x.id === u.uid); if (me && me.suspended && !['readNotifs', 'readThread', 'send'].includes(name)) throw new D.DomainError(403, 'Ton compte est suspendu. Contacte le support.'); }
  db.exec('BEGIN IMMEDIATE'); // one writer at a time: checks and writes happen atomically
  try {
    const S = loadDoc(); D.A.expire(S);
    if (name === 'hold') { const mine = (S.holds || []).filter(h => h.by === actor?.id).map(h => h.id); if (mine.length) db.prepare('DELETE FROM nights WHERE ref IN (SELECT value FROM json_each(?))').run(JSON.stringify(mine)); }
    const result = D.A[name](S, args || {}, actor);
    try { syncNights(S, name, args || {}, result, actor); } catch (e) { if (/UNIQUE|PRIMARY/.test(e.message)) throw new D.DomainError(409, 'Ces dates viennent d’être réservées par quelqu’un d’autre.'); throw e; }
    saveDoc(S); db.exec('COMMIT');
    db.prepare('INSERT INTO journal (at, actor, role, action, args, ok) VALUES (?, ?, ?, ?, ?, 1)').run(Date.now(), actor?.id || null, actor?.role || null, name, JSON.stringify(args).slice(0, 2000));
    return { S, result };
  } catch (e) {
    db.exec('ROLLBACK');
    db.prepare('INSERT INTO journal (at, actor, role, action, args, ok, error) VALUES (?, ?, ?, ?, ?, 0, ?)').run(Date.now(), actor?.id || null, actor?.role || null, name, JSON.stringify(args).slice(0, 2000), e.message);
    throw e;
  }
}
setInterval(() => { try { db.exec('BEGIN IMMEDIATE'); const S = loadDoc(); const r = D.A.expire(S); syncNights(S, 'expire', {}, {}, null); saveDoc(S); db.exec('COMMIT'); if (r.n) broadcast({ type: 'expire', text: `${r.n} demande(s) expirée(s)` }); } catch (e) { try { db.exec('ROLLBACK'); } catch (x) { } } }, 60000);

/* ---------- CSV exports ---------- */
const csv = (rows) => '﻿' + rows.map(r => r.map(v => { const s = String(v ?? ''); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n');
const EXPORTS = {
  'bookings.csv': { roles: ['support', 'finance'], rows: (S) => [['Code', 'Voyageur', 'Logement', 'Arrivée', 'Départ', 'Voyageurs', 'Paiement', 'Montant DT', 'Remboursé DT', 'Statut', 'Code promo'], ...S.bookings.map(b => [b.code, D.userName(S, b.guest), (S.listings.find(l => l.id === b.lid) || {}).short, b.start, b.end, b.guests, b.pay, b.total, b.refund || 0, b.status, b.promo || ''])] },
  'ledger.csv': { roles: ['finance'], rows: (S) => [['Transaction', 'Date', 'Type', 'Montant DT', 'Référence', 'Moyen', 'Note'], ...S.ledger.map(t => [t.id, new Date(t.at).toISOString(), t.type, t.amount, t.ref, t.method, t.note])] },
  'audit.csv': { roles: [], rows: () => [['Date', 'Acteur', 'Rôle', 'Action', 'Arguments', 'Réussi', 'Erreur'], ...db.prepare('SELECT * FROM journal ORDER BY id DESC LIMIT 5000').all().map(j => [new Date(j.at).toISOString(), j.actor, j.role, j.action, j.args, j.ok ? 'oui' : 'non', j.error || ''])] }
};

/* ---------- HTTP ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8', '.ico': 'image/x-icon' };
const attempts = new Map();
function send(res, code, obj, headers = {}) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(obj)); }
function body(req) { return new Promise((ok, ko) => { let b = ''; req.on('data', c => { b += c; if (b.length > 4e5) { ko(new D.DomainError(413, 'Requête trop volumineuse.')); req.destroy(); } }); req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { ko(new D.DomainError(400, 'JSON invalide.')); } }); }); }
function sessionCookie(token, maxAge) { return `darna_sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`; }
function newSession(email) { const t = crypto.randomBytes(32).toString('hex'); db.prepare('INSERT INTO sessions (token, email, expires) VALUES (?, ?, ?)').run(t, email, Date.now() + 7 * 864e5); return t; }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'); const p = url.pathname;
  try {
    if (p.startsWith('/api/')) {
      if (req.method === 'POST') {
        if (p !== '/api/upload' && !(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'Content-Type JSON requis.' });
        const origin = req.headers.origin; if (origin && new URL(origin).host !== req.headers.host) return send(res, 403, { error: 'Origine refusée.' });
      }
      const u = userOf(req);
      if (p === '/api/health') return send(res, 200, { darna: true, version: R.VERSION });
      if (p === '/api/state') return send(res, 200, { state: project(loadDoc(), u), me: u });
      if (p === '/api/events') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' }); res.write(': ok\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return; }
      if (p === '/api/login' && req.method === 'POST') {
        const ip = req.socket.remoteAddress, a = attempts.get(ip) || { n: 0, t: Date.now() }; if (Date.now() - a.t > 60000) { a.n = 0; a.t = Date.now(); } if (++a.n > 10) return send(res, 429, { error: 'Trop de tentatives, réessaie dans une minute.' }); attempts.set(ip, a);
        const { email, password } = await body(req); const acc = db.prepare('SELECT * FROM accounts WHERE email = ?').get(String(email || '').trim().toLowerCase());
        if (!acc || !crypto.timingSafeEqual(Buffer.from(acc.hash, 'hex'), Buffer.from(hashPw(String(password || ''), acc.salt), 'hex'))) return send(res, 401, { error: 'E-mail ou mot de passe incorrect.' });
        const prof = loadDoc().users.find(x => x.id === acc.uid); if (prof && prof.suspended) return send(res, 403, { error: 'Ce compte est suspendu. Contacte support@darna.tn.' });
        return send(res, 200, { me: { email: acc.email, uid: acc.uid, role: acc.role, hostKey: acc.host_key, name: acc.name } }, { 'Set-Cookie': sessionCookie(newSession(acc.email), 7 * 86400) });
      }
      if (p === '/api/signup' && req.method === 'POST') {
        const { name, email, password } = await body(req); const em = String(email || '').trim().toLowerCase(), nm = String(name || '').trim().slice(0, 60);
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return send(res, 400, { error: 'Adresse e-mail invalide.' }); if (String(password || '').length < 8) return send(res, 400, { error: 'Mot de passe : 8 caractères minimum.' }); if (nm.length < 2) return send(res, 400, { error: 'Indique ton nom.' });
        if (db.prepare('SELECT 1 FROM accounts WHERE email = ?').get(em)) return send(res, 409, { error: 'Un compte existe déjà avec cet e-mail.' });
        const uid = 'u-' + crypto.randomBytes(4).toString('hex'), salt = crypto.randomBytes(16).toString('hex');
        db.exec('BEGIN IMMEDIATE'); try { const S = loadDoc(); S.users.push({ id: uid, name: nm, role: 'Voyageur', kyc: 'none', match: 0, joined: R.day(0), city: 'Tunis', gov: 'Tunis', residence: '', email: em, phone: '', address: '', origin: '', bio: '', langs: '', birth: '', cin: '', avatar: null, suspended: false, kycDocs: [], kycNotes: [], kycHistory: [{ at: Date.now(), t: 'Compte créé' }], notes: [] }); D.ud(S, uid); S.activity.unshift({ at: Date.now(), t: `Nouveau compte : ${nm}`, k: 'kyc' }); saveDoc(S); db.prepare('INSERT INTO accounts (email, uid, role, host_key, name, salt, hash, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(em, uid, 'voyageur', null, nm, salt, hashPw(password, salt), Date.now()); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
        broadcast({ type: 'signup', text: `Nouveau compte : ${nm}` });
        return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(newSession(em), 7 * 86400) });
      }
      if (p === '/api/upload' && req.method === 'POST') {
        if (!u) return send(res, 401, { error: 'Connecte-toi pour envoyer un fichier.' });
        if (req.headers['x-darna-upload'] !== '1') return send(res, 400, { error: 'En-tête manquant.' });
        const chunks = []; let size = 0; for await (const c of req) { size += c.length; if (size > MAX_UPLOAD) return send(res, 413, { error: 'Fichier trop lourd (8 Mo maximum).' }); chunks.push(c); }
        const buf = Buffer.concat(chunks), mime = sniff(buf); if (!mime) return send(res, 415, { error: 'Format accepté : JPG, PNG, WEBP, PDF, MP4 ou WEBM.' });
        const pub = url.searchParams.get('public') === '1'; const staff = D.STAFF.includes(u.role);
        if (pub && !(staff || u.hostKey)) return send(res, 403, { error: 'Fichier public non autorisé.' });
        const id = 'f' + crypto.randomBytes(12).toString('hex'); fs.writeFileSync(path.join(UPLOADS, id), buf);
        db.prepare('INSERT INTO files (id, owner, audience, mime, size, name, public, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(id, u.uid, url.searchParams.get('for') || null, mime, buf.length, String(url.searchParams.get('name') || '').slice(0, 80), pub ? 1 : 0, Date.now());
        return send(res, 200, { ref: id, url: '/api/file/' + id, mime, size: buf.length });
      }
      if (p.startsWith('/api/file/')) {
        const id = p.slice(10); const f = /^f[0-9a-f]{24}$/.test(id) && db.prepare('SELECT * FROM files WHERE id = ?').get(id); if (!f) return send(res, 404, { error: 'Fichier introuvable.' });
        const ok = f.public || (u && (u.uid === f.owner || u.uid === f.audience || ['admin', 'moderation', 'support'].includes(u.role)));
        if (!ok) return send(res, 403, { error: 'Accès refusé à ce document.' });
        res.writeHead(200, { 'Content-Type': f.mime, 'Content-Length': f.size, 'Cache-Control': f.public ? 'public, max-age=86400' : 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `inline; filename="${(f.name || id).replace(/[^\w.\- ]/g, '_')}"` });
        return fs.createReadStream(path.join(UPLOADS, id)).pipe(res);
      }
      if (p === '/api/logout' && req.method === 'POST') { const t = cookie(req, 'darna_sid'); if (t) db.prepare('DELETE FROM sessions WHERE token = ?').run(t); return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) }); }
      if (p === '/api/action' && req.method === 'POST') {
        const { name, args } = await body(req); if (!ACTIONS.has(name)) return send(res, 400, { error: 'Action inconnue.' });
        if (['submitRequest', 'checkPromo'].includes(name)) { const ip = req.socket.remoteAddress, k = name + ip, r = limits.get(k) || { n: 0, t: Date.now() }; if (Date.now() - r.t > 3600000) { r.n = 0; r.t = Date.now(); } limits.set(k, r); if (++r.n > (name === 'checkPromo' ? 60 : 10)) return send(res, 429, { error: 'Trop de tentatives. Réessaie dans une heure.' }); }
        const { S, result } = runAction(name, args, u);
        const evt = { type: name, text: result && result.event }; broadcast(evt);
        return send(res, 200, { result, state: project(S, u), me: u });
      }
      if (p === '/api/reset' && req.method === 'POST') { if (!u || u.role !== 'admin') return send(res, 403, { error: 'Réservé à l’administrateur.' }); seedAll(); broadcast({ type: 'reset', text: 'Données réinitialisées' }); return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) }); }
      const ex = p.startsWith('/api/export/') && EXPORTS[p.slice(12)];
      if (ex) { if (!u || !(u.role === 'admin' || ex.roles.includes(u.role))) return send(res, 403, { error: 'Export non autorisé pour ton rôle.' }); res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="darna-${p.slice(12).replace('.csv', '')}-${R.day(0)}.csv"`, 'Cache-Control': 'no-store' }); return res.end(csv(ex.rows(loadDoc()))); }
      return send(res, 404, { error: 'Route inconnue.' });
    }
    /* static files (the server folder and the database are never served) */
    let f = decodeURIComponent(p === '/' ? '/index.html' : p); const full = path.normalize(path.join(ROOT, f));
    if (!full.startsWith(ROOT + path.sep) || full.startsWith(path.join(ROOT, 'server')) || path.basename(full).startsWith('.')) return send(res, 404, { error: 'Introuvable.' });
    fs.readFile(full, (err, data) => { if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Introuvable'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); res.end(data); });
  } catch (e) {
    const status = e.status || 500; if (status === 500) console.error(e);
    send(res, status, { error: status === 500 ? 'Erreur interne du serveur.' : e.message });
  }
});
server.listen(PORT, () => {
  console.log(`\n  Darna est lancé : http://localhost:${PORT}\n`);
  console.log(`  Comptes de démo (mot de passe : ${DEMO_PASSWORD})`);
  R.ACCOUNTS.forEach(a => console.log(`   - ${a.email.padEnd(22)} ${a.role}`));
  console.log('');
});
