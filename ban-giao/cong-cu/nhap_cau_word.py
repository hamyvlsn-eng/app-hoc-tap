"""Nhập câu hỏi từ file Word (bản GV, đáp án đánh dấu *) vào bảng NganHangCau.

Cách dùng:
  python nhap_cau_word.py <file.docx> <MA_DE> "<Chương>" <thư mục ra>
Ví dụ:
  python nhap_cau_word.py DE_KT_50P_KHI_LY_TUONG_101.docx KLT101 "Khí lí tưởng" ../ngan-hang

Quy ước file Word (theo mẫu đề VLSN):
  - "PHẦN 1/2/3." mở đầu mỗi phần; "Câu k:" mở đầu câu.
  - Phần 1 (TN): lựa chọn "A." ... "D.", đáp án đúng có dấu * trước chữ cái.
  - Phần 2 (ĐS): ý "a." ... "d.", ý đúng có dấu *.
  - Phần 3 (TLN): đáp án lấy từ mục "Đáp án:" cuối file ("Câu k: <số>").
Ra: <MA_DE>.xlsx (cột giống tab NganHangCau) + ảnh trong anh/ + danh sách cảnh báo.
"""
import sys, os, re, json
import docx
from docx.oxml.ns import qn
from openpyxl import Workbook

COT = ['MaCau', 'Chuong', 'Dang', 'DoKho', 'Loai', 'De', 'LuaChon', 'DapAn', 'LoiGiai', 'Anh', 'Nguon', 'Bat']


def phan_tu_theo_thu_tu(doc):
    """Duyệt body theo đúng thứ tự: đoạn văn và bảng."""
    for el in doc.element.body.iterchildren():
        if el.tag == qn('w:p'):
            yield 'p', docx.text.paragraph.Paragraph(el, doc)
        elif el.tag == qn('w:tbl'):
            yield 't', docx.table.Table(el, doc)


def anh_trong_doan(p, doc):
    out = []
    for blip in p._p.iter(qn('a:blip')):
        rid = blip.get(qn('r:embed'))
        if rid and rid in doc.part.related_parts:
            part = doc.part.related_parts[rid]
            out.append((part.blob, os.path.splitext(part.partname)[1] or '.png'))
    return out


def bang_html(t):
    rows = []
    for r in t.rows:
        rows.append('<tr>' + ''.join('<td>' + c.text.strip() + '</td>' for c in r.cells) + '</tr>')
    return '<table>' + ''.join(rows) + '</table>'


RE_PHAN = re.compile(r'^PHẦN\s*(\d)\b', re.I)
RE_CAU = re.compile(r'^Câu\s*(\d+)\s*[:.]\s*(.*)$', re.S)
# Lựa chọn chỉ bắt đầu ở đầu dòng hoặc sau dấu Tab (tránh nhầm "°C." trong nội dung)
RE_TN = re.compile(r'(?:^|(?<=\t))\s*(\*?)\s*([A-D])\.\s')
RE_DS = re.compile(r'^(\*?)\s*([a-d])\.\s*(.*)$', re.S)


def tach_lua_chon(text):
    """'A. x\tB. *y' -> [(sao, chữ, nội dung)]"""
    ms = list(RE_TN.finditer(text))
    if not ms or ms[0].start() != 0:
        return None
    out = []
    for i, m in enumerate(ms):
        end = ms[i + 1].start() if i + 1 < len(ms) else len(text)
        out.append((m.group(1) == '*', m.group(2), text[m.end():end].strip()))
    return out


def doc_file(path, ma_de, chuong, thu_muc_ra):
    doc = docx.Document(path)
    os.makedirs(os.path.join(thu_muc_ra, 'anh'), exist_ok=True)
    cau, cur, phan, dap_an_mode = [], None, 0, False
    dap_an_tln = {}
    for kind, x in phan_tu_theo_thu_tu(doc):
        if kind == 't':
            if cur and not dap_an_mode and phan:
                cur['de'].append(bang_html(x))
            continue
        text = x.text.strip()
        if text.lower().startswith('đáp án'):
            dap_an_mode = True
            cur = None
            continue
        m = RE_PHAN.match(text)
        if m:
            if not dap_an_mode:
                phan = int(m.group(1))
            else:
                phan_da = int(m.group(1))
            cur = None
            continue
        if dap_an_mode:
            mc = RE_CAU.match(text)
            if mc:
                dap_an_tln[int(mc.group(1))] = mc.group(2).strip()
            continue
        if not phan:
            continue
        mc = RE_CAU.match(text)
        if mc:
            cur = {'phan': phan, 'so': int(mc.group(1)), 'de': [mc.group(2).strip()], 'lc': [], 'anh': []}
            cau.append(cur)
        elif cur is not None and text:
            if phan == 1 and tach_lua_chon(text):
                cur['lc'].extend(tach_lua_chon(text))
            elif phan == 2 and RE_DS.match(text):
                s, ch, nd = RE_DS.match(text).groups()
                cur['lc'].append((s == '*', ch, nd.strip()))
            elif not cur['lc']:
                cur['de'].append(text)
        if cur is not None:
            for blob, ext in anh_trong_doan(x, doc):
                ten = f"{ma_de}-P{cur['phan']}-C{cur['so']:02d}-{len(cur['anh']) + 1}{ext}"
                with open(os.path.join(thu_muc_ra, 'anh', ten), 'wb') as f:
                    f.write(blob)
                cur['anh'].append('anh/' + ten)

    rows, canh_bao = [], []
    loai_ten = {1: 'TN', 2: 'DS', 3: 'TLN'}
    for c in cau:
        ma = f"{ma_de}-P{c['phan']}-C{c['so']:02d}"
        loai = loai_ten.get(c['phan'], '?')
        de = '\n'.join(s for s in c['de'] if s)
        lua_chon, dap_an = '', ''
        if loai == 'TN':
            chu = [x[1] for x in c['lc']]
            dung = [x[1] for x in c['lc'] if x[0]]
            if chu != ['A', 'B', 'C', 'D']:
                canh_bao.append(f'{ma}: lựa chọn đọc được {chu}')
            if len(dung) != 1:
                canh_bao.append(f'{ma}: có {len(dung)} đáp án đánh dấu *')
            lua_chon = json.dumps([x[2] for x in c['lc']], ensure_ascii=False)
            dap_an = ''.join(dung)
        elif loai == 'DS':
            chu = [x[1] for x in c['lc']]
            if chu != ['a', 'b', 'c', 'd']:
                canh_bao.append(f'{ma}: ý đọc được {chu}')
            lua_chon = json.dumps([x[2] for x in c['lc']], ensure_ascii=False)
            dap_an = ''.join('Đ' if x[0] else 'S' for x in c['lc'])
        elif loai == 'TLN':
            dap_an = dap_an_tln.get(c['so'], '')
            if not dap_an:
                canh_bao.append(f'{ma}: không thấy đáp án trong mục "Đáp án"')
        if not de:
            canh_bao.append(f'{ma}: thiếu nội dung đề')
        if re.search(r'hình bên|hình vẽ|như hình', de, re.I) and not c['anh']:
            canh_bao.append(f'{ma}: đề nhắc tới hình nhưng không thấy ảnh')
        rows.append([ma, chuong, '', '', loai, de, lua_chon, dap_an, '', ';'.join(c['anh']),
                     os.path.basename(path), 'TRUE'])
    wb = Workbook()
    ws = wb.active
    ws.title = 'NganHangCau'
    ws.append(COT)
    for r in rows:
        ws.append(r)
    ws2 = wb.create_sheet('CanhBao')
    ws2.append(['Cảnh báo'])
    for s in canh_bao:
        ws2.append([s])
    out = os.path.join(thu_muc_ra, ma_de + '.xlsx')
    wb.save(out)
    return rows, canh_bao, out


if __name__ == '__main__':
    path, ma_de, chuong, ra = sys.argv[1:5]
    rows, cb, out = doc_file(path, ma_de, chuong, ra)
    from collections import Counter
    print('Đã ghi', out)
    print('Số câu theo loại:', dict(Counter(r[4] for r in rows)), '| ảnh:', sum(1 for r in rows if r[9]))
    print('Cảnh báo:', len(cb))
    for s in cb:
        print('  -', s)
