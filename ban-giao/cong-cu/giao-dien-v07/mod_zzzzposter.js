/* ===== Poster sự kiện: học sinh mở app thấy poster giữa màn hình (nền tối), mỗi máy 1 lần, trong khoảng ngày tu..den =====
   Thêm poster: đặt ảnh vào docs/anh/, thêm 1 dòng vào PST_DS (id mới để em đã xem poster cũ vẫn thấy poster mới). */
var PST_DS = [
  { id: 'nuocrut2026', anh: '/anh/poster-nuoc-rut.webp', ten: 'Nước rút cuối năm', tu: '2026-12-28', den: '2026-12-31' }
];

function pstHien_() {
  if (!S.token || !S.data || !S.data.cap) return;
  var n = new Date(), hn = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
  var xem = doc('pstDaXem') || {};
  PST_DS.forEach(function (p) {
    if (hn < p.tu || hn > p.den || xem[p.id] || pstHien_.da[p.id]) return;
    pstHien_.da[p.id] = 1;
    hienOver('<div class="pst-hop"><img src="' + esc(p.anh) + '" alt="' + esc(p.ten) + '"><button class="btn" data-dong="ok">Em đã xem</button></div>', function () {
      var x = doc('pstDaXem') || {}; x[p.id] = hn; luu('pstDaXem', x);
    });
  });
}
pstHien_.da = {};
if (typeof onHook === 'function') onHook('sau_ve', function () { try { pstHien_(); } catch (e) { } });
