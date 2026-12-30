/* Kiểm thử bản Supabase: SQL migration thật (PGlite) + kho.mjs qua REST giả lập + dịch vụ + 2 máy ghi chồng. node test/kiem-thu.mjs */
process.env.TZ = 'Asia/Ho_Chi_Minh';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';
import { taoRestGia } from './rest-gia.mjs';
import { taoKho } from '../supabase/functions/api/kho.mjs';
import { taoExcel } from '../supabase/functions/api/excel.mjs';
import { taoDichVu } from '../supabase/functions/api/dich-vu.mjs';
import { May } from '../supabase/functions/api/may.mjs';
const GS = fs.readFileSync(new URL('../docs/gs.js', import.meta.url), 'utf8');
const T = path.dirname(fileURLToPath(import.meta.url));
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a).slice(0, 300), '!=', JSON.stringify(b)); } };
const that = (c, m) => eq(!!c, true, m);

const rest = await taoRestGia(path.join(T, '..', 'supabase/migrations/001_khoi_tao.sql'), 18790);
const kho = taoKho(rest.url, 'KHOA_DICH_VU');
const lopData = JSON.parse(fs.readFileSync(path.join(T, 'du-lieu', 'test.json'), 'utf8'));
const wb = XLSX.utils.book_new();
Object.keys(lopData).forEach(n => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(lopData[n].map(r => r.map(v => v == null ? '' : String(v)))), n));
const xlsxLop = new Uint8Array(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }));
let soLanTai = 0;
const dv = taoDichVu({ kho, gsCode: GS, excel: taoExcel(XLSX), matKhauQuanTri: 'mk-qt-123', taiSheet: async id => { soLanTai++; if (id.startsWith('KHONG')) throw new Error('Sheet chưa chia sẻ bằng link'); return xlsxLop; } });
const goi = async (fn, args) => dv.xuLy(JSON.stringify({ fn, args }));
const qt = async (viec, b) => dv.xuLy(JSON.stringify(Object.assign({ quanTri: viec, matKhau: 'mk-qt-123' }, b || {})));

// 1. SQL: ghi chồng bị chặn
await kho.luu([{ ten: 'Thu', thuTu: 0, phien: 0, hang: [['a']] }], [], { X: '1' });
let loi = ''; try { await kho.luu([{ ten: 'Thu', thuTu: 0, phien: 5, hang: [['b']] }], [], {}); } catch (e) { loi = e.message; }
that(/XUNG_DOT/.test(loi), 'SQL chặn ghi chồng (phien lệch)');
const r2 = await kho.luu([{ ten: 'Thu', thuTu: 0, phien: 1, hang: [['c']] }], ['KhongCo'], { X: null, Y: '2' });
eq(r2, { Thu: 2 }, 'SQL tăng phiên');
eq(await kho.docKv(), { Y: '2' }, 'kv xoá/ghi');
await kho.luu([], ['Thu'], {});

// 2. Lần đầu: tự cài đặt
const sai = await qt('trang-thai', { matKhau: 'sai' });
that(!sai.ok && sai.canDangNhap, 'sai mật khẩu quản trị');
const tt = await qt('trang-thai');
that(tt.ok && tt.tabs.some(x => x.ten === 'CauHinh') && tt.tabs.some(x => x.ten === 'NganHangCau'), 'tự tạo tab lần đầu ' + JSON.stringify(tt).slice(0, 200));
eq(tt.ver, '0.9.0', 'phiên bản');

// 3. Thêm lớp + đồng bộ từng lớp
const ID = 'ID_TEST_LOP_ABCDEFGHIJ_1234567890';
await qt('tab-sua', { ten: 'Lop', them: [['Lớp TEST', 'https://docs.google.com/spreadsheets/d/' + ID + '/edit', 'TRUE']] });
const t2 = await qt('trang-thai');
eq(t2.lop, ['Lớp TEST'], 'danh sách lớp cho đồng bộ');
const db1 = await qt('dong-bo-lop', { lop: 'Lớp TEST' });
that(db1.ok && /tải \d+ tab/.test(db1.tin[0]), 'đồng bộ 1 lớp ' + JSON.stringify(db1).slice(0, 300));
const hs = await qt('tab', { ten: 'HocSinh', so: 500 });
that(hs.tong > 5, 'có học sinh (' + hs.tong + ')');

// 4. PIN + đăng nhập HS
const p1 = await qt('chay', { ham: 'capPinChuaCo' });
that(p1.canNhap, 'hỏi nhập lớp');
const p2 = await qt('chay', { ham: 'capPinChuaCo', nhap: [''] });
that(p2.ok && p2.hop.length === 1, 'phiếu PIN');
const m = /Mã:\s*(\S+)\s+PIN:\s*(\d+)/.exec(p2.hop[0].html.replace(/<[^>]+>/g, ' '));
const dn = await goi('dangNhap', [m[1], m[2]]);
that(dn.ok && dn.v.token, 'HS đăng nhập ' + JSON.stringify(dn).slice(0, 200));
const d = await goi('layDuLieu', [dn.v.token]); that(d.ok && d.v.hs, 'layDuLieu');

// 5. GV + kho đề + Word
const g = await qt('chay', { ham: 'datMatKhauGV', nhap: ['Thầy Test', '*', 'matkhau123'] });
that(g.ok && !g.canNhap, 'đặt mật khẩu GV');
const gv = await goi('gvDangNhap', ['Thầy Test', 'matkhau123']); that(gv.ok, 'GV đăng nhập');
const tk = gv.v.token;
const xml = fs.readFileSync(path.join(T, 'du-lieu', 'document.xml'), 'utf8');
const dx = await goi('gvDeDocxXml', [tk, xml, '', 'de.docx']); eq(dx.v && dx.v.baoCao.tong, 7, 'đọc Word');
const dx2 = await goi('gvDeDocx', [tk, fs.readFileSync(path.join(T, 'du-lieu', 'de_mau.docx')).toString('base64'), 'de.docx']); eq(dx2.v && dx2.v.baoCao.tong, 7, 'đọc Word (máy chủ giải nén)');
const doc = await goi('gvDeDoc', [tk, dx.v.chu]);
const luu = await goi('gvDeLuu', [tk, doc.v.cau, 'Chương III. Khối lượng riêng và áp suất', 2, { lop: '8', mon: 'Vật lý', boDe: 'Đề thử' }]);
eq(luu.ok && [luu.v.them, luu.v.boDe], [7, 'BD001'], 'lưu câu + bộ đề');
eq((await goi('gvKhoTim', [tk, { tuKhoa: 'acid' }])).v.tong, 1, 'tìm từ khoá');
{ // đề lẫn: chương / độ khó riêng từng câu, rồi sửa độ khó theo chương
  const lan = doc.v.cau.slice(0, 3).map((c, i) => Object.assign({}, c, i === 0 ? { doKhoRieng: 4, chuongRieng: 'Chương II. Phản ứng hoá học' } : i === 1 ? { doKhoRieng: 3 } : {}));
  const l2 = await goi('gvDeLuu', [tk, lan, 'Chương III. Khối lượng riêng và áp suất', 1, { lop: '8', mon: 'Vật lý', boDe: 'Đề lẫn' }]);
  const bd = (await goi('gvBoDeXem', [tk, l2.v.boDe])).v.cau;
  eq(bd.map(c => [c.chuong.split('.')[0], c.doKho]), [['Chương II', 4], ['Chương III', 3], ['Chương III', 1]], 'lưu chương / độ khó riêng từng câu');
  const sk = await goi('gvDeSuaKho', [tk, bd.slice(1).map(c => c.maCau), 5]);
  eq(sk.v && sk.v.so, 2, 'sửa độ khó nhiều câu');
  eq((await goi('gvBoDeXem', [tk, l2.v.boDe])).v.cau.map(c => c.doKho), [4, 5, 5], 'độ khó đã đổi');
  eq((await goi('gvDeSuaKho', [tk, [bd[0].maCau], 9])).error, 'Độ khó phải từ 1 đến 5.', 'chặn độ khó sai');
}
const cn = await goi('gvCapNhatNgay', [tk, 'Lớp TEST']); that(cn.ok || /giây|quyền/.test(cn.error), 'nút cập nhật ngay ' + JSON.stringify(cn).slice(0, 200));
{ // màn EXP giáo viên
  const ex = await goi('gvExp', [tk, '*']);
  that(ex.ok && ex.v.ds.length > 0 && ex.v.tatCa, 'gvExp toàn trung tâm ' + JSON.stringify(ex).slice(0, 150));
  const l1 = ex.v.cacLop[0], e1 = await goi('gvExp', [tk, l1]);
  that(e1.ok && e1.v.lop === l1 && e1.v.ds.every((h, i, a) => !i || a[i - 1].tong >= h.tong), 'gvExp 1 lớp, EXP cao trước');
  const tq = await goi('gvTongQuan', [tk]);
  that(tq.ok && Array.isArray(tq.v.lop) && tq.v.lop.length > 0 && Array.isArray(tq.v.chuY) && tq.v.tuan && tq.v.viec, 'gvTongQuan ' + JSON.stringify(tq).slice(0, 200));
  const maHs = ex.v.ds[0].ma, hsf = await goi('gvHoSoHs', [tk, maHs]);
  that(hsf.ok && hsf.v.ma === maHs && hsf.v.exp && Array.isArray(hsf.v.hoc) && hsf.v.luyen && hsf.v.thachDau, 'gvHoSoHs ' + JSON.stringify(hsf).slice(0, 200));
  const cch = await goi('gvCauCuaHs', [tk, maHs]);
  that(cch.ok && cch.v.tong && Array.isArray(cch.v.bai) && Array.isArray(cch.v.cau) && cch.v.tong.da === cch.v.cau.length, 'gvCauCuaHs ' + JSON.stringify(cch).slice(0, 200));
  const hsx = await goi('gvHoSoHs', [tk, 'KHONGCO']);
  that(!hsx.ok, 'gvHoSoHs mã sai báo lỗi');
  eq((await goi('gvExp', ['GV:gia.abc', l1])).error, 'Phiên đăng nhập giáo viên hết hạn.', 'gvExp chặn token giả');
}
{ // đổi tên gọi
  const l1 = (await goi('gvExp', [tk, '*'])).v.ds[0];
  const lopEm = l1.lop, d0 = await goi('gvDoiTen', [tk, lopEm, l1.ma, 'Bé Bông']);
  eq(d0.v && d0.v.ten, 'Bé Bông', 'đặt tên gọi');
  const lg = await goi('gvLop', [tk, lopEm, 'tuan']);
  eq(lg.v.ds.find(x => x.ma === l1.ma).ten, 'Bé Bông', 'lưới lớp dùng tên gọi');
  const d1 = await goi('gvDoiTen', [tk, lopEm, l1.ma, '']);
  that(d1.ok && d1.v.tenGoi === '' && d1.v.ten !== 'Bé Bông', 'về tên mặc định');
}
{ // Tà tu
  const tx = await goi('modTaTuXem', [dn.v.token]);
  that(tx.ok && tx.v.bat === true && tx.v.dang === null, 'Tà tu: xem trạng thái ' + JSON.stringify(tx).slice(0, 160));
  const sai = await goi('modTaTuNhap', [dn.v.token, 'rong']);
  eq(sai.error, 'Nhánh không hợp lệ.', 'Tà tu: chặn nhánh lạ');
  const nh = await goi('modTaTuNhap', [dn.v.token, 'fox']);
  that(nh.ok ? nh.v.dang && nh.v.dang.choBatDau : /Cần cấp/.test(nh.error), 'Tà tu: ký khế ước hoặc báo chưa đủ điều kiện ' + JSON.stringify(nh).slice(0, 160));
  const bg = await goi('modTaTuBang', [dn.v.token]); that(bg.ok && Array.isArray(bg.v), 'Tà tu: bảng Ma giới');
  const dl = await goi('layDuLieu', [dn.v.token]); that(dl.ok && dl.v.mod && dl.v.mod.TaTu && dl.v.mod.TaTu.bat, 'Tà tu: gắn vào layDuLieu');
}
{ // chương đã học theo lớp
  const d0 = (await goi('layDuLieu', [dn.v.token])).v, lopHs = d0.hs.lop, chs = d0.chuong;
  that(chs.length > 1, 'có nhiều chương để thử');
  const g = await goi('gvChuongLop', [tk, lopHs]);
  that(g.ok && Array.isArray(g.v.ds) && g.v.coMo === false, 'gvChuongLop ' + JSON.stringify(g).slice(0, 120));
  const luu = await goi('gvChuongLuu', [tk, lopHs, [{ ten: chs[0].ten, mon: chs[0].mon }]]);
  that(luu.ok && luu.v.coMo, 'lưu chương mở');
  eq((await goi('layDuLieu', [dn.v.token])).v.chuong.map(c => c.ten), [chs[0].ten], 'học sinh chỉ thấy chương đã mở');
  const de = await goi('layDe', [dn.v.token, '']);
  that(de.ok && de.v.cau.length > 0, 'đề tổng hợp chỉ lấy chương đã mở');
  /* mức bài */
  await goi('gvChuongLuu', [tk, lopHs, []]);
  const cx = chs.find(c => c.soCau >= 3);
  const ct = await goi('gvCauTheoChuong', [tk, '8', cx.mon, cx.ten]);
  that(ct.ok && ct.v.cau.length >= 3, 'lấy câu theo chương ' + JSON.stringify(ct).slice(0, 120));
  const gb = await goi('gvDeGanBai', [tk, '8', ct.v.cau.slice(0, 2).map(c => ({ ma: c.maCau, bai: 'Bài 99. Thử' }))]);
  eq(gb.v && gb.v.so, 2, 'gắn bài cho 2 câu');
  const d1 = (await goi('layDuLieu', [dn.v.token])).v.chuong.find(c => c.ten === cx.ten);
  eq(d1.bai, [{ ten: 'Bài 99. Thử', soCau: 2 }], 'học sinh thấy danh sách bài');
  const db = await goi('layDe', [dn.v.token, '@bai:' + cx.ten + '|Bài 99. Thử']);
  eq([db.v.cau.length, db.v.chuong], [2, 'Bài 99. Thử'], 'đề theo 1 bài');
  await goi('gvDeGanBai', [tk, '8', [{ ma: ct.v.cau[2].maCau, bai: 'Bài 98. Khác' }]]);
  await goi('gvChuongLuu', [tk, lopHs, [{ ten: cx.ten, mon: cx.mon, bai: ['Bài 99. Thử'] }]]);
  const d2 = (await goi('layDuLieu', [dn.v.token])).v.chuong.find(c => c.ten === cx.ten);
  eq(d2.soCau, cx.soCau - 1, 'mở tới bài: ẩn câu của bài chưa mở, giữ câu chưa gắn bài');
  await goi('gvChuongLuu', [tk, lopHs, []]);
  eq((await goi('layDuLieu', [dn.v.token])).v.chuong.length, chs.length, 'bỏ tích hết = mở hết');
}
eq((await goi('khongCo', [])).error, 'Không có chức năng khongCo', 'chặn hàm lạ');

// 6. Hai máy chủ (2 Edge worker) cùng ghi: không mất dữ liệu
const may2 = new May(kho, GS);
const tk2 = gv.v.token;
const truoc = (await qt('tab', { ten: 'NganHangCau', so: 500 })).tong;
const [a, b] = await Promise.all([
  goi('gvDeLuu', [tk, doc.v.cau.slice(0, 2), 'A', 1]),
  may2.goi('gvDeLuu', [tk2, doc.v.cau.slice(2, 5), 'B', 1])
]);
that(a.ok && b, 'hai lần ghi đồng thời đều xong');
eq((await qt('tab', { ten: 'NganHangCau', so: 500 })).tong, truoc + 5, 'không mất câu khi ghi chồng (chạy lại tự động)');
const ma = (await qt('tab', { ten: 'NganHangCau', so: 500 })).hang.map(h => h.o[0]);
eq(new Set(ma).size, ma.length, 'mã câu không trùng');

// 7. Xuất / nhập Excel
const xu = await qt('xuat-du-lieu'); that(xu.ok && xu.tep.length > 1000, 'xuất Excel');
const nh = await qt('nhap-du-lieu', { tep: xu.tep });
that(nh.ok && nh.tabs.some(x => x.ten === 'HocSinh' && x.soHang === hs.tong), 'nhập lại Excel ' + JSON.stringify(nh).slice(0, 200));
that((await goi('dangNhap', [m[1], m[2]])).ok, 'đăng nhập vẫn được sau khi nhập');

// 8. Bật tự động + việc mỗi giờ (như GitHub Actions)
await qt('chay', { ham: 'batDongBoTuDong' });
eq((await qt('trang-thai')).lich.map(x => x.ham), ['capNhatMoiGio_'], 'lịch mỗi giờ');
const may3 = new May(kho, GS); await may3.dongBo();
const ids = may3.idNgoai();
let lc = true; try { await may3.chay(G => G.capNhatMoiGio_(), { ngoai: [...ids.keys()] }); } catch (e) { lc = e.message; } eq(lc, true, 'capNhatMoiGio_');
// Sheet lớp chưa chia sẻ
await qt('tab-sua', { ten: 'Lop', them: [['Lớp KIN', 'KHONG_CHIA_SE_ABCDEFGHIJKLMNOPQRS', 'TRUE']] });
const kin = await qt('dong-bo-lop', { lop: 'Lớp KIN' }); that(kin.ok && /chia sẻ/.test(kin.tin.join(' ')), 'báo Sheet chưa chia sẻ ' + JSON.stringify(kin).slice(0, 200));

// 9. Đường trình duyệt tự đọc Excel (tránh giới hạn CPU)
const xj = await qt('xuat-du-lieu', { json: true }); that(xj.ok && Array.isArray(xj.tabs) && xj.tabs.some(t => t.ten === 'HocSinh'), 'xuất dạng JSON');
const nj = await qt('nhap-du-lieu', { tabs: xj.tabs }); that(nj.ok && nj.tabs.some(x => x.ten === 'HocSinh' && x.soHang === hs.tong), 'nhập dạng JSON');
const lt = await qt('ngoai-lay-tep', { id: ID }); that(lt.ok && lt.tep.length > 100, 'máy chủ chỉ tải tệp Sheet lớp');
const tabsLop = taoExcel(XLSX).docChuHienThi(Uint8Array.from(Buffer.from(lt.tep, 'base64'))).tabs;
const lu2 = await qt('ngoai-luu', { id: ID, ten: 'Lớp TEST', tabs: tabsLop }); eq(lu2.soTab, tabsLop.length, 'lưu bản sao do trình duyệt đọc');
const tt3 = await qt('trang-thai'); eq(tt3.lopId['Lớp TEST'], ID, 'trang thái có link từng lớp');
const n0 = soLanTai; const dk = await qt('dong-bo-lop', { lop: 'Lớp TEST', khongTai: true }); that(dk.ok && soLanTai === n0, 'đồng bộ lớp không tải lại trong máy chủ');
const n1 = soLanTai; await goi('gvCapNhatNgay', [tk, 'Lớp TEST']); eq(soLanTai, n1, 'nút cập nhật ngay không đọc Excel trong máy chủ');
{ // Thông báo đẩy: HS bật 🔔 → GV cộng điểm → máy chủ mã hoá và gửi ngay; máy đã huỷ (410) bị xoá
  const WC = globalThis.crypto.subtle, b64u = u8 => Buffer.from(u8).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const k = await goi('tbKhoa', []); eq(k.ok && k.v.pub.length, 87, 'khoá VAPID công khai');
  eq((await goi('tbKhoa', [])).v.pub, k.v.pub, 'khoá VAPID giữ nguyên');
  await qt('tab-sua', { ten: 'CauHinh', them: [['TB_YEN_TU', 0, ''], ['TB_YEN_DEN', 0, '']] });   /* tắt giờ yên lặng cho kiểm thử */
  const ua = await WC.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), auth = crypto.getRandomValues(new Uint8Array(16));
  const sub = { endpoint: 'https://push.example.test/may-1', keys: { p256dh: b64u(new Uint8Array(await WC.exportKey('raw', ua.publicKey))), auth: b64u(auth) } };
  that((await goi('modTbDangKy', [dn.v.token, sub, 'Android'])).ok, 'HS bật thông báo');
  eq((await goi('modTbKiem', [dn.v.token, sub.endpoint])).v.co, true, 'máy đã đăng ký');
  const fetchGoc = globalThis.fetch, da = []; let maTra = 201;
  globalThis.fetch = async (u, o) => { if (String(u).startsWith('https://push.example.test')) { da.push({ u, o }); return new Response('', { status: maTra }); } return fetchGoc(u, o); };
  try {
    const cg = await goi('gvCong', [tk, 'Lớp TEST', [m[1]], '', 2, 'Phát biểu hay']); that(cg.ok, 'GV cộng điểm ' + JSON.stringify(cg).slice(0, 200));
    eq(da.length, 1, 'gửi 1 thông báo');
    const h = da[0] && da[0].o.headers;
    that(h && h['Content-Encoding'] === 'aes128gcm' && /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=/.test(h.Authorization), 'tiêu đề Web Push + VAPID');
    if (da[0]) { /* máy nhận giải mã */
      const than = new Uint8Array(da[0].o.body), salt = than.slice(0, 16), asPub = than.slice(21, 86), ma = than.slice(86);
      const hm = async (kk, d) => new Uint8Array(await WC.sign('HMAC', await WC.importKey('raw', kk, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d));
      const hk = async (s2, i, info, n) => (await hm(await hm(s2, i), Buffer.concat([Buffer.from(info), Buffer.from([1])]))).slice(0, n);
      const chung = new Uint8Array(await WC.deriveBits({ name: 'ECDH', public: await WC.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, ua.privateKey, 256));
      const uaPub = new Uint8Array(await WC.exportKey('raw', ua.publicKey));
      const ikm = await hk(auth, chung, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub]), 32);
      const kq = await WC.decrypt({ name: 'AES-GCM', iv: await hk(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12) },
        await WC.importKey('raw', await hk(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16), { name: 'AES-GCM' }, false, ['decrypt']), ma);
      const tin = JSON.parse(Buffer.from(new Uint8Array(kq).slice(0, -1)).toString('utf8'));
      eq([tin.tieuDe, /Phát biểu hay/.test(tin.noiDung)], ['⭐ Em được cộng 2 điểm', true], 'nội dung thông báo cộng điểm');
    }
    maTra = 410;
    await goi('gvCong', [tk, 'Lớp TEST', [m[1]], '', 1, '']);
    eq(da.length, 2, 'gửi lần 2');
    eq((await goi('modTbKiem', [dn.v.token, sub.endpoint])).v.co, false, 'máy đã huỷ (410) bị xoá');
    maTra = 201;
    await goi('gvCong', [tk, 'Lớp TEST', [m[1]], '', 1, '']);
    eq(da.length, 2, 'không gửi cho máy đã xoá');
  } finally { globalThis.fetch = fetchGoc; }
}
{ // Thách đấu: A thách B → A làm → B nhận lời làm → chấm; trận 2: B từ chối → A được điểm mặc định + gửi lời nhắn
  const ds = [...p2.hop[0].html.replace(/<[^>]+>/g, ' ').matchAll(/Mã:\s*(\S+)\s+PIN:\s*(\d+)/g)];
  that(ds.length >= 2, 'có 2 học sinh cùng lớp');
  const A = dn.v.token, dnB = await goi('dangNhap', [ds[1][1], ds[1][2]]), B = dnB.v.token, maB = ds[1][1];
  eq(/chưa đăng nhập app/.test((await goi('modThuThachHoSo', [A, maB])).v.canhBaoTd), true, 'B chưa mở app: nhắc người thách');
  await goi('layDuLieu', [B]);
  const hsB = await goi('modThuThachHoSo', [A, maB]);
  eq([hsB.v.cungLop, hsB.v.tdDang, hsB.v.canhBaoTd], [true, '', ''], 'hồ sơ bạn: cùng lớp, B vừa vào app nên không nhắc');
  const t1 = await goi('modTdTao', [A, maB]); that(t1.ok && /^TD/.test(t1.v.ma), 'tạo trận ' + JSON.stringify(t1).slice(0, 200));
  const dA = await goi('layDe', [A, '@td:' + t1.v.ma]); that(dA.ok && dA.v.cau.length >= 3 && /Thách đấu/.test(dA.v.chuong), 'A lấy đề thách đấu');
  const nA = await goi('nopBai', [A, dA.v.maLuot, {}, dA.v.ve]); eq(nA.ok && nA.v.thachDau && nA.v.thachDau.cho, true, 'A nộp → chờ B');
  const tdB = (await goi('layDuLieu', [B])).v.mod.ThachDau; eq(tdB.nhan.map(x => x.ma), [t1.v.ma], 'B thấy lời mời');
  eq((await goi('modTdTao', [A, maB])).ok, false, 'không tạo trận thứ 2 khi đang chờ');
  const dB = await goi('layDe', [B, '@td:' + t1.v.ma]);
  eq(dB.v.cau.map(c => c.maCau), dA.v.cau.map(c => c.maCau), 'B làm đúng các câu của A');
  const nB = await goi('nopBai', [B, dB.v.maLuot, {}, dB.v.ve]); that(nB.ok && nB.v.thachDau && nB.v.thachDau.xong, 'B nộp → xong ' + JSON.stringify(nB.v && nB.v.thachDau));
  const xA = (await goi('layDuLieu', [A])).v.mod.ThachDau.xong[0];
  that(xA && ['thang', 'hoa', 'thua'].includes(xA.kq) && xA.thuong + (nB.v.thachDau.thuong || 0) >= 24, 'chấm trận + thưởng ' + JSON.stringify(xA));
  eq((await goi('layDe', [B, '@td:' + t1.v.ma])).ok, false, 'không làm lại trận đã xong');
  // trận 2: B từ chối
  const t2 = await goi('modTdTao', [B, ds[0][1]]); const d2 = await goi('layDe', [B, '@td:' + t2.v.ma]); await goi('nopBai', [B, d2.v.maLuot, {}, d2.v.ve]);
  eq((await goi('modTdTuChoi', [A, t2.v.ma])).ok, true, 'A từ chối');
  const xB = (await goi('layDuLieu', [B])).v.mod.ThachDau.xong.find(x => x.ma === t2.v.ma);
  eq([xB.tt, xB.thuong, xB.daTreu], ['tuchoi', 10, false], 'B bị từ chối vẫn +10 EXP');
  eq((await goi('modTdTreu', [B, t2.v.ma, 0])).ok, true, 'B gửi lời nhắn');
  eq((await goi('modTdTreu', [B, t2.v.ma, 1])).ok, false, 'chỉ nhắn 1 lần');
  const tA = (await goi('layDuLieu', [A])).v.mod.ThachDau.treu; eq(tA.map(x => x.treu), ['Bạn sợ sao B-)'], 'A nhận lời nhắn');
  await goi('modTdDaXem', [A]); eq((await goi('layDuLieu', [A])).v.mod.ThachDau.treu.length, 0, 'đã xem lời nhắn');
  eq((await goi('modTdTao', [A, ds[0][1]])).ok, false, 'không tự thách đấu mình');
}

// Nộp vở / BTVN bằng ảnh (nopvo.mjs + ModNopVo.gs): kho ảnh và Gemini giả
{
  await qt('tab-sua', { ten: 'CauHinh', them: [['NOP_VO_LOP', 'TEST', '']] });
  const anhKho = {};
  const kho2 = Object.assign({}, kho, {
    taiAnhVo: async (t, b) => { anhKho[t] = b; return t; },
    docAnhVoB64: async t => Buffer.from(anhKho[t]).toString('base64'),
    kyAnhVo: async ps => Object.fromEntries(ps.map(p => [p, 'https://ky/' + p]))
  });
  let tl = {}, soLanAi = 0;
  const goiAi = async () => { soLanAi++; const st = tl.status || 200; return { status: st, ok: st < 400, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: typeof tl.v === 'string' ? tl.v : JSON.stringify(tl.v) }] } }] }) }; };
  const dv2 = taoDichVu({ kho: kho2, gsCode: GS, excel: taoExcel(XLSX), matKhauQuanTri: 'x', khoaAi: 'K', goiAi });
  const g2 = (fn, args) => dv2.xuLy(JSON.stringify({ fn, args }));
  const tkG = (await g2('gvDangNhap', ['Thầy Test', 'matkhau123'])).v.token;
  const tkH = (await g2('dangNhap', [m[1], m[2]])).v.token;
  const lopT = (await g2('layDuLieu', [tkH])).v.hs.lop;
  const hn = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
  const anh = Buffer.alloc(5000, 7).toString('base64');
  eq((await g2('modNopVoTai', [tkH, lopT, hn, 'vo', [anh]])).error, 'Cô chưa mở buổi này.', 'nộp vở: chưa mở buổi');
  tl = { v: 'Bảng: v = s/t' };
  const bg = await g2('gvNopVoBang', [tkG, lopT, hn, 'vo', [anh]]);
  eq(bg.ok && [bg.v.soAnh, bg.v.coChu], [1, true], 'nộp vở: cô tải ảnh bảng, AI chép chữ ' + JSON.stringify(bg).slice(0, 200));
  const ds = (await g2('modNopVoDs', [tkH])).v;
  eq([ds.bat, ds.buoi.length, ds.buoi[0].coBang], [true, 1, true], 'nộp vở: học sinh thấy buổi');
  that((await g2('layDuLieu', [tkH])).v.mod.NopVo.bat, 'nộp vở: gắn vào layDuLieu');
  eq((await g2('modNopVoTai', [tkH, lopT, hn, 'vo', ['abc']])).error, 'Có ảnh bị trống, em chụp lại nhé.', 'nộp vở: chặn ảnh rỗng');
  tl = { v: { la_bai_viet_tay: true, nguoc_hoac_xoay: true, mo_toi_khong_doc_duoc: false, dung_bai: true, ti_le: 90, loi_nhan: 'Em chụp lại nhé.' } };
  const n1 = await g2('modNopVoTai', [tkH, lopT, hn, 'vo', [anh, anh]]);
  eq(n1.ok && n1.v.tt, 'chuaDat', 'nộp vở: ảnh ngược → chụp lại'); that(/ngược/.test(n1.v.lyDo), 'nộp vở: lý do ngược');
  tl = { v: { la_bai_viet_tay: true, nguoc_hoac_xoay: false, mo_toi_khong_doc_duoc: false, dung_bai: true, ti_le: 60, loi_nhan: 'Thiếu phần cuối.' } };
  eq((await g2('modNopVoTai', [tkH, lopT, hn, 'vo', [anh]])).v.tt, 'chuaDat', 'nộp vở: chép thiếu (60% < 70%)');
  tl.v.ti_le = 85;
  const n3 = await g2('modNopVoTai', [tkH, lopT, hn, 'vo', [anh]]);
  eq([n3.v.tt, n3.v.tiLe], ['dat', 85], 'nộp vở: đạt');
  eq((await g2('modNopVoTai', [tkH, lopT, hn, 'vo', [anh]])).v.tt, 'dat', 'nộp vở: AI đạt rồi em vẫn sửa / nộp lại được');
  eq((await g2('gvNopVoMoBuoi', [tkG, lopT, hn, 'btvn'])).ok, true, 'nộp BTVN: cô mở buổi không ảnh');
  tl = { status: 429, v: '' };
  const b1 = await g2('modNopVoTai', [tkH, lopT, hn, 'btvn', [anh]]);
  eq(b1.v.tt, 'cho', 'nộp BTVN: hết lượt AI → chờ cô');
  const truoc = soLanAi; await g2('gvNopVoMoBuoi', [tkG, lopT, hn, 'btvn']); await g2('modNopVoTai', [tkH, lopT, hn, 'btvn', [anh]]);
  eq(soLanAi, truoc, 'hết lượt thì nghỉ gọi AI');
  const ct = (await g2('gvNopVoChiTiet', [tkG, lopT, hn, 'vo'])).v;
  const em = ct.hs.find(h => h.nop);
  eq([em.nop.tt, /^https:\/\/ky\//.test(em.nop.anh[0]), /^https:\/\/ky\//.test(ct.anhBang[0])], ['dat', true, true], 'cô xem chi tiết, link ảnh có hạn');
  const ctB = (await g2('gvNopVoChiTiet', [tkG, lopT, hn, 'btvn'])).v.hs.find(h => h.nop);
  eq((await g2('gvNopVoDuyet', [tkG, ctB.nop.id, 'khongDat', 'Chưa làm câu 3'])).v.tt, 'khongDat', 'cô trả bài');
  const bv = (await g2('gvNopVoBuoi', [tkG, lopT])).v;
  eq(bv.buoi.map(b => [b.loai, b.dat, b.khongDat]), [['vo', 1, 0], ['btvn', 0, 1]], 'danh sách buổi + số bài');
  eq((await g2('modNopVoDs', [tkH])).v.buoi.find(b => b.loai === 'btvn').nop.lyDo, 'Chưa làm câu 3', 'em thấy lời cô');
  const pdf = 'data:application/pdf;base64,' + Buffer.alloc(5000, 9).toString('base64');
  tl = { v: 'Đề phiếu: câu 1, câu 2' };
  const bp = await g2('gvNopVoBang', [tkG, lopT, hn, 'btvn', [pdf]]);
  eq(bp.ok && Object.keys(anhKho).some(k => /\.pdf$/.test(k)), true, 'cô gửi PDF bảng: lưu .pdf ' + JSON.stringify(bp).slice(0, 150));
  const ctR = await g2('gvNopVoChiTiet', [tkG, lopT, hn, 'btvn']); if (!ctR.ok) console.log('ctR', JSON.stringify(ctR)); const ctP = ctR.v || {};
  eq(ctP.laPdf, [true], 'chi tiết đánh dấu PDF');
  eq((await g2('modNopVoTai', [tkH, lopT, hn, 'vo', [pdf]])).error, 'Chỉ gửi ảnh chụp.', 'học sinh không nộp PDF');
  eq((await g2('gvNopVoDuyet', [tkG, em.nop.id, 'dat'])).v.tt, 'dat', 'cô duyệt đạt');
  eq((await g2('modNopVoTai', [tkH, lopT, hn, 'vo', [anh]])).error, 'Cô đã duyệt bài này rồi, em không sửa được nữa.', 'cô duyệt rồi thì em không sửa');
  tl = { v: 'Bảng đọc lại' };
  const dv3 = taoDichVu({ kho: kho2, gsCode: GS, excel: taoExcel(XLSX), matKhauQuanTri: 'x', khoaAi: 'K', goiAi });
  const dl = await dv3.xuLy(JSON.stringify({ fn: 'gvNopVoDocLai', args: [tkG, lopT, hn, 'vo'] })); eq((dl.v && dl.v.noiDung) || dl.error, 'Bảng đọc lại', 'cô bấm đọc lại chữ bảng ' + JSON.stringify(dl).slice(0, 200));
  const cl = await dv3.xuLy(JSON.stringify({ fn: 'gvNopVoChamLai', args: [tkG, lopT, hn, 'vo'] }));
  eq(cl.v || cl.error, { so: 0, conCho: 0 }, 'cô bấm máy chấm lại (không có bài chờ)');
  eq((await g2('gvNopVoSuaBang', [tkG, lopT, hn, 'vo', { noiDung: 'Chữ cô sửa' }])).ok, true, 'cô sửa chữ bảng');
  eq((await g2('gvNopVoChiTiet', [tkG, lopT, hn, 'vo'])).v.noiDung, 'Chữ cô sửa', 'chữ bảng đã sửa');
  eq((await g2('gvNopVoSuaBang', [tkG, lopT, hn, 'vo', { xoaAnh: 0 }])).v.soAnh, 0, 'cô xoá ảnh bảng');
  eq((await g2('gvNopVoXoaBuoi', [tkG, lopT, hn, 'btvn'])).ok, true, 'cô xoá buổi');
  { /* chống gian lận + Claude dự phòng */
    const ok = { la_bai_viet_tay: true, nguoc_hoac_xoay: false, mo_toi_khong_doc_duoc: false, dung_bai: true, ti_le: 90, loi_nhan: 'Tốt', chup_man_hinh: false, nghi_anh_tao: false, khac_net_chu: false, sach_dep: true };
    let goiC = 0;
    const goiAi4 = async (u) => {
      if (/anthropic/.test(u)) { goiC++; return { status: 200, ok: true, text: async () => JSON.stringify({ content: [{ type: 'text', text: 'Kết quả: ' + JSON.stringify(ok) }] }) }; }
      return { status: 503, ok: false, text: async () => '{"error":"busy"}' };
    };
    const dv4 = taoDichVu({ kho: kho2, gsCode: GS, excel: taoExcel(XLSX), matKhauQuanTri: 'x', khoaAi: 'K', khoaClaude: 'C', goiAi: goiAi4 });
    const g4 = (fn, args) => dv4.xuLy(JSON.stringify({ fn, args }));
    await g4('gvNopVoMoBuoi', [tkG, lopT, hn, 'btvn']);
    await g4('gvNopVoMoBuoi', [tkG, lopT, '2026-12-01', 'vo']);
    const sd = await g4('modNopVoTai', [tkH, lopT, '2026-12-01', 'vo', [anh], [{ may: 'iPhone', gio: new Date().toISOString() }]]);
    eq(sd.v && [sd.v.tt, sd.v.sachDep, sd.v.muon], ['dat', true, true], 'vở sạch đẹp + nộp muộn ' + JSON.stringify(sd).slice(0, 150));
    const ctS = (await g4('gvNopVoChiTiet', [tkG, lopT, '2026-12-01', 'vo'])).v.hs.find(h => h.nop);
    eq((await g4('gvNopVoSachDep', [tkG, ctS.nop.id, false])).v.sachDep, false, 'cô tắt sạch đẹp');
    const c1 = await g4('modNopVoTai', [tkH, lopT, hn, 'btvn', [anh], [{ may: 'iPhone 15', gio: new Date().toISOString(), hash: '0f0f0f0f0f0f0f0f' }]]);
    eq([c1.v && c1.v.tt, goiC], ['dat', 2], 'Gemini bận → Claude chấm ' + JSON.stringify(c1).slice(0, 160));
    const c2 = await g4('modNopVoTai', [tkH, lopT, hn, 'btvn', [anh], [{ may: '', gio: '', hash: '0f0f0f0f0f0f0f0f' }]]);
    eq(c2.v && c2.v.tt, 'dat', 'ảnh không có thông tin máy chụp: chỉ báo cô, vẫn đạt');
    const ctC = (await g4('gvNopVoChiTiet', [tkG, lopT, hn, 'btvn'])).v.hs.find(h => h.nop);
    eq(/máy chụp/.test((ctC.nop.co || []).join()), true, 'cô thấy cờ nghi');
    ok.chup_man_hinh = true;
    const c3 = await g4('modNopVoTai', [tkH, lopT, hn, 'btvn', [anh], [{ may: 'iPhone', gio: new Date().toISOString() }]]);
    eq(c3.v && c3.v.tt, 'cho', 'máy nghi chụp màn hình → chờ cô');
    const c4 = await g4('modNopVoTai', [tkH, lopT, hn, 'btvn', [anh], [{ may: 'iPhone', gio: '2026-01-01T08:00:00Z' }]]);
    ok.chup_man_hinh = false;
    eq(c4.v && c4.v.tt, 'cho', 'ảnh chụp từ lâu → chờ cô');
  }
  eq((await g2('gvNopVoBuoi', ['GV:gia.abc', lopT])).error, 'Phiên đăng nhập giáo viên hết hạn.', 'chặn token GV giả');
}
console.log('supabase:', ok, 'đúng,', fail, 'sai');
rest.sv.close();
process.exit(fail ? 1 : 0);
