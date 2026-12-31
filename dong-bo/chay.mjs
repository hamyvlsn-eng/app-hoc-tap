/* Chạy trên GitHub Actions mỗi giờ (hoặc bấm tay): tải lại các Google Sheet lớp rồi chạy việc tự động của app.
   node dong-bo/chay.mjs [moi-gio|day-du]
   Cần biến môi trường SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (đặt trong GitHub → Settings → Secrets → Actions). */
import XLSX from 'xlsx';
import { taoKho } from '../supabase/functions/api/kho.mjs';
import { taoExcel, taiGoogle } from '../supabase/functions/api/excel.mjs';
import { May } from '../supabase/functions/api/may.mjs';
import { guiHangCho } from '../supabase/functions/api/day.mjs';
import fs from 'node:fs';
const GS = fs.readFileSync(new URL('../docs/gs.js', import.meta.url), 'utf8');

const cheDo = process.argv[2] || 'moi-gio';
const kho = taoKho(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const excel = taoExcel(XLSX);
const may = new May(kho, GS);

await may.dongBo();
const lich = may._dsLich();
if (cheDo === 'moi-gio' && !lich.some(t => t.ham === 'capNhatMoiGio_')) {
  console.log('Chưa bật tự động (trang quản trị → 4. Bật tự động mỗi giờ). Bỏ qua.');
  process.exit(0);
}
const ids = may.idNgoai(), co = new Map((await kho.dsNgoai()).map(x => [x.id, x])), tin = [];
for (const [id, nhan] of ids) {
  if (co.get(id) && co.get(id).nguon === 'tep') continue;
  try { const d = excel.docChuHienThi(await taiGoogle(id)); await kho.ghiNgoai(id, d.ten || nhan, 'google', d.tabs); tin.push(nhan + ': ' + d.tabs.length + ' tab'); }
  catch (e) { tin.push(nhan + ': ' + e.message); }
}
const ham = cheDo === 'day-du' ? 'dongBoNgay' : 'capNhatMoiGio_';
const kq = await may.chay(G => G[ham](), { ngoai: [...ids.keys()] });
let tb = '';
try { const g = await guiHangCho(may); if (g.gui || g.loi) tb = 'Thông báo: gửi ' + g.gui + (g.loi ? ', lỗi ' + g.loi : ''); } catch (e) { tb = 'Thông báo lỗi: ' + e.message; }
const tom = tin.concat(kq.tin, kq.log, tb ? [tb] : []).join(' | ');
await kho.ghiNhatKy('GitHub Actions: ' + ham, tom || 'xong');
console.log(tom || 'xong');

/* Tự ghi điểm BTVN đã hết hạn vào Sheet lớp (khoá ghi Sheet nằm ở Supabase). Lỗi ở đây không làm hỏng việc đồng bộ. */
try {
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const r = await fetch(process.env.SUPABASE_URL.replace(/\/+$/, '') + '/functions/v1/api', { method: 'POST', headers: { 'Content-Type': 'text/plain', Authorization: 'Bearer ' + k, apikey: k }, body: JSON.stringify({ tuDong: 'ghi-sheet' }) });
  console.log('Tự ghi Sheet:', await r.text());
} catch (e) { console.log('Tự ghi Sheet lỗi: ' + e.message); }
