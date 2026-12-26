// Kiểm một (hoặc nhiều) tệp đề chữ trước khi dán vào Trang GV → 📚 Kho đề.
//   node cong-cu/kiem_de.js ngan-hang/de-hk1-ly10-kntt-de2.txt [tệp khác…]
// Nạp ĐỦ 9 tệp ma-nguon/*.gs (giống máy chủ thật) rồi gọi docMauDe_.
// Chỉ nạp riêng ModDe.gs là chưa đủ: hàm kiểm đáp số TLN (soTLN_) nằm ở Api.gs.
const fs = require('fs'), path = require('path'), vm = require('vm');
const MN = path.join(__dirname, '..', 'ma-nguon');
const ds = ['Code', 'Api', 'QuanLy', 'ModChuoi', 'ModDe', 'ModDiem', 'ModHuyHieuAn', 'ModLinhVat', 'ModThuThach'];
const ctx = { console, module: { exports: {} } };
vm.createContext(ctx);
vm.runInContext(ds.map(f => fs.readFileSync(path.join(MN, f + '.gs'), 'utf8')).join('\n'), ctx);
const tep = process.argv.slice(2);
if (!tep.length) { console.log('Cách dùng: node cong-cu/kiem_de.js <tệp đề.txt> …'); process.exit(1); }
let coLoi = 0;
for (const t of tep) {
  const r = ctx.docMauDe_(fs.readFileSync(t, 'utf8'));
  const loi = r.loi || [];
  console.log((loi.length ? 'LỖI ' : 'ĐẠT ') + path.basename(t) + ': ' + (r.cau || []).length + ' câu, ' + loi.length + ' lỗi');
  loi.forEach(l => console.log('   ' + (typeof l === 'string' ? l : JSON.stringify(l))));
  if (/^\s*BỎ QUA:/m.test(fs.readFileSync(t, 'utf8'))) { console.log('   Tệp còn dòng "BỎ QUA:" – xoá dòng này trước khi dán (máy chủ coi nó là một phần câu cuối).'); coLoi++; }
  coLoi += loi.length ? 1 : 0;
}
process.exit(coLoi ? 1 : 0);
