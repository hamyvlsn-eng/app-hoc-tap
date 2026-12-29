# Dựng giao diện ra phat-hanh/index.html (bản đưa lên web, có thẻ PWA).
#   python cong-cu/phat_hanh.py
# - Chạy cong-cu/giao-dien-v07/build_ui07.py (ghép index.pre06.html + các mod_*.js/css).
# - Thêm 3 thẻ PWA (manifest, biểu tượng).
# Sau đó dựng bản Supabase: (ở thư mục gốc của kho) node cong-cu/dung.mjs (UP=1 để thay bản chính thức).
# Đổi giao diện thì tăng số CACHE trong phat-hanh/sw.js.
import os, subprocess, sys, tempfile

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PH = os.path.join(GOC, 'phat-hanh', 'index.html')

# Thiếu 1 dấu } trong tệp css là mọi kiểu phía sau mất hết (29/12) → chặn ngay khi dựng.
import glob, re
for f in sorted(glob.glob(os.path.join(GOC, 'cong-cu', 'giao-dien-v07', 'mod_*.css'))):
    css = re.sub(r'/\*.*?\*/|"[^"\n]*"|'+"'[^'\\n]*'", '', open(f, encoding='utf-8').read(), flags=re.S)
    if css.count('{') != css.count('}'):
        sys.exit('LỖI CSS: %s lệch dấu ngoặc { %d / } %d' % (os.path.basename(f), css.count('{'), css.count('}')))

tam = os.path.join(tempfile.gettempdir(), 'hoctap_build.html')
subprocess.run([sys.executable, os.path.join(GOC, 'cong-cu', 'giao-dien-v07', 'build_ui07.py'), tam], check=True)
s = open(tam, encoding='utf-8').read()
for v in ('giao-dien-v06', 'giao-dien-v07'):   # build_ui07 để lại tệp kiểm tra cú pháp _chk*.js
    d = os.path.join(GOC, 'cong-cu', v)
    for f in os.listdir(d):
        if f.startswith('_chk') and f.endswith('.js'):
            os.remove(os.path.join(d, f))

PWA = ('<link rel="manifest" href="manifest.webmanifest">\n'
       '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
       '<link rel="icon" href="icon-192.png">\n')
moc = '<meta name="theme-color"'
i = s.index(moc)
j = s.index('\n', i) + 1
s = s[:j] + PWA + s[j:]
open(PH, 'w', encoding='utf-8', newline='\n').write(s)
print('Xong. phat-hanh/index.html', len(s), 'ký tự')
