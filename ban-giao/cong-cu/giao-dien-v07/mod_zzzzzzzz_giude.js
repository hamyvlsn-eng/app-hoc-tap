/* ===== Giữ bài đang làm: lag, tắt app, tải lại thì mở ra làm tiếp đúng đề đó (cô My 30/12) =====
   Lưu trong máy (localStorage), theo mã học sinh, tối đa 2 giờ (bằng hạn đề ở máy chủ). Nộp xong hoặc bỏ đề thì xoá. */
var GIU_DE = true;   /* up 1.21.4 (30/12) */
if (GIU_DE) (function () {
  var KHOA = 'de_dang', coDe = false, daXem = false;
  function doc() { try { return JSON.parse(localStorage.getItem(KHOA) || 'null'); } catch (e) { return null; } }
  function xoa() { try { localStorage.removeItem(KHOA); } catch (e) { } }
  function emHs() { return window.S && S.token && !S.gv && S.data && S.data.hs && S.data.hs.ma; }
  function luu() {
    var ma = emHs(), st = window.S && S.de;
    if (!ma) return;
    if (!st) { if (coDe) { xoa(); coDe = false; } return; }
    if (!st.de || !st.de.cau) return;
    coDe = true;
    if (st.kq) { xoa(); return; }
    st.batDau = st.batDau || Date.now();
    try { localStorage.setItem(KHOA, JSON.stringify({ ma: ma, st: st })); } catch (e) { }
  }
  function moLai() {
    var ma = emHs(), cu = doc();
    if (daXem || !ma) return;
    daXem = true;
    if (S.de || !cu || cu.ma !== ma || !cu.st || !cu.st.de || !(Date.now() - cu.st.batDau < 7200000)) return;
    var st = cu.st;
    delete st.daNop; delete st.dangThongBao; st._tgDang = null;
    /* tải lại nhanh (lag) không tính là rời bài; vắng lâu thì vẫn tính như thường */
    if (st.roi && st.roi.tu && Date.now() - st.roi.tu < 15000) { st.roi.tu = 0; st.roi.an = false; }
    S.de = st; S.tab = 'luyen'; coDe = true;
    ve();
    toast('📝 Em đang làm dở đề này, làm tiếp nhé!');
    setTimeout(function () { window.dispatchEvent(new Event('focus')); }, 300);
  }
  onHook('sau_ve', function () { if (!daXem) setTimeout(moLai, 0); else setTimeout(luu, 0); });
  ['click', 'input', 'keyup'].forEach(function (ten) { document.addEventListener(ten, function () { setTimeout(luu, 50); }, true); });
  document.addEventListener('visibilitychange', function () { setTimeout(luu, 0); });
  window.addEventListener('pagehide', luu);
  setInterval(function () { if (daXem) luu(); }, 2000);
})();
