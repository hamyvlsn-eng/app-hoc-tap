const fs = require('fs');
const C = require(process.argv[2]);
const data = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
let ok = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('SAI:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
eq(C.thangTuTenTab_('T11_2026'), '2026-11', 'thang'); eq(C.thangTuTenTab_('Mẫu nhân bản'), null, 'tab khac');
eq(C.layIdFile_('https://docs.google.com/spreadsheets/u/0/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcd/edit'), '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789abcd', 'id');
const tabs = Object.keys(data).map(n => ({ n, th: C.thangTuTenTab_(n) })).filter(x => x.th).sort((a, b) => a.th < b.th ? -1 : 1);
const cacThang = tabs.map(x => { const d = C.docTabThang_(data[x.n], x.th); if (d.loi) console.log('LOI', x.n, d.loi); return { thang: x.th, hocSinh: d.hocSinh, soCot: d.soCot, ten: x.n }; });
cacThang.forEach(t => console.log(t.ten, 'HS', t.hocSinh.length, 'cot doc duoc', t.soCot));
// Kiểm 1 em: Ronh Get Mot Xan tháng 11 và tháng 8
const find = (th, ho) => cacThang.find(t => t.thang === th).hocSinh.find(h => h.ho === ho);
const an11 = find('2026-11', 'Ronh Get Mot');
eq(an11.dd.map(d => d.v), ['x', 'x', 'x', 'p', 'x'], 'dd T11');
eq(an11.dd[3].ngay, '12', 'ngay buoi 4');
eq(an11.btvn.map(b => [b.n, b.pt, b.nx]), [[1, 93, 'Trình bày sạch đẹp']], 'btvn T11');
eq(an11.vo.map(v => v.v), ['Vở sạch chữ đẹp', 'Muộn', 'Vở sạch chữ đẹp', 'Đầy đủ', 'CHƯA NỘP'], 'vo T11');
eq(an11.kt15.map(k => [k.n, k.d]), [[1, 10]], 'kt15 T11');
eq(an11.tdTongKet.startsWith('Ngủ gật trong giờ: 0 lần'), true, 'thai do');
const an8 = find('2026-08', 'Ronh Get Mot');
eq(an8.btvn.map(b => b.pt), [100, 100, 100, 90, 0], 'btvn T8');
eq(an8.btvn[4].nx, 'Chưa hoàn thành BT', 'btvn nx 5 T8');
eq(an8.btvnTiLe, 78, 'ti le T8');
eq(an8.kt15.map(k => [k.n, k.d, k.raw, k.lai]), [[1, 7.86, '7.86', null], [2, null, 'vắng', 10]], 'kt15 T8 co kiem tra lai');
const an9 = find('2026-09', 'Ronh Get Mot');
eq(an9.vo.length, 7, 'vo T9 (cot lech)'); eq(an9.kt50.map(k => k.d), [8.75], 'kt50 T9');
const tt = C.tomTatThang_(an8);
eq([tt.soBuoi, tt.coMat, tt.vang, tt.muon, tt.btvnTB, tt.kt15TB], [8, 6, 1, 1, 78, 8.93], 'tom tat T8');
// Ghép
const st = { hocSinh: [], biDanh: {}, biDanhMoi: [], soCuoi: 0, nguong: 0.85 };
const kq = C.ghepLop_('TEST', cacThang, st, 'now');
const cho = Object.values(kq.cho);
console.log('ghep', kq.ghep.length, 'moi', kq.moi.length, 'cho (ca)', cho.length, 'cho (dong)', cho.reduce((s, o) => s + o.thang.length, 0));
cho.forEach(o => console.log('  CHO', o.hoTen, '|', o.ngayVao, '|', o.thang.join(','), '|', o.lyDo, '|', o.goiY.join('; ')));
// Đồng bộ lần 2 với trạng thái đã có: không tạo mã mới
const kq2 = C.ghepLop_('TEST', cacThang, st, 'now');
eq(kq2.moi.length, 0, 'lan 2 khong tao ma moi'); eq(kq2.ghep.length, kq.ghep.length, 'lan 2 ghep bang nhau');
// Xác nhận 1 ca: Ronh Tho Kanh -> mã của "Ronh Tho Kanh Kanh"
const vy = st.hocSinh.find(h => h.hoTen === 'Ronh Tho Kanh Kanh');
st.biDanh['TEST|' + C.khoaTen_('Ronh Tho', 'Kanh') + '|'] = vy.ma;
const kq3 = C.ghepLop_('TEST', cacThang, st, 'now');
eq(Object.values(kq3.cho).some(o => o.hoTen === 'Ronh Tho Kanh'), false, 'sau xac nhan het cho');
eq(kq3.ghep.length - kq2.ghep.length, 4, 'them 4 dong cua Ronh Tho Kanh (T8-T11)');
// JSON chi tiết không quá 50.000 ký tự/ô
const maxLen = Math.max(...kq.ghep.map(g => JSON.stringify(g.hs).length));
console.log('JSON dai nhat', maxLen); eq(maxLen < 50000, true, 'o < 50k');
console.log(`KET QUA: ${ok} dung, ${fail} sai`);
// ===== EXP =====
const cfg = {};
let ok2 = 0, fail2 = 0; const eq2 = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) ok2++; else { fail2++; console.log('SAI EXP:', m, JSON.stringify(a), '!=', JSON.stringify(b)); } };
const e8 = C.tinhExpThang_(an8, cfg);
// T8 An: dd x6 v1 xm1 -> 120+0+10=130; btvn 100,100,100,90,0 -> 117; vở: Đầy đủ x4, Muộn x4 -> 40+12=52; kt15: 7.86*5 + max(10,null)*5 = 39.3+50 -> 89; thưởng: có vắng -> 0; btvn có bài 0% -> 0
eq2([e8.dd, e8.btvn, e8.vo, e8.kt15, e8.thuong, e8.tong], [130, 117, 52, 19, 0, 318], 'exp T8 An (KT chi cong phan tren 7)');
const e9 = C.tinhExpThang_(an9, cfg);
eq2(e9.thuong, 100, 'T9 An du 2 thuong');
eq2(C.capTuExp_(0, 100).cap, 0, 'cap 0'); eq2(C.capTuExp_(399, 100).cap, 1, 'cap 1'); eq2(C.capTuExp_(400, 100), { cap: 2, moc: 400, mocSau: 900 }, 'cap 2');
eq2(C.chuoiNgay_(['2026-11-17', '2026-11-18', '2026-11-19'], '2026-11-19'), 3, 'chuoi 3');
eq2(C.chuoiNgay_(['2026-11-17', '2026-11-18'], '2026-11-19'), 2, 'chuoi tinh den hom qua');
eq2(C.chuoiNgay_(['2026-11-16'], '2026-11-19'), 0, 'dut chuoi');
eq2(C.luotHopLe_(5, ''), true, 'luot hop le');
eq2(C.luotHopLe_(0, ''), true, 'luot 0 cau dung: van giu chuoi');
eq2(C.luotHopLe_(7, '{"lan":4,"giay":25,"tuNop":true}'), false, 'luot tu nop vi roi bai: khong tinh chuoi');
eq2(C.luotHopLe_(7, '{"lan":1,"giay":3,"tuNop":false}'), true, 'roi bai 1 lan nhung tu nop: van tinh');
eq2(C.chuoiNgay_(['2026-10-31', '2026-11-01'], '2026-11-01'), 2, 'qua thang');
const hocTapRows = [['HS1', 'A', '2026-10', 'X', JSON.stringify({ exp: { tong: 100 } })], ['HS1', 'B', '2026-11', 'X', JSON.stringify({ exp: { tong: 50 } })]];
const luotRows = [['L1', 'HS1', '2026-11-19 10:00', '', 10, 6, '', 20], ['L2', 'HS2', '2026-11-18 09:00', '', 10, 4, '', 10]];
const ex = C.tongHopExp_(hocTapRows, luotRows, '2026-11-19', 100, 'g');
eq2(ex[0].slice(0, 10), ['HS1', 'X', 'B', 150, 20, 170, 1, 70, 1, '2026-11-19'], 'tong hop HS1');
eq2(ex[1].slice(3, 10), [0, 10, 10, 0, 10, 1, '2026-11-18'], 'tong hop HS2 chi luyen');
// Mô phỏng phân bố EXP trên dữ liệu thật
const tong = {}, theoThang = {};
kq3.ghep.forEach(g => { const e = C.tinhExpThang_(g.hs, cfg).tong; tong[g.ma] = (tong[g.ma] || 0) + e; (theoThang[g.hs.thang] = theoThang[g.hs.thang] || []).push(e); });
const pct = (a, p) => { a = [...a].sort((x, y) => x - y); return a[Math.floor((a.length - 1) * p)]; };
Object.keys(theoThang).sort().forEach(t => { const a = theoThang[t]; console.log('EXP thang', t, 'n', a.length, 'thap nhat', Math.min(...a), 'trung vi', pct(a, .5), 'cao nhat', Math.max(...a)); });
const caps = {}; Object.values(tong).forEach(v => { const c = C.capTuExp_(v, 100).cap; caps[c] = (caps[c] || 0) + 1; });
console.log('Tong EXP 5 thang: trung vi', pct(Object.values(tong), .5), 'cao nhat', Math.max(...Object.values(tong)), '| so HS theo cap', JSON.stringify(caps));
console.log(`KET QUA EXP: ${ok2} dung, ${fail2} sai`);
