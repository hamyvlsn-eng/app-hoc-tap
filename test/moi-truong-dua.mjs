/* Môi trường thử: REST giả lập + dịch vụ + lớp mẫu, 1 giáo viên, 1 học sinh, kho câu mẫu. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';
import { taoRestGia } from './rest-gia.mjs';
import { taoKho } from '../supabase/functions/api/kho.mjs';
import { taoExcel } from '../supabase/functions/api/excel.mjs';
import { taoDichVu } from '../supabase/functions/api/dich-vu.mjs';

export async function duaMoiTruong(cong) {
  const T = path.dirname(fileURLToPath(import.meta.url)), SQL = f => path.join(T, '..', 'supabase/migrations', f);
  const rest = await taoRestGia(SQL('001_khoi_tao.sql'), cong, [SQL('002_dua_xe.sql'), SQL('003_tro_choi.sql'), SQL('004_avatar.sql'), SQL('005_qua.sql'), SQL('006_tro_moi.sql'), SQL('007_bo_qua.sql'), SQL('008_thong_tin_van.sql'), SQL('009_chat.sql')]);
  const kho = taoKho(rest.url, 'KHOA_DICH_VU');
  const lopData = JSON.parse(fs.readFileSync(path.join(T, 'du-lieu', 'test.json'), 'utf8'));
  const wb = XLSX.utils.book_new();
  Object.keys(lopData).forEach(n => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(lopData[n].map(r => r.map(v => v == null ? '' : String(v)))), n));
  const xlsxLop = new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }));
  /* tắt khoá giờ học khi kiểm thử, để kết quả không phụ thuộc lúc chạy */
  const GS = fs.readFileSync(new URL('../docs/gs.js', import.meta.url), 'utf8') + '\nGAME_KHOA_PHUT = 0;';
  const dv = taoDichVu({ kho, gsCode: GS, excel: taoExcel(XLSX), matKhauQuanTri: 'mk', taiSheet: async () => xlsxLop });
  const goi = async (fn, args) => dv.xuLy(JSON.stringify({ fn, args }));
  const qt = async (viec, b) => dv.xuLy(JSON.stringify(Object.assign({ quanTri: viec, matKhau: 'mk' }, b || {})));
  const lop = 'Lý 8ONL1';
  await qt('trang-thai');
  await qt('tab-sua', { ten: 'Lop', them: [[lop, 'https://docs.google.com/spreadsheets/d/ID_TEST_LOP_ABCDEFGHIJ_1234567890/edit', 'TRUE']] });
  await qt('dong-bo-lop', { lop });
  await qt('chay', { ham: 'capPinChuaCo' });
  const p = await qt('chay', { ham: 'capPinChuaCo', nhap: [''] });
  const m = /Mã:\s*(\S+)\s+PIN:\s*(\d+)/.exec(p.hop[0].html.replace(/<[^>]+>/g, ' '));
  const dn = await goi('dangNhap', [m[1], m[2]]);
  await qt('chay', { ham: 'datMatKhauGV', nhap: ['Cô Test', '*', 'matkhau123'] });
  const tk = (await goi('gvDangNhap', ['Cô Test', 'matkhau123'])).v.token;
  const chu = Array.from({ length: 16 }, (_, i) => i % 4 === 3
    ? '[TLN] Một xe đi ' + (i + 1) * 10 + ' m trong 5 s. Tốc độ (m/s) là bao nhiêu? => ' + (i + 1) * 2
    : '[TN] Câu ' + (i + 1) + ': Đơn vị của lực là gì?\n*A. Niutơn (N)\nB. Kilôgam (kg)\nC. Jun (J)\nD. Oát (W)').join('\n\n');
  const cau = (await goi('gvDeDoc', [tk, chu])).v.cau;
  const luu = await goi('gvDeLuu', [tk, cau, 'Chương III. Khối lượng riêng và áp suất', 1, { lop: '8', mon: 'Vật lý', boDe: 'Đề thử đua xe' }]);
  if (!luu.ok) throw new Error(luu.error);
  const tab = async ten => ((await qt('tab', { ten, so: 500 })).hang || []).map(h => h.o);
  return { sv: rest.sv, db: rest.db, dv, goi, qt, tk, hsTk: dn.v.token, hsMa: m[1], hsPin: m[2], lop, tab, url: rest.url };
}
