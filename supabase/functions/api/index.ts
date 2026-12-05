// Supabase Edge Function "api" (khung nhỏ): tải máy chủ + logic app từ GitHub Pages rồi chạy.
// Đưa mã mới lên GitHub (docs/may-chu.js, docs/gs.js) là máy chủ tự dùng mã mới sau tối đa 5 phút.
// Biến môi trường: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (có sẵn), MAT_KHAU_QUAN_TRI (Secrets), NGUON (tuỳ chọn).
import * as XLSX from 'npm:xlsx@0.18.5';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { Buffer } from 'node:buffer';

const NGUON = (Deno.env.get('NGUON') || 'https://hamyvlsn-eng.github.io/app-hoc-tap').replace(/\/+$/, '');
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info',
  'Content-Type': 'application/json; charset=utf-8',
};
const tai = async (f: string) => {
  const r = await fetch(NGUON + '/' + f + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('Không tải được ' + f + ' (' + r.status + ')');
  return await r.text();
};

let dv: any = null, khoaMa = '', napLuc = 0, dangNap: Promise<void> | null = null;
async function layDichVu() {
  if (dv && Date.now() - napLuc < 5 * 60 * 1000) return dv;
  if (!dangNap) dangNap = (async () => {
    const [mayChu, gs] = await Promise.all([tai('may-chu.js'), tai('gs.js')]);
    const khoa = mayChu.length + ':' + gs.length + ':' + mayChu.slice(-200) + gs.slice(-200);
    if (!dv || khoa !== khoaMa) {
      const M = new Function('crypto', 'zlib', 'Buffer', mayChu)(crypto, zlib, Buffer);
      dv = M.taoDichVu({
        kho: M.taoKho(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')),
        gsCode: gs,
        excel: M.taoExcel(XLSX),
        matKhauQuanTri: Deno.env.get('MAT_KHAU_QUAN_TRI') || '',
      });
      khoaMa = khoa;
    }
    napLuc = Date.now();
  })().finally(() => { dangNap = null; });
  try { await dangNap; } catch (e) { if (!dv) throw e; }
  return dv;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return new Response(JSON.stringify({ ok: false, error: 'Chỉ nhận POST.' }), { status: 405, headers: CORS });
  const chu = await req.text();
  let kq;
  if (chu.length > 30 * 1024 * 1024) kq = { ok: false, error: 'Dữ liệu quá lớn.' };
  else {
    try { kq = await (await layDichVu()).xuLy(chu); }
    catch (e) { kq = { ok: false, error: (e as Error).message, loi: (e as Error).message }; }
  }
  return new Response(JSON.stringify(kq), { headers: CORS });
});
