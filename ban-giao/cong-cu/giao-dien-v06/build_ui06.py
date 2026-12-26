# Dựng index.html v0.6.0 = index.pre06.html (bản 0.5.0) + lõi móc nối + các mô-đun mod_*.js / mod_*.css
# Chạy: python cong-cu/giao-dien-v06/build_ui06.py   (từ thư mục APP HOC TAP)
import glob, os, re, sys
D = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
M = D + 'cong-cu/giao-dien-v06/'
s = open(D + 'index.pre06.html', encoding='utf-8').read()

def thay(cu, moi, n=1):
    global s
    assert s.count(cu) == n, (cu[:70], s.count(cu))
    s = s.replace(cu, moi)

thay("var APP_VER_WEB = '0.5.0';", "var APP_VER_WEB = '0.6.0';")

# ---- lõi: HOOK + hàng chờ màn hình toàn phần
LOI = r"""
/* ---------- Móc nối mô-đun ---------- */
window.HOOKS = window.HOOKS || {};
function onHook(ten, f) { (HOOKS[ten] = HOOKS[ten] || []).push(f); }
function HOOK(ten, a) { (HOOKS[ten] || []).forEach(function (f) { try { f(a); } catch (e) { if (window.console) console.error('HOOK ' + ten, e); } }); }
var OVQ = [];
function hienOver(html, xong) {
  OVQ.push({ html: html, xong: xong });
  if (OVQ.length !== 1) return;
  if (typeof hdChoOver_ === 'function') { hdChoOver_(); return; }   /* sắp / đang chạy hướng dẫn lần đầu: đợi hướng dẫn xong mới hiện */
  if (!(window.HD && HD.chay)) moOverDau_();
}
function moOverDau_() {
  var o = OVQ[0]; if (!o) return;
  $('over').innerHTML = '<div class="over">' + o.html + '</div>';
  Array.prototype.forEach.call($('over').querySelectorAll('[data-dong]'), function (b) {
    b.onclick = function () {
      $('over').innerHTML = ''; OVQ.shift();
      try { if (o.xong) o.xong(b.dataset.dong); } catch (e) { }
      moOverDau_();
    };
  });
}
"""
thay("/* ---------- Khung ---------- */", LOI.strip() + "\n\n/* ---------- Khung ---------- */")

# dữ liệu mới
thay("    if (capCu != null && d.cap.cap > capCu) moLenCap(d.cap.cap);\n    ve();",
     "    HOOK('du_lieu', d);\n    if (capCu != null && d.cap.cap > capCu) moLenCap(d.cap.cap);\n    ve();")

# đăng nhập bằng lớp + tên (dn06.js, đã tự gọi HOOK sau_ve)
i, j = s.index('/* ---------- Đăng nhập ---------- */'), s.index('function dangXuat')
s = s[:i] + open(M + 'dn06.js', encoding='utf-8').read().strip() + '\n\n' + s[j:]
thay('</style>', '.dn-goiy{display:flex;flex-direction:column;gap:6px;margin-bottom:4px}.dn-goiy button{text-align:left;padding:11px 14px;border-radius:12px;border:1px solid var(--line);background:var(--primary-soft);color:var(--ink);font:inherit;font-weight:600;cursor:pointer}.dn-goiy button:hover{border-color:var(--primary)}select.inp{appearance:auto;color:var(--ink)}select.inp option{background:var(--card);color:var(--ink)}\n</style>')

# sau mỗi lần vẽ màn chính
for ham in ['veHocTap', 'veLuyen', 'veDe', 'veKetQua', 'veXepHang', 'veToi']:
    i = s.index('function ' + ham + '(')
    j = s.index('\nfunction ', i + 10)
    body = s[i:j]
    k = body.rfind("$('app').innerHTML = h;")
    if ham == 'veDangNhap':
        k2 = body.index("$('iMa').value")
        body = body[:k2] + "HOOK('sau_ve', 'dn');\n  " + body[k2:]
    else:
        assert k > 0, ham
        e = k + len("$('app').innerHTML = h;")
        body = body[:e] + "\n  HOOK('sau_ve', $('app').dataset.v);" + body[e:]
    s = s[:i] + body + s[j:]

# ô trống
thay("""  h += '<div class="chips">' + ht.map(""", """  h += '<div id="slot-hoc-top"></div><div class="chips">' + ht.map(""")
thay("""  var h = '<div class="card luyenhero">""", """  var h = '<div id="slot-luyen-top"></div><div class="card luyenhero">""")
thay("""    (kq.lyDo ? '<div class="muted small" style="margin-top:4px">' + esc(kq.lyDo) + '</div>' : '') + '</div></div>';""",
     """    (kq.lyDo ? '<div class="muted small" style="margin-top:4px">' + esc(kq.lyDo) + '</div>' : '') + '</div></div><div id="slot-kq"></div>';""")
thay("""  var h = '<div class="seg">' + [['tuan',""", """  var h = '<div id="slot-hang-top"></div><div class="seg">' + [['tuan',""")
thay("""'<div class="muted small">Còn <b style="color:var(--ink)">' + (c.mocSau - d.exp.tong) + ' EXP</b> lên cấp ' + (c.cap + 1) + '</div></div></div></div>';""",
     """'<div class="muted small">Còn <b style="color:var(--ink)">' + (c.mocSau - d.exp.tong) + ' EXP</b> lên cấp ' + (c.cap + 1) + '</div></div></div></div><div id="slot-toi-top"></div>';""")
thay("""    '<div>📝<b>' + d.exp.expLuyen + '</b><span>EXP luyện đề</span></div></div>';""",
     """    '<div>📝<b>' + d.exp.expLuyen + '</b><span>EXP luyện đề</span></div></div><div id="slot-toi-giua"></div>';""")
thay("""  }).join('') + '</div>';
  h += '<div class="card"><div class="row"><div class="who" style="margin:0;flex:1">""",
     """  }).join('') + '</div><div id="slot-toi-cuoi"></div>';
  h += '<div class="card"><div class="row"><div class="who" style="margin:0;flex:1">""")
thay("""<button class="themebtn" id="themeBtn\"""", """<span id="slot-brand"></span><button class="themebtn" id="themeBtn\"""")

# xếp hạng: gắn mã học sinh vào từng dòng + báo mô-đun
thay("""return '<div class="pd' + (t.laToi ? ' me' : '') + '">""", """return '<div class="pd' + (t.laToi ? ' me' : '') + '" data-hs="' + esc(t.ma || '') + '">""")
thay("""return '<div class="rank ' + (t.laToi ? 'me' : '') + '">""", """return '<div class="rank ' + (t.laToi ? 'me' : '') + '" data-hs="' + esc(t.ma || '') + '">""")
thay("""    $('xhBody').innerHTML = g;""", """    $('xhBody').innerHTML = g;
    HOOK('xep_hang', { r: r, loai: x.loai, pham: x.pham });""")

# nộp bài, lên cấp
thay("""      st.kq = kq; veKetQua();
      if (kq.lenCap) moLenCap(kq.cap);""", """      st.kq = kq; veKetQua();
      HOOK('nop_bai', kq);
      if (kq.lenCap) moLenCap(kq.cap);""")
thay("""function moLenCap(cap) {
  $('over').innerHTML = '<div class="over"><div>""", """function moLenCap(cap) {
  HOOK('len_cap', cap);
  hienOver('<div>""")
thay("""<button class="btn" id="bOk" style="margin-top:18px;min-width:200px">Tuyệt</button></div></div>';
  $('bOk').onclick = function () { $('over').innerHTML = ''; };""",
     """<button class="btn" data-dong="ok" style="margin-top:18px;min-width:200px">Tuyệt</button></div>');""")

# khởi động mô-đun
thay("function batDau() {\n", "function batDau() {\n  HOOK('khoi_dong');\n")

# ---- ghép mô-đun
js = sorted(f for f in glob.glob(M + 'mod_*.js') if '.pre' not in os.path.basename(f)); css = sorted(f for f in glob.glob(M + 'mod_*.css') if '.pre' not in os.path.basename(f))
if css:
    thay('</style>', '\n' + '\n'.join('/* ' + os.path.basename(f) + ' */\n' + open(f, encoding='utf-8').read().strip() for f in css) + '\n</style>')
if js:
    khoi = '\n'.join(open(f, encoding='utf-8').read().strip() for f in js)
    i = s.index('\nfunction khoiDong()')
    s = s[:i] + '\n\n/* ---------- Mô-đun ---------- */\n' + khoi + '\n' + s[i:]

out = sys.argv[1] if len(sys.argv) > 1 else D + 'index.html'
open(out, 'w', encoding='utf-8', newline='\n').write(s)
for k, sc in enumerate(re.findall(r'<script>(.*?)</script>', s, re.S)):
    assert '//' not in sc, ('// trong script', k)
    open(M + '_chk%d.js' % k, 'w', encoding='utf-8').write(sc)
print('ok', out, len(s), 'mod js:', [os.path.basename(f) for f in js], 'css:', [os.path.basename(f) for f in css])
