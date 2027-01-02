# Chạy toàn bộ kiểm thử tự động bằng một lệnh (Windows, Mac đều được; cần Node.js).
#   python cong-cu/chay_test.py
# Ghép 9 tệp ma-nguon/*.gs thành một tệp tạm rồi chạy 8 bộ test trong test/.
# Kết quả mong đợi: api 62, code 11, chuoi 27, de 94, diem 134, hieuung 30, linhvat 29, thuthach 55, tudong 46, nhieulop 35, khode 58 – không có dòng SAI.
import os, re, subprocess, sys, tempfile

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MN = os.path.join(GOC, 'ma-nguon')
T = os.path.join(GOC, 'test')
THU_TU = ['Code', 'Api', 'QuanLy', 'ModChuoi', 'ModDe', 'ModDiem', 'ModHuyHieuAn', 'ModLinhVat', 'ModThuThach', 'ModTuDong', 'ModKhoDe', 'ModTaTu', 'ModChuongMo', 'ModNhacViec', 'ModQuiz', 'ModLoiNhan', 'ModKhieuNai', 'ModVaoMoi', 'ModDacQuyen', 'ModKiemKhien', 'ModHopThu', 'ModTruyen', 'ModNopVo', 'ModTongQuan', 'ModAvatar', 'ModQua', 'ModCapNhat', 'ModGopY', 'ModLeoThap', 'ModChat']

code = os.path.join(tempfile.gettempdir(), 'hoctap_Code.js')
with open(code, 'w', encoding='utf-8', newline='\n') as o:
    for f in THU_TU:
        o.write(open(os.path.join(MN, f + '.gs'), encoding='utf-8').read() + '\n')

lop = os.path.join(T, 'du-lieu', 'test.json')
bank = os.path.join(T, 'du-lieu', 'bank.json')
BO = [
    ('kiemkhien', 'test_mod_kiemkhien.js', [code]),
    ('hopthu', 'test_mod_hopthu.js', [code]),
    ('truyen', 'test_mod_truyen.js', [code]),
    ('nopvo', 'test_mod_nopvo.js', [code]),
    ('cmmuon', 'test_cm_muon.js', [code]),
    ('chiamon', 'test_chia_mon.js', [code]),
    ('api', 'test_api.js', [code, lop, bank]),
    ('code', 'test_code.js', [code, lop]),
    ('chuoi', 'test_mod_chuoi.js', [code, lop, bank]),
    ('de', 'test_mod_de.js', [code, lop, bank]),
    ('diem', 'test_mod_diem.js', [code, lop, bank]),
    ('hieuung', 'test_mod_hieuung.js', [code]),
    ('dacquyen', 'test_mod_dacquyen.js', [code]),
    ('linhvat', 'test_mod_linhvat.js', [code, lop, bank]),
    ('thuthach', 'test_mod_thuthach.js', [code, lop, bank]),
    ('tudong', 'test_mod_tudong.js', [code, lop, bank]),
    ('nhieulop', 'test_nhieu_lop.js', [code, lop, bank]),
    ('khode', 'test_kho_de.js', [code, lop, bank]),
    ('tatu', 'test_mod_tatu.js', [code, lop, bank]),
]
loi = 0
for ten, tep, ts in BO:
    r = subprocess.run(['node', os.path.join(T, tep)] + ts, cwd=GOC, capture_output=True, text=True, encoding='utf-8', errors='replace')
    ra = (r.stdout + r.stderr).strip().splitlines()
    sai = [d for d in ra if d.startswith('SAI') or 'Error' in d]
    cuoi = ra[-1] if ra else '(không có kết quả)'
    tot = r.returncode == 0 and not sai
    loi += 0 if tot else 1
    print(('ĐẠT ' if tot else 'LỖI ') + ten.ljust(9) + cuoi[:120])
    for d in sai[:5]:
        print('      ' + d[:160])
print('\nTẤT CẢ ĐẠT' if loi == 0 else '\nCó %d bộ test lỗi – KHÔNG dán mã lên Apps Script.' % loi)
sys.exit(1 if loi else 0)
