// Giả lập tối thiểu SpreadsheetApp/LockService/Utilities để chạy caiDat, dongBo_, apDungXacNhan
const fs = require('fs'), vm = require('vm');
const data = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
function Sheet(name, rows) {
  this.name = name; this.rows = rows || [];
  this.getName = () => name;
  this.getLastRow = () => { let n = this.rows.length; while (n && !this.rows[n - 1].some(v => v !== '' && v != null)) n--; return n; };
  this.getMaxRows = () => Math.max(1000, this.rows.length);
  this.insertRowsAfter = () => {};
  this.setFrozenRows = () => {};
  this.getDataRange = () => this.getRange(1, 1, this.getLastRow(), Math.max(...this.rows.map(r => r.length)));
  this.getRange = (r, c, nr, nc) => {
    if (typeof r === 'string') return { setNumberFormat() { return this; } };
    nr = nr || 1; nc = nc || 1; const sh = this;
    const R = {
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => ((sh.rows[r - 1 + i] || [])[c - 1 + j] ?? ''))),
      getDisplayValues: () => R.getValues().map(x => x.map(String)),
      setValues: (v) => { v.forEach((row, i) => { const t = sh.rows[r - 1 + i] || (sh.rows[r - 1 + i] = []); row.forEach((x, j) => t[c - 1 + j] = x); }); return R; },
      clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (sh.rows[r - 1 + i]) sh.rows[r - 1 + i][c - 1 + j] = ''; return R; },
      setNumberFormat: () => R, setFontWeight: () => R
    };
    return R;
  };
}
function Book(tabs) {
  this.sheets = tabs;
  this.getSheets = () => this.sheets;
  this.getSheetByName = n => this.sheets.find(s => s.name === n) || null;
  this.insertSheet = n => { const s = new Sheet(n); this.sheets.push(s); return s; };
  this.deleteSheet = s => { this.sheets = this.sheets.filter(x => x !== s); };
  this.toast = m => console.log('TOAST:', m);
}
const classBook = new Book(Object.keys(data).map(n => new Sheet(n, data[n])));
const db = new Book([new Sheet('Sheet1')]);
const ctx = {
  console, JSON, Math, Date, String, Number, Object, Array, RegExp,
  SpreadsheetApp: { getActive: () => db, openById: id => { if (id !== 'ID_TEST_LOP_ABCDEFGHIJ') throw new Error('Không có quyền'); return classBook; }, getUi: () => ({}) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => {}, releaseLock: () => {} }) },
  Utilities: { formatDate: () => '2026-11-19 22:00' },
  Logger: { log: m => console.log('LOG:', m) },
  ScriptApp: {}
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), ctx);
vm.runInContext('caiDat()', ctx);
console.log('Tabs:', db.sheets.map(s => s.name).join(', '));
db.getSheetByName('Lop').rows.push(['Lớp TEST', 'https://docs.google.com/spreadsheets/d/ID_TEST_LOP_ABCDEFGHIJ/edit', true, '', ''], ['Lớp lỗi', 'ID_KHONG_CO_QUYEN_XXXXXXX', true, '', '']);
const kq1 = vm.runInContext('dongBo_()', ctx);
const n = s => db.getSheetByName(s).getLastRow() - 1;
console.log('Lan 1 -> HocSinh', n('HocSinh'), 'BiDanh', n('BiDanh'), 'HocTap', n('HocTap'), 'ChoGhep', n('ChoGhep'), 'loi', kq1.loi);
const kq2 = vm.runInContext('dongBo_()', ctx);
console.log('Lan 2 -> HocSinh', n('HocSinh'), 'BiDanh', n('BiDanh'), 'HocTap', n('HocTap'), 'ChoGhep', n('ChoGhep'));
// Thầy xác nhận: dòng Ronh Tho Kanh -> mã gợi ý; Phip Pan Mot -> MOI
const cho = db.getSheetByName('ChoGhep').rows;
cho.forEach(r => { if (r[1] === 'Ronh Tho Kanh') r[7] = String(r[6]).split(' ')[0]; if (r[1] === 'Phip Pan Mot') r[7] = 'MOI'; });
vm.runInContext('apDungXacNhan()', ctx);
console.log('Sau xac nhan -> HocSinh', n('HocSinh'), 'BiDanh', n('BiDanh'), 'HocTap', n('HocTap'), 'ChoGhep', n('ChoGhep'));
const ht = db.getSheetByName('HocTap').rows.slice(1).filter(r => r[0]);
const an = ht.filter(r => r[3] === 'Ronh Get Mot Xan').map(r => [r[0], r[2], JSON.parse(r[4]).coMat]);
console.log('Ronh Get Mot Xan:', JSON.stringify(an));
console.log('Lop.DongBoCuoi:', db.getSheetByName('Lop').rows.slice(1).map(r => r[3]));
const exRows = db.getSheetByName('Exp').rows.slice(1).filter(r => r[0]);
console.log('Exp rows', exRows.length, 'vi du', JSON.stringify(exRows.find(r => r[1] === 'Ronh Get Mot Xan')));
console.log('CauHinh keys', db.getSheetByName('CauHinh').rows.length - 1);
vm.runInContext('caiDat()', ctx);
console.log('CauHinh sau cai dat lan 2 (khong nhan doi)', db.getSheetByName('CauHinh').rows.filter(r => r[0]).length - 1);
