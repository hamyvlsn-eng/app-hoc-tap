/* Demo mô-đun D (không phát hành): kiểu câu mới trong luyện đề + giả lập kho đề giáo viên. Nạp sau demo.js. */
(function () {
  var D = window.DEMO, TEN = 'Kiểu câu mới';
  var moi = [
    { maCau: 'DM-DS1-1', loai: 'DS1', de: 'Vận tốc là đại lượng vectơ.', luaChon: [], dapAn: 'Đ', loiGiai: 'Vận tốc có độ lớn, phương và chiều.' },
    { maCau: 'DM-DS1-2', loai: 'DS1', de: 'Vật chuyển động thẳng đều thì gia tốc khác 0.', luaChon: [], dapAn: 'S', loiGiai: 'Chuyển động thẳng đều có gia tốc bằng 0.' },
    { maCau: 'DM-GH-1', loai: 'GHEP', de: 'Nối đại lượng với đơn vị trong hệ SI', luaChon: { trai: ['Lực', 'Công', 'Công suất', 'Áp suất'], phai: ['N', 'J', 'W', 'Pa'] }, dapAn: '["N","J","W","Pa"]' },
    { maCau: 'DM-GH-2', loai: 'GHEP', de: 'Nối kí hiệu với đại lượng', luaChon: { trai: ['v', 'a', 'T'], phai: ['Vận tốc', 'Gia tốc', 'Chu kì'] }, dapAn: '["Vận tốc","Gia tốc","Chu kì"]' },
    { maCau: 'DM-DI-1', loai: 'DIEN', de: 'Đơn vị của lực là ___, của công là ___.', luaChon: { tu: ['N', 'J', 'W', 'kg'] }, dapAn: 'N|J' },
    { maCau: 'DM-DI-2', loai: 'DIEN', de: 'Vật rơi tự do chỉ chịu tác dụng của ___ và có gia tốc ___ ở mọi nơi trên Trái Đất.', luaChon: { tu: ['trọng lực', 'g', 'lực cản', 'khác nhau'] }, dapAn: 'trọng lực|g' },
    { maCau: 'DM-SX-1', loai: 'SAPXEP', de: 'Sắp xếp các bước đo gia tốc rơi tự do', luaChon: ['Lắp dụng cụ', 'Thả vật', 'Đọc thời gian', 'Tính g'], dapAn: '["Lắp dụng cụ","Thả vật","Đọc thời gian","Tính g"]' },
    { maCau: 'DM-SX-2', loai: 'SAPXEP', de: 'Sắp xếp các bước giải bài toán chuyển động', luaChon: ['Đọc đề', 'Chọn hệ quy chiếu', 'Viết phương trình', 'Tính và kiểm tra đơn vị', 'Kết luận'], dapAn: '["Đọc đề","Chọn hệ quy chiếu","Viết phương trình","Tính và kiểm tra đơn vị","Kết luận"]' },
    { maCau: 'DM-TN-1', loai: 'TN', de: 'Đơn vị của lực là', luaChon: ['kg', 'N', 'J', 'W'], dapAn: 'B', loiGiai: 'Lực đo bằng niutơn (N).' },
    { maCau: 'DM-TLN-1', loai: 'TLN', de: 'Một vật rơi tự do 2 s, g = 10 m/s². Quãng đường vật rơi là bao nhiêu mét? Đơn vị: m. Làm tròn tới hàng đơn vị.', luaChon: [], dapAn: '20', loiGiai: 's = gt²/2 = 20 m.' }
  ];
  moi.forEach(function (c) { c.chuong = TEN; c.anh = []; if (!c.loiGiai) c.loiGiai = ''; });
  D.bank = D.bank.concat(moi);
  D.du.chuong = D.du.chuong.concat([{ ten: TEN, soCau: moi.length }]);

  function tron(n) { var p = [], i; for (i = 0; i < n; i++) p.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
  function dang(p) { return p.every(function (v, i) { return v === i; }); }
  function key() { return Math.random().toString(36).slice(2, 12); }

  var cu = window.DEMO_CALL, gan = [], dem = 0;
  var MAU = [
    { Loai: 'TN', De: 'Đơn vị của lực là?', LuaChon: '["kg","N","J","W"]', DapAn: 'B', LoiGiai: '', Anh: '', dong: 1 },
    { Loai: 'DS1', De: 'Vận tốc là đại lượng vectơ.', LuaChon: '[]', DapAn: 'Đ', LoiGiai: '', Anh: '', dong: 7 },
    { Loai: 'GHEP', De: 'Nối đại lượng với đơn vị', LuaChon: '{"trai":["Lực","Công","Công suất"],"phai":["N","J","W"]}', DapAn: '["N","J","W"]', LoiGiai: '', Anh: '', dong: 9 },
    { Loai: 'DIEN', De: 'Đơn vị của lực là ___, của công là ___.', LuaChon: '{"tu":["N","J","W","kg"]}', DapAn: 'N|J', LoiGiai: '', Anh: '', dong: 14 },
    { Loai: 'SAPXEP', De: 'Sắp xếp các bước đo gia tốc rơi tự do', LuaChon: '["Lắp dụng cụ","Thả vật","Đọc thời gian","Tính g"]', DapAn: '["Lắp dụng cụ","Thả vật","Đọc thời gian","Tính g"]', LoiGiai: 'Thứ tự đo: lắp, thả, đo thời gian, tính.', Anh: '', dong: 16 }
  ];

  window.DEMO_CALL = function (fn, a) {
    var kq;
    /* avatar & vàng (demo) */
    if (/^modAv/.test(fn)) {
      var AVD = window.__avDemo = window.__avDemo || { vang: 200, hom: 12, tran: 50, tang: 200, co: [], mac: {}, tuan: ['muNoel', 'kinhSao', 'longDen', 'phaoHoa', 'nTet'], hetTuan: new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10),
        gia: { muLen: ['mu', 't', 60], luoiTrai: ['mu', 't', 70], noHong: ['mu', 't', 80], muCoi: ['mu', 't', 90], taiTho: ['mu', 'h', 350], muPhuThuy: ['mu', 'h', 450], vuongMien: ['mu', 'k', 0], muNoel: ['mu', 'w', 400], muCaoBoi: ['mu', 't', 120], muThamTu: ['mu', 't', 140], muHiepSi: ['mu', 'h', 500], trumCam: ['mu', 't', 160], trumDau: ['mu', 't', 160], trumHeo: ['mu', 'h', 350], trumEch: ['mu', 'h', 350], trumVoi: ['mu', 'h', 400], kinhLup: ['tay', 't', 90], mayAnh: ['tay', 't', 130], dayThung: ['tay', 't', 100], khienSao: ['tay', 'h', 300], noBuom: ['co', 't', 60], khanYem: ['co', 't', 80], khoacNgan: ['co', 't', 150], kinhTron: ['kinh', 't', 60], kinhRam: ['kinh', 't', 100], kinhTim: ['kinh', 'h', 300], kinhSao: ['kinh', 'w', 350], traSua: ['tay', 't', 120], dua: ['tay', 'h', 400], longDen: ['tay', 'w', 300], aoChoang: ['canh', 't', 150], canhBuom: ['canh', 'h', 500], lapLanh: ['hu', 't', 150], phaoHoa: ['hu', 'w', 500], notNhac: ['hu', 'k', 0], nSan: ['nen', 'k', 0], nBien: ['nen', 't', 120], nVuTru: ['nen', 'h', 600], nTet: ['nen', 'w', 400] } };
      if (fn === 'modAvMua') { if (AVD.co.indexOf(a[1]) < 0) { if (AVD.vang < AVD.gia[a[1]][2]) return Promise.reject(new Error('Em còn thiếu vàng.')); AVD.vang -= AVD.gia[a[1]][2]; AVD.co.push(a[1]); } }
      if (fn === 'modAvLuu') { AVD.mac = a[1]; return Promise.resolve({ mac: a[1] }); }
      if (fn === 'modAvNhieu') { var avo = {}, avm = [{ nen: 'nSan', ds: ['pet', 'luoiTrai', 'traSua'] }, { nen: 'nVuTru', ds: ['aoChoang', 'pet', 'kinhRam'] }, { nen: 'nTet', ds: ['canhBuom', 'pet', 'vuongMien', 'lapLanh'] }, null]; a[1].forEach(function (m, i) { if (avm[i % 4]) avo[m] = avm[i % 4]; }); return Promise.resolve(avo); }
      return Promise.resolve(JSON.parse(JSON.stringify(AVD)));
    }
    /* thách đấu (demo) */
    if (fn === 'modThuThachHoSo') return Promise.resolve({ ma: a[1], ten: 'Bảo Châu', lop: 'Lớp mẫu', cap: 3, exp: 820, chuoi: 4, soHuyHieu: 3, tongHuyHieu: 7, laToi: a[1] === 'HS0001', coVuConLai: 3, daCoVuHomNay: false,
      cungLop: true, tdDang: '', tdMa: '', tdExp: 25, canhBaoTd: a[1] === 'HS0003' ? 'Bạn này đã 9 ngày không vào app, có thể lâu mới thấy lời thách đấu.' : '' });
    if (fn === 'modHtDs') return Promise.resolve({ chuaDoc: 2, ds: [
      { tieuDe: '🗡️ Thu Hà đã tấn công em!', noiDung: 'Em bị −20 EXP. Làm đủ 2 đề mỗi ngày để nhận Khiên tự vệ hoặc Kiếm phản công nhé!', luc: '2026-12-22 16:40', moi: true },
      { tieuDe: '⭐ Cô Hà My cộng điểm', noiDung: '+2 Phát biểu · Buổi học Thứ 3, 22/12', luc: '2026-12-22 15:10', moi: true },
      { tieuDe: '⚔️ Gia Bảo thách đấu em!', noiDung: 'Vào tab Luyện đề để nhận lời.', luc: '2026-12-21 20:05', moi: false }] });
    if (fn === 'modHtDaDoc') return Promise.resolve({ ok: true });
    if (fn === 'modKkChon') return Promise.resolve({ ok: true, vat: a[1] });
    if (fn === 'modKkDsBan') return Promise.resolve([{ ma: 'HS0002', ten: 'Nguyễn Gia Bảo' }, { ma: 'HS0003', ten: 'Trần Thu Hà' }]);
    if (fn === 'modKkTanCong') return Promise.resolve({ kq: 'trung', exp: 20, ten: 'Gia Bảo' });
    if (fn === 'modKkDaXem') return Promise.resolve({ ok: true });
    if (fn === 'modTdTao') return Promise.resolve({ ma: 'TD00000001' });
    if (fn === 'layDe' && /^@td:/.test(a[1] || '')) return window.DEMO_CALL('layDe', [a[0], '']).then(function (de) { de.chuong = '⚔️ Thách đấu với Bảo Châu [TD00000001]'; return de; });
    if (fn === 'modTdTuChoi' || fn === 'modTdTreu' || fn === 'modTdDaXem') return Promise.resolve({ ok: true });
    if (fn === 'layDuLieu') return cu(fn, a).then(function (d) {
      d.mod = d.mod || {};
      d.mod.HopThu = { chuaDoc: 2 };
      d.mod.KiemKhien = { soDe: 2, can: 2, moChon: true, vat: '', kiem: false, khien: false, exp: 20,
        biMoi: [{ ten: 'Thu Hà', kq: 'trung', exp: 20, luc: '2026-12-22 09:15' }], lichSu: [{ bi: true, ten: 'Thu Hà', kq: 'trung', exp: 20, luc: '2026-12-22 09:15' }, { bi: false, ten: 'Gia Bảo', kq: 'chan', exp: 0, luc: '2026-12-21 19:02' }] };
      d.mod.ThachDau = { expThang: 25, expTuChoi: 10, han: 3, mau: ['Bạn sợ sao B-)', 'Không dám nhận lời à 😏', 'Hẹn bạn trận sau nha 😎'], treu: [],
        nhan: [{ ma: 'TD1', ban: 'Gia Bảo', laTu: false, tt: 'cho', soCau: 10, ngay: '2026-12-15 08:00' }],
        nhap: [], cho: [{ ma: 'TD2', ban: 'Thu Hà', laTu: true, tt: 'cho', soCau: 10, toi: 8, ngay: '2026-12-14 20:00' }],
        xong: [{ ma: 'TD3', ban: 'Quốc Huy', laTu: true, tt: 'xong', soCau: 10, toi: 9, banDung: 7, kq: 'thang', thuong: 25, ngay: '2026-12-13 19:00' },
          { ma: 'TD4', ban: 'Minh Anh', laTu: true, tt: 'tuchoi', soCau: 10, thuong: 10, daTreu: false, ngay: '2026-12-12 19:00' }] };
      return d;
    });
    if (fn === 'layDe' && a[1] === TEN) {
      var ds = moi.slice();
      D.cur = ds.map(function (c) {
        var o = JSON.parse(JSON.stringify(c)), p, lc = o.luaChon;
        o._k = key();
        if (c.loai === 'GHEP') { do { p = tron(lc.phai.length); } while (dang(p)); o._p = p; o._pv = p.map(function (i) { return lc.phai[i]; }); }
        if (c.loai === 'SAPXEP') { do { p = tron(lc.length); } while (dang(p)); o._p = p; o._pv = p.map(function (i) { return lc[i]; }); }
        if (c.loai === 'DIEN') o._pv = lc.tu.slice().sort(function () { return Math.random() - .5; });
        return o;
      });
      return new Promise(function (res) {
        setTimeout(function () {
          res({ maLuot: 'demo' + Date.now(), chuong: TEN, cau: D.cur.map(function (c) {
            var o = { maCau: c.maCau, loai: c.loai, de: c.de, luaChon: c.luaChon, anh: [] };
            if (c.loai === 'GHEP') { o.luaChon = { trai: c.luaChon.trai, phai: c._pv }; o.k = c._k; }
            if (c.loai === 'SAPXEP') { o.luaChon = c._pv; o.k = c._k; }
            if (c.loai === 'DIEN') o.luaChon = { tu: c._pv };
            return o;
          }) });
        }, 250);
      });
    }
    if (fn === 'nopBai' && D.cur && D.cur[0] && D.cur[0]._k) {
      var tl = a[2] || {};
      kq = D.cur.map(function (c) {
        var t = String(tl[c.maCau] || ''), d = 0, x = /^([0-9a-z]{6,20}):(.*)$/.exec(t), n, i;
        if (c.loai === 'TN' || c.loai === 'DS1') d = t.toUpperCase() === c.dapAn ? 1 : 0;
        else if (c.loai === 'TLN') d = t !== '' && Number(t.replace(',', '.')) === Number(c.dapAn) ? 1 : 0;
        else if (c.loai === 'DIEN') { var w = t.split('|'), da = c.dapAn.split('|'); da.forEach(function (z, j) { if (z && (w[j] || '').trim().toLowerCase() === z.toLowerCase()) d += 1 / da.length; }); }
        else if (c.loai === 'GHEP' && x) {
          n = c.luaChon.trai.length;
          x[2].split(',').forEach(function (cp) { var m = /^(\d+)-(\d+)$/.exec(cp); if (m && c._p[Number(m[2])] === Number(m[1])) d += 1 / n; });
        } else if (c.loai === 'SAPXEP' && x) {
          n = c.luaChon.length; var ds2 = x[2].split(',');
          for (i = 0; i < n; i++) if (ds2[i] !== undefined && c._p[Number(ds2[i])] === i) d += 1 / n;
        }
        return { maCau: c.maCau, diem: Math.round(d * 1000) / 1000, dapAn: c.dapAn, loiGiai: c.loiGiai, traLoi: t };
      });
      var s = kq.reduce(function (z, k) { return z + k.diem; }, 0), exp = Math.min(Math.max(0, D.du.expToiDaNgay - D.du.expHomNay), Math.round(s * 2));
      D.du.expHomNay += exp; D.du.exp.tong += exp; D.du.exp.expLuyen += exp;
      D.cur = null;
      return new Promise(function (res) { setTimeout(function () { res({ soCau: kq.length, soDung: Math.round(s * 100) / 100, exp: exp, lyDo: exp ? '' : 'Đã đủ EXP luyện đề hôm nay', ketQua: kq, tongExp: D.du.exp.tong, cap: D.du.cap.cap, lenCap: false }); }, 250); });
    }
    if (fn === 'gvDeDoc') {
      var chu = String(a[1] || '');
      return new Promise(function (res) {
        setTimeout(function () {
          var loi = /LOI/.test(chu) ? [{ dong: 20, lyDo: 'Câu [DS1] cần "=> Đ" hoặc "=> S" ở cuối. (giả lập)' }] : [];
          var cc = chu.replace(/\s/g, '') ? JSON.parse(JSON.stringify(MAU)) : [];
          res({ cau: cc, loi: loi, trung: cc.map(function (c, i) { return i === 0 ? { loai: 'trung', ma: 'Q0101', giong: 96, de: 'Đơn vị của khối lượng riêng là' } : i === 1 ? { loai: 'dang', ma: 'Q0102', giong: 88, de: 'Vật 2 kg có thể tích 0,001 m³…' } : null; }) });
        }, 250);
      });
    }
    if (fn === 'gvDeLuu') {
      return new Promise(function (res) {
        setTimeout(function () {
          (a[1] || []).forEach(function (c) { dem++; gan.unshift({ maCau: 'Q' + ('0000' + dem).slice(-4), chuong: a[2], doKho: a[3], loai: c.Loai, de: c.De, nguon: 'Thầy A', bat: true }); });
          res({ them: (a[1] || []).length, bo: 0 });
        }, 250);
      });
    }
    /* v0.9 kho đề KHTN (giả lập) */
    if (fn === 'gvKhoCay') {
      var c8 = { 'Vật lý': [{ chuong: 'Mở đầu', bai: ['Bài 1. Sử dụng một số hoá chất, thiết bị cơ bản trong phòng thí nghiệm'] }, { chuong: 'Chương III. Khối lượng riêng và áp suất', bai: ['Bài 13. Khối lượng riêng', 'Bài 14. Thực hành xác định khối lượng riêng', 'Bài 15. Áp suất trên một bề mặt', 'Bài 16. Áp suất chất lỏng. Áp suất khí quyển', 'Bài 17. Lực đẩy Archimedes'] }],
        'Hoá học': [{ chuong: 'Chương II. Một số hợp chất thông dụng', bai: ['Bài 8. Acid', 'Bài 9. Base. Thang pH', 'Bài 10. Oxide', 'Bài 11. Muối', 'Bài 12. Phân bón hoá học'] }], 'Sinh học': [{ chuong: 'Chương VII. Sinh học cơ thể người', bai: ['Bài 30. Khái quát về cơ thể người'] }] };
      return Promise.resolve({ cay: { 6: c8, 7: c8, 8: c8, 9: c8 }, dem: { '8|Vật lý|Chương III. Khối lượng riêng và áp suất': 3, '8|Vật lý|Chương III. Khối lượng riêng và áp suất|Bài 13. Khối lượng riêng': 2 } });
    }
    var KHO = window.__kho = window.__kho || [
      { maCau: 'Q0101', lop: '8', mon: 'Vật lý', chuong: 'Chương III. Khối lượng riêng và áp suất', bai: 'Bài 13. Khối lượng riêng', loai: 'TN', de: 'Đơn vị của khối lượng riêng là', luaChon: ['N/m²', 'kg/m³', 'kg', 'm³'], dapAn: 'B', loiGiai: '', bat: true },
      { maCau: 'Q0102', lop: '8', mon: 'Vật lý', chuong: 'Chương III. Khối lượng riêng và áp suất', bai: 'Bài 13. Khối lượng riêng', loai: 'TLN', de: 'Vật 2 kg có thể tích 0,001 m³. Khối lượng riêng bằng bao nhiêu kg/m³?', luaChon: [], dapAn: '2000', loiGiai: 'D = m/V = 2000 kg/m³', bat: true },
      { maCau: 'Q0103', lop: '8', mon: 'Vật lý', chuong: 'Chương III. Khối lượng riêng và áp suất', bai: 'Bài 17. Lực đẩy Archimedes', loai: 'DS', de: 'Về lực đẩy Archimedes:', luaChon: ['Hướng lên trên', 'Phụ thuộc khối lượng vật', 'Bằng trọng lượng phần chất lỏng bị chiếm chỗ', 'Vật chìm thì bằng 0'], dapAn: 'ĐSĐS', loiGiai: '', bat: true }];
    var BO = window.__bo = window.__bo || [];
    if (fn === 'gvCauTheoChuong') {
      return Promise.resolve({ lop: a[1], mon: a[2], chuong: a[3], cau: KHO.filter(function (c) { return c.lop === a[1] && c.mon === a[2]; }).map(function (c) { var o = JSON.parse(JSON.stringify(c)); o.bat = c.bat !== false; o.baiGoiY = ''; return o; }) });
    }
    if (fn === 'gvDeNgauNhien') {
      var nn = [], dkk = [1, 1, 2, 3, 1, 1, 4, 1, 2, 1];
      for (var q = 0; q < (a[4] ? 1 : a[2]); q++) { var g = JSON.parse(JSON.stringify(KHO[q % KHO.length])); g.maCau = 'QN' + (a[4] ? Date.now() % 1000 : q); g.doKho = a[4] ? a[4].doKho : dkk[q % 10]; g.bat = true; nn.push(g); }
      return new Promise(function (res) { setTimeout(function () { res(a[4] ? { cau: nn[0] } : { ds: nn, bao: a[3] === 'khoidong' ? [] : ['Cần 4 câu Khá, kho chỉ có 1 → đã bù 3 câu Vừa. (giả lập)'], chia: [], tong: 40 }); }, 200); });
    }
    if (fn === 'gvDeDoiPhanLoai') { var t = a[2] || {}; KHO.forEach(function (c) { if (c.maCau === a[1]) { c.lop = t.lop; c.mon = t.mon; c.chuong = t.chuong; c.bai = t.bai || ''; } }); return Promise.resolve({ ok: true, cau: KHO.filter(function (c) { return c.maCau === a[1]; })[0] }); }
    var KN = window.__kn = window.__kn || [
      { maCau: 'Q0101', ma: 'K1', ten: 'Nguyễn Văn An', lop: '8ONL3', lyDo: ['Đáp án sai'], ghiChu: 'Con nghĩ đáp án là A', luc: '2026-12-15 10:20', tt: 'cho', traLoi: 'A', diem: 0 },
      { maCau: 'Q0101', ma: 'K2', ten: 'Trần Bảo Ngọc', lop: '8ONL3', lyDo: ['Đáp án sai', 'Đề bài sai hoặc thiếu dữ kiện'], ghiChu: '', luc: '2026-12-15 10:31', tt: 'cho' },
      { maCau: 'Q0103', ma: 'K3', ten: 'Lê Minh Khang', lop: '8ONL1', lyDo: ['Không đúng lớp / chương em học'], ghiChu: 'Bài này lớp con chưa học', luc: '2026-12-14 19:02', tt: 'cho' }];
    if (fn === 'gvKhieuNaiDs') {
      var xem = a[1] === 'xong' ? 'xong' : 'cho', nh = {}, th = [];
      KN.forEach(function (k) { if (k.tt !== xem) return; if (!nh[k.maCau]) { nh[k.maCau] = { cau: KHO.filter(function (c) { return c.maCau === k.maCau; })[0], khieuNai: [], lyDo: {} }; th.push(k.maCau); }
        nh[k.maCau].khieuNai.push(k); k.lyDo.forEach(function (l) { nh[k.maCau].lyDo[l] = (nh[k.maCau].lyDo[l] || 0) + 1; }); });
      return Promise.resolve({ ds: th.map(function (m) { var o = nh[m]; o.cau = JSON.parse(JSON.stringify(o.cau)); o.cau.bat = o.cau.bat !== false; return o; }), soCho: KN.filter(function (k) { return k.tt === 'cho'; }).length });
    }
    if (fn === 'gvKhieuNaiXuLy') { var so = 0; KN.forEach(function (k) { if (k.maCau === a[1] && k.tt === 'cho') { k.tt = 'xong'; k.ketQua = a[2]; k.giaoVien = 'Thầy Giáo'; so++; } }); return so ? Promise.resolve({ so: so, nhan: so }) : Promise.reject(new Error('Câu này không còn khiếu nại đang chờ.')); }
    if (fn === 'modKhieuNai') return Promise.resolve({ ok: true });
    if (fn === 'modInDe') return Promise.resolve({ ten: 'x', lop: 'Lớp mẫu', conLai: 4, cau: KHO.slice(0, Number(a[2]) || 10).map(function (c) { return { loai: c.loai, de: c.de, luaChon: c.luaChon || [], anh: c.anh || '' }; }) });
    if (fn === 'gvDeTat' && /^Q01/.test(a[1])) { KHO.forEach(function (c) { if (c.maCau === a[1]) c.bat = a[2] === true; }); return Promise.resolve({ ok: true, bat: a[2] === true }); }
    if (fn === 'gvKhoTim') {
      var l = a[1] || {}, tu = String(l.tuKhoa || '').toLowerCase();
      var ds = KHO.filter(function (c) { return (!l.lop || c.lop === l.lop) && (!l.mon || c.mon === l.mon) && (!l.chuong || c.chuong === l.chuong) && (!l.bai || c.bai === l.bai) && (!l.loai || c.loai === l.loai) && (!tu || (c.de + c.luaChon.join(' ')).toLowerCase().indexOf(tu) >= 0); });
      return Promise.resolve({ tong: ds.length, trang: 0, ds: ds });
    }
    if (fn === 'gvBoDeLuu') { var ma = 'BD' + ('00' + (BO.length + 1)).slice(-3); BO.unshift({ ma: ma, ten: a[1], lop: a[2], mon: a[3], ds: a[4], soCau: a[4].length, giaoVien: 'Thầy A', taoLuc: '2026-12-02 20:00:00', nguon: 'Chọn từ kho' }); return Promise.resolve({ ma: ma, so: a[4].length }); }
    if (fn === 'gvBoDeDs') return Promise.resolve(BO);
    if (fn === 'gvBoDeDoiTen') { BO.forEach(function (x) { if (x.ma === a[1]) x.ten = a[2]; }); return Promise.resolve({ ok: true, ten: a[2] }); }
    var GIAO = window.__giao = window.__giao || [];
    if (fn === 'gvGiaoDeDs') return Promise.resolve({ lop: ['Lớp mẫu', 'Lý 8ONL3'], ds: GIAO.slice().reverse() });
    if (fn === 'gvGiaoDe') { var bo1 = BO.filter(function (x) { return x.ma === a[1]; })[0] || { ten: 'Bộ đề' }, mg = 'GD' + ('00' + (GIAO.length + 1)).slice(-3);
      GIAO.push({ ma: mg, maBoDe: a[1], ten: bo1.ten, lop: a[2], han: a[3], soLan: a[4], tron: a[5], soEm: 12, daLam: 5, tb: 7.4, hetHan: false }); return Promise.resolve({ ma: mg, lop: a[2] }); }
    if (fn === 'gvGiaoDeKq') { var g1 = GIAO.filter(function (x) { return x.ma === a[1]; })[0];
      return Promise.resolve({ ma: g1.ma, ten: g1.ten, lop: g1.lop, han: g1.han, soLan: g1.soLan, em: [
        { ma: 'HS1', ten: 'Nguyễn Minh Anh', lop: 'Lớp mẫu', soLanLam: 2, diemCao: 9, lanCuoi: '2026-12-14 20:15:00' },
        { ma: 'HS2', ten: 'Trần Gia Bảo', lop: 'Lớp mẫu', soLanLam: 1, diemCao: 6.5, lanCuoi: '2026-12-14 19:02:00' },
        { ma: 'HS3', ten: 'Lê Thu Hà', lop: 'Lớp mẫu', soLanLam: 0, diemCao: null, lanCuoi: '' }] }); }
    if (fn === 'gvGiaoDeThu') { window.__giao = GIAO.filter(function (x) { return x.ma !== a[1]; }); return Promise.resolve({ ok: true }); }
    if (fn === 'gvDoKhoTuDong') return Promise.resolve({ toiThieu: 10, tat: false, du: 14, chua: 37, dem: { 1: 5, 2: 4, 3: 3, 4: 1, 5: 1 }, kq: a[1] ? { doi: 3, xet: 14 } : null });
    if (fn === 'gvTongQuan') return Promise.resolve({ ten: 'Hà My', homNay: '2026-12-27', dauTuan: '2026-12-21',
      lop: [{ lop: 'Lớp mẫu', siSo: 9, daVao: 7, luyenTuan: 5, expTB: 640, chuY: 3, voCho: 2 }, { lop: 'Lớp 12A', siSo: 3, daVao: 3, luyenTuan: 1, expTB: 410, chuY: 1, voCho: 0 }],
      chuY: [{ ma: 'HS100', hoTen: 'Nguyễn Văn An', lop: 'Lớp mẫu', vaoCuoi: '2026-12-20', ly: ['7 ngày chưa luyện đề', 'Vắng 1 buổi'] }, { ma: 'HS103', hoTen: 'Phạm Gia Hân', lop: 'Lớp mẫu', vaoCuoi: '2026-12-26', ly: ['Rời bài 4 lần trong 7 ngày'] }, { ma: 'HS107', hoTen: 'Ngô Bảo Châu', lop: 'Lớp mẫu', vaoCuoi: '', ly: ['BTVN dưới 50%', 'Vở thiếu 2 buổi'] }, { ma: 'HS110', hoTen: 'Lý Hải Đăng', lop: 'Lớp 12A', vaoCuoi: '2026-12-22', ly: ['4 ngày chưa luyện đề'] }],
      soChuY: 4, top: [{ ma: 'HS101', hoTen: 'Trần Minh Anh', lop: 'Lớp mẫu', exp: 180, luot: 9 }, { ma: 'HS105', hoTen: 'Vũ Đức Minh', lop: 'Lớp mẫu', exp: 150, luot: 7 }, { ma: 'HS102', hoTen: 'Lê Quốc Bảo', lop: 'Lớp mẫu', exp: 95, luot: 4 }],
      tuan: { luot: 34, thachDau: 6, hsLuyen: 6, siSo: 12 }, viec: { khieuNai: 2, voCho: 2 } });
    if (fn === 'gvHoSoHs') return Promise.resolve({ ma: a[1], hoTen: 'Nguyễn Văn An', lops: ['Lớp mẫu'], vaoCuoi: '2026-12-20',
      exp: { tong: 1240, cap: 4, thang: 281, chuoi: 3, luyenCuoi: '2026-12-20', hocTap: 600, luyen: 420, diemLop: 220, taTu: 0 },
      hoc: [{ lop: 'Lớp mẫu', tt: { soBuoi: 4, coMat: 3, muon: 0, vang: 1, btvnTB: 75, vo: { dayDu: 2, sachDep: 1, thieu: 1, chuaNop: 0 }, tdTongKet: 'Nói chuyện nhiều: 1 lần', exp: { tong: 135 } },
        dd: [{ n: 1, ngay: '7', v: 'x' }, { n: 2, ngay: '14', v: 'x' }, { n: 3, ngay: '21', v: 'v' }, { n: 4, ngay: '26', v: 'x' }],
        vo: [{ n: 1, ngay: '2', v: 'Đầy đủ' }, { n: 2, ngay: '9', v: 'Đầy đủ, Vở sạch chữ đẹp' }, { n: 3, ngay: '16', v: 'Thiếu' }, { n: 4, ngay: '23', v: 'Đầy đủ (app)' }],
        btvn: [{ n: 1, pt: 100, nx: '' }, { n: 2, pt: 50, nx: 'Thiếu bài 3' }], kt15: [{ n: 1, d: 7.5, nx: 'Khá' }], kt50: [] }],
      nop: [{ lop: 'Lớp mẫu', ngay: '2026-12-26', loai: 'vo', tt: 'cho', tiLe: '', luc: '2026-12-26 21:10:00' }],
      luyen: { tong: 23, tuan: 2, roi7: 1, ds: [{ luc: '2026-12-20 20:15:00', de: 'Chương V. Ánh sáng', soCau: 10, soDung: 8, exp: 25, roi: 0, giay: 540 }, { luc: '2026-12-19 21:02:00', de: 'Luyện đề 10 câu', soCau: 10, soDung: 4.5, exp: 10, roi: 1, giay: 300 }] },
      thachDau: { tong: { thang: 3, thua: 2, hoa: 0 }, ds: [{ luc: '2026-12-22 19:00:00', ban: 'Trần Minh Anh', laTu: true, tt: 'xong', kq: 'thang', toi: 8, ban2: 6.5 }] }, taTu: null, canhBao: ['Vắng 1 buổi'] });
    if (fn === 'gvExp') return Promise.resolve({ lop: a[1] && a[1] !== '*' ? a[1] : 'Lớp mẫu', tatCa: false, cacLop: ['Lớp mẫu', 'Lớp 12A'], capNhat: '14/12 17:00',
      ds: ['Nguyễn Minh Anh', 'Trần Gia Bảo', 'Lê Thu Hà', 'Phạm Quốc Huy', 'Đỗ Bảo Châu'].map(function (t, i) { return { ma: 'HS' + i, hoTen: t, lop: 'Lớp mẫu', cap: 5 - i, tong: 900 - i * 150, thang: 200 - i * 40, hocTap: 500 - i * 80, luyen: 300 - i * 60, diemLop: 100 - i * 10, chuoi: [12, 3, 0, 1, 0][i], luyenCuoi: '2026-12-14' }; }) });
    if (fn === 'tbKhoa' || /^(mod|gv)Tb[A-Z]/.test(fn)) return Promise.resolve({ ok: true, co: false, so: 1, pub: '' });
    if (fn === 'gvThuThachLop') return Promise.resolve({ coThuThach: true, lop: a[1] || 'Lớp mẫu', ten: 'Thử thách tháng 12: cả lớp cùng luyện đề', thang: '2026-12', moTa: 'Mỗi lớp một mục tiêu riêng: trung bình 60 câu đúng mỗi bạn.', thuongExp: 50, mucTieu: 300, moiEm: 60, siSo: 5, tienDo: 172, xong: false,
      em: [{ ten: 'Nguyễn Minh Anh', dung: 74, pt: 123 }, { ten: 'Trần Gia Bảo', dung: 52, pt: 87 }, { ten: 'Lê Thu Hà', dung: 31, pt: 52 }, { ten: 'Phạm Quốc Huy', dung: 15, pt: 25 }, { ten: 'Đỗ Bảo Châu', dung: 0, pt: 0 }] });
    if (fn === 'gvTaiAnhDe') return Promise.resolve({ url: 'data:image/jpeg;base64,' + a[2 - 1] });
    if (fn === 'gvBoDeXem') { var b = BO.filter(function (x) { return x.ma === a[1]; })[0]; return Promise.resolve({ ma: b.ma, ten: b.ten, cau: KHO.filter(function (c) { return b.ds.indexOf(c.maCau) >= 0; }) }); }
    if (fn === 'gvBoDeXoa') { window.__bo = BO.filter(function (x) { return x.ma !== a[1]; }); return Promise.resolve({ ok: true }); }
    if (fn === 'gvDeDocxXml' || fn === 'gvDeDocx') return Promise.resolve({ chu: MD_MAU_VD, baoCao: { tong: 7, TN: 1, DS: 1, DS1: 1, TLN: 1, boQuaTuLuan: 1, coHinh: ['Câu 3'], thieuDapAn: [], tenFile: a[2] } });
    if (fn === 'gvVaoMoi') return Promise.resolve({ ds: window.__vm = window.__vm || [{ id: 'V1', ma: 'HS0009', hoTen: 'Nguyễn Minh Du', ten: 'Minh Du', lop: 'Hoá Sinh 7ONL1', luc: '2026-12-15 13:05:00' }, { id: 'V2', ma: 'HS0010', hoTen: 'Trần Bảo Ngọc', ten: 'Bảo Ngọc', lop: 'Hoá Sinh 7ONL1', luc: '2026-12-15 12:40:00' }] });
    if (fn === 'gvVaoMoiChao' || fn === 'gvVaoMoiAn') return Promise.resolve({ ok: true });
    if (fn === 'gvNhacViec') return Promise.resolve({ thang: '2026-12', kt: ['Lớp mẫu'], coLich: true, linkSo: 'https://jobs.vatlysieunham.edu.vn/#so-web', viec: [
      { khoa: 'Hoá Sinh 7ONL1|zoom|2026-12-07', lop: 'Lớp mẫu', loai: 'zoom', ngay: '2026-12-07', thu: 1, ca: 'toi', buoi: 2 },
      { khoa: 'Hoá Sinh 7ONL1|btvn|2026-12-07', lop: 'Hoá Sinh 7ONL1', loai: 'btvn', ngay: '2026-12-07', thu: 1, ca: 'toi', buoi: 2 },
      { khoa: 'Lý 9ONL3|btvn|2026-12-07', lop: 'Lý 9ONL3', loai: 'btvn', ngay: '2026-12-07', thu: 1, ca: 'toi', buoi: 2 }],
      vo: [{ khoa: 'Lớp mẫu|vo|2026-12-14', lop: 'Lớp mẫu', loai: 'vo', ngay: '2026-12-14', thu: 1, ca: 'toi', buoi: 3, co: 0, mat: 5, sheet: 'https://docs.google.com/spreadsheets/' }, { khoa: 'Lớp mẫu|vo|2026-12-01', lop: 'Lớp mẫu', loai: 'vo', ngay: '2026-12-01', thu: 2, ca: 'toi', buoi: 1, co: 2, mat: 5, sheet: 'https://docs.google.com/spreadsheets/' }] });
    if (fn === 'gvNhacBo') return Promise.resolve({ ok: true });
    if (fn === 'gvDeLayCau') {
      var cq = KHO.filter(function (x) { return x.maCau === a[1]; })[0];
      if (!cq) return Promise.reject(new Error('Không thấy câu ' + a[1] + ' (bản xem thử chỉ có câu trong kho mẫu).'));
      return Promise.resolve({ maCau: cq.maCau, chu: mdCauSangMau(cq), doKho: cq.doKho || 2, chuong: cq.chuong, bai: cq.bai, lop: cq.lop, mon: cq.mon, nguon: 'Hà My', bat: true, sua: true, cau: cq });
    }
    if (fn === 'gvDeSuaCau') {
      var cs = KHO.filter(function (x) { return x.maCau === a[1]; })[0], m1 = /^\[\w+\]\s*(.*)$/m.exec(a[2] || '');
      if (cs) { if (m1) cs.de = m1[1].replace(/\s*=>.*$/, ''); Object.assign(cs, { doKho: a[3].doKho, chuong: a[3].chuong, bai: a[3].bai, lop: a[3].lop, mon: a[3].mon }); }
      return new Promise(function (res) { setTimeout(function () { res({ ok: true, cau: cs }); }, 250); });
    }
    if (fn === 'gvDeGanDay') {
      return Promise.resolve({ ds: gan.slice(0, 30), chuong: [{ ten: 'Khí lí tưởng', soCau: 28 }, { ten: TEN, soCau: moi.length }] });
    }
    if (fn === 'gvDeTat') {
      gan.forEach(function (c) { if (c.maCau === a[1]) c.bat = a[2] === true; });
      return Promise.resolve({ ok: true, bat: a[2] === true });
    }
    return cu(fn, a);
  };
})();

/* Demo quà theo cấp (mod_zzzzqua.js) */
(function () {
  var cu = window.DEMO_CALL, gio = '2027-01-12 20:15:00';
  var MOC = [
    { cap: 2, ma: 'avatar', ten: 'Nền Sân trường', mo: 'Phông nền Sân trường cho linh vật của em. Chỉ có ở quà này, cửa hàng không bán.', do: ['nSan'] },
    { cap: 3, ma: 've', ten: '1 vé pass BTVN', mo: 'Được nộp muộn tới trước buổi học sau nữa mà không bị trừ điểm.', ve: 1 },
    { cap: 4, ma: 'hiem', ten: 'Đồ hiếm + hiệu ứng', mo: 'Vương miện và hiệu ứng Nốt nhạc cho linh vật của em. Chỉ có ở quà này, cửa hàng không bán.', do: ['vuongMien', 'notNhac'] },
    { cap: 5, ma: 'trasua', ten: '1 cốc trà sữa', mo: 'Cô/thầy gửi 35.000đ để em tự chọn quán em thích.', hienVat: true, tien: 35000 },
    { cap: 7, ma: 'sach', ten: 'Sách "Vào đời thông minh"', mo: 'Sách của trung tâm, thầy Trần Quang Quý viết. Gửi bưu điện về nhà em.', hienVat: true },
    { cap: 9, ma: 'quato', ten: 'Quà to gửi về nhà', mo: 'Cô sẽ công bố sau.', hienVat: true }];
  var Q = { cap: Number((location.search.match(/qcap=(\d+)/) || [])[1] || 4), nhan: {}, gui: {}, dung: [] };
  if (/qnhan=1/.test(location.search)) { Q.nhan = { 2: gio, 3: gio }; }
  var hoc = /qhoc=1/.test(location.search);
  function kq() {
    var con = (Q.nhan[3] ? 1 : 0) - Q.dung.length;
    return Promise.resolve({ cap: Q.cap, tong: 100 * Q.cap * Q.cap + 120, homNay: '2027-01-13', hoTen: 'Bảo Châu', lich: [{ lop: 'Lý 8ONL1', cuoi: '2027-01-12', thu: 2, khoa: '12:00', homNayHoc: hoc, cauKhoa: 'Hôm nay em có buổi học: từ 12 giờ vé pass bị khoá, ngày mai mở lại.' }],
      moc: MOC.map(function (m) { return Object.assign({}, m, { nhan: Q.nhan[m.cap] || '', gui: Q.gui[m.cap] || '' }); }), ve: { con: Math.max(0, con), dung: Q.dung } });
  }
  window.DEMO_CALL = function (fn, a) {
    if (fn === 'modQuaXem') return kq();
    if (fn === 'modQuaNhan') { var qm = MOC.filter(function (m) { return m.cap === Number(a[1]); })[0], avd = window.__avDemo; if (qm && qm.do && avd) qm.do.forEach(function (i) { if (avd.co.indexOf(i) < 0) avd.co.push(i); }); Q.nhan[a[1]] = Q.nhan[a[1]] || gio; return kq(); }
    if (fn === 'modQuaDungVe') { if (hoc) return Promise.reject(new Error('Hôm nay em có buổi học: từ 12 giờ vé pass bị khoá, ngày mai mở lại.')); Q.dung.push({ lop: a[1], buoi: '2027-01-12', luc: gio }); return kq(); }
    if (fn === 'gvQuaDs' || fn === 'gvQuaGui') {
      if (fn === 'gvQuaGui') Q.gui[a[2]] = a[3] ? gio : '';
      return Promise.resolve({ tatCa: true, qua: [{ ma: 'HS0001', hoTen: 'Nguyễn Bảo Châu', lop: 'Lý 8ONL1', cap: 5, ten: '1 cốc trà sữa', tien: 35000, luc: gio, gui: Q.gui[5] || '', gv: Q.gui[5] ? 'Cô My' : '' },
        { ma: 'HS0002', hoTen: 'Trần Minh Anh', lop: 'Hoá Sinh 7ONL3', cap: 7, ten: 'Sách "Vào đời thông minh"', tien: 0, luc: '2027-01-10 19:02:00', gui: '', gv: '' }],
        ve: [{ ma: 'HS0003', hoTen: 'Lê Gia Huy', lop: 'Lý 8ONL1', buoi: '2027-01-12', luc: '2027-01-13 21:40:00' }] });
    }
    return cu(fn, a);
  };
})();

/* Thông báo cập nhật (mod_zzzzcapnhat.js) */
(function () {
  var cu = window.DEMO_CALL; if (!cu) return;
  var ds = [{ id: 'C1', tieuDe: '👹 Chú Thuật Sư sắp mở!', noiDung: 'Đạt 700 EXP tháng 12 để mở khoá ngày 1/1.', lops: [], gui: '2026-12-28 08:00', daGui: '2026-12-28 08:00', so: 212, gv: 'Hà My' }];
  window.DEMO_CALL = function (fn, a) {
    if (fn === 'gvCnDs' || fn === 'gvCnThem' || fn === 'gvCnHuy') {
      if (fn === 'gvCnThem') { var t = a[1]; ds.push({ id: 'C' + (ds.length + 1), tieuDe: t.tieuDe, noiDung: t.noiDung, lops: t.lops, gui: t.gui || '2026-12-28 16:30', daGui: t.gui ? '' : '2026-12-28 16:30', so: t.gui ? 0 : 212, gv: 'Hà My' }); }
      if (fn === 'gvCnHuy') ds = ds.filter(function (x) { return x.id !== a[1]; });
      return Promise.resolve({ ds: ds.slice().reverse(), lops: ['Lý 7ONL2', 'Lý 8ONL1', 'Hoá Sinh 8ONL3'], tatCa: true, bayGio: '2026-12-28 16:30' });
    }
    if (fn === 'modCnDaXem') return Promise.resolve({ ok: true });
    return cu(fn, a);
  };
})();
