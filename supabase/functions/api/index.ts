// Supabase Edge Function "api": máy chủ App Học Tập (chạy đúng logic gs/*.gs của bản Google).
// Biến môi trường: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (Supabase tự có), MAT_KHAU_QUAN_TRI (đặt trong Secrets).
import * as XLSX from 'npm:xlsx@0.18.5';
import { taoKho } from './kho.mjs';
import { taoExcel } from './excel.mjs';
import { taoDichVu } from './dich-vu.mjs';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info',
  'Content-Type': 'application/json; charset=utf-8',
};

// Mã logic (gs/*.gs đã ghép) để trên GitHub Pages cùng giao diện: đưa mã mới lên GitHub là máy chủ dùng mã mới.
const GS_URL = Deno.env.get('GS_URL') || 'https://hamyvlsn-eng.github.io/app-hoc-tap/gs.js';
let dv: ReturnType<typeof taoDichVu> | null = null, napLuc = 0, dangNap: Promise<unknown> | null = null;
async function layDichVu() {
  if (dv && Date.now() - napLuc < 10 * 60 * 1000) return dv;
  if (!dangNap) dangNap = (async () => {
    const r = await fetch(GS_URL + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('Không tải được mã app (' + r.status + ').');
    const code = await r.text();
    if (!dv || (dv as any).code !== code) {
      dv = taoDichVu({
      kho: taoKho(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')),
      gsCode: code,
      excel: taoExcel(XLSX),
      matKhauQuanTri: Deno.env.get('MAT_KHAU_QUAN_TRI') || '',
    });
      (dv as any).code = code;
    }
    napLuc = Date.now();
  })().finally(() => { dangNap = null; });
  try { await dangNap; } catch (e) { if (!dv) throw e; }
  return dv!;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return new Response(JSON.stringify({ ok: false, error: 'Chỉ nhận POST.' }), { status: 405, headers: CORS });
  const chu = await req.text();
  if (chu.length > 30 * 1024 * 1024) return new Response(JSON.stringify({ ok: false, error: 'Dữ liệu quá lớn.' }), { headers: CORS });
  let kq;
  try { kq = await (await layDichVu()).xuLy(chu); }
  catch (e) { kq = { ok: false, error: (e as Error).message, loi: (e as Error).message }; }
  return new Response(JSON.stringify(kq), { headers: CORS });
});
