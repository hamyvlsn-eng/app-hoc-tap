/* Tạo số liệu mẫu cho học sinh dùng thử TN0001–TN0004 (lớp THỬ NGHIỆM).
   node cong-cu/tao_du_lieu_thu.js <thư mục ra>
   Ra các tệp .tsv để dán vào các tab HocSinh, HocTap, LuotLuyen, Exp, LinhVat. Ô ngày có dấu ' để Sheet giữ dạng chữ. */
const fs = require('fs'), vm = require('vm'), crypto = require('crypto'), path = require('path');
const OUT = process.argv[2] || '.';
const HOM_NAY = '2026-11-19', GIO = '2026-11-19 14:40:00', LOP = 'THỬ NGHIỆM';
let seed = 20261119;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = a => a[Math.floor(rnd() * a.length)];
const T = s => "'" + s;

const HS = [
  { ma: 'TN0001', ten: 'Thử Nghiệm', muc: 0.75, luyen: 0.55 },
  { ma: 'TN0002', ten: 'Thử Nghiệm Hai', muc: 0.92, luyen: 0.85 },
  { ma: 'TN0003', ten: 'Thử Nghiệm Ba', muc: 0.6, luyen: 0.35 },
  { ma: 'TN0004', ten: 'Thử Nghiệm Bốn', muc: 0.4, luyen: 0.15 }
];
const THANG = [['2026-09', [3, 6, 10, 13, 17, 20, 24, 27]], ['2026-10', [1, 4, 8, 11, 15, 18, 22, 25, 29]], ['2026-11', [1, 5, 8, 12, 15]]];
const NX_BT = ['Trình bày sạch đẹp', 'Còn sai đơn vị ở câu 3', 'Làm đủ, cần ghi rõ công thức', 'Thiếu bài 4'];
const NX_KT = ['Nắm chắc lý thuyết, tính toán cẩn thận.', 'Còn nhầm dấu khi đổi đơn vị.', 'Cần ôn lại phần đồ thị.', 'Làm tốt phần trắc nghiệm, tự luận cần trình bày rõ hơn.'];

function thang(hs, th, ngays) {
  const dd = [], vo = [], btvn = [], kt15 = [], kt50 = [];
  let coMat = 0, muon = 0, vang = 0, coPhep = 0, v = { dayDu: 0, sachDep: 0, muon: 0, thieu: 0, chuaNop: 0 };
  ngays.forEach((d, i) => {
    const r = rnd(), k = r < hs.muc ? 'x' : r < hs.muc + 0.1 ? 'xm' : r < hs.muc + 0.17 ? 'p' : 'v';
    dd.push({ n: i + 1, ngay: String(d), v: k });
    if (k === 'x') coMat++; else if (k === 'xm') muon++; else if (k === 'p') coPhep++; else vang++;
    const rv = rnd(), tv = rv < hs.muc * 0.6 ? 'Vở sạch chữ đẹp' : rv < hs.muc ? 'Đầy đủ' : rv < hs.muc + 0.1 ? 'Muộn' : rv < hs.muc + 0.2 ? 'Thiếu' : 'CHƯA NỘP';
    vo.push({ n: i + 1, ngay: String(d), v: tv });
    v[{ 'Vở sạch chữ đẹp': 'sachDep', 'Đầy đủ': 'dayDu', 'Muộn': 'muon', 'Thiếu': 'thieu', 'CHƯA NỘP': 'chuaNop' }[tv]]++;
  });
  const soBt = Math.max(2, Math.round(ngays.length / 2));
  for (let i = 0; i < soBt; i++) {
    const pt = Math.max(0, Math.min(100, Math.round(hs.muc * 100 + (rnd() - 0.5) * 40)));
    btvn.push({ n: i + 1, pt, ptRaw: String(pt), nx: pick(NX_BT) });
  }
  const diem = b => Math.max(0, Math.min(10, Math.round((hs.muc * 10 + (rnd() - 0.5) * b) * 4) / 4));
  for (let i = 0; i < 2; i++) { const d = diem(4); kt15.push({ n: i + 1, d, raw: String(d), nx: pick(NX_KT), lai: null, laiRaw: '', nxLai: '' }); }
  const d50 = diem(3); kt50.push({ n: 1, d: d50, raw: String(d50), nx: pick(NX_KT), lai: null, laiRaw: '', nxLai: '' });
  const tb = a => a.length ? Math.round(a.reduce((s, x) => s + x.d, 0) / a.length * 100) / 100 : null;
  const btTB = Math.round(btvn.reduce((s, b) => s + b.pt, 0) / btvn.length);
  const exp = { dd: coMat * 20 + muon * 10, btvn: Math.round(btTB / 100 * soBt * 15), vo: v.sachDep * 15 + v.dayDu * 10, quiz: 0,
    kt15: Math.round(tb(kt15) * 5), kt50: Math.round(d50 * 8), thuong: hs.muc > 0.85 ? 50 : 0 };
  exp.tong = Object.values(exp).reduce((s, x) => s + x, 0);
  const tomTat = { soBuoi: ngays.length, coMat, muon, vang, coPhep, btvnTB: btTB, btvnSoBai: soBt, btvnTiLe: null, vo: v, voSoBuoi: ngays.length,
    quizTB: null, kt15TB: tb(kt15), kt50TB: d50,
    tdTongKet: 'Ngủ gật trong giờ: ' + (hs.muc < 0.5 ? 2 : 0) + ' lần Dùng điện thoại: ' + (hs.muc < 0.5 ? 1 : 0) + ' lần Không tập trung: ' + (hs.muc < 0.7 ? 1 : 0) + ' lần Nói chuyện nhiều: 0 lần', exp };
  const chiTiet = { dd, vo, td: [], btvn, quiz: [], kt15, kt50, btvnNopMuon: '0 lần', voNopMuon: v.muon + ' lần', ngayVao: '1/9', dong: 1 };
  return [hs.ma, LOP, T(th), hs.ten, JSON.stringify(tomTat), JSON.stringify(chiTiet), T(GIO)];
}

function ngayTru(n) { const d = new Date(HOM_NAY + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); }
const pad = n => ('0' + n).slice(-2);
function luot(hs) {
  const rows = [];
  for (let n = 80; n >= 0; n--) {
    const ngay = ngayTru(n), gan = n < 6 && hs.luyen > 0.5;
    if (!gan && rnd() > hs.luyen) continue;
    const soDe = 1 + (rnd() < hs.luyen * 0.6 ? 1 : 0);
    let daCo = 0;
    for (let k = 0; k < soDe; k++) {
      let gio = 15 + Math.floor(rnd() * 7);
      const r = rnd(); if (r < 0.08) gio = 22; else if (r < 0.12) gio = 5;
      if (n === 0) gio = Math.min(gio, 13);
      const tg = ngay + ' ' + pad(gio) + ':' + pad(Math.floor(rnd() * 60)) + ':' + pad(Math.floor(rnd() * 60));
      const dung = Math.max(1, Math.min(10, Math.round(hs.muc * 10 + (rnd() - 0.4) * 4)));
      const exp = Math.max(0, Math.min(dung * 2, 30 - daCo)); daCo += exp;
      rows.push(['L' + crypto.createHash('md5').update(hs.ma + tg).digest('hex').slice(0, 10), hs.ma, T(tg), 'Tổng hợp', 10, dung, 240 + Math.floor(rnd() * 400), exp, '']);
    }
  }
  return rows;
}

const hocTap = [], luotRows = [];
HS.forEach(hs => { THANG.forEach(([th, ng]) => hocTap.push(thang(hs, th, ng))); luotRows.push(...luot(hs)); });

/* Tính tab Exp đúng bằng hàm của Code.gs */
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8'), ctx);
const bo = r => r.map(x => typeof x === 'string' && x[0] === "'" ? x.slice(1) : x);
const exp = ctx.tongHopExp_(hocTap.map(bo), luotRows.map(bo), HOM_NAY, 100, GIO).map(r => { r[9] = r[9] ? T(r[9]) : ''; r[10] = T(r[10]); return r; });

const bam = ma => crypto.createHash('sha256').update(ma + ':1234').digest('hex');
const hsRows = HS.slice(1).map(h => [h.ma, h.ten, LOP, '', bam(h.ma), 'Đang học', T(GIO)]);
const lv = [['TN0002', 'dragon', T(HOM_NAY)], ['TN0003', 'cat', T(HOM_NAY)], ['TN0004', 'rocket', T(HOM_NAY)]];
const tsv = rows => rows.map(r => r.join('\t')).join('\n');
fs.writeFileSync(path.join(OUT, 'tn_HocSinh.tsv'), tsv(hsRows));
fs.writeFileSync(path.join(OUT, 'tn_HocTap.tsv'), tsv(hocTap));
fs.writeFileSync(path.join(OUT, 'tn_LuotLuyen.tsv'), tsv(luotRows));
fs.writeFileSync(path.join(OUT, 'tn_Exp.tsv'), tsv(exp));
fs.writeFileSync(path.join(OUT, 'tn_LinhVat.tsv'), tsv(lv));
console.log('HocSinh', hsRows.length, 'HocTap', hocTap.length, 'Luot', luotRows.length);
exp.forEach(r => console.log(r[0], 'hocTap', r[3], 'luyen', r[4], 'tong', r[5], 'cap', r[6], 'thang', r[7], 'chuoi', r[8], 'cuoi', r[9]));
