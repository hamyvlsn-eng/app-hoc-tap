# Dựng index.html v0.7.0 = bản v0.6 (build_ui06.py) + lõi v0.7 + các mô-đun cong-cu/giao-dien-v07/mod_*.js / mod_*.css
# Chạy: python cong-cu/giao-dien-v07/build_ui07.py [tệp ra]   (từ thư mục APP HOC TAP)
import glob, os, re, subprocess, sys, tempfile
D = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
M = D + 'cong-cu/giao-dien-v07/'
tam = os.path.join(tempfile.gettempdir(), 'ht_v06_base.html')
subprocess.run([sys.executable, D + 'cong-cu/giao-dien-v06/build_ui06.py', tam], check=True, stdout=subprocess.DEVNULL)
s = open(tam, encoding='utf-8').read()

def thay(cu, moi, n=1):
    global s
    assert s.count(cu) == n, (cu[:70], s.count(cu))
    s = s.replace(cu, moi)

thay("var APP_VER_WEB = '0.6.0';", "var APP_VER_WEB = '1.29.0';")

# Bảng màu Biển lặng (giống Habit): màu thanh trình duyệt + pháo hoa; biến CSS ở mod_zmau.css
thay('<meta name="theme-color" content="#0A120E">', '<meta name="theme-color" content="#F2F6F7">')
thay("t === 'light' ? '#EDF4EB' : '#0A120E'", "t === 'light' ? '#F2F6F7' : '#111A1F'")
thay("var FX_MAU = ['#B8F061',", "var FX_MAU = ['#5CC8B8',")

# Thanh dưới: Tôi · Lớp · Học tập · Luyện đề; mở app vào Tôi
thay("""  <button data-tab="hoc" class="on"><b>📊</b>Học tập</button>
  <button data-tab="luyen"><b>📝</b>Luyện đề</button>
  <button data-tab="hang"><b>🏆</b>Xếp hạng</button>
  <button data-tab="toi"><b>👤</b>Tôi</button>""",
     """  <button data-tab="toi" class="on"><b>👤</b>Tôi</button>
  <button data-tab="lop"><b>🐾</b>Lớp</button>
  <button data-tab="hoc"><b>📊</b>Học tập</button>
  <button data-tab="luyen"><b>📝</b>Luyện đề</button>""")
thay("var S = { token: '', data: null, tab: 'hoc',", "var S = { token: '', data: null, tab: 'toi',")

# Màn do mô-đun vẽ: MAN[tab] = function () {...}
thay("/* ---------- Móc nối mô-đun ---------- */", "/* ---------- Móc nối mô-đun ---------- */\nvar MAN = {};\nvar CAU_KIEU = {};")
thay("  if (S.tab === 'hoc') veHocTap();\n  else if (S.tab === 'luyen')",
     "  if (MAN[S.tab]) MAN[S.tab]();\n  else if (S.tab === 'hoc') veHocTap();\n  else if (S.tab === 'luyen')")

# Thẻ điểm đầu màn Tôi
thay("  var h = '<div class=\"card lvcard\"><div class=\"hero\">' + vong(pt, c.cap, 'CẤP') +",
     "  var h = '<div id=\"slot-toi-dau\"></div><div class=\"card lvcard\"><div class=\"hero\">' + vong(pt, c.cap, 'CẤP') +")

# Trang giáo viên: mô-đun GV chạy trước luồng học sinh nếu đang đăng nhập giáo viên
thay("""  Array.prototype.forEach.call(document.querySelectorAll('.nav button'), function (b) {
    b.onclick = function () { S.tab = b.dataset.tab; ve(); };
  });
  S.token = doc('token') || '';""",
     """  Array.prototype.forEach.call(document.querySelectorAll('.nav button'), function (b) {
    b.onclick = function () { S.tab = b.dataset.tab; ve(); };
  });
  if (window.GV && GV.batDau && GV.batDau()) return;
  S.token = doc('token') || '';""")

# Kiểu câu mới: CAU_KIEU[loai] = { ten, ve(el, cau, traLoi, ghi), hien(cau, giaTri) }
thay("  var loaiTen = { TN: 'Chọn 1 đáp án', DS: 'Chọn Đúng hoặc Sai từng ý', TLN: 'Điền đáp số' }[c.loai];",
     "  var KK = CAU_KIEU[c.loai], loaiTen = KK ? KK.ten : { TN: 'Chọn 1 đáp án', DS: 'Chọn Đúng hoặc Sai từng ý', TLN: 'Điền đáp số' }[c.loai];")
thay("  if (c.loai === 'TN') {\n    h += c.luaChon.map(function (o, i) { var k = 'ABCD'[i];",
     "  if (KK) {\n    h += '<div id=\"qKieu\"></div>';\n  } else if (c.loai === 'TN') {\n    h += c.luaChon.map(function (o, i) { var k = 'ABCD'[i];")
thay("  $('app').innerHTML = h;\n  HOOK('sau_ve', $('app').dataset.v);\n  function ghiTln()",
     "  $('app').innerHTML = h;\n  if (KK) KK.ve($('qKieu'), c, tl, function (v) {\n    st.tl[c.maCau] = v;\n    var nb = document.querySelector('[data-qi=\"' + st.i + '\"]'); if (nb) nb.classList.toggle('done', !!String(v || '').replace(/-/g, '').length);\n  });\n  HOOK('sau_ve', $('app').dataset.v);\n  function ghiTln()")
thay("    var dapAn = c.loai === 'TN' ? r.dapAn + '. ' + esc(c.luaChon['ABCD'.indexOf(r.dapAn)] || '') : esc(c.loai === 'TLN' ? String(r.dapAn || '').split(/[|;]/).join(' hoặc ') : r.dapAn);",
     "    var KK = CAU_KIEU[c.loai], dapAn = KK && KK.hien ? KK.hien(c, r.dapAn) : c.loai === 'TN' ? r.dapAn + '. ' + esc(c.luaChon['ABCD'.indexOf(r.dapAn)] || '') : esc(c.loai === 'TLN' ? String(r.dapAn || '').split(/[|;]/).join(' hoặc ') : r.dapAn);")
thay("      '<div class=\"small\">Em chọn: <b>' + esc(r.traLoi || '—') + '</b> · Đáp án: <b>' + dapAn + '</b></div>' +",
     "      (r.traLoi ? '<div class=\"small\">Em chọn: <b>' + (KK && KK.hien ? KK.hien(c, r.traLoi) : esc(r.traLoi)) + '</b> · Đáp án: <b>' + dapAn + '</b></div>' : '<div class=\"small muted\">Em chưa làm câu này nên đáp án được ẩn. Lần sau làm hết các câu để xem đáp án nhé!</div>') +")

# v0.8.1: em học nhiều lớp → màn Học tập có hàng chọn lớp (môn), tháng lọc theo lớp đang chọn
thay("""  var m = ht.filter(function (x) { return x.thang === S.thang; })[0] || ht[0];
  var t = m.tomTat, c = m.chiTiet, h = '';
  h += '<div id="slot-hoc-top"></div><div class="chips">' + ht.map(""", """  var cacLop = [];
  ht.forEach(function (x) { if (cacLop.indexOf(x.lop) < 0) cacLop.push(x.lop); });
  if (cacLop.indexOf(S.hocLop) < 0) S.hocLop = (d.hs && d.hs.lop && cacLop.indexOf(d.hs.lop) >= 0) ? d.hs.lop : cacLop[0];
  ht = ht.filter(function (x) { return x.lop === S.hocLop; });
  var m = ht.filter(function (x) { return x.thang === S.thang; })[0] || ht[0];
  var t = m.tomTat, c = m.chiTiet, h = '';
  h += '<div id="slot-hoc-top"></div>';
  if (cacLop.length > 1) h += '<div class="chips">' + cacLop.map(function (l) { return '<button data-hl="' + esc(l) + '" class="' + (l === S.hocLop ? 'on' : '') + '">📘 ' + esc(l) + '</button>'; }).join('') + '</div>';
  h += '<div class="chips">' + ht.map(""")
thay("""  Array.prototype.forEach.call(document.querySelectorAll('[data-th]'), function (b) { b.onclick = function () { S.thang = b.dataset.th; veHocTap(); }; });""",
     """  Array.prototype.forEach.call(document.querySelectorAll('[data-th]'), function (b) { b.onclick = function () { S.thang = b.dataset.th; veHocTap(); }; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-hl]'), function (b) { b.onclick = function () { S.hocLop = b.dataset.hl; veHocTap(); }; });""")

# Demo: nạp thêm demo của từng mô-đun (demo_*.js cạnh index.html)
thay("""    var s = document.createElement('script'); s.src = 'demo.js'; s.onload = batDau; s.onerror = batDau; document.body.appendChild(s);""",
     """    var ds = ['demo.js', 'demo_diem.js', 'demo_gv.js', 'demo_de.js'], nap = function () {
      var f = ds.shift(); if (!f) return batDau();
      var s = document.createElement('script'); s.src = f; s.onload = nap; s.onerror = nap; document.body.appendChild(s);
    };
    nap();""")

# ---- ghép mô-đun v0.7
js = sorted(f for f in glob.glob(M + 'mod_*.js') if '.pre' not in os.path.basename(f)); css = sorted(f for f in glob.glob(M + 'mod_*.css') if '.pre' not in os.path.basename(f))
if css:
    thay('</style>', '\n' + '\n'.join('/* ' + os.path.basename(f) + ' */\n' + open(f, encoding='utf-8').read().strip() for f in css) + '\n</style>')
if js:
    khoi = '\n'.join(open(f, encoding='utf-8').read().strip() for f in js)
    i = s.index('\nfunction khoiDong()')
    s = s[:i] + '\n\n/* ---------- Mô-đun v0.7 ---------- */\n' + khoi + '\n' + s[i:]

out = sys.argv[1] if len(sys.argv) > 1 else D + 'index.html'
open(out, 'w', encoding='utf-8', newline='\n').write(s)
for k, sc in enumerate(re.findall(r'<script>(.*?)</script>', s, re.S)):
    assert '//' not in sc, ('// trong script', k)
    open(M + '_chk%d.js' % k, 'w', encoding='utf-8').write(sc)
print('ok', out, len(s), 'mod js:', [os.path.basename(f) for f in js], 'css:', [os.path.basename(f) for f in css])
