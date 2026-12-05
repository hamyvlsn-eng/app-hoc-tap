/* Đọc / ghi Excel và tải Google Sheet công khai. XLSX (SheetJS) được truyền vào: Deno dùng npm:xlsx, Node dùng gói xlsx. */
export function layId(s) { const m = /[-\w]{25,}/.exec(String(s || '')); return m ? m[0] : ''; }

export function taoExcel(XLSX) {
  function docChuHienThi(buf) {
    const wb = XLSX.read(buf, { type: 'array', cellDates: false, cellNF: true, cellText: true });
    return {
      ten: (wb.Props && wb.Props.Title) || '',
      tabs: wb.SheetNames.map(n => ({ ten: n, hang: XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '', blankrows: true }).map(r => r.map(v => String(v == null ? '' : v))) }))
    };
  }
  function docDuLieuApp(buf) {
    const wb = XLSX.read(buf, { type: 'array', cellDates: false, cellNF: true });
    return wb.SheetNames.map(n => {
      const ws = wb.Sheets[n], ref = ws['!ref'];
      if (!ref) return { ten: n, hang: [] };
      const r = XLSX.utils.decode_range(ref), hang = [];
      for (let i = r.s.r; i <= r.e.r; i++) {
        const row = [];
        for (let j = 0; j <= r.e.c; j++) {
          const c = ws[XLSX.utils.encode_cell({ r: i, c: j })];
          if (!c || c.v == null) { row.push(''); continue; }
          if (c.t === 'n' && c.z && XLSX.SSF.is_date(c.z)) {
            const d = XLSX.SSF.parse_date_code(c.v), p = x => String(x).padStart(2, '0');
            const ngay = d.y + '-' + p(d.m) + '-' + p(d.d), gio = p(d.H) + ':' + p(d.M) + ':' + p(Math.floor(d.S));
            row.push(Math.floor(c.v) === c.v ? ngay : (c.v < 1 ? gio : ngay + ' ' + gio));
          } else if (c.t === 'n' || c.t === 'b') row.push(c.v);
          else if (c.t === 'e') row.push('');
          else row.push(String(c.v));
        }
        hang.push(row);
      }
      while (hang.length && !hang[hang.length - 1].some(v => v !== '')) hang.pop();
      return { ten: n, hang };
    });
  }
  function xuatDuLieuApp(dsTab) {
    const wb = XLSX.utils.book_new();
    dsTab.forEach(t => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(t.hang.length ? t.hang : [[]]), t.ten.slice(0, 31)));
    return XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  }
  return { docChuHienThi, docDuLieuApp, xuatDuLieuApp };
}

/** Tải Google Sheet (chia sẻ "Bất kỳ ai có đường liên kết") dạng xlsx → Uint8Array. */
export async function taiGoogle(id) {
  let res;
  try { res = await fetch('https://docs.google.com/spreadsheets/d/' + encodeURIComponent(id) + '/export?format=xlsx', { redirect: 'follow' }); }
  catch (e) { throw new Error('Không kết nối được Google (' + e.message + ').'); }
  const loai = res.headers.get('content-type') || '';
  if (!res.ok || /text\/html/.test(loai)) throw new Error(res.status === 404 ? 'Không thấy Sheet (sai link?).' : 'Sheet chưa chia sẻ bằng link (Chia sẻ → Bất kỳ ai có đường liên kết → Người xem).');
  return new Uint8Array(await res.arrayBuffer());
}
