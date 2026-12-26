/* ===== Ghi thời gian em xem từng câu (mili-giây) rồi gửi kèm khi nộp: câu trả lời lướt dưới 2 giây không được cộng EXP =====
   Máy chủ: nopBai(…, tgCau) → demCauLuot_ (Api.gs). */
(function () {
  function chot() {
    var st = S.de; if (!st || !st._tgDang) return;
    var now = Date.now(), d = st._tgDang;
    st.tgCau = st.tgCau || {};
    if (!document.hidden) st.tgCau[d.ma] = (st.tgCau[d.ma] || 0) + Math.max(0, now - d.t);
    d.t = now;
  }
  if (typeof veDe === 'function') {
    /* BỌC veDe: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_phimtat.js (phím tắt làm đề); mod_tgcau.js (bấm giờ từng câu) */
    var goc = veDe;
    veDe = function () {
      var st = S.de;
      if (st && !st.kq && st.de && st.de.cau) {
        chot();
        var c = st.de.cau[st.i];
        st._tgDang = c ? { ma: c.maCau, t: Date.now() } : null;
      }
      return goc.apply(this, arguments);
    };
  }
  document.addEventListener('visibilitychange', function () {
    var st = S && S.de; if (!st || !st._tgDang) return;
    if (document.hidden) chot(); else st._tgDang.t = Date.now();
  });
  if (typeof call === 'function') {
    /* BỌC call: các tệp mod_*.js nạp theo thứ tự tên, lớp bọc sau gọi lớp trước. Bọc ở: mod_hhdeo.js (gửi kèm huy hiệu đang đeo); mod_tgcau.js (ghi thời gian từng câu); mod_thachdau.js (lượt thách đấu) */
    var gocCall = call;
    call = function (fn, args) {
      if (fn === 'nopBai' && args && S.de && S.de.de && args[1] === S.de.de.maLuot) {
        chot();
        var a = args.slice(); while (a.length < 5) a.push(null);
        a[5] = S.de.tgCau || {};
        return gocCall.call(this, fn, a);
      }
      return gocCall.apply(this, arguments);
    };
  }
})();
