/* Dựng bản Supabase từ mã nguồn bản Google (thư mục ban-giao):
   - supabase/functions/api/gs.mjs : ghép ma-nguon/*.gs
   - docs/ : trang học sinh/giáo viên (index.html gọi Edge Function) + trang quản trị, ảnh, PWA
   node cong-cu/dung.mjs [đường dẫn BAN GIAO]      (đọc cau-hinh.json: { "supabaseUrl": "https://xxxx.supabase.co" }) */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BG = path.resolve(process.argv[2] || path.join(GOC, 'ban-giao'));
const CH = JSON.parse(fs.readFileSync(path.join(GOC, 'cau-hinh.json'), 'utf8'));
const THU_TU = ['Code', 'Api', 'QuanLy', 'ModChuoi', 'ModDe', 'ModDiem', 'ModHuyHieuAn', 'ModLinhVat', 'ModThuThach', 'ModTuDong', 'ModKhoDe', 'ModTaTu', 'ModChuongMo', 'ModNhacViec'];
const MN = path.join(BG, 'ma-nguon');
const them = fs.readdirSync(MN).filter(f => f.endsWith('.gs')).map(f => f.slice(0, -3)).filter(t => !THU_TU.includes(t)).sort();
const code = THU_TU.concat(them).filter(t => fs.existsSync(path.join(MN, t + '.gs'))).map(t => '/* ===== ' + t + '.gs ===== */\n' + fs.readFileSync(path.join(MN, t + '.gs'), 'utf8')).join('\n');

const api = String(CH.supabaseUrl || '').replace(/\/+$/, '') + '/functions/v1/api';
const DOCS = path.join(GOC, 'docs');
fs.mkdirSync(DOCS, { recursive: true });
let idx = fs.readFileSync(path.join(BG, 'phat-hanh', 'index.html'), 'utf8');
const cu = /function exec_\(\) \{[^\n]*\}/;
if (!cu.test(idx)) throw new Error('Không thấy exec_() trong index.html');
idx = idx.replace(cu, 'function exec_() { return ' + JSON.stringify(api) + '; } /* bản Supabase */').replace(/var EXEC_ID = '[^']*';/, "var EXEC_ID = 'SUPABASE';");
/* Hình trò chơi (base64) tách ra docs/anh/tach/: trang nhẹ, chỉ tải khi vào trò. Tên tệp theo nội dung nên đổi hình là tên mới. */
let soHinh = 0;
idx = idx.replace(/^(?:var )?(?:DX|GT|DC)_ANH\b.*$/gm, dong => dong.replace(/data:image\\?\/(webp|png|jpeg);base64,((?:[A-Za-z0-9+=]|\\?\/){3000,})/g, (tat, kieu, b64) => {
  const du = Buffer.from(b64.replace(/\\/g, ''), 'base64');
  const ten = crypto.createHash('sha1').update(du).digest('hex').slice(0, 12) + '.' + kieu;
  fs.mkdirSync(path.join(DOCS, 'anh', 'tach'), { recursive: true });
  fs.writeFileSync(path.join(DOCS, 'anh', 'tach', ten), du);
  soHinh++;
  return 'anh/tach/' + ten;
}));
console.log('Đã tách ' + soHinh + ' hình khỏi trang');
/* Bản beta (docs/beta/) luôn được dựng để xem trước; bản chính thức (docs/index.html) chỉ thay khi "up": UP=1 node cong-cu/dung.mjs */
const nhanBeta = '<div style="position:fixed;left:8px;bottom:8px;z-index:2147483647;background:linear-gradient(135deg,#7048e8,#e64980);color:#fff;font:800 11px/1 system-ui,sans-serif;letter-spacing:1.5px;padding:5px 9px;border-radius:8px;box-shadow:0 2px 8px rgba(112,72,232,.45);opacity:.92;pointer-events:none">BETA</div></body>';
fs.mkdirSync(path.join(DOCS, 'beta'), { recursive: true });
fs.writeFileSync(path.join(DOCS, 'beta', 'index.html'), (function (h) { h = h.replace(/<head>/i, '<head><base href="../">'); const k = h.toLowerCase().lastIndexOf('</body>'); return k < 0 ? h + nhanBeta : h.slice(0, k) + nhanBeta + h.slice(k + 7); })(idx));
if (process.env.UP === '1' || !fs.existsSync(path.join(DOCS, 'index.html'))) fs.writeFileSync(path.join(DOCS, 'index.html'), idx);
/* nhật ký phiên bản cho trang quản trị: chỉ thay khi up bản chính thức */
if (process.env.UP === '1' || !fs.existsSync(path.join(DOCS, 'phien-ban.md'))) fs.copyFileSync(path.join(GOC, 'PHIEN-BAN.md'), path.join(DOCS, 'phien-ban.md'));
for (const f of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'sw.js']) fs.copyFileSync(path.join(BG, 'phat-hanh', f), path.join(DOCS, f));
/* ảnh: để thẳng trong docs/anh (phat-hanh/anh chỉ còn ở bản cũ) */
if (fs.existsSync(path.join(BG, 'phat-hanh', 'anh'))) fs.cpSync(path.join(BG, 'phat-hanh', 'anh'), path.join(DOCS, 'anh'), { recursive: true });
for (const f of ['demo.js', 'demo_diem.js', 'demo_gv.js', 'demo_de.js']) fs.copyFileSync(path.join(BG, f), path.join(DOCS, f));   /* chế độ minh hoạ – Đóng vai học sinh */
let qt = fs.readFileSync(path.join(GOC, 'cong-cu', 'quan-tri.html'), 'utf8').replace('__API__', api);
fs.writeFileSync(path.join(DOCS, 'quan-tri.html'), qt);
fs.writeFileSync(path.join(DOCS, '.nojekyll'), '');
fs.writeFileSync(path.join(DOCS, 'gs.js'), '/* App Học Tập – logic máy chủ (tự sinh từ ma-nguon/*.gs) */\n' + code);
/* gói máy chủ: excel + may + kho + dich-vu thành 1 tệp không dùng import (Edge Function tải về và chạy) */
const API_DIR = path.join(GOC, 'supabase/functions/api');
let goi = ['excel.mjs', 'may.mjs', 'kho.mjs', 'day.mjs', 'nopvo.mjs', 'dua.mjs', 'avatar.mjs', 'qua.mjs', 'chat.mjs', 'ghisheet.mjs', 'dich-vu.mjs'].map(f => '/* ===== ' + f + ' ===== */\n' + fs.readFileSync(path.join(API_DIR, f), 'utf8')).join('\n');
goi = goi.replace(/^import [^\n]*;\n/gm, '').replace(/^export (async function|function|class|const) /gm, '$1 ');
if (/^\s*(import|export) /m.test(goi)) throw new Error('Còn import/export trong gói máy chủ');
goi += '\nreturn { taoDichVu, taoKho, taoExcel, taiGoogle, May };\n';
fs.writeFileSync(path.join(DOCS, 'may-chu.js'), '/* App Học Tập – máy chủ (tự sinh từ supabase/functions/api/*.mjs). Chạy bằng new Function(crypto, zlib, Buffer, mã) */\n' + goi);
console.log('Đã dựng: gs.mjs (' + code.length + ' ký tự), docs/ → API ' + api);
