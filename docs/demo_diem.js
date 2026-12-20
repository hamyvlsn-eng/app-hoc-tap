(function () {
  var ten = ['An Khang', 'Bảo Châu', 'Minh Đức', 'Gia Hân', 'Hải Long', 'Quốc Huy', 'Thu Hà', 'Khánh Linh', 'Đức Mạnh', 'Nhật Nam', 'Bảo Ngọc', 'Thanh Phong', 'Minh Quân', 'Diệu Linh', 'Tuấn Sơn', 'Thảo Vy', 'Anh Tú', 'Ngọc Anh', 'Hoàng Việt', 'Mai Xuân', 'Gia Bảo', 'Phương Chi', 'Đăng Khoa', 'Lan Hương'];
  var lv = ['dragon', 'phoenix', 'cat', 'wolf', 'hero', 'sage', 'tree', 'star'];
  var diem = [12, 7, 0, 5, -2, 9, 3, 15, 1, -1, 6, 4, 8, 2, 0, 11, 5, -3, 7, 3, 10, 4, 1, 6];
  var ds = [{ ma: 'HS0001', ten: 'Văn A', linhVat: 'dragon', cap: 4, diem: 12 }];
  var i;
  for (i = 0; i < ten.length; i++) ds.push({ ma: 'HS' + (100 + i), ten: ten[i], linhVat: i % 7 === 3 ? '' : lv[(i + 3) % 12], cap: (i * 3) % 10, diem: diem[i] });
  ds.sort(function (a, b) { return a.ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').localeCompare(b.ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '')); });
  var moi = [{ maLan: 'L1', diem: 2, ten: 'Phát biểu', icon: '🙋', ghiChu: 'Trả lời đúng câu lực ma sát', thoiGian: '2026-11-19 19:05:00' },
    { maLan: 'L2', diem: -1, ten: 'Vào muộn', icon: '⏰', ghiChu: '', thoiGian: '2026-11-19 19:10:00' }];
  var he = { tuan: 1, thang: 2.5, tong: 7 };
  function hang() { var t = ds.map(function (x) { return x.diem; }), me = ds.filter(function (x) { return x.ma === 'HS0001'; })[0].diem; return 1 + t.filter(function (x) { return x > me; }).length; }
  var cu = window.DEMO_CALL;
  window.DEMO_CALL = function (fn, a) {
    if (fn === 'modDiemLop') {
      var ky = a[1] || 'tuan', k = he[ky] || 1;
      var r = ds.map(function (x) { return { ma: x.ma, ten: x.ten, linhVat: x.linhVat, cap: x.cap, diem: Math.round(x.diem * k) }; });
      r = r.slice(0, -2).concat(r.slice(-2).map(function (x) { return { an: true, ma: '', ten: x.ten, diem: 0, cap: 0, linhVat: '', chuoi: 0, nhan: 'Chưa đăng nhập' }; }));
      return Promise.resolve({ ky: ky, lop: 'Lớp mẫu', tongLop: r.reduce(function (s, x) { return s + x.diem; }, 0), ds: r });
    }
    if (fn === 'modLoiNhanDaXem') { window.LN_DEMO_XEM = 1; return Promise.resolve({ ok: true }); }
    if (fn === 'modDiemDaXem') { moi = []; return Promise.resolve({ ok: true }); }
    if (fn === 'layDuLieu') {
      return cu(fn, a).then(function (d) {
        var me = ds.filter(function (x) { return x.ma === 'HS0001'; })[0].diem;
        d.mod = d.mod || {};
        if (!window.LN_DEMO_XEM) d.mod.LoiNhan = { ds: [{ ma: 'N1', noiDung: 'Bài quiz vừa rồi con làm đạt 20%, 8/10 câu còn lại chưa làm, con để ý tìm vị trí mạng khỏe hơn để tham gia quiz cùng với lớp nhé.', gv: 'Hà My', ngay: '2026-12-14', nguon: 'quiz' }] };
        d.mod.Diem = { tuan: me, thang: Math.round(me * 2.5), tong: Math.round(me * 7), hang: hang(), siSo: ds.length, moi: moi.slice(), lops: ['Lớp mẫu'],
          ganDay: [{ diem: 2, ten: 'Chat Zoom', icon: '💬', ghiChu: 'Chat Zoom: trả lời đúng 3 câu hỏi', ngay: '2026-12-12', lop: 'Lớp mẫu', zoom: true },
            { diem: 1, ten: 'Phát biểu', icon: '🙋', ghiChu: '', ngay: '2026-12-12', lop: 'Lớp mẫu' },
            { diem: 1, ten: 'Hoàn thành BTVN', icon: '✅', ghiChu: '', ngay: '2026-12-09', lop: 'Lớp mẫu' },
            { diem: -1, ten: 'Vào muộn', icon: '⏰', ghiChu: '', ngay: '2026-12-09', lop: 'Lớp mẫu' },
            { diem: 2, ten: 'Làm bài tốt', icon: '⭐', ghiChu: 'Bài kiểm tra 15 phút', ngay: '2026-12-05', lop: 'Lớp mẫu' },
            { diem: 1, ten: 'Giúp bạn', icon: '🤝', ghiChu: '', ngay: '2026-12-02', lop: 'Lớp mẫu' }] };
        d.mod.LinhVat = d.mod.LinhVat || { linhVat: 'dragon' };
        return d;
      });
    }
    return cu(fn, a);
  };
})();
