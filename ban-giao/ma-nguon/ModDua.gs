/**
 * Đua xe cả lớp – phần dùng dữ liệu app (câu hỏi, học sinh, lưu kết quả).
 * Phần chạy trực tiếp ở supabase/functions/api/dua.mjs (bảng riêng dua_*).
 * Các hàm đều kết thúc bằng "_" nên trình duyệt không gọi thẳng được.
 */
var DUA_KIEU = ['TN', 'DS1', 'TLN'];   /* chỉ kiểu câu trả lời nhanh */
var DUA_THUONG = [3, 2, 1];

function duaHopLe_(c) { return String(c.Bat).toUpperCase() !== 'FALSE' && DUA_KIEU.indexOf(c.Loai) >= 0; }

/** Câu thuộc khối + môn của lớp. */
function duaKhoCuaLop_(lop, bank) {
  var khoi = cmKhoiLop_(lop), mons = cmMonLop_(lop);
  return bank.filter(function (c) {
    var l = String(c.Lop || '').trim();
    return duaHopLe_(c) && (!khoi || !l || l === khoi) && mons.indexOf(monCau_(c)) >= 0;
  });
}

/** Tên bài theo SGK: khớp đúng chữ trước, rồi mới khớp theo số bài (kho còn tên bài kiểu cũ). */
function duaTenBai_(khoi, ten) {
  ten = String(ten || '').trim();
  if (!ten) return '';
  var ds = [];
  ((typeof CT_KHTN !== 'undefined' && CT_KHTN[khoi]) || []).forEach(function (x) { ds = ds.concat(x[2] || []); });
  var chu = function (t) { return boDau_(t).replace(/^\s*bai\s*\d+\s*[.:]?/, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var k = chu(ten), x = ds.filter(function (y) { return chu(y) === k; })[0] || ds.filter(function (y) { return cmKhopBai_(y, ten); })[0];
  return x || ten;
}

function duaChuong_(token, lop) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  var khoi = cmKhoiLop_(lop), dem = {}, ds = [];
  duaKhoCuaLop_(lop, nganHang_()).forEach(function (c) {
    if (!c.Chuong) return;
    var k = monCau_(c) + '|' + c.Chuong;
    if (!dem[k]) { dem[k] = { mon: monCau_(c), ten: String(c.Chuong), so: 0, demBai: {} }; ds.push(dem[k]); }
    dem[k].so++;
    var b = duaTenBai_(khoi, c.Bai);
    if (b) dem[k].demBai[b] = (dem[k].demBai[b] || 0) + 1;
  });
  /* chương chưa đủ 5 câu thì không chơi được → không hiện */
  ds = ds.filter(function (x) { return x.so >= 5; });
  ds.forEach(function (x) {
    x.bai = Object.keys(x.demBai).map(function (b) { return { ten: b, so: x.demBai[b] }; })
      .sort(function (p, q) { return p.ten.localeCompare(q.ten, 'vi', { numeric: true }); });
    delete x.demBai;
  });
  ds.sort(function (x, y) { return x.mon.localeCompare(y.mon, 'vi') || x.ten.localeCompare(y.ten, 'vi'); });
  var daHoc = duaKhoCuaLop_(lop, nganHangHs_({ lop: lop, lops: [lop] })).length;
  return { lop: lop, daHoc: daHoc, ds: ds };
}

/** Chọn câu cho 1 ván. chuong '' = các chương lớp đã học; 'chương' = cả chương; 'chương¦bài' = đúng 1 bài. */
function duaDe_(token, lop, chuong, soCau) {
  var a = gvAuth_(token);
  lop = ddLopCuaGv_(a, lop);
  chuong = String(chuong || '');
  var p = chuong.split('¦'), ch = p[0], bai = p[1] || '', khoi = cmKhoiLop_(lop);
  var bank = ch
    ? duaKhoCuaLop_(lop, nganHang_()).filter(function (c) { return String(c.Chuong) === ch && (!bai || duaTenBai_(khoi, c.Bai) === bai); })
    : duaKhoCuaLop_(lop, nganHangHs_({ lop: lop, lops: [lop] }));
  if (bank.length < 5) throw new Error('Phần này mới có ' + bank.length + ' câu trả lời nhanh (cần ít nhất 5). Chọn phần khác nhé.');
  var cau = chonCau_(bank, '', soCau || 40, Math.random).map(function (c) {
    return { MaCau: String(c.MaCau), Loai: c.Loai, De: c.De, LuaChon: c.LuaChon || '', DapAn: String(c.DapAn), Anh: c.Anh || '' };
  });
  var hsLop = ddHsLop_(lop), ten = {};
  try { ten = ddTenHienThi_(hsLop, ddTenGoi_()); } catch (e) { }
  var ds = hsLop.map(function (h) { return { ma: h.ma, ten: ten[h.ma] || ddSoDuoi_(h.hoTen) }; });
  return { gv: a.ten, lop: lop, nhan: bai || ch || 'Các chương đã học', cau: cau, ds: ds };
}

/** Thủ thành một người chơi: câu trả lời nhanh trong các chương em đã học. */
function thanhDe_(token) {
  var hs = auth_(token);
  var bank = nganHangHs_(hs).filter(duaHopLe_);
  if (bank.length < 5) throw new Error('Lớp em chưa có đủ câu hỏi nhanh để chơi (cần ít nhất 5).');
  var cau = chonCau_(bank, '', 5000, Math.random).map(function (c) {
    return { MaCau: String(c.MaCau), Loai: c.Loai, De: c.De, LuaChon: c.LuaChon || '', DapAn: String(c.DapAn), Anh: c.Anh || '' };
  });
  return { nhan: 'Thủ thành', cau: cau };
}

/** Học sinh vào phòng: kiểm vé đăng nhập, lấy tên + linh vật. */
function duaHs_(token) {
  var hs = auth_(token), lv = '';
  try { lv = modLinhVatCongKhai_(hs.ma) || ''; } catch (e) { }
  var ten = '';
  try { ten = ddTenHienThi_(ddHsLop_(hs.lop), ddTenGoi_())[hs.ma] || ''; } catch (e) { }
  return { ma: hs.ma, ten: ten || ddSoDuoi_(hs.hoTen), lops: hs.lops && hs.lops.length ? hs.lops : [hs.lop], linhVat: lv };
}

/**
 * Lưu kết quả 1 ván: mỗi em = 1 lượt luyện (EXP trong trần ngày, câu trả lời lướt không tính), top 3 được điểm lớp.
 * ds: [{ ma, hang, giay, tl: [[maCau, traLoi, diem, ms]] }] đã xếp theo hạng.
 */
function duaLuu_(token, phong, ds) {
  var a = gvAuth_(token);
  var lop = ddLopCuaGv_(a, phong.lop);
  var cfg = docCauHinh_(), hn = homNay_(), nguong = (soCH_(cfg, 'GIAY_LUOT_CAU') || 2) * 1000, ra = { em: 0, exp: 0, thuong: [] };
  ds.forEach(function (x) {
    var hs = timHs_(x.ma);
    if (!hs || !x.tl.length) return;
    var maLuot = 'LDX' + phong.id + '-' + x.ma;
    if (luotCuaHs_(x.ma).some(function (l) { return String(l.maLuot) === maLuot; })) return;
    var diem = 0, diemExp = 0, luot = 0, tro = phong.kieu === 'ruong' ? 'Rương vàng' : 'Đua xe';
    x.tl.forEach(function (t) { diem += t[2]; if (t[3] < nguong) luot++; else diemExp += t[2]; });
    var daCo = luotCuaHs_(x.ma).filter(function (l) { return l.thoiGian.slice(0, 10) === hn; }).reduce(function (s, l) { return s + l.exp; }, 0);
    /* đua xe thi nhanh: chỉ xét lướt theo từng câu (ở trên), không áp mốc giây trung bình của luyện đề – kẻo em về đích sớm bị 0 EXP */
    var exp = luot * 2 > x.tl.length ? 0 : tinhExpLuot_(diemExp, x.tl.length, Math.max(x.giay, x.tl.length * soCH_(cfg, 'GIAY_TOI_THIEU_MOI_CAU')), daCo, typeof nuocRutCfg_ === 'function' ? nuocRutCfg_(cfg, x.ma, hn) : cfg).exp;
    themDong_(TAB.LUOT, [[maLuot, x.ma, gioNay_(), tro + ' · ' + phong.chuong, x.tl.length, Math.round(diem * 100) / 100, x.giay, exp,
      JSON.stringify(x.tl.map(function (t) { return [t[0], t[1], t[2]]; }))]]);
    capNhatExpSauLuot_(hs, exp, hn, cfg);
    if (typeof ttSauLuot_ === 'function') try { ttSauLuot_(hs); } catch (e) { Logger.log('ttSauLuot_: ' + e.message); }
    ra.em++; ra.exp += exp;
  });
  if (phong.cong) {
    ds.filter(function (x) { return x.tl.some(function (t) { return t[2] > 0; }); }).slice(0, DUA_THUONG.length).forEach(function (x, i) {
      try { gvCong(token, lop, [x.ma], '', DUA_THUONG[i], (phong.kieu === 'ruong' ? 'Rương vàng' : 'Đua xe') + ' – hạng ' + (i + 1)); ra.thuong.push({ ma: x.ma, diem: DUA_THUONG[i] }); }
      catch (e) { Logger.log('đua xe cộng điểm: ' + e.message); }
    });
  }
  return ra;
}
