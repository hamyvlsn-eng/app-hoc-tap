/* ---------- Nhắc trước giờ học 10 phút (tiền tố gh-), cô My yêu cầu 2/1/2027. Máy chủ gửi mốc vào lớp S.data.gioHocLuc. ---------- */
var GH_TRUOC = 10 * 60 * 1000;
function ghKiem_() {
  var luc = typeof S !== 'undefined' && S.data && Number(S.data.gioHocLuc), cu = document.getElementById('ghThanh');
  var con = luc ? luc - Date.now() : 0, hieu = '';
  try { hieu = sessionStorage.getItem('gh_hieu') || ''; } catch (e) { }
  if (!luc || con <= 0 || con > GH_TRUOC || hieu === String(Math.round(luc / 60000))) { if (cu) cu.remove(); return; }
  var chu = '⏰ Em ơi, còn ' + Math.max(1, Math.ceil(con / 60000)) + ' phút nữa vào giờ học rồi. Em tắt game, chuẩn bị vào lớp nhé!';
  if (cu) { cu.querySelector('span').textContent = chu; return; }
  var d = document.createElement('div');
  d.id = 'ghThanh';
  d.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:10000;max-width:560px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:#fef3c7;color:#7c2d12;border:2px solid #f59e0b;box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:14px;font-weight:700;line-height:1.35';
  d.innerHTML = '<span style="flex:1"></span><button type="button" style="flex:0 0 auto;border:0;border-radius:10px;padding:9px 12px;background:#ea580c;color:#fff;font:inherit;cursor:pointer">Em đã hiểu</button>';
  d.querySelector('span').textContent = chu;
  d.querySelector('button').onclick = function () { try { sessionStorage.setItem('gh_hieu', String(Math.round(luc / 60000))); } catch (e) { } d.remove(); };
  document.body.appendChild(d);
}
setInterval(ghKiem_, 5000);
