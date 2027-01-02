/* PostgREST giả lập (chỉ những gì kho.mjs dùng) chạy trên PGlite – để kiểm thử thật kho.mjs + SQL migration. */
import http from 'node:http';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

export async function taoRestGia(tepSql, cong, tepThem) {
  const db = new PGlite();
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(fs.readFileSync(tepSql, 'utf8'));
  for (const t of tepThem || []) await db.exec(fs.readFileSync(t, 'utf8'));
  const COT = { bang_tab: 1, kv: 1, sheet_ngoai: 1, nhat_ky: 1, dua_phong: 1, dua_hs: 1, dua_tl: 1, avatar_hs: 1, qua_hs: 1, chat_tin: 1, chat_bao: 1, tt_diem: 1, tc_tra_loi: 1 };
  function loc(sp) {
    const w = [], v = [];
    for (const [k, val] of sp) {
      if (['select', 'order', 'limit', 'offset', 'on_conflict'].includes(k)) continue;
      let m;
      if ((m = /^in\.\((.*)\)$/.exec(val))) { const ds = m[1].match(/"((?:[^"\\]|\\.)*)"/g).map(x => JSON.parse(x)); w.push(k + ' = any($' + (v.length + 1) + ')'); v.push(ds); }
      else if ((m = /^eq\.(.*)$/.exec(val))) { w.push(k + ' = $' + (v.length + 1)); v.push(m[1] === 'true' ? true : m[1] === 'false' ? false : m[1]); }
      else if ((m = /^neq\.(.*)$/.exec(val))) { w.push(k + ' <> $' + (v.length + 1)); v.push(m[1]); }
    }
    return { w: w.length ? ' where ' + w.join(' and ') : '', v };
  }
  const sv = http.createServer(async (req, res) => {
    let body = ''; req.on('data', c => body += c); await new Promise(r => req.on('end', r));
    try {
      if (req.headers.apikey !== 'KHOA_DICH_VU') { res.writeHead(401); return res.end('{"message":"sai khoá"}'); }
      const u = new URL(req.url, 'http://x'), duong = u.pathname.replace('/rest/v1/', '');
      let out = null;
      if (duong === 'rpc/luu_thay_doi') {
        const b = JSON.parse(body);
        const r = await db.query('select luu_thay_doi($1::jsonb, $2::text[], $3::jsonb) as kq', [JSON.stringify(b.p_tab), b.p_xoa, JSON.stringify(b.p_kv)]);
        out = r.rows[0].kq;
      } else if (COT[duong]) {
        const { w, v } = loc(u.searchParams);
        if (req.method === 'GET') {
          const sel = u.searchParams.get('select') || '*', ord = u.searchParams.get('order'), lim = u.searchParams.get('limit');
          out = (await db.query('select ' + sel + ' from ' + duong + w + (ord ? ' order by ' + ord.replace(/\.desc/g, ' desc').replace(/\.asc/g, ' asc') : '') + (lim ? ' limit ' + Number(lim) : '') + (u.searchParams.get('offset') ? ' offset ' + Number(u.searchParams.get('offset')) : ''), v)).rows;
        } else if (req.method === 'DELETE') { await db.query('delete from ' + duong + w, v); }
        else if (req.method === 'PATCH') {
          const o = JSON.parse(body), k = Object.keys(o);
          const set = k.map((x, i) => x + ' = $' + (v.length + i + 1)).join(',');
          out = (await db.query('update ' + duong + ' set ' + set + w + ' returning *', v.concat(k.map(x => o[x])))).rows;
        }
        else if (req.method === 'POST') {
          const ds = JSON.parse(body), oc = u.searchParams.get('on_conflict');
          for (const r of ds) {
            const k = Object.keys(r), vals = k.map(x => (r[x] !== null && typeof r[x] === 'object') ? JSON.stringify(r[x]) : r[x]);
            await db.query('insert into ' + duong + ' (' + k.join(',') + ') values (' + k.map((_, i) => '$' + (i + 1)).join(',') + ')' + (oc ? ' on conflict (' + oc + ')' + (/ignore-duplicates/.test(req.headers.prefer || '') ? ' do nothing' : ' do update set ' + k.filter(x => x !== oc).map(x => x + ' = excluded.' + x).join(',')) : ''), vals);
          }
        }
      } else { res.writeHead(404); return res.end('{"message":"không có"}'); }
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(out == null ? '' : JSON.stringify(out));
    } catch (e) { res.writeHead(400, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: e.message })); }
  });
  await new Promise(r => sv.listen(cong, r));
  return { sv, db, url: 'http://localhost:' + cong };
}
