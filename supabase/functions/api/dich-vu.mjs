/* Xử lý yêu cầu của trang học sinh/giáo viên và trang quản trị. Dùng chung cho Edge Function và kiểm thử.
   Yêu cầu: POST, thân là chữ JSON.
   - App:       { fn, args }                          → { ok, v } | { ok:false, error }
   - Quản trị:  { quanTri: 'việc', matKhau, ... }      → { ok, ... } | { ok:false, loi } */
import { May, CanNhap, dinhDangNgay } from './may.mjs';
import { layId, taiGoogle } from './excel.mjs';
import { layVapid, guiHangCho } from './day.mjs';
import { taoNopVo } from './nopvo.mjs';
import { taoDua, HAM_DUA } from './dua.mjs';
import { taoAvatar, HAM_AV } from './avatar.mjs';
import { taoQua, HAM_QUA } from './qua.mjs';
import { taoChat, HAM_CHAT } from './chat.mjs';
import { taoGhiSheet } from './ghisheet.mjs';

export const HAM_MENU = [
  ['caiDat', '1. Cài đặt các tab', 'Tạo tab còn thiếu, thêm dòng cấu hình mới. Không mất dữ liệu.'],
  ['dongBoNgay', '2. Đồng bộ ngay', 'Tải lại các Google Sheet lớp rồi đọc điểm danh, BTVN, vở, quiz… (làm lần lượt từng lớp).'],
  ['apDungXacNhan', '3. Áp dụng xác nhận ghép (ChoGhep)', 'Sau khi điền cột GanMa ở tab ChoGhep.'],
  ['batDongBoTuDong', '4. Bật tự động mỗi giờ', 'GitHub Actions tự đồng bộ + cộng điểm lớp mỗi giờ.'],
  ['capPinChuaCo', '5. Cấp PIN cho em chưa có', 'Hiện phiếu PIN để in.'],
  ['datLaiPin', '6. Đặt lại PIN', ''],
  ['gopHaiMa', '7. Gộp 2 mã của cùng 1 em', ''],
  ['danhDauNghi', '8. Đánh dấu nghỉ học', ''],
  ['datMatKhauGV', '9. Đặt mật khẩu giáo viên', ''],
  ['taoMaGiaoVien', '10. Tạo mã giáo viên từ bảng phân công', 'Cần Sheet phân công chia sẻ bằng link.']
];

function giaTriO(s) {
  s = String(s);
  if (s === 'TRUE' || s === 'FALSE') return s === 'TRUE';
  if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(s)) return Number(s);
  return s;
}
function bangNhau(a, b) { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; }
const b64 = u8 => { let s = ''; const b = new Uint8Array(u8); for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); };
const tuB64 = s => Uint8Array.from(atob(String(s).replace(/^data:[^,]*,/, '')), c => c.charCodeAt(0));

export function taoDichVu({ kho, gsCode, excel, matKhauQuanTri, taiSheet, khoaAi, khoaClaude, goiAi }) {
  let nopVo = null, dua = null, avatar = null, qua = null, chat = null;
  const may = new May(kho, gsCode);
  const tai = taiSheet || taiGoogle;
  let khoaSai = 0;

  async function taiNgoai(id, nhan) {
    const d = excel.docChuHienThi(await tai(id));
    await kho.ghiNgoai(id, d.ten || nhan || id, 'google', d.tabs);
    may.ngoai.delete(id);
    return d.tabs.length;
  }
  async function lamMoi(ids) {
    const co = new Map((await kho.dsNgoai()).map(x => [x.id, x]));
    const kq = [];
    for (const [id, nhan] of ids) {
      if (co.get(id) && co.get(id).nguon === 'tep') continue;
      try { kq.push(nhan + ': tải ' + (await taiNgoai(id, nhan)) + ' tab'); } catch (e) { kq.push(nhan + ': ' + e.message); }
    }
    return kq;
  }

  let daKiem = false;
  async function damBao() { /* lần đầu, cơ sở dữ liệu còn trống → tạo các tab */
    if (daKiem) return;
    await may.dongBo();
    if (!may.book.getSheetByName('CauHinh')) await may.goiHam('caiDat');
    daKiem = true;
  }

  async function app(fn, args) {
    await damBao();
    if (HAM_AV.test(fn)) { avatar = avatar || taoAvatar({ kho, may }); return avatar(fn, args); }   /* avatar & vàng (avatar.mjs) */
    if (HAM_CHAT.test(fn)) { chat = chat || taoChat({ kho, may }); return chat(fn, args); }   /* trò chuyện nhóm lớp (chat.mjs) */
    if (HAM_QUA.test(fn)) { qua = qua || taoQua({ kho, may }); return qua(fn, args); }   /* quà theo cấp (qua.mjs) */
    if (fn === 'gvGiaoDeGhiSheet') return taoGhiSheet({ may }).tay(args);   /* ghi điểm vào Sheet lớp (ghisheet.mjs) */
    if (HAM_DUA.test(fn)) { dua = dua || taoDua({ kho, may }); return dua(fn, args); }   /* đua xe cả lớp (dua.mjs) */
    if (fn === 'modNopVoTai' || fn === 'gvNopVoBang' || fn === 'gvNopVoChiTiet' || fn === 'gvNopVoDocLai' || fn === 'gvNopVoChamLai') {   /* ảnh vở / BTVN + AI (nopvo.mjs) */
      nopVo = nopVo || taoNopVo({ kho, may, khoaAi: khoaAi !== undefined ? khoaAi : String((globalThis.Deno && globalThis.Deno.env.get('GEMINI_API_KEY')) || (globalThis.process && process.env && process.env.GEMINI_API_KEY) || '').trim().replace(/^["']|["']$/g, ''), khoaClaude: khoaClaude !== undefined ? khoaClaude : String((globalThis.Deno && globalThis.Deno.env.get('ANTHROPIC_API_KEY')) || '').trim(), goiFetch: goiAi });
      return nopVo(fn, args);
    }
    if (fn === 'gvTaiAnhDe') {   /* [token, base64 ảnh đã thu nhỏ ở trình duyệt, kiểu] → { url } */
      await may.goi('gvXacThuc', [args[0]]);
      const loai = /^image\/(jpeg|png|webp|gif)$/.test(String(args[2] || '')) ? String(args[2]) : 'image/jpeg';
      const bytes = tuB64(args[1] || '');
      if (!bytes.length) throw new Error('Ảnh trống.');
      if (bytes.length > 3 * 1024 * 1024) throw new Error('Ảnh quá lớn (tối đa 3 MB).');
      const d = new Date(), thang = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2);
      const ten = thang + '/' + d.getTime().toString(36) + Math.random().toString(36).slice(2, 8) + '.' + loai.split('/')[1].replace('jpeg', 'jpg');
      return { url: await kho.taiAnh(ten, bytes, loai) };
    }
    if (fn === 'gvCapNhatNgay') {
      await may.dongBo();
      const ids = may.idNgoai(String(args[1] || ''));
      may.ngoai.clear();   /* dùng bản sao Sheet lớp mới nhất (GitHub Actions tải lại mỗi giờ); không đọc Excel trong Edge cho khỏi vượt giới hạn CPU */
      return (await may.chay(G => G.goi(fn, args), { ngoai: [...ids.keys()] })).kq;
    }
    if (fn === 'tbKhoa') return { pub: (await layVapid(may)).pub };   /* khoá công khai để trình duyệt đăng ký nhận thông báo */
    const kq = await may.goi(fn, args);
    if (may.kv.TB_CO) { try { await guiHangCho(may); } catch (e) { } }   /* có tin đến hạn (vd vừa cộng điểm / giao đề) → gửi luôn */
    return kq;
  }

  async function quanTri(b) {
    const viec = String(b.quanTri);
    if (!matKhauQuanTri) return { ok: false, loi: 'Chưa đặt mật khẩu quản trị (secret MAT_KHAU_QUAN_TRI).' };
    if (!bangNhau(b.matKhau || '', matKhauQuanTri)) { khoaSai++; await new Promise(r => setTimeout(r, Math.min(5000, 600 * khoaSai))); return { ok: false, canDangNhap: true, loi: 'Sai mật khẩu.' }; }
    khoaSai = 0;
    await damBao();
    if (viec === 'dang-nhap') return { ok: true };
    if (viec === 'trang-thai') {
      await may.dongBo();
      const ngoai = new Map((await kho.dsNgoai()).map(x => [x.id, x])), can = may.idNgoai();
      const ch = may.book.getSheetByName('CauHinh');
      return {
        ok: true, ver: may.G.APP_VER, tabs: may.book.sheets.map(s => ({ ten: s.ten, soHang: Math.max(0, s.getLastRow() - 1) })),
        lich: may._dsLich().map(t => ({ ham: t.ham, gio: t.gio })), menu: HAM_MENU,
        lop: (may.book.getSheetByName('Lop') || { hang: [] }).hang.slice(1).filter(r => r && r[0] && String(r[2]).toUpperCase() !== 'FALSE').map(r => String(r[0])),
        lopId: Object.fromEntries((may.book.getSheetByName('Lop') || { hang: [] }).hang.slice(1).filter(r => r && r[0]).map(r => [String(r[0]), layId(r[1])])),
        ngoai: [...new Set([...can.keys(), ...ngoai.keys()])].map(id => Object.assign({ id, nhan: can.get(id) || '', coDung: can.has(id) }, ngoai.get(id) ? { ten: ngoai.get(id).ten, nguon: ngoai.get(id).nguon, capNhat: ngoai.get(id).cap_nhat } : {})),
        nhatKy: await kho.docNhatKy(30),
        linkApp: ch ? (ch.hang.find(r => r && r[0] === 'LINK_APP') || [])[1] || '' : ''
      };
    }
    if (viec === 'tab') {
      await may.dongBo();
      const s = may.book.getSheetByName(String(b.ten || ''));
      if (!s) throw new Error('Không có tab này.');
      const tim = String(b.tim || '').toLowerCase(), tu = Math.max(0, Number(b.tu) || 0), so = Math.min(500, Number(b.so) || 100);
      const n = s.getLastRow(), w = s.getLastColumn(), dau = (s.hang[0] || []).slice(0, w);
      let ds = [];
      for (let i = 1; i < n; i++) { const r = s.hang[i] || []; if (!tim || r.some(v => String(v).toLowerCase().indexOf(tim) >= 0)) ds.push(i); }
      const tong = ds.length; ds = ds.slice(tu, tu + so);
      return { ok: true, tieuDe: Array.from({ length: w }, (_, j) => dau[j] == null ? '' : dau[j]), tong, hang: ds.map(i => ({ i: i + 1, o: Array.from({ length: w }, (_, j) => { const v = (s.hang[i] || [])[j]; return v == null ? '' : v; }) })) };
    }
    if (viec === 'tab-sua') {
      await may.chay(G => {
        const s = G.SpreadsheetApp.getActive().getSheetByName(b.ten);
        if (!s) throw new Error('Không có tab ' + b.ten);
        (b.sua || []).forEach(x => s.getRange(Number(x.hang), Number(x.cot)).setValue(giaTriO(x.v)));
        (b.them || []).forEach(r => s.appendRow(r.map(giaTriO)));
        (b.xoa || []).map(Number).filter(i => i >= 2).sort((a, c) => c - a).forEach(i => s.deleteRow(i));
        G.PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now()));
      });
      await kho.ghiNhatKy('Sửa tab ' + b.ten, (b.sua || []).length + ' ô, thêm ' + (b.them || []).length + ', xoá ' + (b.xoa || []).length);
      return { ok: true };
    }
    if (viec === 'dong-bo-lop') { /* đồng bộ 1 lớp (trang quản trị gọi lần lượt từng lớp) */
      await may.dongBo();
      const lop = String(b.lop || ''), ids = may.idNgoai(lop);
      if (!ids.size) throw new Error('Không thấy link Sheet của lớp ' + lop);
      const truoc = b.khongTai ? [] : await lamMoi(ids);
      may.ngoai.clear();
      const kq = await may.chay(G => G.dongBo_(lop), { ngoai: [...ids.keys()] });
      const tom = kq.kq && typeof kq.kq === 'object' ? JSON.stringify(kq.kq).slice(0, 300) : String(kq.kq || '');
      await kho.ghiNhatKy('Đồng bộ ' + lop, truoc.concat(kq.tin).join(' | ') + (tom ? ' ' + tom : ''));
      return { ok: true, tin: truoc.concat(kq.tin), kq: kq.kq };
    }
    if (viec === 'lv-anh') {   /* ảnh linh vật tự vẽ: xem / tải lên / xoá */
      await may.dongBo();
      if (b.batTat !== undefined || b.macDinh !== undefined) {
        const kq = await may.chay(G => G.qtLvBatTat_(String(b.line), b.batTat !== undefined ? b.batTat === 'tat' : !!b.macDinh));
        await kho.ghiNhatKy('Linh vật về mặc định', String(b.line));
        return Object.assign({ ok: true }, kq.kq);
      }
      if (b.xoa) {
        const kq = await may.chay(G => G.qtLvAnhDat_(String(b.line), Number(b.k), ''));
        await kho.ghiNhatKy('Xoá ảnh linh vật', b.line + ' mức ' + (Number(b.k) + 1));
        return Object.assign({ ok: true }, (await may.chay(G => G.qtLvTatCa_())).kq);
      }
      if (b.b64) {
        const loai = /^image\/(png|jpeg|webp|gif)$/.test(String(b.loai || '')) ? String(b.loai) : 'image/png';
        const bytes = tuB64(b.b64);
        if (!bytes.length) throw new Error('Ảnh trống.');
        if (bytes.length > 3 * 1024 * 1024) throw new Error('Ảnh quá lớn (tối đa 3 MB).');
        const line = String(b.line || '').replace(/[^a-z0-9]/g, ''), k = Math.floor(Number(b.k));
        const url = await kho.taiAnh('linhvat/' + line + '-' + k + '-' + Date.now().toString(36) + '.' + loai.split('/')[1].replace('jpeg', 'jpg'), bytes, loai);
        const kq = await may.chay(G => G.qtLvAnhDat_(line, k, url));
        await kho.ghiNhatKy('Ảnh linh vật', line + ' mức ' + (k + 1));
        return Object.assign({ ok: true }, (await may.chay(G => G.qtLvTatCa_())).kq);
      }
      return Object.assign({ ok: true }, (await may.chay(G => G.qtLvTatCa_())).kq);
    }
    if (viec === 'lv-moi') {   /* thêm / sửa / ẩn linh vật cô tự vẽ */
      await may.dongBo();
      const kq = await may.chay(G => G.qtLvMoi_(String(b.viecLv || ''), b.lv || {}));
      await kho.ghiNhatKy('Linh vật mới: ' + (b.viecLv || ''), String((b.lv && (b.lv.n || b.lv.id)) || ''));
      return Object.assign({ ok: true }, kq.kq);
    }
    if (viec === 'dac-quyen') {   /* linh vật đặc quyền: danh sách em đạt / gần đạt (tự cập nhật mỗi lần đồng bộ) */
      await may.dongBo();
      const kq = await may.chay(G => G.qtDacQuyen_());
      return { ok: true, ds: kq.kq };
    }
    if (viec === 'vao-app') {   /* thống kê học sinh vào app (tuần, lớp) */
      await may.dongBo();
      const kq = await may.chay(G => G.qtThongKeVaoApp_());
      return { ok: true, tk: kq.kq };
    }
    if (viec === 'chay') {
      const ham = String(b.ham || ''), nhap = Array.isArray(b.nhap) ? b.nhap : [];
      if (!HAM_MENU.some(m => m[0] === ham)) throw new Error('Không có chức năng ' + ham);
      if (ham === 'dongBoNgay') return { ok: false, loi: 'Trang quản trị đồng bộ lần lượt từng lớp – hãy tải lại trang quản trị.' };
      await may.dongBo();
      const ids = new Map();
      nhap.forEach(v => { const id = layId(v); if (id) ids.set(id, 'Sheet đã nhập'); });
      if (ham === 'taoMaGiaoVien') [...may.idNgoai()].filter(x => /phân công/.test(x[1])).forEach(x => ids.set(x[0], x[1]));
      const truoc = ids.size ? await lamMoi(ids) : [];
      may.ngoai.clear();
      try {
        const kq = await may.goiHam(ham, { nhap, ngoai: [...ids.keys()] });
        await kho.ghiNhatKy(ham, truoc.concat(kq.tin).join(' | ') || 'xong');
        return { ok: true, tin: truoc.concat(kq.tin), hop: kq.hop };
      } catch (e) {
        if (e instanceof CanNhap || e.message === 'CAN_NHAP') return { ok: true, canNhap: { tieuDe: e.tieuDe, loiNhac: e.loiNhac }, tin: truoc };
        await kho.ghiNhatKy(ham, 'LỖI: ' + e.message);
        return { ok: false, loi: e.message, tin: truoc.concat(e.phien ? e.phien.tin : []) };
      }
    }
    if (viec === 'ngoai-tai') {
      const id = layId(b.id); if (!id) throw new Error('Link/ID Google Sheet không hợp lệ.');
      return { ok: true, soTab: await taiNgoai(id, b.nhan) };
    }
    if (viec === 'ngoai-lay-tep') { /* chỉ tải tệp Excel của Google Sheet (việc đọc tệp để trình duyệt làm) */
      const id = layId(b.id); if (!id) throw new Error('Link/ID Google Sheet không hợp lệ.');
      return { ok: true, tep: b64(await tai(id)) };
    }
    if (viec === 'ngoai-luu') { /* trình duyệt đã đọc tệp → lưu bản sao chữ hiển thị */
      const id = layId(b.id); if (!id) throw new Error('Thiếu ID Google Sheet.');
      if (!Array.isArray(b.tabs)) throw new Error('Thiếu dữ liệu.');
      const tabs = b.tabs.map(t => ({ ten: String(t.ten), hang: (t.hang || []).map(r => (r || []).map(v => String(v == null ? '' : v))) }));
      await kho.ghiNgoai(id, String(b.ten || id).slice(0, 200), b.nguon === 'tep' ? 'tep' : 'google', tabs); may.ngoai.delete(id);
      return { ok: true, soTab: tabs.length };
    }
    if (viec === 'ngoai-len') {
      const id = layId(b.id); if (!id) throw new Error('Thiếu ID Google Sheet.');
      const d = excel.docChuHienThi(tuB64(b.tep));
      await kho.ghiNgoai(id, b.ten || d.ten || id, 'tep', d.tabs); may.ngoai.delete(id);
      return { ok: true, soTab: d.tabs.length };
    }
    if (viec === 'ngoai-xoa') { await kho.xoaNgoai(String(b.id)); may.ngoai.delete(String(b.id)); return { ok: true }; }
    if (viec === 'nhap-du-lieu') {
      const ds = (Array.isArray(b.tabs) ? b.tabs.map(t => ({ ten: String(t.ten), hang: t.hang || [] })) : excel.docDuLieuApp(tuB64(b.tep))).filter(t => t.hang.length);
      if (!ds.some(t => t.ten === 'CauHinh' || t.ten === 'HocSinh')) throw new Error('Tệp không giống Sheet DATABASE của app (không có tab CauHinh / HocSinh).');
      await kho.thayTatCa(ds);
      may.cache.clear();
      await may.goiHam('caiDat');
      await may.chay(G => G.PropertiesService.getScriptProperties().setProperty('DATA_VER', String(Date.now())));
      await kho.ghiNhatKy('Nhập dữ liệu Excel', ds.map(t => t.ten + ' ' + Math.max(0, t.hang.length - 1)).join(', '));
      return { ok: true, tabs: ds.map(t => ({ ten: t.ten, soHang: Math.max(0, t.hang.length - 1) })) };
    }
    if (viec === 'xuat-du-lieu') {
      await may.dongBo();
      const ten = 'app-hoc-tap-' + dinhDangNgay(new Date(), null, 'yyyy-MM-dd-HHmm') + '.xlsx', tabs = may.book.sheets.map(s => ({ ten: s.ten, hang: s.hang }));
      if (b.json) return { ok: true, ten, tabs };   /* trình duyệt tự dựng tệp Excel */
      return { ok: true, ten, tep: b64(excel.xuatDuLieuApp(tabs)) };
    }
    if (viec === 'xoa-bo-dem') { may.cache.clear(); return { ok: true }; }
    return { ok: false, loi: 'Không có việc ' + viec };
  }

  return {
    may,
    async xuLy(chu) {
      let b;
      try { b = JSON.parse(chu || '{}'); } catch (e) { return { ok: false, error: 'Yêu cầu không hợp lệ.' }; }
      if (b && b.tuDong === 'ghi-sheet') {   /* tự ghi BTVN vào Sheet lớp; chỉ trả số lượng, chi tiết vào nhật ký quản trị */
        try {
          await damBao();
          const r = await taoGhiSheet({ may }).tuDong();
          if (r.tin && r.tin.length) await kho.ghiNhatKy('Tự ghi điểm vào Sheet', r.tin.join(' | '));
          return { ok: true, chuaCai: !!r.chuaCai, de: r.de || 0, xong: r.xong || 0 };
        } catch (e) { return { ok: false, loi: e.message }; }
      }
      if (b && b.quanTri) {
        try { return await quanTri(b); } catch (e) { return { ok: false, loi: e && e.message ? e.message : String(e) }; }
      }
      try { return { ok: true, v: await app(String(b.fn || ''), Array.isArray(b.args) ? b.args : []) }; }
      catch (e) { return { ok: false, error: e && e.message ? e.message : String(e) }; }
    }
  };
}
