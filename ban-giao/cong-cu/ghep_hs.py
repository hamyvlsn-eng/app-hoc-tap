import sys, re, unicodedata, difflib, json
import openpyxl

SRC = sys.argv[1]
OUT = sys.argv[2]
MONTHS = ['T7_2026', 'T8_2026', 'T9_2026', 'T10_2026', 'T11_2026']

def norm(s):
    s = unicodedata.normalize('NFC', str(s or ''))
    return re.sub(r'\s+', ' ', s).strip()

def key(ho, ten):
    return (norm(ho) + ' ' + norm(ten)).strip().lower()

wb = openpyxl.load_workbook(SRC, data_only=True, read_only=True)
danhba = []          # list of dict: id, ho, ten, key, ngay, thang
by_key = {}
log = []             # (thang, dong, ma_cu, ho_ten, ngay, ket_qua, ma_moi, ghi_chu)
stats = {}

for m in MONTHS:
    ws = wb[m]
    rows = []
    for i, r in enumerate(ws.iter_rows(min_row=5, max_col=4, values_only=True), start=5):
        ma, ho, ten, ngay = (list(r) + [None] * 4)[:4]
        if not norm(ten):
            continue
        rows.append((i, norm(ma), norm(ho), norm(ten), norm(ngay)))
    # trùng tên trong cùng tháng
    cnt = {}
    for _, _, ho, ten, _ in rows:
        cnt[key(ho, ten)] = cnt.get(key(ho, ten), 0) + 1
    st = stats.setdefault(m, {'tong': 0, 'tu_dong': 0, 'moi': 0, 'cho': 0})
    for i, ma, ho, ten, ngay in rows:
        st['tong'] += 1
        k = key(ho, ten)
        ht = norm(ho + ' ' + ten)
        if cnt[k] > 1:
            st['cho'] += 1
            log.append((m, i, ma, ht, ngay, 'CHỜ', '', f'Trùng tên trong tháng ({cnt[k]} dòng)'))
            continue
        if k in by_key:
            hs = by_key[k]
            note = '' if not hs['ngay'] or hs['ngay'] == ngay else f'Ngày vào lớp đổi: {hs["ngay"]} → {ngay}'
            hs['ngay'] = ngay or hs['ngay']
            st['tu_dong'] += 1
            log.append((m, i, ma, ht, ngay, 'TỰ ĐỘNG', hs['id'], note))
            continue
        # tìm tên gần giống
        def giong(a, b):
            if difflib.SequenceMatcher(None, a, b).ratio() >= 0.85:
                return True
            # thiếu họ / thêm họ: tên ngắn là phần cuối của tên dài (ít nhất 2 chữ)
            ngan, dai = sorted((a, b), key=len)
            return len(ngan.split()) >= 2 and dai.endswith(' ' + ngan)
        gan = [h for h in danhba if giong(h['key'], k)]
        if gan:
            st['cho'] += 1
            log.append((m, i, ma, ht, ngay, 'CHỜ', '', 'Gần giống: ' + '; '.join(f'{h["id"]} {h["ho_ten"]}' for h in gan)))
            continue
        hs = {'id': f'HS{len(danhba) + 1:04d}', 'ho_ten': ht, 'key': k, 'ngay': ngay, 'thang_dau': m}
        danhba.append(hs); by_key[k] = hs
        st['moi'] += 1
        log.append((m, i, ma, ht, ngay, 'MỚI' if m != MONTHS[0] else 'KHỞI TẠO', hs['id'], ''))

out = openpyxl.Workbook()
w1 = out.active; w1.title = 'Tổng hợp'
w1.append(['Tháng', 'Số dòng HS', 'Ghép tự động', 'Tạo mã mới', 'Chờ thầy xác nhận'])
for m in MONTHS:
    s = stats[m]; w1.append([m, s['tong'], s['tu_dong'], s['moi'], s['cho']])
w2 = out.create_sheet('Chi tiết')
w2.append(['Tháng', 'Dòng', 'Mã cũ trên Sheet', 'Họ tên', 'Ngày vào lớp', 'Kết quả', 'Mã cố định', 'Ghi chú'])
for x in log: w2.append(list(x))
w3 = out.create_sheet('Danh bạ')
w3.append(['Mã cố định', 'Họ tên', 'Ngày vào lớp (mới nhất)', 'Xuất hiện từ'])
for h in danhba: w3.append([h['id'], h['ho_ten'], h['ngay'], h['thang_dau']])
out.save(OUT)

print(json.dumps(stats, ensure_ascii=False))
print('Danh ba:', len(danhba))
for x in log:
    if x[5] == 'CHỜ' or x[7]:
        print(x)
