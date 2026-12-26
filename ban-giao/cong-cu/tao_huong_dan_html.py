# Gộp TAI-LIEU/00..09 thành một trang HUONG-DAN.html (mở bằng trình duyệt, không cần mạng).
#   python cong-cu/tao_huong_dan_html.py        (cần: pip install markdown)
# Sửa tài liệu thì sửa các tệp .md rồi chạy lại lệnh này.
import glob, html, os, re
import markdown

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = os.path.join(GOC, 'TAI-LIEU')
tep = sorted(glob.glob(os.path.join(TL, '0*.md')))

muc, than = [], []
for p in tep:
    ten = os.path.basename(p)
    id_ = ten[:2]
    s = open(p, encoding='utf-8').read()
    tieu_de = s.splitlines()[0].lstrip('# ').strip()
    # link giữa các tài liệu -> neo trong trang
    s = re.sub(r'\]\((0\d)-[A-Z0-9-]+\.md\)', r'](#m\1)', s)
    # chỗ giữ chỗ kiểu <tên mới> ngoài khối mã: thoát '<' để không bị hiểu là thẻ HTML
    phan = re.split(r'(```.*?```|`[^`\n]*`)', s, flags=re.S)
    s = ''.join(x if i % 2 else x.replace('<', '&lt;') for i, x in enumerate(phan))
    h = markdown.markdown(s, extensions=['tables', 'fenced_code', 'sane_lists'])
    h = h.replace('<h1>', '<h1 id="m%s">' % id_, 1)
    muc.append('<a href="#m%s">%s</a>' % (id_, html.escape(tieu_de)))
    than.append('<section>%s</section>' % h)

TRANG = '''<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hướng dẫn App Học Tập</title>
<style>
:root{--nen:#F2F6F7;--the:#FFFFFF;--chu:#16232A;--phu:#55666E;--nhan:#0E7C72;--vien:#D5E0E3;--ma:#EAF1F2}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--nen:#111A1F;--the:#18242A;--chu:#E4EDEF;--phu:#9AB0B6;--nhan:#5CC8B8;--vien:#2A3A41;--ma:#0D1519}}
:root[data-theme="dark"]{--nen:#111A1F;--the:#18242A;--chu:#E4EDEF;--phu:#9AB0B6;--nhan:#5CC8B8;--vien:#2A3A41;--ma:#0D1519}
*{box-sizing:border-box}
body{margin:0;background:var(--nen);color:var(--chu);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.khung{display:grid;grid-template-columns:260px minmax(0,1fr);gap:24px;max-width:1180px;margin:0 auto;padding:24px 16px}
nav{position:sticky;top:16px;align-self:start;background:var(--the);border:1px solid var(--vien);border-radius:14px;padding:14px}
nav b{display:block;margin-bottom:8px;color:var(--nhan)}
nav a{display:block;padding:6px 8px;border-radius:8px;color:var(--chu);text-decoration:none;font-size:14px}
nav a:hover{background:var(--ma)}
main{min-width:0}
section{background:var(--the);border:1px solid var(--vien);border-radius:14px;padding:8px 24px 20px;margin-bottom:20px}
h1{font-size:24px;color:var(--nhan);scroll-margin-top:16px}
h2{font-size:19px;margin-top:28px;border-bottom:1px solid var(--vien);padding-bottom:4px}
h3{font-size:16px}
a{color:var(--nhan)}
code{background:var(--ma);padding:1px 5px;border-radius:5px;font-size:.92em;font-family:Consolas,Menlo,monospace}
pre{background:var(--ma);padding:12px 14px;border-radius:10px;overflow-x:auto}
pre code{padding:0;background:none}
.bang{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:14px;margin:10px 0}
th,td{border:1px solid var(--vien);padding:6px 8px;text-align:left;vertical-align:top}
th{background:var(--ma)}
blockquote{margin:10px 0;padding:8px 14px;border-left:4px solid var(--nhan);background:var(--ma);border-radius:0 8px 8px 0}
.dau{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
button{background:var(--ma);color:var(--chu);border:1px solid var(--vien);border-radius:8px;padding:6px 10px;cursor:pointer}
@media (max-width:820px){.khung{grid-template-columns:1fr}nav{position:static}section{padding:4px 14px 16px}}
</style></head><body>
<div class="khung">
<nav><div class="dau"><b>App Học Tập – Hướng dẫn</b><button id="nutSang" type="button">Sáng/tối</button></div>
%MUC%</nav>
<main>%THAN%</main>
</div>
<script>
document.querySelectorAll('table').forEach(function(t){var d=document.createElement('div');d.className='bang';t.parentNode.insertBefore(d,t);d.appendChild(t);});
document.getElementById('nutSang').onclick=function(){var r=document.documentElement,toi=r.getAttribute('data-theme')?r.getAttribute('data-theme')==='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.setAttribute('data-theme',toi?'light':'dark');};
</script>
</body></html>'''
out = TRANG.replace('%MUC%', '\n'.join(muc)).replace('%THAN%', '\n'.join(than))
open(os.path.join(GOC, 'HUONG-DAN.html'), 'w', encoding='utf-8').write(out)
print('Xong: HUONG-DAN.html,', len(tep), 'mục')
