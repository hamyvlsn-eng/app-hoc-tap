# Đồng bộ hệ thống linh vật từ APP HABIT/index.html sang mod_linhvat.js / mod_linhvat.css (App Học Tập).
# Chép NGUYÊN (không sửa hình): LINES, bộ vẽ _*, art*, ART, evo, hiệu ứng pixel FX + evfx, CSS .ev/.evfx/.evbig/...
# Chỉ đổi: // ghi chú -> /* */ (luật Apps Script), bọc trong IIFE, xuất ra window.LVH.
# Chạy: python dongbo_linhvat.py "<APP HABIT>/index.html" "<APP HOC TAP>/cong-cu/giao-dien-v06"
import re, sys
src, outdir = sys.argv[1], sys.argv[2].rstrip('/\\') + '/'
L = open(src, encoding='utf-8').read().split('\n')

def find(pat, start=0):
    for i in range(start, len(L)):
        if re.match(pat, L[i]): return i
    raise SystemExit('Không thấy: ' + pat)

def no_slash(block):
    out = []
    for ln in block:
        m = re.search(r'(^|\s)//\s?(.*)$', ln)
        if m:
            ln = ln[:m.start()] + m.group(1) + '/* ' + m.group(2).replace('*/', '* /').rstrip() + ' */'
            print('  ghi chú:', ln.strip()[:90])
        out.append(ln)
    s = '\n'.join(out)
    assert '//' not in s, [l for l in out if '//' in l][:3]
    return s

# --- JS ---
a = find(r'const LINES = \{')
sk0 = find(r'const SKINS = \[', a); sk1 = find(r'\];', sk0)
b = find(r'function evo\(', a); b2 = find(r'\}', b)
f0 = find(r'const FX = \{'); f1 = find(r'const FX_REDUCE', f0); f2 = find(r'\}, 35\);', f1)
js = L[a:sk0 - 1] + L[sk1 + 1:b2 + 1] + [''] + L[f0:f2 + 1]
body = no_slash(js)
for need in ['artDragon', 'artCat', 'artTree', 'artPhoenix', 'artHero', 'artSage', 'artWolf', 'artStar', 'function evo(', 'const evfx', 'function fxDraw']:
    assert need in body, need
JS = ('/* <DONG-BO-HABIT> Tự sinh bởi dongbo_linhvat.py từ APP HABIT/index.html. KHÔNG sửa tay; sửa ở Habit rồi chạy lại. */\n'
      'window.LVH = (function () {\n' + body + '\nreturn { LINES: LINES, evo: evo, evfx: evfx };\n})();\n/* </DONG-BO-HABIT> */')

# --- CSS ---
c0 = find(r'/\* ---- Tạo hình tiến hóa ---- \*/'); c1 = find(r'@media \(prefers-reduced-motion:reduce\)\{\.ev,\.ev \*', c0)
c2 = find(r'/\* ---- Hiệu ứng pixel \+ xem trước ---- \*/', c1); c3 = find(r'/\* hành trình \*/', c2)
r0 = find(r'@media \(prefers-reduced-motion:reduce\)\{\.mood-sleep', c3)
e0 = find(r'\.evbig \.bub\{width:max-content', r0); e1 = e0 + 1
m0 = find(r'@media \(prefers-reduced-motion:reduce\)\{\.evfx \.ev,', e1)
m1 = find(r'@media \(prefers-reduced-motion:reduce\)\{\.fxc\{display:none\}\}', m0)
css = L[c0:c1 + 1] + L[c2:c3] + [L[r0], L[e0], L[e1], L[m0], L[m1]]
bo = re.compile(r'^\.(lvl|rk|ladder|j|pick|chip|ava|wcrown|sndb|masc)')
css = [x for x in css if not bo.match(x.strip())]
CSS = '/* <DONG-BO-HABIT> Tự sinh từ APP HABIT/index.html, không sửa tay. */\n' + '\n'.join(css) + '\n/* </DONG-BO-HABIT> */'

def ghep(path, khoi):
    s = open(path, encoding='utf-8').read()
    i = s.index('/* <DONG-BO-HABIT>'); j = s.index('/* </DONG-BO-HABIT> */') + len('/* </DONG-BO-HABIT> */')
    open(path, 'w', encoding='utf-8', newline='\n').write(s[:i] + khoi + s[j:])

ghep(outdir + 'mod_linhvat.js', JS)
ghep(outdir + 'mod_linhvat.css', CSS)
print('ok js', len(JS), 'dòng', JS.count('\n'), '| css', len(CSS), 'dòng', CSS.count('\n'))
