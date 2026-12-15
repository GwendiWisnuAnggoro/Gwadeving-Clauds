// Worker: penyimpanan bersama GAS + data web (hanya yang berhak, hanya yang berubah). Secret: STORE_KEY
import { DurableObject } from 'cloudflare:workers';

const dalam = (p, akar) => p === akar || String(p).startsWith(akar + '/');

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const sql = ctx.storage.sql;
    sql.exec('CREATE TABLE IF NOT EXISTS r (t TEXT, k TEXT, o TEXT, i TEXT, d TEXT, v INTEGER, PRIMARY KEY (t, k))');
    sql.exec('CREATE TABLE IF NOT EXISTS kotor (o TEXT PRIMARY KEY)');
    sql.exec('CREATE INDEX IF NOT EXISTS r_o ON r (o, v)');
    sql.exec('CREATE INDEX IF NOT EXISTS r_i ON r (t, i)');
  }
  q(s, ...a) { return this.ctx.storage.sql.exec(s, ...a).toArray(); }

  // catat share "terbatas" milik owner ke data tiap penerima (DB_07)
  hitungBagi(owner, v, kena) {
    const ambil = t => this.q('SELECT d FROM r WHERE t = ? AND o = ? AND d IS NOT NULL', t, owner).map(x => JSON.parse(x.d));
    const shares = ambil('DB_05').filter(s => s[5] === 'restricted'), mau = {};
    const folders = shares.length ? ambil('DB_03') : [], files = shares.length ? ambil('DB_01') : [];
    for (const s of shares) {
      const item = s[2] === 'folder' ? folders.find(f => f[0] === s[1] && (!s[10] || f[3] === s[10])) : files.find(f => f[0] === s[1]);
      if (!item) continue;
      const nama = s[2] === 'folder' ? s[1].split('/').pop() : item[1];
      for (const u of JSON.parse(s[6] || '[]')) mau['7|' + s[0] + '|' + u.uid] = [u.uid, s[0], s[1], s[2], owner, s[4], u.role, nama];
    }
    const ada = Object.fromEntries(this.q("SELECT k, o, d FROM r WHERE t = 'DB_07' AND i = ?", owner).map(x => [x.k, x]));
    for (const k of new Set([...Object.keys(mau), ...Object.keys(ada)])) {
      const d = mau[k] ? JSON.stringify(mau[k]) : null, lama = ada[k];
      if ((lama ? lama.d : null) === d) continue;
      const uid = mau[k] ? mau[k][0] : lama.o;
      kena.add(uid);
      this.q('INSERT INTO r VALUES (?,?,?,?,?,?) ON CONFLICT (t, k) DO UPDATE SET d = excluded.d, v = excluded.v', 'DB_07', k, uid, owner, d, v);
    }
  }

  // ---- dipakai GAS ----
  jalankan(b) {
    const kv = this.ctx.storage.kv, now = Date.now(), l = kv.get('_lock');
    if (b.op === 'get') return { ok: true, data: Object.fromEntries(b.keys.map(k => [k, kv.get(k) ?? null])) };
    if (b.op === 'lock') { if (l && l.exp > now && l.owner !== b.owner) return { ok: false }; kv.put('_lock', { owner: b.owner, exp: now + 120000 }); return { ok: true }; }
    if (b.op === 'unlock') { if (l && l.owner === b.owner) kv.delete('_lock'); return { ok: true }; }
    if (b.op === 'kotor') { // user yang file pribadinya perlu diperbarui
      return { ok: true, data: this.q('SELECT o FROM kotor LIMIT ?', b.max).map(({ o }) => ({ o, pesan: kv.get('msg_' + o) || 0,
        rows: this.q('SELECT t, d FROM r WHERE o = ? AND d IS NOT NULL', o).map(x => [x.t, JSON.parse(x.d)]) })) };
    }
    if (b.op === 'beres') { this.q('DELETE FROM kotor WHERE o = ?', b.o); kv.put('msg_' + b.o, b.pesan); return { ok: true }; }
    if (b.op !== 'set' || !l || l.owner !== b.owner || l.exp <= now) return { ok: false };
    for (const [k, v] of Object.entries(b.set || {})) kv.put(k, v);
    (b.del || []).forEach(k => kv.delete(k));
    const rows = b.rows || [], kena = new Set();
    if (rows.length || b.bersih) {
      const v = (kv.get('_ver') || 0) + 1;
      kv.put('_ver', v);
      if (b.bersih) this.q('UPDATE r SET d = NULL, v = ?', v);
      for (const [t, k, o, i, row] of rows) {
        kena.add(o);
        this.q('INSERT INTO r VALUES (?,?,?,?,?,?) ON CONFLICT (t, k) DO UPDATE SET o = excluded.o, i = excluded.i, d = excluded.d, v = excluded.v',
          t, k, o, i, row && JSON.stringify(row), v);
      }
      kena.delete('_master'); // file master bukan milik user
      for (const o of [...kena]) this.hitungBagi(o, v, kena);
      for (const o of kena) this.q('INSERT OR IGNORE INTO kotor VALUES (?)', o);
      for (const o of kena) for (const ws of this.ctx.getWebSockets(o)) try { ws.send('ubah'); } catch (e) {}
    }
    return { ok: true };
  }

  // ---- dipakai web ----
  cari(uid, teks) { // pencarian penerima share dari file master (hanya akun valid)
    const s = String(teks || '').toLowerCase().trim().replace(/[\\%_]/g, c => '\\' + c);
    if (!s || !uid) return { results: [] };
    return { results: this.q("SELECT d FROM r WHERE t = 'DB_08' AND d IS NOT NULL AND i LIKE ? ESCAPE '\\' LIMIT 20", '%' + s + '%')
      .map(x => JSON.parse(x.d)).filter(r => r[0] !== uid).slice(0, 8).map(r => ({ uid: r[0], username: r[1] })) };
  }
  sync({ uid, s, since }) {
    const v = this.ctx.storage.kv.get('_ver') || 0;
    since = since > 0 && since <= v ? since : 0;
    let owner = uid, boleh = null;
    if (s) {
      // baris share dicari TERMASUK yang sudah dihapus (d NULL) supaya pemiliknya tetap diketahui:
      // penonton yang ditolak/ditutup tetap bisa dipantau (WebSocket) dan dapat sinyal begitu akses berubah
      const found = this.q("SELECT o, d FROM r WHERE t = 'DB_05' AND i = ?", s)[0];
      const share = found && found.d && JSON.parse(found.d);
      if (!share) return { v, reset: true, up: [], del: [], owner: found ? found.o : '', gone: true };
      if (!izin(share, uid)) return { v, reset: true, up: [], del: [], owner: share[3], ownerName: share[4], denied: true };
      owner = share[3];
      // perubahan privasi/folder bisa mengubah apa yang boleh dilihat -> kirim ulang cakupan itu
      if (this.q("SELECT 1 FROM r WHERE o = ? AND v > ? AND t IN ('DB_03','DB_05') LIMIT 1", owner, since).length) since = 0;
      boleh = cakupan(share, uid, this.q("SELECT d FROM r WHERE o = ? AND t = 'DB_05' AND d IS NOT NULL", owner).map(x => JSON.parse(x.d)));
    }
    const up = [], del = [];
    for (const x of this.q('SELECT t, k, d FROM r WHERE o = ? AND v > ?', owner, since)) {
      const row = x.d && JSON.parse(x.d);
      if (row && (!boleh || boleh(x.t, row))) up.push([x.t, x.k, row]);
      else if (since) del.push(x.k);
    }
    return { v, reset: !since, owner, up, del };
  }

  // sambungan realtime (tidur saat sepi)
  async fetch(req) {
    const tags = new URL(req.url).searchParams.getAll('o').filter(t => t && t.length < 100).slice(0, 10);
    const [klien, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, tags);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    return new Response(null, { status: 101, webSocket: klien });
  }
  webSocketMessage() {}
}

function izin(share, uid) { // share: [id,item,jenis,owner,nama,privasi,daftar,...]
  return share[5] === 'link' || (share[5] === 'restricted' && !!uid && JSON.parse(share[6] || '[]').some(u => u.uid === uid));
}
function cakupan(share, uid, semua) {
  const [, item, jenis] = share;
  const tolak = semua.filter(x => x[1] !== item && !izin(x, uid)); // item dengan privasi sendiri
  const folderOk = p => dalam(p, item) && !tolak.some(x => x[2] === 'folder' && dalam(p, x[1]));
  const fileOk = id => !tolak.some(x => x[2] === 'file' && x[1] === id);
  return (t, r) => {
    if (t === 'DB_05') return r[2] === jenis && r[1] === item ? true : jenis === 'folder' && (r[2] === 'folder' ? folderOk(r[1]) : !tolak.includes(r) && izin(r, uid));
    if (jenis === 'file') return (t === 'DB_01' || t === 'DB_02') && r[0] === item;
    if (t === 'DB_03') return folderOk(r[0]);
    if (t === 'DB_01') return folderOk(r[4]) && fileOk(r[0]);
    return t === 'DB_02' && r[3] === 'sys_folder' && r[0] === item;
  };
}

// token = uid.kedaluwarsa.tandaTangan (dibuat GAS saat login)
async function cekToken(token, secret) {
  const [uid, exp, sig] = String(token || '').split('.');
  if (!sig || Number(exp) < Date.now()) return '';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const bytes = Uint8Array.from(atob(sig.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  return await crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(uid + '.' + exp)) ? uid : '';
}

const CORS = { 'Access-Control-Allow-Origin': '*' };
// ---- perantara bot upload: token hanya ada di secret BOT_TOKEN ----
const tanda = async (teks, secret) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(teks)))].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
};
async function telegram(req, env, url) {
  const api = 'https://api.telegram.org/', headers = { ...CORS, 'Access-Control-Allow-Headers': '*', 'Access-Control-Expose-Headers': 'Content-Length, Content-Range' };
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  if (url.pathname === '/upload' && req.method === 'POST') { // diteruskan tanpa dibuka, hemat CPU
    const r = await fetch(api + 'bot' + env.BOT_TOKEN + '/sendDocument', { method: 'POST', body: req.body, headers: { 'Content-Type': req.headers.get('Content-Type') } });
    return new Response(r.body, { status: r.status, headers: { ...headers, 'Content-Type': 'application/json' } });
  }
  if (url.pathname === '/tg/getFile') {
    const r = await (await fetch(api + 'bot' + env.BOT_TOKEN + '/getFile?file_id=' + encodeURIComponent(url.searchParams.get('file_id') || ''))).json();
    // jalur diberi tanda tangan supaya tidak bisa ditebak-tebak
    if (r.ok) r.result.file_path = await tanda(r.result.file_path, env.STORE_KEY) + '/' + r.result.file_path;
    return Response.json(r, { headers });
  }
  const [, sig, path] = url.pathname.match(/^\/tg\/file\/([0-9a-f]+)\/(.+)$/) || [];
  if (!path || path.includes('..') || sig !== await tanda(path, env.STORE_KEY)) return new Response('forbidden', { status: 403, headers });
  const range = req.headers.get('Range');
  const r = await fetch(api + 'file/bot' + env.BOT_TOKEN + '/' + path, range ? { headers: { Range: range } } : {});
  const h = new Headers(r.headers);
  for (const k in headers) h.set(k, headers[k]);
  return new Response(r.body, { status: r.status, headers: h });
}
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname, db = () => env.STORE.getByName('db');
    if (path === '/upload' || path.startsWith('/tg/')) return telegram(req, env, new URL(req.url));
    if (path === '/live' && req.headers.get('Upgrade') === 'websocket') return db().fetch(req);
    if (req.method !== 'POST') return new Response('forbidden', { status: 403 });
    if (path === '/cari') {
      const b = await req.json().catch(() => ({}));
      return Response.json(await db().cari(await cekToken(b.tok, env.STORE_KEY), b.q), { headers: CORS });
    }
    if (path === '/sync') {
      const b = await req.json().catch(() => ({}));
      const uid = await cekToken(b.tok, env.STORE_KEY);
      if (!b.s && !uid) return new Response('login ulang', { status: 401, headers: CORS });
      return Response.json(await db().sync({ uid, s: String(b.s || ''), since: Number(b.since) || 0 }), { headers: CORS });
    }
    if (req.headers.get('x-key') !== env.STORE_KEY) return new Response('forbidden', { status: 403 });
    return Response.json(await db().jalankan(await req.json()));
  }
};
