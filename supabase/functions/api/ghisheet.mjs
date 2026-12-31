/* Ghi điểm đề đã giao thẳng vào Sheet lớp, qua ứng dụng web Apps Script (ban-giao/ghi-sheet/GhiSheet.gs).
   Cần 2 secret của Edge Function: GHI_SHEET_URL, GHI_SHEET_KHOA. */

export function taoGhiSheet({ may, cauHinh, goiFetch }) {
  const moi = k => String((globalThis.Deno && globalThis.Deno.env.get(k)) || '').trim();
  const gonLop = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '').toLowerCase();
  const caiDat = () => ({ url: cauHinh ? cauHinh.url : moi('GHI_SHEET_URL'), khoa: cauHinh ? cauHinh.khoa : moi('GHI_SHEET_KHOA') });

  /* Ghi kết quả 1 lần giao k (từ kdKetQua_) vào Sheet từng lớp. canNgay: chỉ ghi khi Sheet có ngày học đúng tuần. */
  async function ghi(k, { loai, thang, n, thu, canNgay }) {
    const { url, khoa } = caiDat();
    const m = /^(\d{4})-(\d{2})$/.exec(String(thang || k.taoLuc || '').slice(0, 7));
    if (!m || !/^(btvn|kt15|kt50)$/.test(String(loai)) || !(Number(n) >= 0)) throw new Error('Chọn loại bài và tháng.');
    const tab = 'T' + Number(m[2]) + '_' + m[1];
    const dsLop = may.book.getSheetByName('Lop').hang.slice(1);
    const lops = [...new Set(k.em.map(e => e.lop))], kq = [];
    for (const lop of lops) {
      const diem = k.em.filter(e => e.lop === lop && e.diemCao != null).map(e => ({ ten: e.ten, diem: e.diemCao }));
      if (!diem.length) continue;
      const r = dsLop.find(x => x && gonLop(x[0]) === gonLop(lop));
      const file = r && /[-\w]{25,}/.exec(String(r[1] || ''));
      if (!file) { kq.push({ lop, loi: 'Lớp chưa có link Sheet.' }); continue; }
      try {
        const res = await (goiFetch || fetch)(url, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ khoa, file: file[0], tab, loai, n: Number(n) || 0, canNgay: canNgay === true, ngay: String(k.taoLuc || '').slice(0, 10), diem, thu: thu === true }) });
        const chu = await res.text();
        let d; try { d = JSON.parse(chu); } catch (e) { throw new Error('Apps Script không trả lời đúng (xem lại quyền triển khai "Bất kỳ ai").'); }
        kq.push(Object.assign({ lop }, d));
      } catch (e) { kq.push({ lop, loi: e.message }); }
    }
    return { tab, lop: kq };
  }

  /* args: [token, maGiao, loai, thang "2026-12" (rỗng = tháng giao), soCot (0 = tự tính theo tuần giao), thu, layDiem] */
  async function tay(args) {
    const [token, maGiao, loai, thang, n, thu, layDiem] = args;
    const k = await may.goi('gvGiaoDeKq', [token, maGiao, layDiem]);   /* kiểm tra đăng nhập và quyền lớp */
    const c = caiDat();
    if (!c.url || !c.khoa) throw new Error('Chưa cài quyền ghi Sheet (thiếu GHI_SHEET_URL, GHI_SHEET_KHOA trong Supabase). Tạm thời dùng nút Chép cột điểm.');
    return ghi(k, { loai, thang, n, thu: thu === true });
  }

  /* Tự ghi BTVN đã hết hạn (GitHub Actions gọi mỗi giờ). Gọi thừa không sao: chỉ điền ô trống, xong rồi thì đánh dấu. Không trả tên học sinh. */
  async function tuDong() {
    const c = caiDat();
    if (!c.url || !c.khoa) return { ok: true, chuaCai: true };
    await may.dongBo();
    const ds = (await may.chay(G => G.kdCanGhiSheet_())).kq;
    let xong = 0; const tin = [];
    for (const k of ds) {
      const r = await ghi(k, { loai: 'btvn', n: 0, canNgay: true });
      r.lop.forEach(l => tin.push(k.ma + ' ' + l.lop + ': ' + (l.loi ? l.loi : 'cột ' + l.n + ', ghi ' + l.ghi.length + (l.khongKhop.length ? ', không khớp: ' + l.khongKhop.join(', ') : ''))));
      if (r.lop.every(l => !l.loi)) { await may.chay(G => G.kdDaGhiSheet_(k.ma)); xong++; }
    }
    return { ok: true, de: ds.length, xong, tin };
  }
  return { tay, tuDong };
}
