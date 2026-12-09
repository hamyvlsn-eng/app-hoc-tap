/* Thống kê EXP học tập theo tháng từ các Sheet lớp đã lưu (bảng sheet_ngoai). CHỈ ĐỌC, không ghi gì.
   node dong-bo/thong-ke-exp.mjs  (cần SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) */
import fs from 'node:fs';
import vm from 'node:vm';

const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const goi = async p => {
  const r = await fetch(URL_ + '/rest/v1/' + p, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } });
  if (!r.ok) throw new Error(p + ': ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
};

const GS = fs.readFileSync(new URL('../docs/gs.js', import.meta.url), 'utf8');
const ctx = { console, Logger: { log() {} } };
vm.createContext(ctx);
vm.runInContext(GS, ctx);

const ch = (await goi('bang_tab?select=du_lieu&ten=eq.CauHinh'))[0].du_lieu;
const cfg = {};
ctx.CAUHINH_MAC_DINH.forEach(r => { cfg[r[0]] = r[1]; });
ch.slice(1).forEach(r => { if (r[0]) cfg[r[0]] = r[1]; });

const ds = (await goi('sheet_ngoai?select=id,ten')).filter(x => /^Lớp /.test(x.ten || ''));
const khoaTen = s => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
const theoThang = {};          /* thang -> [exp mỗi lượt học sinh × lớp] */
const theoNguoi = {};          /* thang -> { khối|tên -> tổng exp các lớp } */
const thanhPhan = {};          /* thang -> tổng từng phần */
for (const s of ds) {
  const row = (await goi('sheet_ngoai?select=du_lieu&id=eq.' + encodeURIComponent(s.id)))[0];
  const khoi = (/(\d)\s*(ONL|[AB])/i.exec(s.ten) || [])[1] || '?';
  for (const tab of row.du_lieu || []) {
    const th = ctx.thangTuTenTab_(tab.ten);
    if (!th || th < '2026-07' || th > '2026-12') continue;
    const d = ctx.docTabThang_(tab.hang, th);
    (d.hocSinh || []).map(h => ctx.boNgayToi_(h, th, new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }))).forEach(hs => {
      if (!String(hs.ten || '').trim()) return;
      const e = ctx.tinhExpThang_(hs, cfg);
      if (!(e.tong > 0) && !(hs.dd || []).length) return;
      (theoThang[th] = theoThang[th] || []).push(e.tong);
      const k = khoi + '|' + khoaTen((hs.ho || '') + ' ' + (hs.ten || ''));
      const o = (theoNguoi[th] = theoNguoi[th] || {});
      o[k] = (o[k] || 0) + e.tong;
      const t = (thanhPhan[th] = thanhPhan[th] || { n: 0 });
      t.n++;
      Object.keys(e).forEach(x => { if (x !== 'tong') t[x] = (t[x] || 0) + e[x]; });
    });
  }
}
const tk = a => {
  a = a.slice().sort((x, y) => x - y);
  const q = p => a.length ? a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))] : 0;
  return { n: a.length, tb: Math.round(a.reduce((s, x) => s + x, 0) / (a.length || 1)), p25: q(0.25), p50: q(0.5), p75: q(0.75), p90: q(0.9), max: a[a.length - 1] || 0 };
};
const ra = {};
Object.keys(theoThang).sort().forEach(th => {
  const tp = thanhPhan[th], tbPhan = {};
  Object.keys(tp).forEach(x => { if (x !== 'n') tbPhan[x] = Math.round(tp[x] / tp.n); });
  ra[th] = { theoLop: tk(theoThang[th]), theoNguoi: tk(Object.values(theoNguoi[th])), tbTungPhan: tbPhan };
});
console.log('KQ_THONG_KE ' + JSON.stringify(ra));
