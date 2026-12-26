/* ================= Tà tu – Nhập ma (v0.10, chuyển từ app 90 Days Rich Habits, luật viết lại cho học sinh) =================
 * Tab TaTu: MaHS | JSON {a: {br, S} | null, h: [{br, S, E, ly, exp}]} | CapNhat
 * Luật (số chỉnh ở CauHinh TATU_*):
 *  - Vào: cấp ≥ TATU_CAP_VAO hoặc chuỗi luyện ≥ TATU_CHUOI_VAO; chọn 1/6 nhánh; khế ước có hiệu lực từ 0 giờ hôm sau; không tự thoát.
 *  - Từ tuần TATU_CAU_TU (21/12/2026): mỗi tuần đủ TATU_CAU_MOI_MON câu Lý + Hoá + Sinh (cộng số câu của các lượt đạt ≥ TATU_PT %, làm lúc nào cũng được).
 *  - Trước đó: mỗi tuần (T2–CN): luyện đề xoay vòng đủ 2 Lý + 2 Hoá + 2 Sinh (lượt đạt ≥ TATU_PT %, mỗi ngày tính 1 đề, hôm sau khác môn hôm trước).
 *    Môn khối em chưa có câu hỏi thì môn khác bù. Tuần đầu (vào giữa tuần) cần ít hơn. Chốt 12:00 trưa thứ Hai tuần sau.
 *  - Buổi học trên Sheet lớp trong tuần: có mặt, vở không thiếu, BTVN ≥ 50%. Xét khi Sheet đã có dữ liệu.
 *  - Thưởng: EXP luyện đề x2 trong những ngày tà tu. Cứ 5 ngày trụ lên 1 tà cấp (tối đa 5).
 *  - Thiên kiếp mỗi 10 ngày trụ (báo trước 3 ngày): ngày đó luyện đạt ≥ TATU_PT_KIEP % (từ kiếp 3: 2 lượt). Vượt +50/+80/+120, trượt −100 và tụt 1 tà cấp; trượt 2 kiếp liền = tẩu hoả.
 *  - Tẩu hoả: −TATU_PHAT EXP (không tụt quá 1 cấp), về chính đạo, chờ TATU_CHO ngày mới vào lại.
 */
var TTU_NHANH = ['dragon_d', 'satan', 'matu', 'fox', 'blackhole', 'jiang'];
var TTU_MON = ['Vật lý', 'Hoá học', 'Sinh học'];
var TTU_HEAD = ['MaHS', 'JSON', 'CapNhat'];

function ttCfg_(cfg) {
  cfg = cfg || docCauHinh_();
  var so = function (k, md) { var v = Number(cfg[k]); return cfg[k] === '' || cfg[k] == null || !isFinite(v) ? md : v; };
  return { capVao: so('TATU_CAP_VAO', 3), chuoiVao: so('TATU_CHUOI_VAO', 7), pt: so('TATU_PT', 50), ptKiep: so('TATU_PT_KIEP', 80),
    cho: so('TATU_CHO', 7), phat: so('TATU_PHAT', 200), kiepPhat: so('TATU_KIEP_PHAT', 100), soMoiMon: so('TATU_DE_MOI_MON', 2), cauMoiMon: so('TATU_CAU_MOI_MON', 40), cauTu: String(cfg.TATU_CAU_TU || '2026-12-21'),
    bat: !/^(false|không|khong|0|tắt|tat)$/i.test(String(cfg.TATU_BAT == null ? '' : cfg.TATU_BAT).trim()) };
}

/* ---------- ngày ---------- */
function ttNgay_(s) { var p = String(s).slice(0, 10).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
function ttChu_(d) { return d.toISOString().slice(0, 10); }
function ttCong_(s, n) { var d = ttNgay_(s); d.setUTCDate(d.getUTCDate() + n); return ttChu_(d); }
function ttCach_(a, b) { return Math.round((ttNgay_(b) - ttNgay_(a)) / 86400000); }
function ttDauTuan_(s) { var d = ttNgay_(s), t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return ttChu_(d); }
function ttKiepThuong_(n) { return n <= 2 ? 50 : n <= 5 ? 80 : 120; }

/** Môn của 1 lượt: môn của đa số câu (theo kho), không rõ thì đoán theo tên chương. */
function ttMonLuot_(ketQua, monCau, chuong) {
  var dem = {}, best = '', n = 0;
  (ketQua || []).forEach(function (k) { var m = monCau[String(k[0])]; if (m) dem[m] = (dem[m] || 0) + 1; });
  Object.keys(dem).forEach(function (m) { if (dem[m] > n) { n = dem[m]; best = m; } });
  if (best) return best;
  var c = boDau_(chuong || '');
  if (/sinh|te bao|co the|di truyen|sinh vat|thuc vat|dong vat|he sinh thai|trao doi chat|vi khuan|virus|tieu hoa|ho hap|tuan hoan|than kinh/.test(c)) return 'Sinh học';
  if (/hoa|chat|nguyen to|nguyen tu|phan tu|lien ket|phan ung|axit|acid|bazo|base|muoi|oxide|oxit|kim loai|phi kim|mol|dung dich|hydrocarbon|polymer|ethylic|acetic/.test(c)) return 'Hoá học';
  return c ? 'Vật lý' : '';
}

/**
 * Tính trạng thái Tà tu (hàm thuần).
 *  a: {br, S}; luyen: [{ngay, mon, pt, exp}]; buoi: [{ngay, ok, ly}]; monCo: môn khối em có câu hỏi;
 *  homNay 'yyyy-MM-dd', gio (0–23), c: ttCfg_.
 *  → { br, S, tru, cap, nga: {ngay, ly} | null, exp, su: [{ngay, loai, exp, ghi}], tuan: {...}, kiep: {...}, kiepHomNay }
 */
function ttTinh_(a, luyen, buoi, monCo, homNay, gio, c) {
  var S = a.S, su = [], nga = null, capTru = 0, truotLien = 0;
  var daChot = function (ngay) { return ngay < ttCong_(homNay, -1) || (ngay === ttCong_(homNay, -1) && gio >= 12); };
  monCo = (monCo || []).filter(function (m) { return TTU_MON.indexOf(m) >= 0; });
  var xoay = monCo.length > 1;
  /* lượt đạt theo ngày */
  var theoNgay = {};
  luyen.forEach(function (l) { if (l.ngay >= S) (theoNgay[l.ngay] = theoNgay[l.ngay] || []).push(l); });
  /* đếm đề tuần: mỗi ngày tối đa 1 đề đạt, khác môn hôm trước */
  var monTruoc = '', tuanDem = {};
  var cuoi = homNay < S ? S : homNay;
  for (var d = S; d <= cuoi; d = ttCong_(d, 1)) {
    var tk = ttDauTuan_(d), t = tuanDem[tk] = tuanDem[tk] || { dem: {}, ngay: [] };
    var dat = (theoNgay[d] || []).filter(function (l) { return l.pt >= c.pt; });
    var hop = dat.filter(function (l) { return !xoay || !monTruoc || l.mon !== monTruoc; });
    if (!hop.length) continue;
    var canMon = function (l) { return (t.dem[l.mon] || 0) < c.soMoiMon; };
    var chon = hop.filter(canMon)[0] || hop[0], mon = chon.mon || '?';
    t.dem[mon] = (t.dem[mon] || 0) + 1; t.ngay.push({ ngay: d, mon: mon }); monTruoc = mon;
  }
  var canTuan = function (tk) {   /* số đề cần trong tuần tk */
    var conNgay = 7 - ttCach_(tk, S > tk ? S : tk), du = 3 * c.soMoiMon;
    return conNgay >= 7 ? du : Math.max(0, Math.min(du, conNgay - 1));
  };
  /* luật mới (tuần từ c.cauTu): đếm SỐ CÂU của các lượt đạt, mỗi môn đủ c.cauMoiMon câu, không xoay môn */
  var cauTuan = {};
  luyen.forEach(function (l) {
    if (l.ngay < S || l.pt < c.pt) return;
    var tk = ttDauTuan_(l.ngay); if (tk < c.cauTu) return;
    var t = cauTuan[tk] = cauTuan[tk] || {}, ms = l.monSo && Object.keys(l.monSo).length ? l.monSo : null;
    if (ms) Object.keys(ms).forEach(function (m) { t[m] = (t[m] || 0) + (Number(ms[m]) || 0); });
    else t[l.mon || '?'] = (t[l.mon || '?'] || 0) + (Number(l.soCau) || 0);
  });
  var canMonCau = function (tk) {
    var conNgay = 7 - ttCach_(tk, S > tk ? S : tk);
    return conNgay >= 7 ? c.cauMoiMon : Math.max(0, Math.ceil(c.cauMoiMon * (conNgay - 1) / 7 / 5) * 5);
  };
  var datTuanCau = function (tk) {
    var t = cauTuan[tk] || {}, cm = canMonCau(tk), can = 3 * cm, tong = 0, thieuMon = [];
    Object.keys(t).forEach(function (m) { tong += Math.min(t[m], cm + (monCo.length ? 3 - monCo.length : 3) * cm); });
    monCo.forEach(function (m) { if ((t[m] || 0) < cm) thieuMon.push(m); });
    return { ok: tong >= can && !thieuMon.length, tong: tong, can: can, canMon: cm, thieuMon: thieuMon, dem: t, cau: true };
  };
  var datTuan = function (tk) {
    if (tk >= c.cauTu) return datTuanCau(tk);
    var t = tuanDem[tk] || { dem: {} }, can = canTuan(tk), tong = 0, thieuMon = [];
    Object.keys(t.dem).forEach(function (m) { tong += Math.min(t.dem[m], c.soMoiMon + (monCo.length ? 3 - monCo.length : 3) * c.soMoiMon); });
    if (can >= 3 * c.soMoiMon) monCo.forEach(function (m) { if ((t.dem[m] || 0) < c.soMoiMon) thieuMon.push(m); });
    return { ok: tong >= can && !thieuMon.length, tong: tong, can: can, thieuMon: thieuMon, dem: t.dem };
  };
  /* duyệt sự kiện theo thời gian */
  var ev = [];
  for (var tk2 = ttDauTuan_(S); tk2 <= ttDauTuan_(homNay); tk2 = ttCong_(tk2, 7)) {
    var chot = ttCong_(tk2, 7);   /* thứ Hai tuần sau, xét lúc 12:00 */
    if (homNay > chot || (homNay === chot && gio >= 12)) ev.push({ ngay: chot, loai: 'tuan', tk: tk2 });
  }
  buoi.forEach(function (b) { if (b.ngay >= S && b.ngay <= homNay && !b.ok) ev.push({ ngay: b.ngay, loai: 'buoi', ly: b.ly }); });
  for (var n = 1; ; n++) {
    var nk = ttCong_(S, 10 * n - 1);
    if (nk > homNay || !daChot(nk)) break;
    ev.push({ ngay: nk, loai: 'kiep', n: n });
  }
  ev.sort(function (x, y) { return x.ngay < y.ngay ? -1 : x.ngay > y.ngay ? 1 : (x.loai === 'kiep' ? -1 : 1); });
  for (var i = 0; i < ev.length && !nga; i++) {
    var e = ev[i];
    if (e.loai === 'tuan') {
      var dt = datTuan(e.tk);
      if (!dt.ok) nga = { ngay: e.ngay, ly: 'Tuần ' + e.tk.slice(8) + '/' + e.tk.slice(5, 7) + ' chỉ có ' + dt.tong + '/' + dt.can + (dt.cau ? ' câu' : ' đề') + ' đạt' + (dt.thieuMon.length ? ' (thiếu ' + dt.thieuMon.join(', ') + ')' : '') };
    } else if (e.loai === 'buoi') {
      nga = { ngay: e.ngay, ly: 'Buổi học ' + e.ngay.slice(8) + '/' + e.ngay.slice(5, 7) + ': ' + e.ly };
    } else {
      var can2 = e.n >= 3 ? 2 : 1, du = (theoNgay[e.ngay] || []).filter(function (l) { return l.pt >= c.ptKiep; }).length;
      if (du >= can2) { truotLien = 0; su.push({ ngay: e.ngay, loai: 'kiep_qua', exp: ttKiepThuong_(e.n), ghi: 'Vượt thiên kiếp lần ' + e.n }); }
      else {
        truotLien++; capTru++;
        su.push({ ngay: e.ngay, loai: 'kiep_truot', exp: -c.kiepPhat, ghi: 'Trượt thiên kiếp lần ' + e.n });
        if (truotLien >= 2) nga = { ngay: e.ngay, ly: 'Trượt 2 thiên kiếp liên tiếp' };
      }
    }
  }
  /* thưởng x2: EXP các lượt luyện trong những ngày tà tu (trước ngày tẩu hoả) */
  var het = nga ? nga.ngay : ttCong_(homNay, 1), x2 = 0;
  luyen.forEach(function (l) { if (l.ngay >= S && l.ngay < het) x2 += Number(l.exp) || 0; });
  if (x2) su.unshift({ ngay: S, loai: 'x2', exp: x2, ghi: 'EXP luyện đề x2' });
  if (nga) su.push({ ngay: nga.ngay, loai: 'tau_hoa', exp: -c.phat, ghi: 'Tẩu hoả nhập ma' });
  var denNgay = nga ? nga.ngay : homNay, tru = homNay < S ? 0 : Math.max(0, ttCach_(S, denNgay) + 1);
  var cap = Math.max(1, Math.min(5, 1 + Math.floor(Math.max(0, tru - 1) / 5)) - capTru);
  /* thiên kiếp sắp tới */
  var nSau = Math.floor(tru / 10) + 1, ngayK = ttCong_(S, 10 * nSau - 1), conK = ttCach_(homNay, ngayK);
  var tuanNay = datTuan(ttDauTuan_(homNay < S ? S : homNay));
  var goiY = '';
  if (tuanNay.cau) {
    goiY = monCo.filter(function (m) { return (tuanNay.dem[m] || 0) < tuanNay.canMon; }).sort(function (x, y) { return (tuanNay.dem[x] || 0) - (tuanNay.dem[y] || 0); })[0] || '';
  } else if (xoay) {
    var ln = (tuanDem[ttDauTuan_(homNay)] || { ngay: [] }).ngay, homQua = '';
    Object.keys(tuanDem).forEach(function (k) { tuanDem[k].ngay.forEach(function (x) { if (x.ngay < homNay && x.ngay >= (homQua.ngay || '')) homQua = x; }); });
    var thieu = monCo.filter(function (m) { return (tuanNay.dem[m] || 0) < c.soMoiMon && m !== (homQua.mon || ''); });
    goiY = thieu[0] || monCo.filter(function (m) { return m !== (homQua.mon || ''); })[0] || '';
    if (ln.some(function (x) { return x.ngay === homNay; })) goiY = '';
  }
  var exp = su.reduce(function (s, x) { return s + x.exp; }, 0);
  return { br: a.br, S: S, tru: tru, cap: cap, nga: nga, exp: exp, su: su,
    tuan: { dauTuan: ttDauTuan_(homNay), da: tuanNay.tong, can: tuanNay.can, dem: tuanNay.dem, monCo: monCo, xoay: tuanNay.cau ? false : xoay, goiY: goiY,
      cau: !!tuanNay.cau, canMon: tuanNay.canMon || 0,
      xongHomNay: tuanNay.cau ? tuanNay.ok : (theoNgay[homNay] || []).some(function (l) { return l.pt >= c.pt; }) },
    kiep: { n: nSau, ngay: ngayK, con: conK, can: nSau >= 3 ? 2 : 1, pt: c.ptKiep, thuong: ttKiepThuong_(nSau), bao: conK >= 0 && conK <= 3 },
    choBatDau: homNay < S };
}

/* ---------- đọc dữ liệu ---------- */
function ttDamBaoTab_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName('TaTu');
  if (sh) return sh;
  sh = ss.insertSheet('TaTu');
  sh.getRange(1, 1, 1, TTU_HEAD.length).setValues([TTU_HEAD]);
  return sh;
}
function ttDocHet_() {
  var o = {};
  if (!SpreadsheetApp.getActive().getSheetByName('TaTu')) return o;
  docBang_('TaTu').forEach(function (r, i) {
    var ma = String(r[0] || ''); if (!ma) return;
    var st; try { st = JSON.parse(r[1] || '{}'); } catch (e) { st = {}; }
    o[ma] = { dong: i + 2, st: { a: st.a || null, h: st.h || [] } };
  });
  return o;
}
function ttGhi_(ma, st, dong) {
  var sh = ttDamBaoTab_(), v = [[ma, JSON.stringify(st), gioNay_()]];
  if (dong) sh.getRange(dong, 1, 1, 3).setNumberFormat('@').setValues(v); else themDong_('TaTu', v);
}
/* môn của từng câu: dùng chung ttMonCau_ (ModThuThach.gs: cột Mon, câu chưa ghi môn thì đoán theo tên chương) */
function ttxMonCau_() { return ttMonCau_(); }
/** Lượt luyện của em: mon = môn chiếm nhiều câu nhất (luật cũ xoay môn), monSo = số câu từng môn (luật mới: đề gộp nhiều môn chia đúng câu cho từng môn). */
function ttLuyenCua_(ma, monCau) {
  return docBang_(TAB.LUOT).filter(function (r) { return String(r[1]) === ma; }).map(function (r) {
    var kq = []; try { kq = JSON.parse(r[8] || '[]'); } catch (e) { }
    var so = Number(r[4]) || 0, mon = ttMonLuot_(kq, monCau, r[3]), monSo = {}, dem = 0;
    (kq || []).forEach(function (k) { var m = monCau[String(k && k[0])]; if (m) { monSo[m] = (monSo[m] || 0) + 1; dem++; } });
    if (dem < so && mon) monSo[mon] = (monSo[mon] || 0) + (so - dem);   /* câu đã xoá khỏi ngân hàng: tính vào môn chính của lượt */
    return { ngay: String(r[2]).slice(0, 10), mon: mon, monSo: monSo, pt: so ? Math.round(Number(r[5]) / so * 100) : 0, exp: Number(r[7]) || 0, soCau: so };
  });
}
/** Buổi học từ HocTap (ChiTiet của Sheet lớp): [{ngay, ok, ly}] – chỉ buổi có ngày. */
function ttBuoiCua_(ma) {
  var out = [];
  docBang_(TAB.HOCTAP).forEach(function (r) {
    if (String(r[0]) !== ma) return;
    var ct; try { ct = JSON.parse(r[5] || '{}'); } catch (e) { return; }
    var thang = String(r[2] || ''), buoi = {};
    var lay = function (n, ngay) { var k = 'b' + n; return buoi[k] = buoi[k] || { ngay: ngay, loi: [] }; };
    (ct.dd || []).forEach(function (d) {
      var ngay = tdNgayBuoi_(thang, d.ngay); if (!ngay) return;
      var b = lay(d.n, ngay), v = String(d.v || '').trim().toLowerCase();
      b.co = true;
      if (v === 'v') b.loi.push('vắng');
    });
    (ct.vo || []).forEach(function (d) {
      var v = chuanTieuDe_(d.v); if (!v) return;
      var b = buoi['b' + d.n]; if (!b) return;
      if (v.indexOf('THIEU') >= 0 || v.indexOf('CHUA NOP') >= 0) b.loi.push('thiếu vở');
    });
    (ct.btvn || []).forEach(function (x) {
      var p = tdSo_(x.pt), b = buoi['b' + x.n]; if (p == null || !b) return;
      if (p < 50) b.loi.push('BTVN ' + p + '%');
    });
    Object.keys(buoi).forEach(function (k) { var b = buoi[k]; if (b.co) out.push({ ngay: b.ngay, ok: !b.loi.length, ly: b.loi.join(', ') }); });
  });
  return out;
}
function ttMonCo_(hs) {
  var co = {};
  try { (typeof nganHangHs_ === 'function' ? nganHangHs_(hs) : nganHang_()).forEach(function (c) { if (c.Mon) co[String(c.Mon)] = 1; }); } catch (e) { }
  return TTU_MON.filter(function (m) { return co[m]; });
}

/** Tính lại 1 em, chốt tẩu hoả vào lịch sử nếu có. → { st, kq (null nếu không tà tu), expTatCa } */
function ttCapNhatEm_(hs, ban, cfg, monCau) {
  var c = ttCfg_(cfg), st = ban ? ban.st : { a: null, h: [] }, kq = null, doi = false;
  var hn = homNay_(), gio = Number(Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'H'));
  if (st.a) {
    kq = ttTinh_(st.a, ttLuyenCua_(hs.ma, monCau || ttxMonCau_()), ttBuoiCua_(hs.ma), ttMonCo_(hs), hn, gio, c);
    if (kq.nga) {
      /* phạt tẩu hoả không làm tụt quá 1 cấp */
      var e = expCuaHs_(hs.ma), heSo = soCH_(cfg || docCauHinh_(), 'CAP_HE_SO'), khac = e.tong - (e.expTaTu || 0);
      var truocPhat = Math.max(0, khac + ttTongLs_(st.h) + kq.exp + c.phat), capNay = capTuExp_(truocPhat, heSo).cap;
      var san = capTuExp_(heSo * Math.max(0, capNay - 1) * Math.max(0, capNay - 1), heSo).moc, phat = Math.min(c.phat, Math.max(0, truocPhat - san));
      st.h.push({ br: st.a.br, S: st.a.S, E: kq.nga.ngay, ly: kq.nga.ly, exp: kq.exp + c.phat - phat, tru: kq.tru, cap: kq.cap });
      st.a = null; doi = true;
    }
  }
  if (doi) ttGhi_(hs.ma, st, ban && ban.dong);
  return { st: st, kq: st.a ? kq : null, exp: ttTongLs_(st.h) + (st.a && kq ? kq.exp : 0) };
}
function ttTongLs_(h) { return (h || []).reduce(function (s, x) { return s + (Number(x.exp) || 0); }, 0); }

/** EXP tà tu của mọi em có dữ liệu (cho tongHopExp_). → { ma: exp } */
function ttExpTatCa_() {
  var out = {}, ban = ttDocHet_(), ma = Object.keys(ban);
  if (!ma.length) return out;
  var cfg = docCauHinh_(), monCau = ttxMonCau_(), hs = {};
  docBang_(TAB.HS).forEach(function (r) { hs[String(r[0])] = { ma: String(r[0]), hoTen: String(r[1]), lop: String(r[2]), lops: cacLopCuaDong_(r) }; });
  ma.forEach(function (m) { if (hs[m]) try { out[m] = ttCapNhatEm_(hs[m], ban[m], cfg, monCau).exp; } catch (e) { Logger.log('TaTu ' + m + ': ' + e.message); } });
  return out;
}

/** Ghi lại cột ExpTaTu + tổng của 1 em ngay. */
function ttGhiExpEm_(ma, expTaTu) {
  var sh = SpreadsheetApp.getActive().getSheetByName(TAB.EXP); if (!sh) return;
  damBaoTieuDe_(sh, HEADERS.Exp);
  var f = sh.getRange('A:A').createTextFinder(ma).matchEntireCell(true).findNext(); if (!f) return;
  var row = f.getRow(), v = sh.getRange(row, 1, 1, HEADERS.Exp.length).getValues()[0];
  if ((Number(v[13]) || 0) === expTaTu) return;
  var tong = Math.max(0, (Number(v[3]) || 0) + (Number(v[4]) || 0) + (Number(v[11]) || 0) + expTaTu);
  v[5] = tong; v[6] = capTuExp_(tong, soCH_(docCauHinh_(), 'CAP_HE_SO')).cap; v[13] = expTaTu; v[10] = gioNay_();
  sh.getRange(row, 1, 1, HEADERS.Exp.length).setValues([v]);
  PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
}

/** Sau mỗi lượt luyện: em đang tà tu thì cập nhật EXP x2 ngay. */
function ttSauLuot_(hs) {
  if (!SpreadsheetApp.getActive().getSheetByName('TaTu')) return;
  var ban = ttDocHet_()[hs.ma]; if (!ban || !ban.st.a) return;
  ttGhiExpEm_(hs.ma, ttCapNhatEm_(hs, ban).exp);
}

/* ---------- học sinh ---------- */
function ttTrangThai_(hs) {
  var cfg = docCauHinh_(), c = ttCfg_(cfg);
  if (!c.bat) return { bat: false };
  var ban = ttDocHet_()[hs.ma], r = ttCapNhatEm_(hs, ban, cfg), e = expCuaHs_(hs.ma);
  if ((e.expTaTu || 0) !== r.exp) { ttGhiExpEm_(hs.ma, r.exp); e = expCuaHs_(hs.ma); }
  var cuoi = r.st.h.length ? r.st.h[r.st.h.length - 1] : null, hn = homNay_();
  var cho = cuoi && !r.st.a ? Math.max(0, c.cho - ttCach_(cuoi.E, hn)) : 0;
  var du = e.cap >= c.capVao || e.chuoi >= c.chuoiVao || /^TN\d/.test(hs.ma);   /* tài khoản thử nghiệm TNxxx luôn đủ điều kiện để thầy cô xem thử */
  return { bat: true, dang: r.kq, cuoi: cuoi && !r.st.a ? cuoi : null, cho: cho, soLan: r.st.h.length,
    duDk: du && !cho, dk: { capVao: c.capVao, chuoiVao: c.chuoiVao, cap: e.cap, chuoi: e.chuoi },
    luat: { pt: c.pt, ptKiep: c.ptKiep, phat: c.phat, kiepPhat: c.kiepPhat, cho: c.cho, soMoiMon: c.soMoiMon, cauMoiMon: c.cauMoiMon, cauTu: c.cauTu }, expTaTu: r.exp };
}

/** Gắn vào layDuLieu: d.mod.TaTu. */
function modDuLieuTaTu_(hs) { try { return ttTrangThai_(hs); } catch (e) { return { bat: false, loi: e.message }; } }

/** modTaTuXem(token) → trạng thái. */
function modTaTuXem(token) { return ttTrangThai_(auth_(token)); }

/** modTaTuNhap(token, nhanh) → ký khế ước (hiệu lực từ ngày mai). */
function modTaTuNhap(token, nhanh) {
  var hs = auth_(token), cfg = docCauHinh_(), c = ttCfg_(cfg);
  if (!c.bat) throw new Error('Thầy cô chưa mở chế độ Tà tu.');
  nhanh = String(nhanh || '');
  if (TTU_NHANH.indexOf(nhanh) < 0) throw new Error('Nhánh không hợp lệ.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tt = ttTrangThai_(hs), ban = ttDocHet_()[hs.ma], st = ban ? ban.st : { a: null, h: [] };
    if (st.a) throw new Error('Em đang trong khế ước, không đổi nhánh được.');
    if (tt.cho) throw new Error('Vừa tẩu hoả, còn ' + tt.cho + ' ngày nữa mới được nhập ma lại.');
    if (!tt.duDk) throw new Error('Cần cấp ' + c.capVao + ' hoặc chuỗi luyện ' + c.chuoiVao + ' ngày mới được nhập ma.');
    if (st.h.length >= 60) throw new Error('Đã nhập ma quá nhiều lần.');
    st.a = { br: nhanh, S: ttCong_(homNay_(), 1), ky: gioNay_() };
    ttGhi_(hs.ma, st, ban && ban.dong);
    PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
    return ttTrangThai_(hs);
  } finally { lock.releaseLock(); }
}

/** Bảng Ma giới: các em đang tà tu (trong lớp hoặc toàn trung tâm). */
function modTaTuBang(token) {
  auth_(token);
  var ban = ttDocHet_(), hs = {}, out = [], hn = homNay_();
  hsConHoc_().forEach(function (h) { hs[h.ma] = h; });
  Object.keys(ban).forEach(function (m) {
    var a = ban[m].st.a; if (!a || !hs[m] || a.S > hn) return;
    var tru = ttCach_(a.S, hn) + 1;
    out.push({ ma: m, ten: ddSoDuoi_(hs[m].hoTen), lop: hs[m].lop, br: a.br, tru: tru, cap: Math.min(5, 1 + Math.floor((tru - 1) / 5)) });
  });
  out.sort(function (x, y) { return y.tru - x.tru; });
  return out.slice(0, 50);
}

if (typeof module !== 'undefined') module.exports = Object.assign(module.exports || {}, { ttTinh_: ttTinh_, ttMonLuot_: ttMonLuot_ });
