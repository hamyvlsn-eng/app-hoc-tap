/* Màn giáo viên: EXP học sinh (gvExp). Đăng ký vào GV.man như mod_de. */
var MX = { lop: '', sap: 'tong', tim: '', du: null };
var MX_COT = [
  ['tong', 'Tổng EXP'], ['thang', 'Tháng này'], ['hocTap', 'Học tập'], ['luyen', 'Luyện đề'], ['diemLop', 'Điểm lớp'], ['chuoi', 'Chuỗi ngày'], ['ten', 'Tên']
];

function mxToken() { return doc('gvToken') || ''; }
function mxSo(n) { return Number(n || 0).toLocaleString('vi-VN'); }

function mxVe(el) {
  if (!MX.lop) MX.lop = doc('gvLopChon') || '';
  el.innerHTML = '<div class="mx">' +
    '<div class="card"><h3 style="margin:0 0 8px">⭐ EXP học sinh</h3>' +
    '<div class="mx-loc"><label class="de-lb">Lớp<select id="mxLop" class="inp"><option value="">Đang tải…</option></select></label>' +
    '<label class="de-lb">Sắp theo<select id="mxSap" class="inp">' + MX_COT.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === MX.sap ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></label></div>' +
    '<div class="mx-tim"><input id="mxTim" class="inp" placeholder="Tìm tên học sinh" maxlength="60" value="' + esc(MX.tim) + '"><button type="button" class="btn ghost de-nho" id="mxChep">📋 Chép bảng</button><button type="button" class="btn ghost de-nho" id="mxTai">↻</button></div>' +
    '</div><div id="mxTT"></div><div id="mxKq"><div class="spin">Đang tải…</div></div></div>';
  $('mxSap').onchange = function () { MX.sap = this.value; mxBang(); };
  $('mxTim').oninput = function () { MX.tim = this.value; mxBang(); };
  $('mxLop').onchange = function () { MX.lop = this.value; mxTai(); };
  $('mxTai').onclick = mxTai;
  $('mxChep').onclick = function () {
    var ds = mxLoc();
    if (!ds.length) { toast('Chưa có dữ liệu để chép.'); return; }
    var chu = ['STT\tHọ tên\tLớp\tCấp\tTổng EXP\tTháng này\tHọc tập\tLuyện đề\tĐiểm lớp\tChuỗi ngày'].concat(ds.map(function (h, i) {
      return [i + 1, h.hoTen, h.lop, h.cap, h.tong, h.thang, h.hocTap, h.luyen, h.diemLop, h.chuoi].join('\t');
    })).join('\n');
    mdChepChu(chu, function (ok) { toast(ok ? '📋 Đã chép ' + ds.length + ' em. Dán vào Google Sheet hoặc Excel.' : 'Không chép được.'); });
  };
  mxTai();
}

function mxTai() {
  if (!$('mxKq')) return;
  $('mxKq').innerHTML = '<div class="spin">Đang tải…</div>';
  call('gvExp', [mxToken(), MX.lop]).then(function (r) {
    MX.du = r; MX.lop = r.lop;
    var s = $('mxLop');
    if (s) {
      s.innerHTML = (r.tatCa ? '<option value="*">🏫 Toàn trung tâm</option>' : '') +
        (r.cacLop || []).map(function (l) { return '<option value="' + esc(l) + '">' + esc(l) + '</option>'; }).join('');
      s.value = r.lop;
    }
    mxBang();
    mxThuThach();
  }).catch(function (e) { $('mxKq').innerHTML = '<div class="card de-loi">⚠️ ' + esc((e && e.message) || 'Không tải được.') + '</div>'; });
}

/* thử thách tháng của lớp: thẻ như học sinh thấy + "Xem chi tiết" từng em (mặc định thu gọn) */
function mxThuThach() {
  var o = $('mxTT'); if (!o) return;
  if (!MX.lop || MX.lop === '*') { o.innerHTML = ''; return; }
  var lop = MX.lop;
  call('gvThuThachLop', [mxToken(), lop]).then(function (t) {
    if (MX.lop !== lop || !$('mxTT')) return;
    if (!t.coThuThach) { o.innerHTML = ''; return; }
    var pt = t.mucTieu > 0 ? Math.min(100, Math.round(t.tienDo / t.mucTieu * 100)) : 0;
    var xong = t.em.filter(function (e) { return e.pt >= 100; }).length, gop = t.em.filter(function (e) { return e.dung >= 1; }).length;
    o.innerHTML = '<div class="card tt-card' + (t.xong ? ' tt-xong' : '') + '">' +
      '<div class="tt-dau"><span class="tt-cup">' + (t.xong ? '🎉' : '🏆') + '</span><div class="tt-ten"><b>' + esc(t.ten) + '</b>' +
      '<div class="muted small">Lớp ' + esc(t.lop) + ' · mục tiêu ' + mxSo(t.moiEm) + ' câu đúng/bạn × ' + t.siSo + ' bạn</div></div></div>' +
      '<div class="tt-bar"><div class="tt-fill" style="width:' + pt + '%"></div></div>' +
      '<div class="tt-so"><span><b>' + mxSo(t.tienDo) + '</b> / ' + mxSo(t.mucTieu) + ' câu đúng (' + pt + '%)</span><span class="muted">' + gop + '/' + t.siSo + ' bạn đã góp</span></div>' +
      (t.moTa ? '<div class="muted small tt-mt">' + esc(t.moTa) + '</div>' : '') +
      (t.thuongExp ? '<div class="muted small tt-mt">' + (t.xong ? '✅ Lớp đã đạt: ' : 'Đạt mục tiêu: ') + gop + ' bạn có góp câu đúng ' + (t.xong ? 'được' : 'sẽ được') + ' thưởng +' + mxSo(t.thuongExp) + ' EXP; bạn chưa góp thì không được.</div>' : '') +
      '<details class="mx-ttct"><summary>Xem chi tiết từng bạn <span class="muted small">(' + xong + ' bạn đủ phần ' + mxSo(t.moiEm) + ' câu)</span></summary>' +
      '<div class="mx-ttds">' + t.em.map(function (e) {
        return '<div class="mx-tth"><span class="mx-ttten">' + esc(e.ten) + '</span><div class="mx-ttthanh"><i class="' + (e.pt >= 100 ? 'du' : e.dung >= 1 ? '' : 'chua') + '" style="width:' + Math.min(100, Math.max(e.dung ? 3 : 0, e.pt)) + '%"></i></div>' +
          '<span class="mx-ttso"><b>' + e.pt + '%</b> <small>' + mxSo(e.dung) + ' câu</small></span></div>';
      }).join('') + '</div></details></div>';
  }).catch(function () { if ($('mxTT')) $('mxTT').innerHTML = ''; });
}

function mxLoc() {
  var r = MX.du; if (!r) return [];
  var tu = boDauMx(MX.tim), ds = r.ds.filter(function (h) { return !tu || boDauMx(h.hoTen).indexOf(tu) >= 0; });
  if (MX.sap === 'ten') ds.sort(function (a, b) { return a.hoTen.split(' ').pop().localeCompare(b.hoTen.split(' ').pop(), 'vi') || a.hoTen.localeCompare(b.hoTen, 'vi'); });
  else ds.sort(function (a, b) { return (b[MX.sap] || 0) - (a[MX.sap] || 0) || b.tong - a.tong; });
  return ds;
}
function boDauMx(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').trim(); }

function mxBang() {
  var r = MX.du, el = $('mxKq');
  if (!r || !el) return;
  var ds = mxLoc(), tat = r.ds, tong = tat.reduce(function (a, h) { return a + h.tong; }, 0), thang = tat.reduce(function (a, h) { return a + h.thang; }, 0);
  var tb = tat.length ? Math.round(tong / tat.length) : 0, coLuyen = tat.filter(function (h) { return h.luyen > 0; }).length;
  var h = '<div class="mx-the">' +
    '<div class="card"><small>Sĩ số</small><b>' + tat.length + '</b></div>' +
    '<div class="card"><small>EXP trung bình</small><b>' + mxSo(tb) + '</b></div>' +
    '<div class="card"><small>EXP tháng này (cả lớp)</small><b>' + mxSo(thang) + '</b></div>' +
    '<div class="card"><small>Đã luyện đề</small><b>' + coLuyen + '/' + tat.length + '</b></div></div>';
  if (!ds.length) h += '<div class="card muted">' + (tat.length ? 'Không có em nào khớp tên tìm.' : 'Lớp chưa có học sinh.') + '</div>';
  else {
    var max = Math.max.apply(null, ds.map(function (x) { return x[MX.sap === 'ten' ? 'tong' : MX.sap] || 0; }).concat([1]));
    h += '<div class="card mx-ds">' + ds.map(function (x, i) {
      var v = x[MX.sap === 'ten' ? 'tong' : MX.sap] || 0, hc = MX.sap !== 'ten' && !MX.tim ? ['🥇', '🥈', '🥉'][i] || '' : '';
      return '<div class="mx-hs">' +
        '<span class="mx-n">' + (hc || (i + 1)) + '</span>' +
        '<div class="sp"><div class="mx-ten"><b>' + esc(x.hoTen) + '</b> <span class="chip">Cấp ' + x.cap + '</span>' + (x.chuoi ? ' <span class="chip">🔥 ' + x.chuoi + ' ngày</span>' : '') + '</div>' +
        '<div class="mx-thanh"><i style="width:' + Math.max(2, Math.round(v / max * 100)) + '%"></i></div>' +
        '<div class="muted small">' + (r.lop === '*' ? esc(x.lop) + ' · ' : '') + 'Học tập ' + mxSo(x.hocTap) + ((x.theoLop || []).length > 1 ? ' (' + x.theoLop.map(function (t) { return esc(t.lop) + ' ' + mxSo(t.exp); }).join(' + ') + ')' : '') + ' · Luyện đề ' + mxSo(x.luyen) + ' · Điểm lớp ' + mxSo(x.diemLop) + (x.taTu ? ' · Tà tu ' + mxSo(x.taTu) : '') + ' · Tháng này ' + mxSo(x.thang) +
        (x.luyenCuoi ? ' · luyện gần nhất ' + esc(String(x.luyenCuoi).slice(0, 10)) : '') + '</div></div>' +
        '<div class="mx-diem"><b>' + mxSo(x.tong) + '</b><small>EXP</small></div></div>';
    }).join('') + '</div>';
  }
  h += '<p class="foot">EXP = học tập (từ Sheet lớp) + luyện đề + điểm lớp thầy cô cộng. ' + (r.capNhat ? 'Cập nhật lúc ' + esc(r.capNhat) + '.' : '') + '</p>';
  el.innerHTML = h;
}

function mxDangKy() {
  window.GV = window.GV || {};
  GV.man = GV.man || [];
  for (var i = 0; i < GV.man.length; i++) if (GV.man[i].id === 'exp') return;
  GV.man.push({ id: 'exp', icon: '⭐', ten: 'EXP', ve: mxVe });
}
mxDangKy();
onHook('khoi_dong', mxDangKy);
