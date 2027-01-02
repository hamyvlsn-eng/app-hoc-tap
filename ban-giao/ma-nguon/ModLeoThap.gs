/** Leo tháp kiến thức (tiền tố lt) – chỉ có giao diện ở bản beta.
    Mỗi tuần 1 bộ câu CHUNG cho cả trung tâm: 4 tầng (lớp 6 → 9), mỗi tầng 12 câu trắc nghiệm, chia đều Lý / Hoá / Sinh.
    Đúng từ 8/12 thì lên tầng trên. Mỗi em 1 lượt mỗi tuần. Không gửi đáp án về máy. 
    Thưởng EXP theo số tầng đã qua trong tuần: 5 / 10 / 15 / 20 (không cộng dồn, không ăn vào trần ngày).
    Xếp hạng: tầng đã qua → tổng câu đúng → thời gian làm. */
var LT_DE_TAB = 'LeoThapDe', LT_DE_HEAD = ['Tuan', 'De', 'TaoLuc'];
var LT_TAB = 'LeoThap', LT_HEAD = ['Khoa', 'Tuan', 'Ma', 'Qua', 'Dung', 'Giay', 'Tang', 'MoLuc', 'Xong', 'KetQua'];
var LT_EXP = [0, 5, 10, 15, 20];
var LT_GIOI_HAN = 300;   /* mỗi tầng 5 phút, hết giờ máy tự nộp */
var LT_VANG = [0, 5, 15, 30, 50];   /* tổng vàng theo số tầng đã qua: tầng sau thêm 10, 15, 20 */
var LT_KHOI = ['6', '7', '8', '9'], LT_SO = 12, LT_DAT = 8, LT_MON = ['Vật lý', 'Hoá học', 'Sinh học'];

function ltTuan_(ngay) {
  var d = new Date((ngay || homNay_()) + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}
/* câu dính lời giải của câu tự luận (như Q2797) thì không đưa vào tháp */
function ltHopLe_(c) {
  return String(c.Bat).toUpperCase() !== 'FALSE' && c.Loai === 'TN' && !/Đáp án[\s\S]*a\)/.test(String(c.LoiGiai || ''));
}
function ltChonDe_(bank, rnd) {
  var tron = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  return LT_KHOI.map(function (k) {
    var kho = bank.filter(function (c) { return ltHopLe_(c) && String(c.Lop || '').trim() === k; });
    var theoMon = LT_MON.map(function (m) { return tron(kho.filter(function (c) { return monCau_(c) === m; })); });
    var ra = [];
    for (var v = 0; ra.length < LT_SO && v < kho.length; v++) theoMon.forEach(function (ds) { if (ds[v] && ra.length < LT_SO) ra.push(String(ds[v].MaCau)); });
    return ra;
  });
}
function ltDoc_(tab, head) {
  return modTtDoc_(tab, head.length).map(function (r, i) {
    var o = { dong: i + 2 };
    head.forEach(function (h, k) { o[h] = String(r[k] == null ? '' : r[k]); });
    return o;
  });
}
function ltGhi_(tab, head, o) {
  var sh = modTtTaoTab_(tab, head, null), dong = o.dong || sh.getLastRow() + 1;
  sh.getRange(dong, 1, 1, head.length).setNumberFormat('@').setValues([head.map(function (h) { return o[h] == null ? '' : String(o[h]); })]);
  o.dong = dong;
}
/** Bộ câu của tuần: tạo 1 lần rồi dùng chung. Gọi trong Lock. */
function ltDeTuan_(tuan) {
  modTtTaoTab_(LT_DE_TAB, LT_DE_HEAD, null);
  var x = ltDoc_(LT_DE_TAB, LT_DE_HEAD).filter(function (o) { return o.Tuan === tuan; })[0];
  if (x) return JSON.parse(x.De);
  var de = ltChonDe_(nganHang_(), Math.random);
  if (de.some(function (t) { return t.length < LT_SO; })) throw new Error('Kho đề chưa đủ câu để mở tháp tuần này.');
  ltGhi_(LT_DE_TAB, LT_DE_HEAD, { Tuan: tuan, De: JSON.stringify(de), TaoLuc: gioNay_() });
  return de;
}
function ltCauTang_(ds) {
  var theo = {};
  nganHang_().forEach(function (c) { theo[String(c.MaCau)] = c; });
  return ds.map(function (m) {
    var c = theo[m];
    if (!c) return { maCau: m, de: '(Câu này đã được gỡ, em chọn đáp án bất kỳ, câu vẫn được tính đúng.)', luaChon: ['Đã hiểu'], anh: [], mon: '' };
    return { maCau: m, de: c.De, luaChon: c.LuaChon ? JSON.parse(c.LuaChon) : [], anh: c.Anh ? String(c.Anh).split(';') : [], mon: monCau_(c) };
  });
}
function ltXepHang_(luot, ma) {
  var ds = luot.filter(function (o) { return o.KetQua && o.KetQua !== '[]' && !/^TN\d/.test(o.Ma); });
  ds.sort(function (a, b) { return (b.Qua - a.Qua) || (b.Dung - a.Dung) || (a.Giay - b.Giay); });
  var dong = function (o, i) {
    var h = timHs_(o.Ma);
    return { hang: i + 1, ten: h ? modTtTenNgan_(h.hoTen) : o.Ma, lop: h ? h.lop : '', qua: Number(o.Qua), dung: Number(o.Dung), giay: Number(o.Giay), toi: o.Ma === ma };
  };
  var ra = ds.slice(0, 10).map(dong);
  ds.forEach(function (o, i) { if (i >= 10 && o.Ma === ma) ra.push(dong(o, i)); });
  return ra;
}
function ltTraVe_(hs, tuan, luot, cauTang) {
  var o = luot.filter(function (x) { return x.Tuan === tuan && x.Ma === hs.ma; })[0];
  return {
    tuan: tuan, soCau: LT_SO, dat: LT_DAT,
    luot: o ? { tang: Number(o.Tang), qua: Number(o.Qua), dung: Number(o.Dung), giay: Number(o.Giay), xong: o.Xong === '1', ketQua: JSON.parse(o.KetQua || '[]') } : null,
    cau: cauTang || null,
    bxh: ltXepHang_(luot.filter(function (x) { return x.Tuan === tuan; }), hs.ma)
  };
}
function ltLuot_() { modTtTaoTab_(LT_TAB, LT_HEAD, null); return ltDoc_(LT_TAB, LT_HEAD); }

function modLt(token) {
  var hs = auth_(token);
  return ltTraVe_(hs, ltTuan_(), ltLuot_(), null);
}
/** Vào tháp hoặc làm tiếp tầng đang dở → trả 12 câu (không kèm đáp án). Đồng hồ tính từ lần mở đầu tiên của tầng. */
function modLtVao(token) {
  var hs = auth_(token);
  chanGioHoc_(hs);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tuan = ltTuan_(), de = ltDeTuan_(tuan), luot = ltLuot_();
    var o = luot.filter(function (x) { return x.Tuan === tuan && x.Ma === hs.ma; })[0];
    if (o && o.Xong === '1') throw new Error('Tuần này em đã leo xong rồi, thứ Hai tuần sau có tháp mới.');
    if (!o) { o = { Khoa: tuan + '|' + hs.ma, Tuan: tuan, Ma: hs.ma, Qua: '0', Dung: '0', Giay: '0', Tang: '1', MoLuc: '', Xong: '', KetQua: '[]' }; luot.push(o); }
    if (!o.MoLuc) { o.MoLuc = String(Date.now()); ltGhi_(LT_TAB, LT_HEAD, o); }
    var ra = ltTraVe_(hs, tuan, luot, ltCauTang_(de[Number(o.Tang) - 1]));
    ra.conLai = Math.max(0, LT_GIOI_HAN - Math.floor((Date.now() - Number(o.MoLuc)) / 1000));   /* giây còn lại của tầng */
    return ra;
  } finally { lock.releaseLock(); }
}
/** traLoi = ['A','C',…] theo đúng thứ tự câu của tầng. */
function modLtNop(token, tuan, tang, traLoi, roi) {
  var hs = auth_(token);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var luot = ltLuot_();
    var o = luot.filter(function (x) { return x.Tuan === tuan && x.Ma === hs.ma; })[0];
    if (!o || o.Xong === '1' || Number(o.Tang) !== Number(tang) || !o.MoLuc) throw new Error('Tầng này đã nộp rồi, em mở lại tháp nhé.');
    var ds = ltDeTuan_(tuan)[Number(tang) - 1], theo = {}, dung = 0, mon = {};
    nganHang_().forEach(function (c) { theo[String(c.MaCau)] = c; });
    ds.forEach(function (m, i) {
      var c = theo[m], ok = !c || chamCau_(c, (traLoi || [])[i]) === 1, k = c ? monCau_(c) : 'Khác';
      if (!mon[k]) mon[k] = [0, 0];
      mon[k][1]++;
      if (ok) { mon[k][0]++; dung++; }
    });
    var kq = JSON.parse(o.KetQua || '[]');
    kq.push({ tang: Number(tang), dung: dung, mon: mon, ngay: homNay_(), roi: Math.max(0, Math.min(99, Number(roi) || 0)) });
    var len = dung >= LT_DAT;
    o.KetQua = JSON.stringify(kq);
    o.Dung = String(Number(o.Dung) + dung);
    o.Giay = String(Number(o.Giay) + Math.max(1, Math.round((Date.now() - Number(o.MoLuc)) / 1000)));
    if (len) o.Qua = String(Number(tang));
    if (len && Number(tang) < LT_KHOI.length) { o.Tang = String(Number(tang) + 1); o.MoLuc = ''; } else o.Xong = '1';
    ltGhi_(LT_TAB, LT_HEAD, o);
    var r = ltTraVe_(hs, tuan, luot, null);
    var them = len ? LT_EXP[Number(tang)] - LT_EXP[Number(tang) - 1] : 0;
    if (them) try { thdCongExp_(hs.ma, them); } catch (e) { Logger.log('Leo tháp EXP: ' + e.message); }
    r.vua = { tang: Number(tang), dung: dung, len: len, exp: them, vang: len ? LT_VANG[Number(tang)] - LT_VANG[Number(tang) - 1] : 0 };
    return r;
  } finally { lock.releaseLock(); }
}

/** Giáo viên: bảng đầy đủ của 1 tuần (truoc = true → tuần trước). */
function modLtGv(token, truoc) {
  gvAuth_(token);
  var d = new Date(ltTuan_() + 'T00:00:00Z');
  if (truoc) d.setUTCDate(d.getUTCDate() - 7);
  var tuan = d.toISOString().slice(0, 10);
  var ds = ltLuot_().filter(function (o) { return o.Tuan === tuan && !/^TN\d/.test(o.Ma); });
  ds.sort(function (a, b) { return (b.Qua - a.Qua) || (b.Dung - a.Dung) || (a.Giay - b.Giay); });
  return {
    tuan: tuan, soCau: LT_SO,
    ds: ds.map(function (o, i) {
      var h = timHs_(o.Ma);
      return { hang: i + 1, ten: h ? h.hoTen : o.Ma, lop: h ? h.lop : '', qua: Number(o.Qua), dung: Number(o.Dung), giay: Number(o.Giay), xong: o.Xong === '1',
        tang: JSON.parse(o.KetQua || '[]').map(function (t) { return t.dung; }),
        roi: JSON.parse(o.KetQua || '[]').reduce(function (s, t) { return s + (t.roi || 0); }, 0) };
    })
  };
}

/** Vàng Leo tháp của 1 em (tính lại từ các lượt, không lưu riêng; cộng vào vàng tặng ở avHs_, không tính trần ngày). */
function ltVang_(ma) {
  return ltDoc_(LT_TAB, LT_HEAD).reduce(function (s, o) { return o.Ma === ma ? s + (LT_VANG[Number(o.Qua) || 0] || 0) : s; }, 0);
}

/** EXP Leo tháp cho bảng EXP (đồng bộ tính lại từ đầu từ các lượt, mỗi em mỗi tuần 1 dòng nên không cộng trùng). */
function ltThuongTatCa_(homNay) {
  var out = {}, th = String(homNay).slice(0, 7);
  ltDoc_(LT_TAB, LT_HEAD).forEach(function (o) {
    if (!o.Ma) return;
    JSON.parse(o.KetQua || '[]').forEach(function (t) {
      if (!(t.tang <= Number(o.Qua))) return;
      var v = LT_EXP[t.tang] - LT_EXP[t.tang - 1], ngay = t.ngay || (o.Tuan > '2027-01-02' ? o.Tuan : '2027-01-02');
      var x = out[o.Ma] = out[o.Ma] || { exp: 0, thang: 0 };
      x.exp += v; if (ngay.slice(0, 7) === th) x.thang += v;
    });
  });
  return out;
}
