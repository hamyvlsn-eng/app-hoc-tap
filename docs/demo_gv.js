/* Demo trang giáo viên (không phát hành). Mật khẩu demo: gv123456 */
(function () {
  var cu = window.DEMO_CALL;
  var LOAI = [
    { ma: 'PB', ten: 'Phát biểu', icon: '🙋', diem: 1 }, { ma: 'BT', ten: 'Làm bài tốt', icon: '⭐', diem: 2 },
    { ma: 'GB', ten: 'Giúp bạn', icon: '🤝', diem: 1 }, { ma: 'CH', ten: 'Câu hỏi hay', icon: '💡', diem: 1 },
    { ma: 'BV', ten: 'Hoàn thành BTVN', icon: '✅', diem: 1 }, { ma: 'MT', ten: 'Mất tập trung', icon: '💤', diem: -1 },
    { ma: 'DT', ten: 'Dùng điện thoại', icon: '📵', diem: -1 }, { ma: 'VM', ten: 'Vào muộn', icon: '⏰', diem: -1 }
  ];
  var LV = ['dragon', 'phoenix', 'cat', 'wolf', 'hero', 'sage', 'tree', 'star'];
  var TEN = ['Nguyễn Văn An', 'Trần Minh Anh', 'Lê Quốc Bảo', 'Phạm Gia Hân', 'Đỗ Khánh Linh', 'Vũ Đức Minh', 'Hoàng Thảo Nhi', 'Ngô Bảo Châu', 'Bùi Tuấn Kiệt', 'Đặng Thu Hà', 'Lý Hải Đăng', 'Phan Mai Phương'];
  var HS = { 'Lớp mẫu': [], 'Lớp 12A': [] };
  TEN.forEach(function (t, i) {
    var l = i < 9 ? 'Lớp mẫu' : 'Lớp 12A';
    HS[l].push({ ma: 'HS' + (100 + i), hoTen: t, ten: t.split(' ').slice(-2).join(' '), linhVat: i % 4 === 3 ? '' : LV[i % LV.length], cap: 1 + (i * 3) % 9, diem: { tuan: (i * 3) % 7, thang: i * 5, tong: i * 11 } });
  });
  var LOG = [], SEQ = 1, DA = {};
  function bd(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim(); }
  function kiem(tk) { if (String(tk).indexOf('GV:') !== 0) throw new Error('Phiên đăng nhập giáo viên hết hạn.'); }
  function dsLop(lop, ky) {
    var l = HS[lop]; if (!l) throw new Error('Không có quyền với lớp này.');
    var ds = l.map(function (h) { return { ma: h.ma, ten: h.ten, linhVat: h.linhVat, cap: h.cap, diem: h.diem[ky], chuoi: [3, 0, 12, 100, 0, 45, 1, 7, 0, 2, 31, 0][TEN.indexOf(h.hoTen)] || 0 }; });
    var t = 0; ds.forEach(function (x) { t += x.diem; });
    return { ky: ky, lop: lop, tongLop: t, ds: ds };
  }
  function tim(ma) { var r = null; Object.keys(HS).forEach(function (k) { HS[k].forEach(function (h) { if (h.ma === ma) r = h; }); }); return r; }
  function cong(lop, ds, d) {
    ds.forEach(function (ma) { var h = tim(ma); if (h) { h.diem.tuan += d; h.diem.thang += d; h.diem.tong += d; } });
  }
  function docZoom(nd) {
    var m = {}, dong = String(nd).split(/\r?\n/), i, ten, p;
    for (i = 0; i < dong.length; i++) {
      p = dong[i].match(/From\s+(.+?)\s+to\s+/i);
      if (p) { m[p[1].trim()] = (m[p[1].trim()] || 0) + 1; continue; }
      p = dong[i].match(/From\s+(.+?)\s*:\s*\S/);
      if (p) m[p[1].trim()] = (m[p[1].trim()] || 0) + 1;
    }
    return m;
  }
  function xuLy(fn, a) {
    if (fn === 'gvDangNhap') {
      if (String(a[1]) !== 'gv123456') throw new Error('Sai tên hoặc mật khẩu giáo viên.');
      return { token: 'GV:' + a[0] + '.demo', ten: a[0], lop: ['Lớp mẫu', 'Lớp 12A'] };
    }
    if (fn.indexOf('gv') !== 0) return undefined;
    kiem(a[0]);
    if (fn === 'gvLop') { var r = dsLop(a[1], a[2] || 'tuan'); r.loai = LOAI; try { r.then(function (o) { (o.ds || []).slice(-2).forEach(function (x) { x.chuaVao = true; }); }); } catch (e) { } return r; }
    if (fn === 'gvCong') {
      var lop = a[1], ds = a[2], ml = a[3], dg = a[4], loai = null, i;
      LOAI.forEach(function (x) { if (x.ma === ml) loai = x; });
      if (dg === '' || dg == null) dg = loai ? loai.diem : 0;
      if (ds.length === 1 && ds[0] === '*LOP*') ds = HS[lop].map(function (h) { return h.ma; });
      cong(lop, ds, dg);
      var ml2 = 'L' + (SEQ++), en = ds.length === 1 ? tim(ds[0]).ten : '';
      LOG.unshift({ maLan: ml2, lop: lop, ds: ds, dg: dg, xoa: false, thoiGian: '19/11 ' + new Date().toTimeString().slice(0, 5), giaoVien: 'Thầy Giáo', nguon: 'tay', ten: loai ? loai.ten : (a[5] || 'Điểm tuỳ ý'), icon: loai ? loai.icon : '⭐', soEm: ds.length, tenEm: en });
      return { maLan: ml2, so: ds.length };
    }
    if (fn === 'gvGuiTin') return { so: a[2][0] === '*LOP*' ? HS[a[1]].length : a[2].length };
    if (fn === 'gvHoanTac') {
      var ok = false;
      LOG.forEach(function (x) { if (x.maLan === a[1] && !x.xoa) { x.xoa = true; cong(x.lop, x.ds, -x.dg); ok = true; } });
      return { ok: ok };
    }
    if (fn === 'gvLichSu') {
      return LOG.filter(function (x) { return !x.xoa && x.lop === a[1]; }).slice(0, 30).map(function (x) {
        return { maLan: x.maLan, thoiGian: x.thoiGian, giaoVien: x.giaoVien, nguon: x.nguon, ten: x.ten, icon: x.icon, diem: x.dg, soEm: x.soEm, tenEm: x.tenEm, dsDiem: x.tenEm ? null : [1, 3, -1, 4], dsEm: x.tenEm ? [x.tenEm] : ['Minh Anh', 'Gia Bảo', 'Thu Hà', 'Quốc Huy'].slice(0, Math.min(4, x.soEm || 4)), ghiChu: x.ghiChu || '' };
      });
    }
    if (fn === 'gvZoomDoc') {
      var lop2 = a[1], m = docZoom(a[2]), ma = 'B' + String(a[2]).length + '_' + lop2, out = [];
      Object.keys(m).forEach(function (t) {
        if (/^(thầy|cô|gv)\b/i.test(t)) return;
        var hs = null, cg = '', tt = bd(t);
        HS[lop2].forEach(function (h) { var n = bd(h.hoTen), n2 = bd(h.ten); if (!hs && (tt === n || tt.indexOf(n2) >= 0)) { hs = h; cg = 'ten'; } });
        out.push({ tenZoom: t, soTin: m[t], soBo: m[t] > 3 ? 1 : 0, ma: hs ? hs.ma : '', tenHs: hs ? hs.hoTen : '', diem: Math.min(5, m[t]), cachGhep: cg });
      });
      var lenh = []; String(a[2]).split('\n').forEach(function (ln) { var m = /^\s*([+-]\d{1,2})\s+(.+)$/.exec(ln); if (m) lenh.push({ goc: ln.trim(), ten: m[2], ma: '', tenHs: '', diem: Number(m[1]), lyDo: '' }); });
      out.forEach(function (x) { if (x.soTin >= 6) { x.noiNhieu = true; lenh.push({ tuDong: true, goc: x.tenZoom + ': ' + x.soTin + ' tin không liên quan bài (TB lớp 2, ngưỡng 4)', ten: x.tenZoom, ma: x.ma, tenHs: x.tenHs, diem: -1, lyDo: 'Không tập trung trong giờ' }); } });
      var gy = a[3] || {}, bu = [{ ngay: '2026-12-08', thu: 2, buoi: 2, coZoom: false }, { ngay: '2026-12-01', thu: 2, buoi: 1, coZoom: true }];
      var chon = gy.ngayNhac ? { n: gy.ngayNhac, t: 'nhac' } : gy.ngayFile ? { n: gy.ngayFile >= '2026-12-08' ? '2026-12-08' : '2026-12-01', t: 'file' } : { n: '2026-12-08', t: 'chua' };
      return { maBam: ma, daNhap: !!DA[ma], dong: out, lenh: lenh, dsHs: HS[lop2].map(function (h) { return { ma: h.ma, ten: h.hoTen }; }), buoi: bu, ngayChon: chon.n, theo: chon.t, homNay: '2026-12-13' };
    }
    if (fn === 'gvCapNhatNgay') {
      var ds3 = HS[a[1]].map(function (h) { return h.ma; });
      cong(a[1], ds3, 1);
      LOG.unshift({ maLan: 'T' + (SEQ++), lop: a[1], ds: ds3, dg: 1, xoa: false, thoiGian: '19/11 ' + new Date().toTimeString().slice(0, 5), giaoVien: 'Tự động', nguon: 'tudong', ten: 'Có mặt', icon: '✅', soEm: ds3.length, tenEm: '' });
      return { moi: ds3.length, go: 0, loi: [], luc: '' };
    }
    if (fn === 'gvQuizDoc') {
      var lopQ = a[1], dq = a[2] || [], maQ = 'Q' + JSON.stringify(dq).length + '_' + lopQ, daQ = {};
      var outQ = dq.map(function (x) {
        var hs = null, tt = bd(x.ten);
        HS[lopQ].forEach(function (h) { var n = bd(h.hoTen), n2 = bd(h.ten); if (!hs && !daQ[h.ma] && (tt === n || tt === n2 || n.indexOf(tt) >= 0 && tt.indexOf(' ') > 0)) hs = h; });
        if (hs) daQ[hs.ma] = 1;
        return { ten: x.ten, diem: x.diem, toiDa: x.toiDa || 0, ma: hs ? hs.ma : '', tenHs: hs ? hs.hoTen : '', cachGhep: hs ? 'ten' : '' };
      });
      return { maBam: maQ, daNhap: !!DA[maQ], dong: outQ, dsHs: HS[lopQ].map(function (h) { return { ma: h.ma, ten: h.hoTen }; }), buoi: [{ ngay: '2026-12-08', thu: 2, buoi: 2 }, { ngay: '2026-12-01', thu: 2, buoi: 1 }], ngayChon: '2026-12-08', theo: 'moi', homNay: '2026-12-13', diemToiDa: 5 };
    }
    if (fn === 'gvQuizGhi') {
      if (DA[a[2]]) throw new Error('Bảng kết quả quiz này đã được cộng điểm rồi.');
      DA[a[2]] = 1;
      a[3].forEach(function (x) {
        cong(a[1], [x.ma], x.diem);
        LOG.unshift({ maLan: 'Q' + (SEQ++), lop: a[1], ds: [x.ma], dg: x.diem, xoa: false, thoiGian: '19/11 ' + new Date().toTimeString().slice(0, 5), giaoVien: 'Thầy Giáo', nguon: 'quiz', ten: 'Quiz trên lớp', icon: '🎯', soEm: 1, tenEm: [x.ten] });
      });
      return { ok: true, so: a[3].length };
    }
    if (fn === 'gvZoomGhi') {
      if (DA[a[2]]) throw new Error('File chat này đã được cộng điểm rồi.');
      DA[a[2]] = 1;
      a[3].forEach(function (x) {
        cong(a[1], [x.ma], x.diem);
        LOG.unshift({ maLan: 'L' + (SEQ++), lop: a[1], ds: [x.ma], dg: x.diem, xoa: false, thoiGian: '19/11 ' + new Date().toTimeString().slice(0, 5), giaoVien: 'Thầy Giáo', nguon: 'zoom', ten: 'Chat Zoom', icon: '💬', soEm: 1, tenEm: tim(x.ma).ten });
      });
      return { ok: true, so: a[3].length };
    }
    return undefined;
  }
  window.DEMO_CALL = function (fn, a) {
    a = a || [];
    if (fn === 'gvDangNhap' || fn.indexOf('gv') === 0) {
      return new Promise(function (res, rej) {
        setTimeout(function () {
          try { var r = xuLy(fn, a); if (r === undefined) return cu(fn, a).then(res, rej); res(JSON.parse(JSON.stringify(r))); } catch (e) { rej(e); }
        }, 150);
      });
    }
    return cu(fn, a);
  };
})();
