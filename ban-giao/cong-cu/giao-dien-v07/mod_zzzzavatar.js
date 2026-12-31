/* ---------- Avatar & Vàng (tiền tố av-) — chỉ bản beta. Máy chủ: avatar.mjs + ModAvatar.gs. Ảnh: anh/av/*.webp ----------
   Một màn "Chỉnh sửa giao diện" (linh vật + tủ đồ + cửa hàng chung một chỗ, cô chốt 27/12) mở từ nút cạnh Đổi linh vật ở tab Tôi, linh vật ở đó mặc luôn đồ đang dùng; ảnh nhỏ thay linh vật ở Xếp hạng và ô lớp.
   Chạm món đồ = chỉ di chuyển; xoay + phóng to = nút xanh góc phải khung (cô chốt 27/12/2026). */
var AV_MO = true;   /* lên chính thức 1.23.0 (31/12/2026) */
var AV = (function () {
  var ANH = 'anh/av/', V = '.webp?v=1';
  /* [mã, tên, loại, rộng gợi ý % khung] */
  var DO = [['muLen', 'Mũ len', 'mu', 30], ['luoiTrai', 'Mũ lưỡi trai', 'mu', 32], ['noHong', 'Nơ hồng', 'mu', 28], ['muCoi', 'Mũ cối', 'mu', 34], ['taiTho', 'Tai thỏ', 'mu', 30], ['muPhuThuy', 'Mũ phù thuỷ', 'mu', 36], ['vuongMien', 'Vương miện', 'mu', 28], ['muNoel', 'Mũ tuyết đầu năm', 'mu', 34],
    ['muCaoBoi', 'Mũ cao bồi', 'mu', 34], ['muThamTu', 'Mũ thám tử', 'mu', 34], ['muHiepSi', 'Mũ hiệp sĩ', 'mu', 36], ['trumCam', 'Mũ trùm quả cam', 'mu', 40], ['trumDau', 'Mũ trùm dâu tây', 'mu', 40], ['trumHeo', 'Mũ trùm heo hồng', 'mu', 40], ['trumEch', 'Mũ trùm ếch xanh', 'mu', 40], ['trumVoi', 'Mũ trùm voi con', 'mu', 50],
    ['kinhTron', 'Kính tròn', 'kinh', 26], ['kinhRam', 'Kính râm', 'kinh', 28], ['kinhTim', 'Kính trái tim', 'kinh', 28], ['kinhSao', 'Kính ngôi sao', 'kinh', 30], ['kinhBauDuc', 'Kính bầu dục', 'kinh', 28], ['kinhTrang', 'Kính gọng trắng', 'kinh', 28], ['kinhLucGiac', 'Kính lục giác', 'kinh', 28], ['kinhTronTim', 'Kính tròn tím', 'kinh', 28], ['kinhPhiCong', 'Kính phi công', 'kinh', 28], ['kinhVuong', 'Kính vuông đồi mồi', 'kinh', 28], ['kinhMeoHong', 'Kính mắt mèo hồng', 'kinh', 28], ['kinhMeoBao', 'Kính mắt mèo da báo', 'kinh', 28], ['kinhTheThao', 'Kính thể thao', 'kinh', 28],
    ['bongBay', 'Bóng bay', 'tay', 30], ['butChi', 'Bút chì khổng lồ', 'tay', 30], ['traSua', 'Trà sữa', 'tay', 24], ['kiemGo', 'Kiếm gỗ', 'tay', 32], ['dua', 'Đũa phép', 'tay', 30], ['longDen', 'Đèn lồng', 'tay', 28], ['kinhLup', 'Kính lúp', 'tay', 26], ['mayAnh', 'Máy ảnh', 'tay', 26], ['dayThung', 'Dây thừng cao bồi', 'tay', 30], ['khienSao', 'Khiên ngôi sao', 'tay', 28],
    ['noBuom', 'Nơ bướm chấm bi', 'co', 24], ['khanYem', 'Khăn yếm ca rô', 'co', 34], ['khoacNgan', 'Áo khoác thám tử', 'co', 44],
    ['canhBuom', 'Cánh bướm', 'canh', 82], ['canhThien', 'Cánh thiên thần', 'canh', 92], ['canhDoi', 'Cánh dơi', 'canh', 90], ['aoChoang', 'Áo choàng đỏ', 'canh', 60],
    ['lapLanh', 'Lấp lánh', 'hu', 96], ['timBay', 'Tim bay', 'hu', 90], ['notNhac', 'Nốt nhạc', 'hu', 92], ['lua', 'Vòng lửa xanh', 'hu', 96], ['phaoHoa', 'Pháo hoa năm mới', 'hu', 96],
    ['nTron', 'Trơn', 'nen', 0], ['nSan', 'Sân trường', 'nen', 0], ['nLop', 'Lớp học', 'nen', 0], ['nBien', 'Bãi biển', 'nen', 0], ['nDem', 'Đêm trăng', 'nen', 0], ['nVuTru', 'Vũ trụ', 'nen', 0], ['nTet', 'Đón năm mới', 'nen', 0]];
  var KT = {"kinhTron":[100,40.36],"kinhRam":[100,35.18],"kinhTim":[100,41.61],"kinhSao":[100,48.04],"muLen":[93.33,100.0],"luoiTrai":[100.0,76.46],"noHong":[100.0,87.5],"muCoi":[100.0,68.54],"taiTho":[100.0,83.37],"muPhuThuy":[100.0,75.0],"vuongMien":[100.0,72.71],"muNoel":[100.0,71.88],"bongBay":[61.88,100.0],"butChi":[86.25,100.0],"traSua":[61.67,100.0],"kiemGo":[85.42,100.0],"dua":[85.83,100.0],"longDen":[68.96,100.0],"kinhBauDuc":[100.0,19.79],"kinhMeoHong":[100.0,37.08],"kinhPhiCong":[100.0,38.96],"kinhTrang":[100.0,39.38],"kinhTheThao":[100.0,41.25],"kinhMeoBao":[100.0,35.0],"kinhLucGiac":[100.0,38.54],"kinhVuong":[100.0,41.46],"kinhTronTim":[100.0,41.88],"canhBuom":[100.0,84.58],"canhThien":[100.0,63.75],"canhDoi":[100.0,55.21],"aoChoang":[100.0,93.12],"muCaoBoi":[100.0,58.75],"muThamTu":[100.0,73.54],"muHiepSi":[85.83,100.0],"trumCam":[100.0,93.96],"trumDau":[100.0,93.12],"trumHeo":[100.0,90.62],"trumEch":[100.0,91.88],"trumVoi":[100.0,57.29],"kinhLup":[79.58,100.0],"mayAnh":[100.0,71.46],"dayThung":[90.83,100.0],"khienSao":[84.38,100.0],"noBuom":[100.0,48.96],"khanYem":[100.0,67.5],"khoacNgan":[100.0,60.42],"kinhBauDucN":[100,23.1],"kinhLucGiacN":[100,45.0],"kinhMeoBaoN":[100,40.95],"kinhMeoHongN":[100,43.33],"kinhPhiCongN":[100,45.71],"kinhRamN":[100,41.19],"kinhSaoN":[100,56.19],"kinhTheThaoN":[100,48.33],"kinhTimN":[100,48.81],"kinhTrangN":[100,46.19],"kinhTronN":[100,47.14],"kinhTronTimN":[100,49.05],"kinhVuongN":[100,48.57]};   /* khung ảnh từng món (cạnh dài = 100) */
  var DIEM = {"dragon":[[49.7,45.8,43.6,49.7,56.1,39.1,0],[43.1,34.4,45.8,43.1,44.9,41.1,0],[31.0,30.0,26,31.0,40.9,20,0],[44.2,25.2,41.8,44.2,35.7,37.5,0],[25.0,21.4,26,25.0,29.8,20,0],[40.3,35.7,26,40.3,45.9,20,0],[38.3,20.9,26,38.3,29.2,20,0],[71.5,23.1,26,71.5,31.2,20,0],[50.1,38.7,56.1,50.1,49.4,50.3,0],[52.4,23.5,26,52.4,31.8,20,0]],"phoenix":[[49.8,58.5,45.6,49.8,68.9,40.9,0],[50.3,47.1,39.9,50.3,56.3,35.8,0],[49.8,42.5,50.5,49.8,53.7,45.3,0],[29.9,30.4,26,29.9,40.1,20,0],[17.3,18.3,26,17.3,25.0,20,0],[50,31,24,47,40,18,0],[44.5,23.1,26,44.5,30.5,20,0],[47.1,21.3,26,47.1,28.6,20,0],[39.8,14.5,26,39.8,21.2,20,0],[49.9,22.9,26,49.9,29.9,20,0]],"cat":[[52.4,25.0,33.6,52.4,32.5,39.0,0],[30.0,62.0,27.1,30.3,75.0,31.2,-56],[35.6,30.6,39.0,35.6,40.3,45.2,0],[31.5,49.2,39.3,31.5,56.5,45.6,0],[40.1,25.6,43.6,40.1,34.7,50.6,0],[29.0,31.4,46.1,29.0,42.9,53.5,0],[31.2,36.8,41.2,31.2,46.9,47.8,0],[49.8,24.5,43.9,49.8,32.0,50.9,0],[47.8,22.0,42.1,47.8,30.7,48.9,0],[41.2,23.4,44.9,41.2,34.5,52.1,0]],"wolf":[[47.2,24.0,35.3,47.2,34.2,41.0,0],[27.3,31.5,32.0,27.3,40.0,37.2,0],[19.7,49.3,26,19.7,57.1,20,0],[25.4,19.0,26,25.4,26.3,20,0],[58.2,39.3,53.0,58.2,49.9,47.5,0],[22.4,36.6,26,22.4,44.0,20,0],[29.0,37.5,26,29.0,44.6,20,0],[40.6,26.7,45.9,40.6,36.3,41.1,0],[39.7,34.3,38.1,39.7,42.3,34.1,0],[44.0,21.3,26,44.0,28.8,20,0]],"hero":[[44.5,35.3,30.5,44.5,42.9,27.4,0],[51.4,30.0,33.5,51.4,38.2,30.0,0],[48.7,29.8,34.7,48.7,37.8,31.1,0],[40.1,24.0,36.9,40.1,33.3,33.0,0],[49.7,32.9,32.0,49.7,40.8,28.7,0],[50.4,22.4,35.0,50.4,31.0,31.3,0],[50.1,44.1,29.1,50.1,50.9,26.1,0],[50.7,25.8,27.7,50.7,33.0,24.8,0],[42.8,28.6,34.6,42.8,36.6,31.0,0],[49.0,22.4,39.4,49.0,31.0,35.3,0]],"sage":[[43,20,32,43,31,24,0],[49.6,22.4,28,49.6,38.8,24,0],[50.4,23.5,35.3,50.4,32.1,31.7,0],[50,46,28,50,55,22,0],[50,22,30,50,33,24,0],[49.4,34.1,35.6,49.4,42.3,31.9,0],[50.0,30.8,28,50.6,46.9,24,0],[48.2,30.2,28,48.2,39.2,24,0],[46.5,40.1,28.0,46.5,46.9,25.1,0],[50.5,24.0,28,50.5,40.1,24,0]],"tree":[[50,38,32,49.4,56.0,30.7,0],[50.0,33.2,28,50.3,48.7,28.8,0],[29,36,26,32.9,44.1,28.8,0],[50,13,34,46.5,61.9,25.0,0],[50,16,38,50.3,68.4,22,0],[50,16,38,50.0,65.9,28.8,0],[50,16,38,50,55,24,0],[50,16,38,46.4,63.8,23.1,0],[50,16,38,50,53,26,0],[50,16,38,51,53,24,0]],"star":[[66,42,30,62.7,54.8,42.9,-8],[50,38,32,49.1,53.0,36.4,0],[50,38,32,50.0,47.0,37.7,0],[48.9,35.7,34.1,48.9,44.6,30.5,0],[50.0,36.9,35.2,50.0,46.1,31.5,0],[70.1,64.7,25.2,70.1,72.4,22.6,0],[32.5,48.4,33.0,32.5,58.2,29.6,0],[36.7,28.3,18.2,36.7,33.7,16.3,0],[53.6,24.3,28,53.6,33.3,24,0],[49.5,50.4,37.7,49.5,61.7,33.8,0]]};   /* theo loài, theo mức: mũ x, đáy mũ y, rộng; mắt x, y, rộng kính, nghiêng (% khung linh vật) */
  /* mặt nhìn nghiêng (chỉ thấy 1 mắt): kính tự đổi sang ảnh nghiêng <mã>N. [mắt x, mắt y (% khung), rộng mắt kính, góc, quay phải] */
  var NGANG = {
    dragon: { 2: [34, 46, 14, 0], 4: [29.5, 37.8, 11, 0], 5: [42.5, 50.5, 16, 0], 6: [40, 37.3, 11, 0], 7: [67, 36.5, 11, 0, 1], 9: [52, 39, 11, 0] },
    phoenix: { 3: [33.3, 46, 13, 0], 4: [22.2, 34, 8, 0], 5: [49.5, 49.2, 8, 0], 6: [44, 39, 8.5, 0], 7: [46, 37, 8.5, 0], 8: [41.2, 31, 7.5, 0], 9: [48.7, 38, 8.5, 0] },
    wolf: { 2: [25, 58.5, 10.5, -10], 3: [30, 34.5, 11, 0], 5: [27.5, 49.2, 11, -4], 6: [32.3, 50, 9.5, -8], 9: [45.5, 36.5, 11, 16] }
  };
  function nghieng(b, id) { return M[id].loai === 'kinh' && NGANG[b.lv] && !(typeof lvaUrl_ === 'function' && lvaUrl_(b.lv, b.k)) ? NGANG[b.lv][b.k] : null; }
  function tenAnh(b, id) { return nghieng(b, id) ? id + 'N' : id; }
  var MAC_DINH = [50, 24, 34, 50, 34, 26, 0];
  /* hiệu ứng: [kiểu chuyển động, [[x, y, rộng, ảnh]…]] trong khung -50..50 */
  var HU = {
    lapLanh: ['lap', .45, [[-36, -30, 30, 'sao0'], [34, -36, 24, 'sao1'], [40, 8, 30, 'sao2'], [-42, 16, 22, 'sao1'], [22, 40, 22, 'sao0'], [-22, 42, 18, 'sao2']]],
    timBay: ['bay', .9, [[-34, -14, 24, 'tim0'], [32, -22, 17, 'tim0'], [38, 24, 22, 'tim0'], [-38, 30, 15, 'tim0']]],
    notNhac: ['lac', .7, [[-37, -16, 25, 'not0'], [33, -28, 20, 'not1'], [37, 20, 25, 'not2'], [-38, 26, 20, 'not3']]],
    lua: ['lua', .13, [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * Math.PI / 4; return [+(42 * Math.cos(a)).toFixed(1), +(42 * Math.sin(a)).toFixed(1), 19, 'lua0']; })],
    phaoHoa: ['no', .65, [[-28, -28, 38, 'no0'], [31, -22, 32, 'no1'], [-34, 20, 30, 'no2'], [34, 26, 34, 'no3']]]
  };
  var TRUOC = { aoChoang: 'aoTruoc' };   /* áo choàng: cả áo sau linh vật, vai + khuy + 2 vạt đè lên trước */
  var MU = { muLen: [1.08, 0, .88], luoiTrai: [1.25, -.07, .96], noHong: [.85, 0, .85], muCoi: [1.32, 0, .9], taiTho: [1.3, 0, .93], muPhuThuy: [1.55, 0, .86], vuongMien: [1.05, 0, .98], muNoel: [1.35, .11, .88],
    muCaoBoi: [1.6, 0, .78], muThamTu: [1.35, 0, .9], muHiepSi: [1.4, .03, .5], trumCam: [1.75, 0, .56], trumDau: [1.75, 0, .56], trumHeo: [1.75, 0, .54], trumEch: [1.75, 0, .54], trumVoi: [2.35, 0, .54] };
  var CO = { noBuom: [.75, .35], khanYem: [.95, .12], khoacNgan: [1.25, .16] };   /* đồ ở cổ: [rộng so với đầu, phần nằm trên cổ] */
  var CHO = [[78, 66], [22, 66], [86, 40], [14, 40], [62, 86], [38, 86]];
  var LOAI = [['lv', '🐾 Linh vật'], ['tuan', '🎁 Tuần này'], ['nen', 'Nền'], ['mu', 'Mũ'], ['kinh', 'Kính'], ['tay', 'Cầm tay'], ['co', 'Khăn & nơ'], ['canh', 'Cánh & áo'], ['hu', 'Hiệu ứng']], HIEM = { t: 'Thường', h: 'Hiếm', w: 'Tuần này', k: 'Thành tựu' };
  var THEO = { mu: 'dau', kinh: 'dau', tay: 'than', co: 'than', canh: 'than', hu: '' }, MAX = { tay: 6, hu: 2 };
  var M = {}; DO.forEach(function (a) { M[a[0]] = { id: a[0], ten: a[1], loai: a[2], w: a[3] }; });

  var A = null;          /* bộ đang chỉnh: { lv, k, nen, ds, vt } */
  var D = null, luc = 0; /* dữ liệu máy chủ (ví, đồ có, giá) */
  var U = { tab: 'lv', chon: null, ls: [], xem: null, doi: false, ban: false };

  /* em chọn dùng hình của một cấp đã qua (cô chốt 28/12): mac.hinh = { linh vật: cấp }. Cấp chưa đạt thì bỏ qua */
  function dang(lv, k, m) { var h = m && m.hinh && m.hinh[lv]; return typeof h === 'number' && h >= 0 && h < k ? Math.floor(h) : k; }
  function kThat() { return lvMuc(S.data.cap.cap); }
  function chuan(m) { m = m || {}; return { nen: M[m.nen] ? m.nen : 'nTron', ds: (m.ds || ['pet']).filter(function (i) { return i === 'pet' || M[i]; }), vt: m.vt || {} }; }
  function bo(lv, k, m) { var o = chuan(m), v = {}, src = o.vt[lv + k] || {}; Object.keys(src).forEach(function (i) { var p = src[i]; v[i] = { x: +p[0], y: +p[1], w: +p[2], r: +p[3], l: +p[4] < 0 ? -1 : 1 }; }); if (o.ds.indexOf('pet') < 0) o.ds.unshift('pet'); return { lv: lv, k: k, nen: o.nen, ds: o.ds, vt: v }; }
  function goiY(b, id) {
    var m = M[id], coAnh = typeof lvaUrl_ === 'function' && lvaUrl_(b.lv, b.k), a = !coAnh && DIEM[b.lv] ? DIEM[b.lv][b.k] : MAC_DINH, v = { x: 50, y: 50, w: m.w, r: 0, l: 1 }, k = KT[id] || [100, 60];
    if (m.loai === 'mu') { var t = MU[id] || [1, 0, .9], rong = a[2] * .8 * t[0]; v.w = rong * 100 / k[0]; v.x = 10 + a[0] * .8 + t[1] * rong; v.y = Math.max(14 + a[1] * .8 + (.5 - t[2]) * k[1] * v.w / 100, k[1] * v.w / 200 + 1); }
    var ng = nghieng(b, id);
    if (ng) { var g2 = ng[3] * Math.PI / 180, lui; v.w = ng[2] / .4; lui = .17 * v.w * (ng[4] ? -1 : 1); v.x = ng[0] + lui * Math.cos(g2); v.y = ng[1] + lui * Math.sin(g2); v.r = ng[3]; v.l = ng[4] ? -1 : 1; }
    else if (m.loai === 'kinh') { v.w = a[5] * .8; v.x = 10 + a[3] * .8; v.y = 14 + a[4] * .8; v.r = a[6] || 0; }
    if (m.loai === 'tay') {
      var ban = b.ds.filter(function (i) { return i !== id && i !== 'pet' && M[i].loai === 'tay'; }).map(function (i) { return b.vt[i]; }).filter(Boolean);
      var c = CHO.filter(function (c) { return !ban.some(function (q) { return Math.hypot(q.x - c[0], q.y - c[1]) < 14; }); })[0] || CHO[0]; v.x = c[0]; v.y = c[1];
    }
    if (m.loai === 'co') { var q = CO[id]; v.w = Math.max(16, a[2] * .8 * q[0]); v.x = 10 + a[0] * .8; v.y = 14 + .8 * (a[4] + a[2] * .52) + (.5 - q[1]) * k[1] * v.w / 100; }
    if (m.loai === 'canh') {
      var h = k[1], g = { canhBuom: .5, canhThien: .66, canhDoi: .55 }[id] || .5, co = 14 + .8 * (a[4] + a[2] * .52);
      if (id === 'aoChoang') { v.w = Math.max(52, Math.min(80, a[2] * .8 * 2.1, (112 - co) / (.84 * h / 100))); v.x = 10 + a[0] * .8; v.y = co + .34 * h * v.w / 100; }
      else { v.x = (50 + 10 + a[0] * .8) / 2; v.w = Math.min(98, v.w + 8); v.y = Math.max(co - 4 + (.5 - g) * h * v.w / 100, h * v.w / 200 + 1); }
    }
    return v;
  }
  function vt(b, id) { return b.vt[id] || goiY(b, id); }
  function mac(b, id) {   /* mỗi loại 1 món, riêng cầm tay 6, hiệu ứng 2; đầy thì thay món cũ nhất */
    var m = M[id], max = MAX[m.loai] || 1, cung = b.ds.filter(function (i) { return i !== 'pet' && M[i].loai === m.loai; });
    while (cung.length >= max) b.ds.splice(b.ds.indexOf(cung.shift()), 1);
    if (m.loai === 'canh') b.ds.splice(b.ds.indexOf('pet'), 0, id); else b.ds.push(id);
    if (m.loai === 'tay' && !b.vt[id]) b.vt[id] = goiY(b, id);
  }

  /* ---------- Vẽ ---------- */
  function anh(t, k, cx, cy, w) { return '<image x="' + (cx - w / 2) + '" y="' + (cy - w * k[1] / k[0] / 2) + '" width="' + w + '" height="' + w * k[1] / k[0] + '" href="' + ANH + t + V + '"/>'; }
  function doSvg(id, truoc) {
    var s, h = HU[id];
    if (h) {
      s = h[2].map(function (p, i) { return '<g class="av-hx av-' + h[0] + '" style="animation-delay:-' + (i * h[1]).toFixed(2) + 's">' + anh(p[3], [1, 1], p[0], p[1], p[2]) + '</g>'; });
      s = id === 'lua' ? '<g class="av-vong"><circle r="50" fill="none"/>' + h[2].map(function (p, i) { return '<g transform="translate(' + p[0] + ',' + p[1] + ')"><g class="av-dung"><g class="av-hx av-lua" style="animation-delay:-' + (i * h[1]).toFixed(2) + 's">' + anh(p[3], [1, 1], 0, 0, p[2]) + '</g></g></g>'; }).join('') + '</g>' : s.join('');
    } else { var k = KT[truoc] || KT[id]; s = anh(truoc || id, k, 0, 0, k[0]); }
    return '<svg viewBox="-50 -50 100 100">' + s + '</svg>';
  }
  function nenHtml(id) { return id === 'nTron' ? '<i class="av-nen av-tron"></i>' : '<img class="av-nen" alt="" draggable="false" src="' + ANH + id + V + '">'; }
  function hinhLv(b) { return LVH.evo(b.lv, 'base', b.k, 'big canh avt'); }
  function canh(b, song) {
    function mon(id, truoc) {
      var v = vt(b, id);
      return (song ? '<div class="av-theo" data-theo="' + THEO[M[id].loai] + '">' : '') + '<div class="av-do" ' + (song ? 'data-do="' + id + '" ' : '') + 'style="left:' + v.x + '%;top:' + v.y + '%;width:' + v.w + '%;height:' + v.w + '%;transform:translate(-50%,-50%) rotate(' + v.r + 'deg) scaleX(' + v.l + ')">' + doSvg(id, truoc || tenAnh(b, id)) + '</div>' + (song ? '</div>' : '');
    }
    return nenHtml(b.nen) + b.ds.map(function (id) {
      if (id !== 'pet') return mon(id);
      return '<div class="av-lv' + (song ? '' : ' av-tinh') + '">' + hinhLv(b) + '</div>' + b.ds.slice(0, b.ds.indexOf('pet')).filter(function (i) { return TRUOC[i]; }).map(function (i) { return mon(i, TRUOC[i]); }).join('');
    }).join('');
  }

  /* ---------- Ảnh nhỏ (vẽ sẵn 1 tấm cho Xếp hạng, ô lớp: nhẹ máy) ---------- */
  var KHO_ANH = {}, KHO_NHO = {}, NO = Promise.resolve();
  function tai(u, ngoai) {
    if (KHO_ANH[u]) return KHO_ANH[u];
    var p = new Promise(function (ok, loi) { var i = new Image(); if (ngoai) i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { delete KHO_ANH[u]; loi(new Error('ảnh')); }; i.src = u; });
    if (u.slice(0, 5) !== 'data:' && u.slice(0, 5) !== 'blob:') KHO_ANH[u] = p;
    return p;
  }
  function taiLv(b) {
    var h = hinhLv(b), m = /^<img[^>]* src="([^"]+)"/.exec(h);
    if (m) return tai(m[1].replace(/&amp;/g, '&'), true);
    if (h.slice(0, 4) !== '<svg') return Promise.reject(new Error('lv'));
    h = h.slice(0, h.indexOf('</svg>') + 6).replace('<svg ', '<svg xmlns="http:/' + '/www.w3.org/2000/svg" width="320" height="320" ');
    var u = URL.createObjectURL(new Blob([h], { type: 'image/svg+xml' }));
    return tai(u).then(function (i) { setTimeout(function () { URL.revokeObjectURL(u); }, 3000); return i; });
  }
  function nho(lv, k, m) {
    var key = lv + k + JSON.stringify([m.nen, m.ds, (m.vt || {})[lv + k] || 0]);
    if (KHO_NHO[key]) return KHO_NHO[key];
    var viec = function () {
      var b = bo(lv, k, m), P = 160, viecs = [b.nen === 'nTron' ? null : tai(ANH + b.nen + V), taiLv(b)], ten = [];
      b.ds.forEach(function (id) { if (id === 'pet') return; (HU[id] ? HU[id][2].map(function (p) { return p[3]; }) : [tenAnh(b, id)].concat(TRUOC[id] || [])).forEach(function (t) { if (ten.indexOf(t) < 0) ten.push(t); }); });
      return Promise.all(viecs.concat(ten.map(function (t) { return tai(ANH + t + V); }))).then(function (r) {
        var c = document.createElement('canvas'), g = c.getContext('2d'), a = {}; c.width = c.height = P;
        ten.forEach(function (t, i) { a[t] = r[i + 2]; });
        if (r[0]) g.drawImage(r[0], 0, 0, P, P); else { g.fillStyle = '#d9f5ee'; g.fillRect(0, 0, P, P); }
        function ve(id, t) {
          var v = vt(b, id), s = v.w / 100 * P / 100; g.save(); g.translate(v.x / 100 * P, v.y / 100 * P); g.rotate(v.r * Math.PI / 180); g.scale(s * v.l, s);
          if (HU[id]) HU[id][2].forEach(function (p) { g.drawImage(a[p[3]], p[0] - p[2] / 2, p[1] - p[2] / 2, p[2], p[2]); });
          else { var ta = t || tenAnh(b, id), k2 = KT[ta] || KT[id]; g.drawImage(a[ta], -k2[0] / 2, -k2[1] / 2, k2[0], k2[1]); }
          g.restore();
        }
        b.ds.forEach(function (id) {
          if (id !== 'pet') return ve(id);
          var i = r[1], tl = Math.min(1, (i.naturalWidth || 1) / (i.naturalHeight || 1)), w = .8 * P * tl; g.drawImage(i, .1 * P + (.8 * P - w) / 2, .14 * P, w, w / Math.max(.2, (i.naturalWidth || 1) / (i.naturalHeight || 1)));
          b.ds.slice(0, b.ds.indexOf('pet')).forEach(function (j) { if (TRUOC[j]) ve(j, TRUOC[j]); });
        });
        return c.toDataURL('image/webp', .9);
      });
    };
    /* vẽ lần lượt từng bạn, nhường máy giữa hai lần */
    var p = NO.then(viec); NO = p.catch(function () { }).then(function () { return new Promise(function (ok) { setTimeout(ok, 15); }); });
    KHO_NHO[key] = p; p.catch(function () { delete KHO_NHO[key]; });
    return p;
  }

  /* ---------- Đồ cử động theo linh vật ---------- */
  var TD = null, TN = null, KHUNG = 0;   /* TD: màn chỉnh, TN: linh vật ở tab Tôi */
  function san() { return $('avSan'); }
  function ma(g) { var m = g.getCTM(); return new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f]); }
  function ganTheo(s) {
    var ev = s.querySelector('.av-lv .ev'), T; if (!ev) return null;
    var than = ev.querySelector('.pt-all'), mat = ev.querySelector('.lv-mat'), dau = mat ? mat.parentNode : ev.querySelector('.lv-dau') || than, cc = [], g = dau, el, c0 = {};
    while (g && g !== than && g.classList) { if (g.classList.contains('lv-cc')) cc.push(g); g = g.parentNode; }
    if (cc.length > 1) than = cc[cc.length - 1];
    el = than ? { dau: dau, than: than } : null;
    if (el) { s.classList.add('av-yen'); c0 = { dau: ma(dau), than: ma(than) }; s.classList.remove('av-yen'); }
    T = { s: s, ev: ev, el: el, c0: c0, lop: [].slice.call(s.querySelectorAll('.av-theo')) }; theo(T); return T;
  }
  function theo(TD) {
    var s = TD && TD.s; if (!s || !TD.ev.isConnected || !s.offsetWidth) return;
    var w = s.clientWidth, x = w * .1, y = w * .14, k = {};
    try {
      if (TD.el) ['dau', 'than'].forEach(function (n) { k[n] = new DOMMatrix().translate(x, y).multiply(ma(TD.el[n])).multiply(TD.c0[n].inverse()).translate(-x, -y).toString(); });
      else {
        var cs = getComputedStyle(TD.ev), t = String(cs.translate || 'none').split(' '), px = function (v, d) { v = v || '0'; return /%$/.test(v) ? parseFloat(v) * d / 100 : parseFloat(v) || 0; };
        k.dau = k.than = 'translate(' + (t[0] === 'none' ? 0 : px(t[0], TD.ev.clientWidth)) + 'px,' + (t[0] === 'none' ? 0 : px(t[1], TD.ev.clientHeight)) + 'px)';
      }
    } catch (e) { return; }
    TD.lop.forEach(function (l) { var n = l.dataset.theo; if (n) l.style.transform = k[n]; });
  }
  function lap() {   /* mở màn chỉnh thì chỉ chạy màn chỉnh; ở tab Tôi thì chạy khi linh vật đang nằm trong màn hình */
    if ($('avMan')) theo(TD);
    else if (TN && TN.ev.isConnected) { var h = TN.s.getBoundingClientRect(); if (h.bottom > 0 && h.top < innerHeight) theo(TN); }
    else { TN = null; KHUNG = 0; return; }
    KHUNG = requestAnimationFrame(lap);
  }

  /* ---------- Màn chính ---------- */
  function khung() {
    var v = vt(A, U.chon);
    return '<div class="av-theo" data-theo="' + THEO[M[U.chon].loai] + '"><div id="avKhung" class="' + (v.x + v.w / 2 > 87 ? 'trai ' : '') + (v.y + v.w / 2 > 87 ? 'len' : '') + '" style="left:' + v.x + '%;top:' + v.y + '%;width:' + v.w + '%;height:' + v.w + '%;transform:translate(-50%,-50%) rotate(' + v.r + 'deg)"><b id="avKeo" aria-label="Xoay và phóng to">⤡</b></div></div>';
  }
  function coChon() { return U.chon && A.ds.indexOf(U.chon) >= 0; }
  function capKhung() { var s = san(), c = $('avKhung'); if (c) c.parentNode.remove(); if (coChon()) s.insertAdjacentHTML('beforeend', khung()); if (TD) TD.lop = [].slice.call(s.querySelectorAll('.av-theo')); theo(TD); veCong(); }
  function veSan() { san().innerHTML = canh(A, true); TD = ganTheo(san()); capKhung(); veNho(); }
  function veCong() {
    var co = coChon(); $('avCong').hidden = !co; $('avTen').textContent = co ? M[U.chon].ten : A.ds.length > 1 ? 'Chạm vào món đồ trên hình để di chuyển' : 'Chọn đồ bên dưới để mặc cho linh vật';
    $('avHoan').disabled = !U.ls.length; $('avLuu').disabled = U.ban || !U.doi; $('avLuu').textContent = U.ban ? 'Đang lưu…' : U.doi ? 'Lưu avatar' : 'Đã lưu ✓';
    $('avDang').innerHTML = A.ds.filter(function (i) { return i !== 'pet'; }).map(function (i) { return '<button type="button" data-chon="' + i + '" class="av-chip' + (i === U.chon ? ' on' : '') + '">' + M[i].ten + '</button>'; }).join('');
  }
  function dongGoi() { var m = { nen: A.nen, ds: A.ds.slice(), vt: Object.assign({}, D.mac && D.mac.vt), hinh: Object.assign({}, D.mac && D.mac.hinh), hoi: Object.assign({}, D.mac && D.mac.hoi) }, v = {}; Object.keys(A.vt).forEach(function (i) { var p = A.vt[i]; v[i] = [p.x, p.y, p.w, p.r, p.l].map(function (n) { return Math.round(n * 10) / 10; }); }); delete m.vt[A.lv + A.k]; m.vt[A.lv + A.k] = v; return m; }
  var henNho = 0;
  function veNho() { clearTimeout(henNho); henNho = setTimeout(function () { nho(A.lv, A.k, dongGoi()).then(function (u) { var i = $('avNho'); if (i) i.src = u; }).catch(function () { }); }, 350); }
  function oAnh(id) { return M[id].loai === 'nen' ? '<div class="av-anh">' + nenHtml(id) + '</div>' : '<div class="av-anh ke">' + doSvg(id) + '</div>'; }
  function co(id) { return id === 'nTron' || D.co.indexOf(id) >= 0; }
  function chips(ds, chon, ten) { return ds.map(function (l) { return '<button type="button" data-' + ten + '="' + l[0] + '" class="av-chip' + (chon === l[0] ? ' on' : '') + '">' + l[1] + '</button>'; }).join(''); }
  function gia(i) { return D.gia[i] || ['', 't', 0]; }
  function conTuan() { var h = Math.max(0, Math.floor((Date.parse(D.hetTuan + 'T00:00:00+07:00') - Date.now()) / 36e5)); return 'còn ' + (h >= 24 ? Math.floor(h / 24) + ' ngày ' : '') + (h % 24) + ' giờ · mua rồi giữ mãi'; }
  function oDo(i) {   /* một ô: đồ đã có chạm là mặc / tháo; chưa có thì mở xem thử + mua */
    var h = gia(i)[1], c = co(i), on = A.nen === i || A.ds.indexOf(i) >= 0;
    return '<button type="button" class="av-o h-' + h + (on ? ' on' : '') + (c ? ' co' : '') + '" data-' + (c ? 'mac' : 'xem') + '="' + i + '"><em>' + HIEM[h] + '</em>' + oAnh(i) + '<span>' + M[i].ten + '</span><strong class="' + (c ? 'roi' : '') + '">' + (c ? (on ? 'Đang dùng ✓' : 'Đã có') : h === 'k' ? '🔒 Đạt thành tựu để được mở' : '<i class="av-xu"></i>' + gia(i)[2]) + '</strong></button>';
  }
  function oLv(l) {
    var L = LVH.LINES[l], on = l === A.lv;
    return '<button type="button" class="av-o' + (on ? ' on' : '') + '" data-lv="' + l + '"><div class="av-anh lv"><div class="av-tinh">' + LVH.evo(l, 'base', dang(l, kThat(), D.mac), '') + '</div></div><span>' + esc(L.st[dang(l, kThat(), D.mac)] || L.n) + '</span><strong class="roi">' + (on ? 'Đang dùng ✓' : esc(L.n)) + '</strong></button>';
  }
  function oHinh() {   /* hàng hình 10 cấp của linh vật đang dùng */
    var L = LVH.LINES[A.lv], kt = kThat(), h = '';
    for (var k = 0; k < 10; k++) h += '<button type="button" class="av-o av-hinh' + (k === A.k ? ' on' : '') + (k > kt ? ' khoa' : '') + '" data-hinh="' + k + '"' + (k > kt ? ' disabled' : '') + '><div class="av-anh lv"><div class="av-tinh">' + LVH.evo(A.lv, 'base', k, '') + '</div></div><span>' + esc(L.st[k] || L.n) + '</span><strong class="roi">' + (k > kt ? '🔒 Cấp ' + LV_MOC[k] : k === A.k ? 'Đang dùng ✓' : k === kt ? 'Cấp ' + LV_MOC[k] + ' · mới nhất' : 'Cấp ' + LV_MOC[k]) + '</strong></button>';
    return '<h3 class="av-muc">Chọn hình theo cấp</h3><p class="av-ghi">Hình của cấp nào em đã đạt thì dùng lại được. Cấp và EXP của em giữ nguyên.</p><div class="av-hinhs">' + h + '</div><h3 class="av-muc">Đổi linh vật khác</h3>';
  }
  function chonHinh(k) {
    var kt = kThat(); if (k === A.k || k > kt || !(k >= 0)) return;
    var m = dongGoi(); if (k === kt) { delete m.hinh[A.lv]; delete m.hoi[A.lv]; } else { m.hinh[A.lv] = k; m.hoi[A.lv] = kt; }
    D.mac = m; A = bo(A.lv, k, m); U.chon = null; U.ls = []; doi(); ve(); bao('Đang dùng hình ' + (LVH.LINES[A.lv].st[k] || 'cấp ' + k) + '. Nhớ bấm Lưu nhé.');
  }
  function veO() {
    $('avTabs').innerHTML = chips(LOAI, U.tab, 'tab');
    var h = '', ds;
    if (U.tab === 'lv') h = (LVH.LINES[A.lv] ? oHinh() : '') + '<p class="av-ghi">Đổi linh vật lúc nào cũng được, không mất vàng. Đồ em đã mua dùng được cho mọi linh vật.</p><div class="av-luoi">' + LV_DS.filter(function (l) { return LVH.LINES[l]; }).map(oLv).join('') + '</div>';
    else {
      ds = Object.keys(M).filter(function (i) { var g = gia(i), ban = g[1] !== 'w' || D.tuan.indexOf(i) >= 0; return (U.tab === 'tuan' ? g[1] === 'w' && ban : M[i].loai === U.tab) && (co(i) || g[1] === 'k' || (ban && g[2] > 0)); });
      ds.sort(function (a, b) { return (co(b) - co(a)) || ((gia(a)[1] === 'k') - (gia(b)[1] === 'k')) || (gia(a)[2] - gia(b)[2]); });
      h = (U.tab === 'tuan' ? '<p class="av-ghi">Chỉ bán tuần này: ' + conTuan() + '.</p>' : '') + '<div class="av-luoi">' + ds.map(oDo).join('') + '</div>';
    }
    $('avO').innerHTML = h; var hg = $('avO').querySelector('.av-hinhs'), hc = hg && hg.querySelector('.on'); if (hc) hg.scrollLeft = hc.offsetLeft - hg.offsetLeft - (hg.clientWidth - hc.offsetWidth) / 2;
  }
  function veVang() { $('avVang').textContent = D.vang; $('avHom').textContent = 'Hôm nay đã kiếm ' + D.hom + '/' + D.tran + ' vàng · mỗi câu làm đúng được 1 vàng'; }
  function ve() { veVang(); veSan(); veO(); }
  function chup() { U.ls.push(JSON.stringify([A.ds, A.vt, A.nen])); if (U.ls.length > 30) U.ls.shift(); }
  function doi() { U.doi = true; }
  function bao(t) { var b = $('avBao'); if (!b) return; b.textContent = t; b.classList.add('mo'); clearTimeout(b.t); b.t = setTimeout(function () { b.classList.remove('mo'); }, 2400); }

  function moXem(i) {
    var b = { lv: A.lv, k: A.k, nen: A.nen, ds: A.ds.slice(), vt: Object.assign({}, A.vt) }, g = gia(i), thieu = g[2] - D.vang;
    if (M[i].loai === 'nen') b.nen = i; else if (b.ds.indexOf(i) < 0) mac(b, i);
    $('avHop').innerHTML = '<div class="av-the"><div class="av-san">' + canh(b) + '</div><h3>' + M[i].ten + ' <small>' + HIEM[g[1]] + '</small></h3>' +
      (g[1] === 'k' ? '<button type="button" class="av-nut" disabled>🔒 Đạt thành tựu để được mở</button><p>Món này không bán bằng vàng.</p>'
        : thieu > 0 ? '<button type="button" class="av-nut" disabled>Còn thiếu ' + thieu + ' <i class="av-xu"></i></button><p>Làm luyện đề để kiếm thêm vàng nhé.</p>'
        : '<button type="button" class="av-nut" data-mua="' + i + '">Mua và mặc luôn · ' + g[2] + ' <i class="av-xu"></i></button><p>Còn lại sau khi mua: ' + (-thieu) + ' vàng</p>') +
      '<button type="button" class="av-nut phu" data-dong="1">Đóng</button></div>';
    $('avHop').classList.add('mo');
  }
  function dongHop() { $('avHop').classList.remove('mo'); $('avHop').innerHTML = ''; }
  function mua(i, nut) {
    if (U.dangMua) return; U.dangMua = true; nut.disabled = true; nut.textContent = 'Đang mua…';
    call('modAvMua', [S.token, i]).then(function (r) { nhan(r); if ($('avMan')) { mac1(i); bao('Đã mua ' + M[i].ten + ' 🎉'); } })
      .catch(function (e) { if ($('avMan')) { dongHop(); bao(e.message || String(e)); } }).then(function () { U.dangMua = false; });
  }
  function luu(lang) {
    if (!U.doi || U.ban) return Promise.resolve();
    var m = dongGoi(); U.ban = true; U.doi = false; if ($('avLuu')) veCong();
    return call('modAvLuu', [S.token, m]).then(function (r) { D.mac = r.mac; if (BAN[S.data.hs.ma]) BAN[S.data.hs.ma].m = r.mac; if (!lang) bao('Đã lưu avatar. Các bạn sẽ thấy ở bảng xếp hạng.'); })
      .catch(function (e) { U.doi = true; bao('Chưa lưu được: ' + (e.message || e)); }).then(function () { U.ban = false; if ($('avLuu')) veCong(); veThe(); });
  }
  function mac1(i) { chup(); if (M[i].loai === 'nen') A.nen = i; else { if (A.ds.indexOf(i) < 0) mac(A, i); U.chon = i; } doi(); dongHop(); ve(); }
  /* đổi linh vật ngay trong màn này: lưu bộ đang mặc trước, đồ giữ nguyên, chỗ đặt theo linh vật mới */
  function doiLv(l) {
    if (l === A.lv || U.dangDoi) return; U.dangDoi = true;
    var cu = A, L = LVH.LINES[l], m = dongGoi();
    D.mac = m; A = bo(l, dang(l, kThat(), m), m); U.chon = null; U.ls = []; ve();
    call('modLinhVatChon', [S.token, l]).catch(function (e) { if (window.DEMO_CALL) return { linhVat: l }; throw e; }).then(function (r) {
      S.data.mod = S.data.mod || {}; S.data.mod.LinhVat = S.data.mod.LinhVat || {}; S.data.mod.LinhVat.linhVat = r.linhVat; U.lvMoi = true;
      try { window.luu('data', S.data); } catch (e) { }
      bao(L.ic + ' Đã đổi sang ' + L.n);
    }).catch(function (e) { A = cu; if ($('avMan')) ve(); bao('Chưa đổi được: ' + (e.message || e)); }).then(function () { U.dangDoi = false; });
  }

  function bam(e) {
    if (coChon() && e.target.isConnected && !e.target.closest('button,#avSan,#avCong,#avHop')) { U.chon = null; capKhung(); }
    var b = e.target.closest('button'); if (!b) { if (e.target.id === 'avHop') dongHop(); return; }
    var d = b.dataset, i, j, v;
    if (d.thoat) return thoat();
    if (d.tab) { U.tab = d.tab; veO(); b = $('avTabs').querySelector('.on'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    else if (d.lv) doiLv(d.lv);
    else if (d.hinh) chonHinh(+d.hinh);
    else if (d.chon) { U.chon = d.chon; capKhung(); }
    else if (d.mac) {
      i = d.mac; chup(); doi();
      if (M[i].loai === 'nen') A.nen = i; else if (A.ds.indexOf(i) >= 0) { A.ds.splice(A.ds.indexOf(i), 1); U.chon = null; } else { mac(A, i); U.chon = i; }
      veSan(); veO();
    }
    else if (d.xem) moXem(d.xem);
    else if (d.mua) mua(d.mua, b);
    else if (d.dong) dongHop();
    else if (d.viec) {
      if (d.viec === 'luu') { U.chon = null; capKhung(); luu(); return; }
      if (d.viec === 'hoan') { if (!U.ls.length) return; var p = JSON.parse(U.ls.pop()); A.ds = p[0]; A.vt = p[1]; A.nen = p[2]; doi(); veSan(); veO(); return; }
      if (!coChon()) return;
      chup(); doi(); i = U.chon; j = A.ds.indexOf(i); v = Object.assign({}, vt(A, i));
      if (d.viec === 'to') v.w = Math.min(110, v.w * 1.1); if (d.viec === 'nho') v.w = Math.max(8, v.w / 1.1);
      if (d.viec === 'trai') v.r -= 15; if (d.viec === 'phai') v.r += 15; if (d.viec === 'lat') v.l = -v.l;
      if (d.viec === 'truoc' && j < A.ds.length - 1) { A.ds.splice(j, 1); A.ds.splice(j + 1, 0, i); }
      else if (d.viec === 'sau' && j > 0) { A.ds.splice(j, 1); A.ds.splice(j - 1, 0, i); }
      else if (d.viec === 'go') { A.ds.splice(j, 1); U.chon = null; }
      else if (d.viec === 'goiy') { delete A.vt[i]; if (M[i].loai === 'tay') A.vt[i] = goiY(A, i); }
      else if (d.viec !== 'truoc' && d.viec !== 'sau') A.vt[i] = v;
      veSan(); veO();
    }
  }

  /* ---------- Kéo bằng một ngón ---------- */
  var NG = {}, G = null;
  function lopCua(id) { var e = san().querySelector('[data-do="' + id + '"]'), m = new DOMMatrix((e && e.parentNode.style.transform) || ''); m.e = m.f = 0; return m.inverse(); }
  function ganKeo() {
    var s = san();
    s.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return; e.preventDefault();
      if (e.isPrimary) NG = {};   /* ngón đầu tiên: xoá dấu ngón cũ còn sót */
      if (Object.keys(NG).length) return;
      var h = e.target.closest('#avKeo'), tr = e.target.closest('#avKhung'), t = e.target.closest('[data-do]');
      if (t && !h) U.chon = t.dataset.do; else if (!h && !tr && !coChon()) return;
      if (!coChon()) return;
      NG[e.pointerId] = 1; try { s.setPointerCapture(e.pointerId); } catch (_) { }
      s.classList.add('av-giu'); chup(); capKhung();
      G = { v: Object.assign({}, vt(A, U.chon)), x: e.clientX, y: e.clientY, m: lopCua(U.chon), ngoai: !t && !h && !tr };
      if (h) { var k = $('avKhung').getBoundingClientRect(), cx = k.left + k.width / 2, cy = k.top + k.height / 2; G.h = { cx: cx, cy: cy, d: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, g: Math.atan2(e.clientY - cy, e.clientX - cx) }; }
    });
    s.addEventListener('pointermove', function (e) {
      if (!NG[e.pointerId] || !G) return;
      if (G.ngoai) { if (Math.hypot(e.clientX - G.x, e.clientY - G.y) < 7) return; G.ngoai = false; }
      var r = s.getBoundingClientRect(), v = Object.assign({}, G.v), kep = function (n) { return Math.max(2, Math.min(98, n)); };
      if (G.h) { v.w = Math.max(8, Math.min(110, G.v.w * Math.hypot(e.clientX - G.h.cx, e.clientY - G.h.cy) / G.h.d)); v.r = G.v.r + (Math.atan2(e.clientY - G.h.cy, e.clientX - G.h.cx) - G.h.g) * 180 / Math.PI; }
      else { var p = G.m.transformPoint({ x: e.clientX - G.x, y: e.clientY - G.y }); v.x = kep(G.v.x + p.x / r.width * 100); v.y = kep(G.v.y + p.y / r.height * 100); }
      G.doi = true; A.vt[U.chon] = v; var k = $('avKhung');
      [].slice.call(s.querySelectorAll('[data-do="' + U.chon + '"]')).concat(k).forEach(function (n) { if (!n) return; n.style.left = v.x + '%'; n.style.top = v.y + '%'; n.style.width = n.style.height = v.w + '%'; n.style.transform = 'translate(-50%,-50%) rotate(' + v.r + 'deg)' + (n !== k ? ' scaleX(' + v.l + ')' : ''); });
    });
    s.addEventListener('wheel', function (e) { if (!coChon()) return; e.preventDefault(); var v = Object.assign({}, vt(A, U.chon)); v.w = Math.max(8, Math.min(110, v.w * (e.deltaY < 0 ? 1.06 : .94))); A.vt[U.chon] = v; doi(); veSan(); }, { passive: false });
  }
  function tha(e) {
    if (!NG[e.pointerId]) return; delete NG[e.pointerId]; if (!$('avMan')) { G = null; return; }
    if (G) { if (!G.doi) U.ls.pop(); else doi(); if (G.ngoai) U.chon = null; }
    G = null; san().classList.remove('av-giu'); capKhung(); veNho();
  }
  window.addEventListener('pointerup', tha); window.addEventListener('pointercancel', tha);

  /* ---------- Mở / đóng ---------- */
  function nhan(r) { D = r; luc = Date.now(); D.co = D.co || []; D.mac = D.mac || {}; }
  function xem(moi) { return D && !moi && Date.now() - luc < 60000 && D.cua === S.data.hs.ma ? Promise.resolve(D) : call('modAvXem', [S.token]).then(function (r) { nhan(r); D.cua = S.data.hs.ma; return D; }); }
  function choLv() {   /* hình linh vật mới tải sau màn đầu: chờ tối đa 8 giây */
    if (typeof LVN === 'undefined' || LVN.xong) return Promise.resolve();
    try { lvnNap_(); } catch (e) { }
    return new Promise(function (ok) { var n = 0, t = setInterval(function () { if (LVN.xong || ++n > 80) { clearInterval(t); ok(); } }, 100); });
  }
  function lvCuaEm() { return typeof lvMa === 'function' ? lvMa() : ''; }
  function mo(tab) {
    if (!AV_MO || !S.data || $('avMan')) return;
    var o = document.createElement('div'); o.id = 'avMan'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Chỉnh sửa giao diện');
    o.innerHTML = '<p class="av-cho">Đang mở…</p>'; document.body.appendChild(o); document.documentElement.classList.add('av-mo');
    Promise.all([xem(true), choLv()]).then(function () {
      if (!$('avMan')) return;
      A = bo(lvCuaEm(), dang(lvCuaEm(), kThat(), D.mac), D.mac); A.ds = A.ds.filter(function (i) { return i === 'pet' || co(i); }); if (!co(A.nen)) A.nen = 'nTron';
      U.tab = LOAI.some(function (l) { return l[0] === tab; }) ? tab : 'lv'; U.lvMoi = false; U.chon = null; U.ls = []; U.doi = false; U.ban = false;
      o.innerHTML = '<div class="av-khoi"><header class="av-dau"><button type="button" class="av-lui" data-thoat="1" aria-label="Quay lại">‹</button><h2>Chỉnh sửa giao diện</h2><div class="av-tui"><i class="av-xu"></i><b id="avVang"></b></div></header>' +
        '<div class="av-hai"><section class="av-trai"><div class="av-giua"><div class="av-san" id="avSan"></div></div><div class="av-duoi"><div class="av-ten2"><span id="avTen"></span><button type="button" class="av-chip" data-viec="hoan" id="avHoan">↶ Hoàn tác</button></div><div class="av-cong" id="avCong" hidden>' +
        [['to', '＋ To'], ['nho', '－ Nhỏ'], ['trai', '↺ Xoay'], ['phai', '↻ Xoay'], ['truoc', '⬆ Ra trước'], ['sau', '⬇ Ra sau'], ['lat', '⇋ Lật'], ['go', '✕ Tháo'], ['goiy', '📍 Về chỗ gợi ý']].map(function (x) { return '<button type="button" data-viec="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
        '</div><div class="av-hang" id="avDang"></div></div></section>' +
        '<section class="av-phai"><div class="av-tabs" id="avTabs"></div><div id="avO"></div><p class="av-hom" id="avHom"></p><h3>Các bạn sẽ thấy em như thế này</h3><div class="av-xh"><img id="avNho" alt=""><b>' + esc(S.data.hs.hoTen) + '</b><span>Cấp ' + S.data.cap.cap + '</span></div></section></div>' +
        '<div class="av-chan"><button type="button" class="av-nut" data-viec="luu" id="avLuu"></button></div></div><div id="avHop"></div><div id="avBao" role="status"></div>';
      o.onclick = bam; ganKeo(); ve(); if (!KHUNG) lap();
    }).catch(function (e) { o.innerHTML = '<p class="av-cho">Chưa mở được: ' + esc(e.message || e) + '</p><p style="text-align:center"><button type="button" class="av-chip" data-thoat="1">Quay lại</button></p>'; o.onclick = function (ev) { if (ev.target.closest('[data-thoat]')) thoat(); }; });
  }
  function thoat() { if (U.doi && A) { luu(true); D.mac = dongGoi(); } var o = $('avMan'); if (o) o.remove(); document.documentElement.classList.remove('av-mo'); if (U.lvMoi && S.tab === 'toi' && !S.de && typeof window.ve === 'function') { U.lvMoi = false; window.ve(); } else veThe(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('avMan')) { if ($('avHop') && $('avHop').classList.contains('mo')) dongHop(); else thoat(); } });

  /* ---------- Thẻ linh vật ở tab Tôi: nút cạnh "Đổi linh vật", linh vật mặc luôn đồ đang dùng (cô chốt 27/12, bỏ thẻ riêng) ---------- */
  function veThe() {
    var dl = $('lvDoi'), big = $('lvBig'); if (!AV_MO || !dl || !big || !S.data || !lvCuaEm()) return;
    dl.onclick = function () { mo('lv'); };
    big.classList.add('av-to');
    var n = $('avGd'); if (!n) { n = document.createElement('button'); n.type = 'button'; n.id = 'avGd'; n.className = 'lv-doi'; dl.insertAdjacentElement('afterend', n); dl.insertAdjacentText('afterend', ' '); }
    n.onclick = function () { mo('mu'); };
    var chu = function () { n.innerHTML = '🎨 Chỉnh sửa giao diện' + (D && D.cua === S.data.hs.ma ? ' <span class="av-so"><i class="av-xu"></i>' + D.vang + '</span>' : ''); };
    var xong = function () { chu(); choLv().then(function () { if (big.isConnected && !$('avMan')) { macNha(big); hoiHinh(); } }).catch(function () { }); };
    if (D && D.cua === S.data.hs.ma) xong(); else chu();
    xem().then(function () { if (big.isConnected) xong(); }).catch(function () { });
  }
  function boEm() { var b = bo(lvCuaEm(), dang(lvCuaEm(), kThat(), D.mac), D.mac); b.ds = b.ds.filter(function (i) { return i === 'pet' || co(i); }); if (!co(b.nen)) b.nen = 'nTron'; return b; }
  function nhoEm() { if (D && S.data && D.cua === S.data.hs.ma && lvCuaEm() && !$('avMan') && (typeof LVN === 'undefined' || LVN.xong)) macNho(boEm()); }   /* thẻ vẽ lại sau thì mặc lại */
  /* đang dùng hình cấp cũ mà vừa lên cấp: hỏi đổi hình mới hay giữ hình cũ (cô chốt 28/12). mac.hoi = { linh vật: cấp lúc hỏi gần nhất }, mỗi lần lên cấp chỉ hỏi 1 lần */
  var DANG_HOI = false;
  function hoiHinh() {
    var lv = lvCuaEm(), L = LVH.LINES[lv], mac = D && D.mac || {}, kt = kThat(), cu = mac.hinh && mac.hinh[lv], h0 = mac.hoi && mac.hoi[lv];
    if (typeof cu === 'number' && cu < kt && h0 === undefined && !DANG_HOI) { mac.hoi = mac.hoi || {}; mac.hoi[lv] = kt; call('modAvLuu', [S.token, mac]).catch(function () { }); return; }   /* chọn trước khi có câu hỏi này: ghi mốc cấp */
    if (DANG_HOI || !L || typeof cu !== 'number' || cu >= kt || typeof h0 !== 'number' || h0 >= kt || typeof hienOver !== 'function') return;
    DANG_HOI = true;
    var the = function (k, ma, nut, chinh) { return '<button type="button" class="av-hoi-o' + (chinh ? ' chinh' : '') + '" data-dong="' + ma + '"><span class="av-hoi-anh av-tinh">' + LVH.evo(lv, 'base', k, '') + '</span><small>' + esc(L.st[k] || L.n) + ' · cấp ' + LV_MOC[k] + '</small><b>' + nut + '</b></button>'; };
    hienOver('<div class="card av-hoi"><h3>🎉 ' + esc(L.n) + ' có hình mới!</h3><p>Em đã lên cấp ' + LV_MOC[kt] + '. Em muốn dùng hình nào?</p><div class="av-hoi-2">' + the(kt, 'moi', 'Đổi sang hình mới nhất', true) + the(cu, 'cu', 'Giữ nguyên hình cũ') + '</div><p class="av-hoi-ghi">Lúc nào cũng đổi lại được ở nút 🔄 Đổi linh vật.</p></div>', function (v) {
      var truoc = D.mac, m = JSON.parse(JSON.stringify(D.mac)); m.hinh = m.hinh || {}; m.hoi = m.hoi || {};
      if (v === 'moi') { delete m.hinh[lv]; delete m.hoi[lv]; } else m.hoi[lv] = kt;
      D.mac = m; veThe();
      call('modAvLuu', [S.token, m]).then(function (r) { D.mac = r.mac; if (BAN[S.data.hs.ma]) BAN[S.data.hs.ma].m = r.mac; DANG_HOI = false; })
        .catch(function (e) { D.mac = truoc; toast('⚠️ Chưa lưu được hình: ' + (e.message || e)); veThe(); setTimeout(function () { DANG_HOI = false; }, 60000); });
    });
  }
  function macNha(big) {
    var b = boEm(), cu = big.querySelector('.av-nhaS'), key;
    macNho(b); key = JSON.stringify(b); if (cu && cu.k === key) return;
    if (cu) cu.remove(); TN = null;
    var mac = b.ds.length > 1 || b.nen !== 'nTron' || b.k !== kThat(); big.classList.toggle('av-nha', mac); if (!mac) return;
    var s = document.createElement('div'); s.className = 'av-san av-nhaS'; s.k = key; s.innerHTML = canh(b, true); big.insertBefore(s, big.firstChild);
    TN = ganTheo(s); if (!KHUNG) lap();
  }

  /* hình nhỏ của em ở tab Tôi: cạnh "Xin chào" + thẻ điểm tuần (cô chốt 28/12); tháo hết đồ thì trả lại hình cũ */
  function macNho(b) {
    var o = [].slice.call(document.querySelectorAll('.gdm-hero .gdm-av, .dl-the-lv > .dl-lv')), mac = b.ds.length > 1 || b.nen !== 'nTron' || b.k !== kThat();
    if (!mac) { o.forEach(function (e) { if (e.avCu != null) { e.innerHTML = e.avCu; e.avCu = null; e.classList.remove('av-co'); } }); return; }
    nho(b.lv, b.k, { nen: b.nen, ds: b.ds, vt: D.mac.vt }).then(function (u) {
      o.forEach(function (e) { if (!e.isConnected) return; if (e.avCu == null) e.avCu = e.innerHTML; e.innerHTML = '<img class="av-tron" alt="" src="' + u + '">'; e.classList.add('av-co'); });
    }).catch(function () { });
  }

  /* ---------- Avatar các bạn: Xếp hạng + ô lớp ---------- */
  var BAN = {};   /* { mã: { m, luc } } – nhớ 2 phút */
  function thayAnh(ds, ve) {   /* ds: [{ el: khung .dl-lv, ma, lv, cap }] */
    if (!AV_MO || !ds.length) return;
    var nay = Date.now(), can = ds.map(function (x) { return x.ma; }).filter(function (m, i, a) { return m && a.indexOf(m) === i && !(BAN[m] && nay - BAN[m].luc < 120000); });
    (can.length ? call('modAvNhieu', [ve || S.token, can]).then(function (r) { can.forEach(function (m) { BAN[m] = { m: r[m] || null, luc: Date.now() }; }); }) : Promise.resolve()).then(choLv).then(function () {
      ds.forEach(function (x) {
        var b = BAN[x.ma]; if (!b || !b.m || !x.lv || !LVH.LINES[x.lv]) return;
        nho(x.lv, dang(x.lv, lvMuc(x.cap || 0), b.m), b.m).then(function (u) { SAN[x.ma] = { k: x.lv + (x.cap || 0), m: b.m, u: u }; if (x.el.isConnected) { x.el.innerHTML = '<img class="av-tron" alt="" src="' + u + '">'; x.el.classList.add('av-co'); } }).catch(function () { });
      });
    }).catch(function () { });
  }
  function xepHang(d) {
    var bx = $('xhBody'), b = d && d.r && d.r[d.pham]; if (!bx || !b || !b.top) return;
    var ds = [], t = b.top, bu = [t[1], t[0], t[2]];
    [].forEach.call(bx.querySelectorAll('.podium .pd'), function (p, i) { var e = p.querySelector('.dl-lv'); if (e && bu[i]) ds.push({ el: e, ma: bu[i].ma, lv: bu[i].linhVat, cap: bu[i].cap }); });
    [].forEach.call(bx.querySelectorAll('.card:not(.podium):not(.xh-an) > .rank'), function (p, i) { var e = p.querySelector('.dl-lv'); if (e && t[i + 3]) ds.push({ el: e, ma: t[i + 3].ma, lv: t[i + 3].linhVat, cap: t[i + 3].cap }); });
    thayAnh(ds);
  }
  function oLop() {
    var g = $('dl-luoi'); if (!g || typeof DL === 'undefined' || !DL.ds) return;
    var theoMa = {}; DL.ds.forEach(function (e) { theoMa[e.ma] = e; });
    thayAnh([].slice.call(g.querySelectorAll('button[data-ma]')).map(function (b) { var e = theoMa[b.dataset.ma]; return e && { el: b.querySelector('.dl-lv'), ma: e.ma, lv: e.linhVat, cap: e.cap }; }).filter(function (x) { return x && x.el; }));
  }
  /* màn giáo viên: lưới lớp + bảng từng em (cô chốt 28/12). Ảnh đã vẽ thì đặt vào luôn để lưới vẽ lại không chớp */
  var SAN = {};
  function anhSan(it) { var a = SAN[it.ma], b = BAN[it.ma]; return a && b && b.m && a.k === it.linhVat + (it.cap || 0) && JSON.stringify(a.m) === JSON.stringify(b.m) ? '<img class="av-tron" alt="" src="' + a.u + '">' : ''; }
  function gvLuoi() {
    var g = $('gvLuoi'), o = {}; if (!g || !GVS.du || !GVS.du.ds) return;
    GVS.du.ds.forEach(function (e) { o[e.ma] = e; });
    thayAnh([].slice.call(g.querySelectorAll('.gv-o[data-ma]')).map(function (b) { var e = o[b.dataset.ma]; return e && e.linhVat && { el: b.querySelector('.gv-lv'), ma: e.ma, lv: e.linhVat, cap: e.cap }; }).filter(Boolean), GVS.tk);
  }
  return { gvLuoi: gvLuoi, anhSan: anhSan, mo: mo, veThe: veThe, xepHang: xepHang, oLop: oLop, nho: nho, nhoEm: nhoEm, quen: function () { D = null; BAN = {}; }, _: { bo: bo, vt: vt, canh: canh, trangThai: function () { return { A: A, D: D, U: U }; } } };
})();

if (AV_MO) {
  onHook('sau_ve', function (man) { if (man === 'toi') AV.veThe(); });
  onHook('xep_hang', function (d) { AV.xepHang(d); });
  onHook('nop_bai', function () { setTimeout(function () { AV.quen(); }, 0); });   /* làm xong đề: lần sau hỏi lại số vàng */
  ['gdmToi_', 'dlVeThe_'].forEach(function (t) { var cu = window[t]; if (typeof cu === 'function') window[t] = function () { var r = cu.apply(this, arguments); AV.nhoEm(); return r; }; });
  if (typeof gvVeLuoi_ === 'function' && typeof gvLvSvg_ === 'function') (function () {
    var ve = gvVeLuoi_, hinh = gvLvSvg_;
    window.gvLvSvg_ = function (it) { return AV.anhSan(it) || hinh(it); };
    window.gvVeLuoi_ = function () { var r = ve.apply(this, arguments); AV.gvLuoi(); return r; };
  })();
  if (typeof dlVeLuoi_ === 'function') (function () { var cu = dlVeLuoi_; window.dlVeLuoi_ = function () { var r = cu.apply(this, arguments); AV.oLop(); return r; }; })();
}
