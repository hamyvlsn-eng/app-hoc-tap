import sys, json, openpyxl
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
out = {}
for ws in wb.worksheets:
    rows = []
    for r in ws.iter_rows(values_only=True):
        rows.append(['' if v is None else (str(int(v)) if isinstance(v, float) and v.is_integer() else str(v)) for v in r])
    while rows and not any(rows[-1]): rows.pop()
    out[ws.title] = rows
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
