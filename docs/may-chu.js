/* App Học Tập – máy chủ (tự sinh từ supabase/functions/api/*.mjs). Chạy bằng new Function(crypto, zlib, Buffer, mã) */
/* ===== excel.mjs ===== */
/* Đọc / ghi Excel và tải Google Sheet công khai. XLSX (SheetJS) được truyền vào: Deno dùng npm:xlsx, Node dùng gói xlsx. */
function layId(s) { const m = /[-\w]{25,}/.exec(String(s || '')); return m ? m[0] : ''; }

function taoExcel(XLSX) {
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
async function taiGoogle(id) {
  let res;
  try { res = await fetch('https://docs.google.com/spreadsheets/d/' + encodeURIComponent(id) + '/export?format=xlsx', { redirect: 'follow' }); }
  catch (e) { throw new Error('Không kết nối được Google (' + e.message + ').'); }
  const loai = res.headers.get('content-type') || '';
  if (!res.ok || /text\/html/.test(loai)) throw new Error(res.status === 404 ? 'Không thấy Sheet (sai link?).' : 'Sheet chưa chia sẻ bằng link (Chia sẻ → Bất kỳ ai có đường liên kết → Người xem).');
  return new Uint8Array(await res.arrayBuffer());
}

/* ===== may.mjs ===== */
/* Lõi chạy mã Google Apps Script (gs/*.gs) ngoài Google – dùng chung cho Supabase Edge Function (Deno) và GitHub Actions (Node).
   - Không dùng vm (Supabase không có): mã .gs chạy trong new Function, các dịch vụ Google được truyền vào làm tham số.
   - Dữ liệu: các "tab" giữ trong bộ nhớ; trước mỗi lần gọi đối chiếu số phiên với Postgres, chỉ tải tab đã đổi;
     sau lần gọi ghi các tab đã sửa trong 1 giao dịch (luu_thay_doi). Bị lần gọi khác ghi chồng → chạy lại. */

const TZ = 'Asia/Ho_Chi_Minh';

function dinhDangNgay(d, tz, f) {
  d = d instanceof Date ? d : new Date(d);
  const p = {};
  new Intl.DateTimeFormat('en-GB', { timeZone: tz || TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short' })
    .formatToParts(d).forEach(x => { p[x.type] = x.value; });
  const thu = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
  const m = { yyyy: p.year, yy: p.year.slice(2), MM: p.month, dd: p.day, HH: p.hour, mm: p.minute, ss: p.second, u: String(thu), H: String(Number(p.hour)), M: String(Number(p.month)), d: String(Number(p.day)) };
  return String(f).replace(/yyyy|yy|MM|dd|HH|mm|ss|u|H|M|d/g, k => m[k]);
}
const coDau = b => Array.from(b, x => (x > 127 ? x - 256 : x));
const sangBuffer = x => (x instanceof Uint8Array ? Buffer.from(x) : typeof x === 'string' ? Buffer.from(x, 'utf8') : Buffer.from(Array.from(x, v => v & 255)));
function chuanGiaTri(x) {
  if (x == null) return '';
  if (x instanceof Date) return isNaN(x) ? '' : dinhDangNgay(x, TZ, 'yyyy-MM-dd HH:mm:ss');
  if (typeof x === 'number' && !isFinite(x)) return '';
  if (typeof x === 'object') return String(x);
  return x;
}
function a1(s) {
  const m = /^\s*([A-Z]*)(\d*)(?::([A-Z]*)(\d*))?\s*$/i.exec(String(s).replace(/^'?[^!]*'?!/, ''));
  if (!m) throw new Error('Vùng không hợp lệ: ' + s);
  const cot = t => t.toUpperCase().split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
  const c1 = m[1] ? cot(m[1]) : 1, r1 = m[2] ? Number(m[2]) : 1;
  const c2 = m[3] !== undefined ? (m[3] ? cot(m[3]) : null) : c1, r2 = m[4] !== undefined ? (m[4] ? Number(m[4]) : null) : (m[2] ? r1 : null);
  return { r: r1, c: c1, nr: r2 == null ? null : r2 - r1 + 1, nc: c2 == null ? null : c2 - c1 + 1 };
}
function catDuoi(h) {
  let n = h.length; while (n && !(h[n - 1] || []).some(v => v !== '' && v != null)) n--;
  return h.slice(0, n).map(r => { r = r || []; let m = r.length; while (m && (r[m - 1] === '' || r[m - 1] == null)) m--; return r.slice(0, m).map(v => (v == null ? '' : v)); });
}

/* ---------- Sheet / Range / Book ---------- */
class Sheet {
  constructor(book, ten, hang, chiDoc, phien) { this.book = book; this.ten = ten; this.hang = hang || []; this.chiDoc = !!chiDoc; this.phien = phien || 0; this.dongBang = 0; }
  _ban() { if (this.chiDoc) throw new Error('Sheet "' + this.ten + '" chỉ đọc.'); this.book.ban.add(this); }
  getName() { return this.ten; }
  setName(t) { this._ban(); this.book.daXoa.add(this.ten); this.ten = t; return this; }
  getSheetId() { return this.book.sheets.indexOf(this); }
  getParent() { return this.book; }
  getLastRow() { let n = this.hang.length; while (n && !(this.hang[n - 1] || []).some(v => v !== '' && v != null)) n--; return n; }
  getLastColumn() { const n = this.getLastRow(); let m = 0; for (let i = 0; i < n; i++) { const r = this.hang[i] || []; for (let j = r.length; j > m; j--) if (r[j - 1] !== '' && r[j - 1] != null) { m = j; break; } } return m; }
  getMaxRows() { return Math.max(1000, this.hang.length); }
  getMaxColumns() { return Math.max(26, this.getLastColumn()); }
  getFrozenRows() { return this.dongBang; } setFrozenRows(n) { this.dongBang = n; return this; }
  insertRowsAfter() { return this; } insertRowsBefore() { return this; } insertColumnsAfter() { return this; }
  setColumnWidth() { return this; } setColumnWidths() { return this; } autoResizeColumns() { return this; } autoResizeColumn() { return this; }
  setTabColor() { return this; } hideSheet() { return this; } showSheet() { return this; } activate() { return this; }
  clear() { this._ban(); this.hang = []; return this; }
  clearContents() { return this.clear(); }
  appendRow(r) { this._ban(); this.hang[this.getLastRow()] = r.map(chuanGiaTri); return this; }
  deleteRow(i) { this._ban(); this.hang.splice(i - 1, 1); return this; }
  deleteRows(i, n) { this._ban(); this.hang.splice(i - 1, n); return this; }
  getDataRange() { return this.getRange(1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn())); }
  getRange(r, c, nr, nc) {
    if (typeof r === 'string') {
      const v = a1(r);
      return new Range(this, v.r, v.c, v.nr == null ? Math.max(1, this.getLastRow() - v.r + 1) : v.nr, v.nc == null ? Math.max(1, this.getLastColumn() - v.c + 1) : v.nc);
    }
    return new Range(this, r, c, nr || 1, nc || 1);
  }
  createTextFinder(t) { return this.getDataRange().createTextFinder(t); }
}
class Range {
  constructor(sh, r, c, nr, nc) {
    if (!(r >= 1 && c >= 1 && nr >= 1 && nc >= 1)) throw new Error('Toạ độ vùng không hợp lệ (' + [r, c, nr, nc].join(',') + ')');
    Object.assign(this, { sh, r, c, nr, nc });
  }
  getRow() { return this.r; } getColumn() { return this.c; } getNumRows() { return this.nr; } getNumColumns() { return this.nc; }
  getLastRow() { return this.r + this.nr - 1; } getLastColumn() { return this.c + this.nc - 1; } getSheet() { return this.sh; }
  getValues() {
    const h = this.sh.hang;
    return Array.from({ length: this.nr }, (_, i) => { const row = h[this.r - 1 + i] || []; return Array.from({ length: this.nc }, (_, j) => { const v = row[this.c - 1 + j]; return v == null ? '' : v; }); });
  }
  getDisplayValues() { return this.getValues().map(r => r.map(v => (typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v)))); }
  getValue() { return this.getValues()[0][0]; } getDisplayValue() { return this.getDisplayValues()[0][0]; }
  getFormulas() { return this.getValues().map(r => r.map(() => '')); }
  setValues(v) {
    this.sh._ban();
    if (!Array.isArray(v) || v.length !== this.nr || v.some(x => !Array.isArray(x) || x.length !== this.nc))
      throw new Error('Số hàng/cột dữ liệu không khớp vùng ' + this.nr + 'x' + this.nc + ' ở tab ' + this.sh.ten);
    const h = this.sh.hang;
    v.forEach((row, i) => { const t = h[this.r - 1 + i] || (h[this.r - 1 + i] = []); row.forEach((x, j) => { t[this.c - 1 + j] = chuanGiaTri(x); }); });
    for (let i = 0; i < h.length; i++) if (!h[i]) h[i] = [];
    return this;
  }
  setValue(x) { return this.setValues(Array.from({ length: this.nr }, () => Array.from({ length: this.nc }, () => x))); }
  clearContent() { this.sh._ban(); const h = this.sh.hang; for (let i = 0; i < this.nr; i++) { const t = h[this.r - 1 + i]; if (t) for (let j = 0; j < this.nc; j++) t[this.c - 1 + j] = ''; } return this; }
  clear() { return this.clearContent(); } deleteCells() { return this.clearContent(); }
  sort(spec) {
    this.sh._ban();
    const ds = (Array.isArray(spec) ? spec : [spec]).map(s => (typeof s === 'number' ? { column: s, ascending: true } : s));
    const v = this.getValues();
    v.sort((a, b) => { for (const s of ds) { const x = a[s.column - this.c], y = b[s.column - this.c]; if (x < y) return s.ascending === false ? 1 : -1; if (x > y) return s.ascending === false ? -1 : 1; } return 0; });
    return this.setValues(v);
  }
  createTextFinder(t) {
    const rg = this; let canNguyen = false, viTri = -1;
    const tim = {
      matchEntireCell(b) { canNguyen = b !== false; return tim; }, matchCase() { return tim; },
      findAll() { const kq = []; rg.getValues().forEach((r, i) => r.forEach((v, j) => { const s = String(v); if (canNguyen ? s === String(t) : s.indexOf(t) >= 0) kq.push(new Range(rg.sh, rg.r + i, rg.c + j, 1, 1)); })); return kq; },
      findNext() { const a = tim.findAll(); viTri++; return a[viTri] || null; }
    };
    return tim;
  }
  setNumberFormat() { return this; } setNumberFormats() { return this; } setFontWeight() { return this; } setFontWeights() { return this; }
  setBackground() { return this; } setBackgrounds() { return this; } setFontColor() { return this; } setFontSize() { return this; } setFontFamily() { return this; }
  setWrap() { return this; } setHorizontalAlignment() { return this; } setVerticalAlignment() { return this; } setNote() { return this; }
  setDataValidation() { return this; } setBorder() { return this; } merge() { return this; } activate() { return this; }
  protect() { return { setDescription() { return this; }, setWarningOnly() { return this; } }; }
  offset(dr, dc, nr, nc) { return new Range(this.sh, this.r + dr, this.c + dc, nr || this.nr, nc || this.nc); }
  getA1Notation() { const col = n => { let s = ''; while (n > 0) { n--; s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n / 26); } return s; }; return col(this.c) + this.r + (this.nr > 1 || this.nc > 1 ? ':' + col(this.c + this.nc - 1) + (this.r + this.nr - 1) : ''); }
}
class Book {
  constructor(ten, id, chiDoc) { this.ten = ten; this.id = id; this.sheets = []; this.chiDoc = !!chiDoc; this.ban = new Set(); this.daXoa = new Set(); this.thongBao = null; }
  getName() { return this.ten; } getId() { return this.id; } getUrl() { return ''; }
  getSheets() { return this.sheets.slice(); }
  getSheetByName(n) { return this.sheets.find(s => s.ten === n) || null; }
  getActiveSheet() { return this.sheets[0] || null; }
  insertSheet(n, idx) {
    if (this.chiDoc) throw new Error('Sheet chỉ đọc.');
    n = n || 'Trang tính ' + (this.sheets.length + 1);
    if (this.getSheetByName(n)) throw new Error('Đã có tab tên "' + n + '".');
    const s = new Sheet(this, n, [], false, 0);
    if (typeof idx === 'number') this.sheets.splice(idx, 0, s); else this.sheets.push(s);
    this.daXoa.delete(n); this.ban.add(s);
    return s;
  }
  deleteSheet(s) { this.sheets = this.sheets.filter(x => x !== s); this.ban.delete(s); this.daXoa.add(s.ten); }
  toast(m) { if (this.thongBao) this.thongBao(String(m)); }
  getSpreadsheetTimeZone() { return TZ; }
}

/* ---------- zip (docx) ---------- */
function giaiNen(buf) {
  buf = Buffer.from(buf);
  let e = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (buf.readUInt32LE(i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('Không phải tệp zip.');
  const n = buf.readUInt16LE(e + 10); let off = buf.readUInt32LE(e + 16); const ra = [];
  for (let k = 0; k < n; k++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) break;
    const cm = buf.readUInt16LE(off + 10), csz = buf.readUInt32LE(off + 20), nl = buf.readUInt16LE(off + 28), xl = buf.readUInt16LE(off + 30), kl = buf.readUInt16LE(off + 32), lo = buf.readUInt32LE(off + 42);
    const ten = buf.subarray(off + 46, off + 46 + nl).toString('utf8');
    off += 46 + nl + xl + kl;
    const st = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28), dl = buf.subarray(st, st + csz);
    if (ten.endsWith('/')) continue;
    ra.push({ ten, du: cm === 0 ? dl : cm === 8 ? zlib.inflateRawSync(dl) : Buffer.alloc(0) });
  }
  return ra;
}

class CanNhap extends Error { constructor(tieuDe, loiNhac) { super('CAN_NHAP'); this.tieuDe = tieuDe; this.loiNhac = loiNhac; } }
class ThieuNgoai extends Error { constructor(id) { super('THIEU_NGOAI ' + id); this.id = id; } }

/** Tên các hàm / biến cấp ngoài cùng của mã .gs (để thay cho globalThis[fn]). */
function tenCapNgoai(code) {
  const ds = new Set();
  code.replace(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm, (m, n) => ds.add(n));
  code.replace(/^var\s+([A-Za-z_$][\w$]*)/gm, (m, n) => ds.add(n));
  return [...ds];
}

/* ---------- Bộ máy ---------- */
class May {
  /** kho: bộ đọc ghi Postgres (xem kho.mjs). gsCode: mã .gs đã ghép. */
  constructor(kho, gsCode) {
    this.kho = kho;
    this.book = new Book('DATABASE APP HỌC TẬP', 'DB_SUPABASE');
    this.kv = {}; this.kvDoi = {};
    this.cache = new Map();
    this.ngoai = new Map();          /* id → {ten, tabs} đã tải trong lần gọi này */
    this.phien = null;
    this.daTai = false;
    this.G = {};
    this.ctx = this._nap(gsCode);
  }

  _nap(code) {
    const may = this;
    const Button = { OK: 'OK', CANCEL: 'CANCEL', YES: 'YES', NO: 'NO', CLOSE: 'CLOSE' };
    const ui = {
      Button, ButtonSet: { OK: 'OK', OK_CANCEL: 'OK_CANCEL', YES_NO: 'YES_NO', YES_NO_CANCEL: 'YES_NO_CANCEL' },
      createMenu() { const m = { addItem: () => m, addSeparator: () => m, addSubMenu: () => m, addToUi: () => m }; return m; },
      createAddonMenu() { return ui.createMenu(); },
      alert(a, b, c) { const p = may.phien; if (p) p.tin.push(b !== undefined && typeof b === 'string' ? a + ': ' + b : String(a)); return Button[c === 'YES_NO' || b === 'YES_NO' ? 'YES' : 'OK']; },
      prompt(tieuDe, loiNhac) {
        const p = may.phien;
        if (loiNhac === undefined || typeof loiNhac !== 'string' || /^(OK|OK_CANCEL|YES_NO)/.test(loiNhac)) { loiNhac = tieuDe; tieuDe = ''; }
        if (!p || !p.nhap || p.daDung >= p.nhap.length) throw new CanNhap(tieuDe, loiNhac);
        const v = p.nhap[p.daDung++];
        return { getSelectedButton: () => (v == null ? Button.CANCEL : Button.OK), getResponseText: () => (v == null ? '' : String(v)) };
      },
      showModalDialog(h, t) { if (may.phien) may.phien.hop.push({ tieuDe: String(t || ''), html: h && h.getContent ? h.getContent() : String(h) }); },
      showModelessDialog(h, t) { ui.showModalDialog(h, t); }, showSidebar(h) { ui.showModalDialog(h, ''); }
    };
    const html = s => { const o = { s: String(s || ''), setWidth: () => o, setHeight: () => o, setTitle: () => o, addMetaTag: () => o, setXFrameOptionsMode: () => o, getContent: () => o.s, append: x => { o.s += x; return o; } }; return o; };
    const blob = (bytes, type, ten) => {
      const buf = sangBuffer(bytes || []);
      const b = { getBytes: () => coDau(buf), getDataAsString: cs => buf.toString(/16/i.test(cs || '') ? 'utf16le' : 'utf8'), getName: () => ten || '', setName: t => { ten = t; return b; }, getContentType: () => type || '', _buf: buf };
      return b;
    };
    const props = {
      getProperty: k => (Object.prototype.hasOwnProperty.call(may.kv, k) ? may.kv[k] : null),
      setProperty(k, v) { may.kv[k] = String(v); may.kvDoi[k] = String(v); return this; },
      deleteProperty(k) { delete may.kv[k]; may.kvDoi[k] = null; return this; },
      getProperties: () => Object.assign({}, may.kv),
      setProperties(o) { Object.keys(o).forEach(k => this.setProperty(k, o[k])); return this; }
    };
    const lock = { tryLock: () => true, waitLock: () => {}, releaseLock: () => {}, hasLock: () => true };
    const dv = {
      SpreadsheetApp: {
        getActive: () => may.book, getActiveSpreadsheet: () => may.book,
        openById: id => may._moNgoai(String(id)),
        openByUrl: u => { const m = /[-\w]{25,}/.exec(String(u)); if (!m) throw new Error('Link Sheet không hợp lệ.'); return may._moNgoai(m[0]); },
        getUi: () => ui, flush: () => {},
        newDataValidation: () => { const d = { requireCheckbox: () => d, requireValueInList: () => d, setAllowInvalid: () => d, build: () => ({}) }; return d; }
      },
      LockService: { getScriptLock: () => lock, getDocumentLock: () => lock, getUserLock: () => lock },
      PropertiesService: { getScriptProperties: () => props },
      CacheService: {
        getScriptCache: () => {
          const c = may.cache, now = () => Date.now();
          const get = k => { const e = c.get(k); if (!e) return null; if (e.het < now()) { c.delete(k); return null; } return e.v; };
          return {
            get, getAll: ks => { const o = {}; ks.forEach(k => { const v = get(k); if (v != null) o[k] = v; }); return o; },
            put: (k, v, s) => { c.set(k, { v: String(v), het: now() + Math.min(21600, s || 600) * 1000 }); },
            putAll: (o, s) => { Object.keys(o).forEach(k => c.set(k, { v: String(o[k]), het: now() + Math.min(21600, s || 600) * 1000 })); },
            remove: k => { c.delete(k); }, removeAll: ks => ks.forEach(k => c.delete(k))
          };
        }
      },
      Utilities: {
        formatDate: (d, tz, f) => dinhDangNgay(d, tz, f),
        getUuid: () => crypto.randomUUID(),
        DigestAlgorithm: { SHA_256: 'sha256', SHA_1: 'sha1', MD5: 'md5', SHA_512: 'sha512' }, Charset: { UTF_8: 'utf8', US_ASCII: 'ascii' },
        computeDigest: (a, s) => coDau(crypto.createHash(a || 'sha256').update(sangBuffer(s)).digest()),
        computeHmacSha256Signature: (s, k) => coDau(crypto.createHmac('sha256', sangBuffer(k)).update(sangBuffer(s)).digest()),
        base64Encode: b => sangBuffer(b).toString('base64'),
        base64EncodeWebSafe: b => sangBuffer(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
        base64Decode: s => coDau(Buffer.from(String(s), 'base64')),
        base64DecodeWebSafe: s => coDau(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
        newBlob: (b, t, n) => blob(b, t, n),
        unzip: b => giaiNen(b._buf || sangBuffer(b.getBytes())).map(f => blob(f.du, '', f.ten)),
        sleep: () => {}
      },
      HtmlService: { createHtmlOutput: s => html(s), createHtmlOutputFromFile: () => html(''), createTemplate: s => ({ evaluate: () => html(s) }), XFrameOptionsMode: { ALLOWALL: 'ALLOWALL' } },
      ContentService: { createTextOutput: s => { const o = { s, setMimeType: () => o, getContent: () => s }; return o; }, MimeType: { JSON: 'json', TEXT: 'text' } },
      ScriptApp: {
        getProjectTriggers: () => may._dsLich().map(t => ({ getHandlerFunction: () => t.ham, getUniqueId: () => t.id, _id: t.id })),
        deleteTrigger: t => { may._luuLich(may._dsLich().filter(x => x.id !== t._id)); },
        newTrigger: ham => {
          const t = { ham, gio: 1, id: crypto.randomUUID() };
          const b = { timeBased: () => b, everyHours: n => { t.gio = n; return b; }, everyMinutes: n => { t.gio = n / 60; return b; }, everyDays: n => { t.gio = 24 * n; return b; }, atHour: () => b, nearMinute: () => b, onWeekDay: () => b, inTimezone: () => b, create: () => { may._luuLich(may._dsLich().concat([t])); return t; } };
          return b;
        },
        getService: () => ({ getUrl: () => '' })
      },
      Session: { getScriptTimeZone: () => TZ, getActiveUser: () => ({ getEmail: () => '' }), getEffectiveUser: () => ({ getEmail: () => '' }) },
      Logger: { log: (...a) => { if (may.phien) may.phien.log.push(a.join(' ')); } },
      MailApp: { sendEmail: () => { throw new Error('Không gửi email.'); }, getRemainingDailyQuota: () => 0 },
      module: undefined
    };
    const ten = tenCapNgoai(code);
    const thamSo = Object.keys(dv).concat(['globalThis']);
    const f = new Function(...thamSo, code + '\n;Object.assign(globalThis, {' + ten.map(n => JSON.stringify(n) + ': typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined').join(',') + '});');
    f(...Object.keys(dv).map(k => dv[k]), this.G);
    Object.assign(this.G, dv);
    return this.G;
  }

  _dsLich() { try { return JSON.parse(this.kv.__LICH_CHAY || '[]'); } catch (e) { return []; } }
  _luuLich(ds) { this.kv.__LICH_CHAY = JSON.stringify(ds); this.kvDoi.__LICH_CHAY = this.kv.__LICH_CHAY; }

  _moNgoai(id) {
    if (id === this.book.id) return this.book;
    const d = this.ngoai.get(id);
    if (!d) throw new ThieuNgoai(id);
    if (d.khong) throw new Error('Chưa có dữ liệu Google Sheet ' + id.slice(0, 10) + '… – cần chia sẻ Sheet bằng link (Người xem) rồi đồng bộ lại.');
    const b = new Book(d.ten, id, true);
    d.tabs.forEach(t => b.sheets.push(new Sheet(b, t.ten, t.hang, true)));
    return b;
  }

  /** Đối chiếu với Postgres: tải tab mới / đã đổi, bỏ tab đã xoá; tải lại kv. */
  async dongBo() {
    const ds = await this.kho.docPhien();
    const theo = new Map(ds.map(r => [r.ten, r]));
    const canTai = ds.filter(r => { const s = this.book.getSheetByName(r.ten); return !s || s.phien !== Number(r.phien); }).map(r => r.ten);
    this.book.sheets = this.book.sheets.filter(s => theo.has(s.ten));
    if (canTai.length) {
      const moi = await this.kho.docTab(canTai);
      moi.forEach(t => {
        let s = this.book.getSheetByName(t.ten);
        if (!s) { s = new Sheet(this.book, t.ten, [], false, 0); this.book.sheets.push(s); }
        s.hang = t.du_lieu || []; s.phien = Number(t.phien);
      });
      const thuTu = new Map(ds.map(r => [r.ten, Number(r.thu_tu) || 0]));
      this.book.sheets.sort((a, b) => (thuTu.get(a.ten) || 0) - (thuTu.get(b.ten) || 0));
      this.cache.clear();
    }
    this.kv = await this.kho.docKv();
    this.kvDoi = {};
    this.daTai = true;
  }

  /** Nạp trước bản sao các Google Sheet ngoài (lớp / phân công) cho lần gọi. */
  async napNgoai(ids) {
    const can = [...new Set(ids)].filter(id => !this.ngoai.has(id));
    if (!can.length) return;
    const ds = await this.kho.docNgoai(can);
    const co = new Set();
    ds.forEach(d => { co.add(d.id); this.ngoai.set(d.id, { ten: d.ten, tabs: d.du_lieu || [], capNhat: d.cap_nhat, nguon: d.nguon }); });
    can.filter(id => !co.has(id)).forEach(id => this.ngoai.set(id, { khong: true }));
  }

  _huy() {
    const b = this.book;
    b.sheets = b.sheets.filter(s => !(b.ban.has(s) && !s.phien));
    b.ban.forEach(s => { s.phien = -1; });
    b.ban.clear(); b.daXoa.clear();
    this.kvDoi = {};
    this.cache.clear();
  }

  async _luu() {
    const b = this.book;
    if (!b.ban.size && !b.daXoa.size && !Object.keys(this.kvDoi).length) return;
    const tabs = [...b.ban].filter(s => b.sheets.includes(s)).map(s => ({ ten: s.ten, thuTu: b.sheets.indexOf(s), phien: s.phien, hang: catDuoi(s.hang) }));
    const xoa = [...b.daXoa].filter(t => !b.getSheetByName(t));
    const moi = await this.kho.luu(tabs, xoa, this.kvDoi);
    tabs.forEach(t => { const s = b.getSheetByName(t.ten); if (s && moi && moi[t.ten] != null) s.phien = Number(moi[t.ten]); });
    b.ban.clear(); b.daXoa.clear(); this.kvDoi = {};
  }

  /**
   * Chạy fn(ctx) trên dữ liệu mới nhất rồi ghi lại. Ghi chồng → chạy lại (tối đa 4 lần).
   * tuy: { nhap: [...] (trả lời cho getUi().prompt), ngoai: [id...] (Sheet ngoài cần nạp trước) }
   */
  async chay(fn, tuy) {
    tuy = tuy || {};
    for (let lan = 1; ; lan++) {
      await this.dongBo();
      if (tuy.ngoai && tuy.ngoai.length) await this.napNgoai(tuy.ngoai);
      const p = this.phien = { nhap: tuy.nhap || [], daDung: 0, tin: [], hop: [], log: [] };
      this.book.thongBao = m => p.tin.push(m);
      let kq;
      try { kq = fn(this.G); }
      catch (e) {
        this.phien = null; this.book.thongBao = null;
        this._huy();
        if (e instanceof ThieuNgoai && lan < 40) { await this.napNgoai([e.id]); continue; }
        e.phien = p; throw e;
      }
      this.phien = null; this.book.thongBao = null;
      try { await this._luu(); }
      catch (e) {
        this._huy();
        if (/XUNG_DOT/.test(e.message) && lan < 4) { await new Promise(r => setTimeout(r, 50 + Math.random() * 200 * lan)); continue; }
        throw e;
      }
      return { kq, tin: p.tin, hop: p.hop, log: p.log };
    }
  }
  async goi(fnTen, args) { return (await this.chay(G => G.goi(fnTen, args))).kq; }
  async goiHam(ten, tuy) {
    return this.chay(G => {
      if (!/^[A-Za-z_$][\w$]*$/.test(ten) || typeof G[ten] !== 'function') throw new Error('Không có hàm ' + ten);
      return G[ten]();
    }, tuy);
  }
  /** ID Google Sheet nhắc tới ở tab Lop (+ phân công) – đọc trên dữ liệu đang có trong bộ nhớ. */
  idNgoai(chiLop) {
    const ids = new Map();
    const lop = this.book.getSheetByName('Lop');
    if (lop) lop.hang.slice(1).forEach(r => { if (!r || (chiLop && String(r[0]).trim() !== String(chiLop).trim())) return; const m = /[-\w]{25,}/.exec(String(r[1] || '')); if (m) ids.set(m[0], 'Lớp ' + r[0]); });
    const ch = this.book.getSheetByName('CauHinh');
    if (ch && !chiLop) ch.hang.forEach(r => { if (r && r[0] === 'PHAN_CONG_GV') { const m = /[-\w]{25,}/.exec(String(r[1] || '')); if (m) ids.set(m[0], 'Bảng phân công giáo viên'); } });
    if (ch && !chiLop) ch.hang.forEach(r => { if (r && r[0] === 'KE_HOACH_DAY_HOC') { const m = /[-\w]{25,}/.exec(String(r[1] || '')); if (m) ids.set(m[0], 'Kế hoạch dạy học'); } });
    return ids;
  }
}

/* ===== kho.mjs ===== */
/* Đọc / ghi dữ liệu App Học Tập trên Supabase qua REST (PostgREST) bằng khoá service_role.
   Dùng được cả trong Edge Function (Deno) và GitHub Actions (Node 22). */
function taoKho(url, khoa) {
  url = String(url || '').replace(/\/+$/, '');
  if (!url || !khoa) throw new Error('Thiếu SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.');
  const dau = { apikey: khoa, Authorization: 'Bearer ' + khoa };
  async function goi(duong, tuy) {
    tuy = tuy || {};
    const r = await fetch(url + '/rest/v1/' + duong, {
      method: tuy.method || 'GET',
      headers: Object.assign({}, dau, tuy.body !== undefined ? { 'Content-Type': 'application/json' } : {}, tuy.headers || {}),
      body: tuy.body !== undefined ? JSON.stringify(tuy.body) : undefined
    });
    const t = await r.text();
    if (!r.ok) {
      let m = t; try { const j = JSON.parse(t); m = j.message || j.hint || t; } catch (e) { }
      throw new Error(m || ('Lỗi cơ sở dữ liệu ' + r.status));
    }
    return t ? JSON.parse(t) : null;
  }
  const trong = ds => 'in.(' + ds.map(x => '"' + String(x).replace(/["\\]/g, '\\$&') + '"').join(',') + ')';
  return {
    bang: goi,   /* bảng riêng từng dòng (đua xe) */
    docPhien: () => goi('bang_tab?select=ten,phien,thu_tu'),
    docTab: async tens => { const ra = []; for (let i = 0; i < tens.length; i += 40) ra.push(...await goi('bang_tab?select=ten,thu_tu,phien,du_lieu&ten=' + encodeURIComponent(trong(tens.slice(i, i + 40))))); return ra; },
    docKv: async () => { const o = {}; (await goi('kv?select=k,v')).forEach(r => { o[r.k] = r.v; }); return o; },
    luu: async (tabs, xoa, kv) => {
      const ra = await goi('rpc/luu_thay_doi', { method: 'POST', body: { p_tab: tabs, p_xoa: xoa, p_kv: kv } });
      if (xoa && xoa.length) await goi('bang_tab?ten=' + encodeURIComponent(trong(xoa)), { method: 'DELETE' });
      const kvXoa = Object.keys(kv || {}).filter(k => kv[k] == null);
      if (kvXoa.length) await goi('kv?k=' + encodeURIComponent(trong(kvXoa)), { method: 'DELETE' });
      return ra;
    },
    docNgoai: async ids => { const ra = []; for (let i = 0; i < ids.length; i += 20) ra.push(...await goi('sheet_ngoai?select=id,ten,nguon,cap_nhat,du_lieu&id=' + encodeURIComponent(trong(ids.slice(i, i + 20))))); return ra; },
    dsNgoai: () => goi('sheet_ngoai?select=id,ten,nguon,cap_nhat'),
    ghiNgoai: (id, ten, nguon, tabs) => goi('sheet_ngoai?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: [{ id, ten, nguon, cap_nhat: new Date().toISOString(), du_lieu: tabs }] }),
    xoaNgoai: id => goi('sheet_ngoai?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }),
    ghiNhatKy: (viec, kq) => goi('nhat_ky', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: [{ viec: String(viec).slice(0, 200), ket_qua: String(kq).slice(0, 2000) }] }).catch(() => {}),
    /* ảnh câu hỏi: kho lưu trữ công khai "anh-de" */
    taiAnh: async (ten, bytes, loai) => {
      const r = await fetch(url + '/storage/v1/object/anh-de/' + ten, { method: 'POST', headers: Object.assign({}, dau, { 'Content-Type': loai, 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }), body: bytes });
      if (!r.ok) throw new Error('Không lưu được ảnh (' + r.status + '): ' + (await r.text()).slice(0, 200));
      return url + '/storage/v1/object/public/anh-de/' + ten;
    },
    /* ảnh vở / BTVN học sinh nộp: kho riêng tư "anh-vo" (chỉ xem qua link có hạn) */
    taiAnhVo: async (ten, bytes, loai) => {
      const r = await fetch(url + '/storage/v1/object/anh-vo/' + ten, { method: 'POST', headers: Object.assign({}, dau, { 'Content-Type': loai || 'image/jpeg', 'x-upsert': 'true' }), body: bytes });
      if (!r.ok) throw new Error('Không lưu được ảnh (' + r.status + '): ' + (await r.text()).slice(0, 200));
      return ten;
    },
    docAnhVoB64: async ten => {
      const r = await fetch(url + '/storage/v1/object/authenticated/anh-vo/' + ten, { headers: dau });
      if (!r.ok) throw new Error('Không đọc được ảnh ' + r.status);
      const b = new Uint8Array(await r.arrayBuffer()); let s = '';
      for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
      return btoa(s);
    },
    kyAnhVo: async (tens, giay) => {
      const r = await fetch(url + '/storage/v1/object/sign/anh-vo', { method: 'POST', headers: Object.assign({}, dau, { 'Content-Type': 'application/json' }), body: JSON.stringify({ expiresIn: giay || 3600, paths: tens }) });
      if (!r.ok) return {};
      const o = {};
      (await r.json()).forEach(x => { if (x && x.path && x.signedURL) o[x.path] = url + '/storage/v1' + x.signedURL; });
      return o;
    },
    docNhatKy: n => goi('nhat_ky?select=luc,viec,ket_qua&order=id.desc&limit=' + (n || 30)),
    thayTatCa: async dsTab => { /* nhập dữ liệu: xoá hết tab rồi ghi mới */
      await goi('bang_tab?ten=neq.__khong_co__', { method: 'DELETE' });
      for (let i = 0; i < dsTab.length; i++) await goi('bang_tab', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: [{ ten: dsTab[i].ten, thu_tu: i, du_lieu: dsTab[i].hang, phien: 1 }] });
    }
  };
}

/* ===== day.mjs ===== */
/* Gửi thông báo đẩy (Web Push: RFC 8291 mã hoá aes128gcm + RFC 8292 VAPID), chỉ dùng WebCrypto (globalThis.crypto.subtle)
   nên chạy được cả trên Supabase Edge (Deno) lẫn GitHub Actions (Node 22). Không cần thư viện ngoài.
   Khoá VAPID tự sinh lần đầu, lưu trong kv 'TB_VAPID' (bảng kv chỉ máy chủ đọc được). */

const WC = () => globalThis.crypto.subtle;
const b64u = (u8) => Buffer.from(u8).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const tuB64u = (s) => new Uint8Array(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
const noi = (...ds) => { const n = ds.reduce((s, d) => s + d.length, 0), o = new Uint8Array(n); let i = 0; ds.forEach(d => { o.set(d, i); i += d.length; }); return o; };
const chu = (s) => new TextEncoder().encode(s);

async function hmac(khoa, duLieu) {
  const k = await WC().importKey('raw', khoa, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await WC().sign('HMAC', k, duLieu));
}
/* HKDF rút gọn (độ dài ≤ 32) */
async function hkdf(salt, ikm, info, dai) {
  const prk = await hmac(salt, ikm);
  return (await hmac(prk, noi(info, new Uint8Array([1])))).slice(0, dai);
}

/** Sinh cặp khoá VAPID (P-256). → { pub: base64url 65 byte, jwk } */
async function taoVapid() {
  const kp = await WC().generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await WC().exportKey('jwk', kp.privateKey);
  const pub = new Uint8Array(await WC().exportKey('raw', kp.publicKey));
  return { pub: b64u(pub), jwk: { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d } };
}

async function jwtVapid(aud, jwk, sub) {
  const dau = b64u(chu(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const than = b64u(chu(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub })));
  const k = await WC().importKey('jwk', Object.assign({ ext: true }, jwk), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const ky = new Uint8Array(await WC().sign({ name: 'ECDSA', hash: 'SHA-256' }, k, chu(dau + '.' + than)));   /* WebCrypto trả r||s (64 byte) đúng chuẩn JWS */
  return dau + '.' + than + '.' + b64u(ky);
}

/** Mã hoá nội dung cho 1 máy nhận (RFC 8291). Có thể truyền khoá tạm / salt để kiểm thử. */
async function maHoa(p256dh, authB64, noiDung, thu) {
  thu = thu || {};
  const uaPub = tuB64u(p256dh), auth = tuB64u(authB64);
  const tam = thu.khoaTam || await WC().generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await WC().exportKey('raw', tam.publicKey));
  const uaKey = await WC().importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const chung = new Uint8Array(await WC().deriveBits({ name: 'ECDH', public: uaKey }, tam.privateKey, 256));
  const ikm = await hkdf(auth, chung, noi(chu('WebPush: info\0'), uaPub, asPub), 32);
  const salt = thu.salt || globalThis.crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, chu('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, chu('Content-Encoding: nonce\0'), 12);
  const k = await WC().importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);
  const ma = new Uint8Array(await WC().encrypt({ name: 'AES-GCM', iv: nonce }, k, noi(chu(noiDung), new Uint8Array([2]))));
  const dau = new Uint8Array(21); dau.set(salt, 0); new DataView(dau.buffer).setUint32(16, 4096); dau[20] = 65;
  return noi(dau, asPub, ma);
}

/** Gửi 1 tin. → { ok, hetHan (máy đã huỷ đăng ký: 404/410), ma (mã HTTP) } */
async function guiMot(may, vapid, sub, noiDung) {
  try {
    const url = new URL(sub.endpoint);
    const than = await maHoa(sub.p256dh, sub.auth, noiDung);
    const jwt = await jwtVapid(url.origin, vapid.jwk, 'https://my.vatlysieunham.edu.vn');
    const r = await fetch(sub.endpoint, {
      method: 'POST', body: than, signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined,
      headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'normal', Authorization: 'vapid t=' + jwt + ', k=' + vapid.pub }
    });
    return { ok: r.status >= 200 && r.status < 300, hetHan: r.status === 404 || r.status === 410, ma: r.status };
  } catch (e) { return { ok: false, hetHan: false, ma: 0, loi: e.message }; }
}

/** Khoá VAPID (tạo nếu chưa có). may: đối tượng May (kv). */
async function layVapid(may) {
  await may.dongBo();
  try { const v = JSON.parse(may.kv.TB_VAPID || ''); if (v && v.pub && v.jwk && v.jwk.d) return v; } catch (e) { }
  const v = await taoVapid();
  await may.chay(G => {
    const p = G.PropertiesService.getScriptProperties();
    if (!p.getProperty('TB_VAPID')) p.setProperty('TB_VAPID', JSON.stringify(v));
  });
  return JSON.parse(may.kv.TB_VAPID);
}

/** Gửi mọi tin đến hạn trong hàng chờ (ThongBaoCho). → { gui, loi } */
async function guiHangCho(may) {
  if (!may.kv.TB_CO) return { gui: 0, loi: 0 };
  const gio = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
  if (String(may.kv.TB_CO) > gio) return { gui: 0, loi: 0 };
  const ds = (await may.chay(G => G.tbLayCanGui_())).kq || [];
  if (!ds.length) return { gui: 0, loi: 0 };
  const vapid = await layVapid(may);
  const kq = await Promise.all(ds.map(x => guiMot(may, vapid, x, JSON.stringify(x.tin)).then(r => Object.assign({ endpoint: x.endpoint }, r))));
  if (kq.some(r => r.hetHan)) await may.chay(G => G.tbBaoKetQua_(kq));
  else await may.chay(G => G.tbBaoKetQua_([]));
  return { gui: kq.filter(r => r.ok).length, loi: kq.filter(r => !r.ok).length };
}

/* ===== nopvo.mjs ===== */
/* Nộp vở ghi / BTVN bằng ảnh: lưu ảnh vào kho riêng tư "anh-vo", nhờ Gemini đọc ảnh rồi ghi kết quả (ModNopVo.gs).
   Khoá Gemini: secret GEMINI_API_KEY. Không có khoá / hết lượt miễn phí / lỗi → bài chuyển "chờ cô duyệt" (vẫn tính đã nộp).
   Hàm gọi từ app:
   - modNopVoTai   [token HS, lớp, ngày, loại, [ảnh base64…]]  → { tt, tiLe, lyDo }
   - gvNopVoBang   [token GV, lớp, ngày, loại, [ảnh base64…]]  → { soAnh, coChu }
   - gvNopVoChiTiet: như máy chủ, đổi đường dẫn ảnh thành link xem có hạn 2 giờ. */

const NV_DU_PHONG = ['gemini-flash-lite-latest', 'gemini-flash-latest'];
const NV_CLAUDE = 'claude-haiku-5-5';
const NV_AI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/';
const nvTuB64 = s => Uint8Array.from(atob(String(s).replace(/^data:[^,]*,/, '')), c => c.charCodeAt(0));
const nvLaPdf = s => /^data:application\/pdf/i.test(String(s || ''));
const nvMime = p => /\.pdf$/i.test(String(p)) ? 'application/pdf' : 'image/jpeg';

function taoNopVo({ kho, may, khoaAi, khoaClaude, goiFetch }) {
  const f = goiFetch || ((u, o) => fetch(u, o));

  function anhHopLe(ds, toiDa, choPdf) {
    if (!Array.isArray(ds) || !ds.length) throw new Error('Em chưa chọn ảnh nào.');
    if (ds.length > toiDa) throw new Error('Tối đa ' + toiDa + ' ảnh mỗi bài.');
    return ds.map(b => {
      const pdf = nvLaPdf(b);
      if (pdf && !choPdf) throw new Error('Chỉ gửi ảnh chụp.');
      const bytes = nvTuB64(b || '');
      if (bytes.length < 2000) throw new Error('Có ảnh bị trống, em chụp lại nhé.');
      if (bytes.length > (pdf ? 7 : 2.5) * 1024 * 1024) throw new Error(pdf ? 'File PDF quá lớn (tối đa 7 MB).' : 'Ảnh quá lớn.');
      return { bytes, pdf };
    });
  }
  async function luuAnh(thuMuc, ds) {
    const ra = [];
    for (const x of ds) ra.push(await kho.taiAnhVo(thuMuc + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + (x.pdf ? '.pdf' : '.jpg'), x.bytes, x.pdf ? 'application/pdf' : 'image/jpeg'));
    return ra;
  }

  /* Gọi Gemini. Trả { json } hoặc { het: true } (hết lượt) hoặc { loi }.
     Mô hình bận (503/500) thì đợi rồi thử lại; vẫn bận hoặc hết lượt thì chuyển sang mô hình dự phòng (lượt miễn phí tính riêng từng mô hình). */
  const hetLuot = {};
  const ngu = ms => new Promise(r => setTimeout(r, ms));
  async function goiMot(moHinh, body) {
    let r;
    try {
      r = await f(NV_AI_URL + encodeURIComponent(moHinh) + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': khoaAi }, body: JSON.stringify(body) });
    } catch (e) { return { loi: e.message, banh: true }; }
    if (r.status === 429) { hetLuot[moHinh] = Date.now() + 30 * 60 * 1000; return { het: true }; }
    const t = await r.text();
    if (!r.ok) return { loi: 'AI ' + r.status + ': ' + t.slice(0, 200), ban: r.status >= 500 };
    try {
      const j = JSON.parse(t), chu = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || '').join('');
      return { chu, json: body.generationConfig.responseSchema ? JSON.parse(chu) : null };
    } catch (e) { return { loi: 'AI trả lời không đọc được' }; }
  }
  /* Claude (secret ANTHROPIC_API_KEY): dùng khi mọi mô hình Gemini đều bận / hết lượt */
  async function goiClaude(phan, schema, maxTok) {
    const content = phan.map(p => p.text !== undefined ? { type: 'text', text: p.text }
      : /pdf/.test(p.inline_data.mime_type) ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: p.inline_data.data } }
        : { type: 'image', source: { type: 'base64', media_type: p.inline_data.mime_type, data: p.inline_data.data } });
    if (schema) content.push({ type: 'text', text: 'Trả lời đúng một đối tượng JSON có các khoá: ' + Object.keys(schema.properties).join(', ') + '. Không viết gì khác.' });
    let r;
    try {
      r = await f('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': khoaClaude, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: NV_CLAUDE, max_tokens: maxTok || 600, temperature: 0, messages: [{ role: 'user', content }] }) });
    } catch (e) { return { loi: 'Claude: ' + e.message }; }
    const t = await r.text();
    if (!r.ok) return { loi: 'Claude ' + r.status + ': ' + t.slice(0, 200), het: r.status === 429, ban: r.status >= 500 };
    try {
      const chu = (JSON.parse(t).content || []).map(c => c.text || '').join('');
      if (!schema) return { chu };
      const m = chu.match(/\{[\s\S]*\}/);
      return { chu, json: JSON.parse(m ? m[0] : chu) };
    } catch (e) { return { loi: 'Claude trả lời không đọc được' }; }
  }
  async function hoiAi(moHinh, phan, schema, maxTok) {
    const r = await hoiGemini(moHinh, phan, schema, maxTok);
    if ((r.chu !== undefined && !r.loi) || !khoaClaude || !(r.het || r.ban || !khoaAi)) return r;
    const c = await goiClaude(phan, schema, maxTok);
    return c.chu !== undefined && !c.loi ? c : (r.het || r.ban ? r : c);
  }
  async function hoiGemini(moHinh, phan, schema, maxTok) {
    if (!khoaAi) return { loi: 'Chưa có khoá AI' };
    const body = { contents: [{ role: 'user', parts: phan }], generationConfig: { temperature: 0, maxOutputTokens: maxTok || 600 } };
    if (schema) { body.generationConfig.responseMimeType = 'application/json'; body.generationConfig.responseSchema = schema; }
    const ds = [moHinh].concat(NV_DU_PHONG.filter(m => m !== moHinh));
    let cuoi = { het: true };
    for (const m of ds) {
      if (Date.now() < (hetLuot[m] || 0)) continue;
      let r = await goiMot(m, body);
      if (r.ban) { await ngu(1500); r = await goiMot(m, body); }
      if (r.chu !== undefined && !r.loi) return r;
      cuoi = r;
      if (!r.het && !r.ban) return r;   /* lỗi khác (khoá sai, ảnh hỏng…): không thử mô hình khác */
    }
    return cuoi;
  }
  const anhPhan = ds => ds.map(b => ({ inline_data: { mime_type: nvLaPdf(b) ? 'application/pdf' : 'image/jpeg', data: String(b).replace(/^data:[^,]*,/, '') } }));

  const SCHEMA_KIEM = {
    type: 'OBJECT',
    properties: {
      la_bai_viet_tay: { type: 'BOOLEAN' }, nguoc_hoac_xoay: { type: 'BOOLEAN' }, mo_toi_khong_doc_duoc: { type: 'BOOLEAN' },
      dung_bai: { type: 'BOOLEAN' }, ti_le: { type: 'INTEGER' }, loi_nhan: { type: 'STRING' },
      chup_man_hinh: { type: 'BOOLEAN' }, nghi_anh_tao: { type: 'BOOLEAN' }, khac_net_chu: { type: 'BOOLEAN' }, sach_dep: { type: 'BOOLEAN' }
    },
    required: ['la_bai_viet_tay', 'nguoc_hoac_xoay', 'mo_toi_khong_doc_duoc', 'dung_bai', 'ti_le', 'loi_nhan', 'chup_man_hinh', 'nghi_anh_tao', 'khac_net_chu', 'sach_dep']
  };

  function deBai(k) {
    const vo = k.loai === 'vo';
    const coBang = !!(k.noiDung || (k.anhBangB64 && k.anhBangB64.length));
    return [
      'Em là trợ giảng kiểm tra bài của học sinh cấp 2 (môn KHTN: Vật lí, Hoá, Sinh), lớp ' + k.lop + ', buổi ngày ' + k.ngay + '.',
      vo ? 'Học sinh nộp ẢNH VỞ GHI chép lại bài trên bảng.' : 'Học sinh nộp ẢNH BÀI TẬP VỀ NHÀ (phiếu bài tập) đã làm.',
      coBang ? (vo ? 'Nội dung cô giáo viết trên bảng buổi này ở phía dưới (chữ chép lại và/hoặc ảnh bảng).' : 'Đề phiếu bài tập ở phía dưới (chữ chép lại và/hoặc ảnh đề).') : 'Không có ảnh bảng / đề để so: chỉ kiểm ảnh có phải bài viết tay rõ ràng, đủ nội dung không.',
      'Kiểm tra các ảnh của học sinh (các ảnh sau dòng "ẢNH HỌC SINH"):',
      '- la_bai_viet_tay: có phải trang vở / phiếu bài làm viết tay của học sinh không (không phải ảnh màn hình, ảnh mạng, trang trắng, ảnh bảng của cô).',
      '- nguoc_hoac_xoay: có ảnh nào bị lộn ngược hoặc xoay ngang làm khó đọc không.',
      '- mo_toi_khong_doc_duoc: có ảnh nào mờ, tối, chói, bị cắt mất phần lớn tới mức không đọc được không.',
      '- dung_bai: nội dung có đúng bài buổi này không' + (coBang ? '' : ' (không có bảng để so thì trả true)') + '.',
      vo ? '- ti_le: ước lượng phần trăm (0–100) nội dung trên bảng đã được chép vào vở (không có bảng thì ước lượng mức đầy đủ, ngay ngắn của trang ghi).'
        : '- ti_le: ước lượng phần trăm (0–100) số câu trong phiếu đã có bài làm (có lời giải hoặc đáp án). Không chấm đúng sai.',
      '- chup_man_hinh: ảnh có phải chụp lại màn hình điện thoại / máy tính (vân sọc moiré, điểm ảnh, viền màn hình, chói sáng của màn hình) thay vì chụp trang giấy thật không.',
      '- nghi_anh_tao: có dấu hiệu ảnh do AI tạo / chữ in giả viết tay không (nét chữ đều tăm tắp như phông chữ, các chữ cái lặp y hệt nhau, giấy và bóng đổ không tự nhiên, chữ méo vô nghĩa ở góc).',
      '- khac_net_chu: nếu có "ẢNH VỞ CŨ CỦA EM", nét chữ trong ảnh mới có rõ ràng là của người khác không (không có ảnh cũ thì trả false). Chỉ trả true khi khác hẳn.',
      vo ? '- sach_dep: vở trình bày SẠCH ĐẸP không. Trả true khi vở có nhiều màu và trình bày kĩ: đầu đề / tên bài viết to, các mục I. II. III. tô màu hoặc viết màu khác, từ khoá và công thức được tô highlight hoặc viết bút đỏ / bút màu, chữ rõ, ít gạch xoá. Vở chỉ viết một màu, không tô gì, hoặc bẩn, nhiều gạch xoá thì false.'
        : '- sach_dep: luôn trả false.',
      '- loi_nhan: 1–2 câu tiếng Việt ngắn gửi học sinh, xưng "cô" gọi "em", nói rõ cần chụp lại / chép thêm phần nào nếu chưa đạt; đạt thì khen ngắn.',
      'Chỉ trả JSON đúng mẫu.'
    ].join('\n');
  }

  async function chamAi(k, anhHs) {
    const phan = [{ text: deBai(k) }];
    if (k.noiDung) phan.push({ text: (k.loai === 'vo' ? 'NỘI DUNG BẢNG:\n' : 'ĐỀ PHIẾU:\n') + k.noiDung });
    if (k.anhBangB64 && k.anhBangB64.length) { phan.push({ text: k.loai === 'vo' ? 'ẢNH BẢNG CỦA CÔ:' : 'ẢNH ĐỀ PHIẾU:' }); phan.push(...anhPhan(k.anhBangB64)); }
    phan.push({ text: 'ẢNH HỌC SINH:' }); phan.push(...anhPhan(anhHs));
    if (k.anhCuB64) { phan.push({ text: 'ẢNH VỞ CŨ CỦA EM (chỉ để so nét chữ, không chấm):' }); phan.push(...anhPhan([k.anhCuB64])); }
    const r = await hoiAi(k.moHinh, phan, SCHEMA_KIEM, 400);
    if (r.het) return { tt: 'cho', lyDo: 'Hôm nay máy chấm đã hết lượt, cô sẽ xem bài của em.' };
    if (!r.json) return { tt: 'cho', lyDo: r.ban ? 'Máy chấm đang quá tải. Bài đã nộp, cô sẽ xem; em cũng có thể bấm Sửa bài để gửi lại sau ít phút.' : 'Cô sẽ xem bài của em.', loiAi: r.loi };
    const j = r.json, tiLe = Math.max(0, Math.min(100, Math.round(Number(j.ti_le) || 0)));
    let ly = String(j.loi_nhan || '').trim();
    let dat = !!j.la_bai_viet_tay && !j.nguoc_hoac_xoay && !j.mo_toi_khong_doc_duoc && j.dung_bai !== false && tiLe >= k.nguong;
    if (!ly) ly = dat ? 'Cô đã nhận bài, em làm tốt lắm!' : 'Bài chưa đạt, em chụp lại cho rõ và đủ nhé.';
    if (!j.la_bai_viet_tay) ly = 'Ảnh chưa phải bài viết tay của em. ' + ly;
    else if (j.nguoc_hoac_xoay) ly = 'Có ảnh bị ngược hoặc xoay ngang, em chụp lại cho thẳng nhé. ' + ly;
    else if (j.mo_toi_khong_doc_duoc) ly = 'Có ảnh mờ hoặc tối, cô không đọc được, em chụp lại nhé. ' + ly;
    else if (j.dung_bai === false) ly = 'Có vẻ chưa đúng bài buổi này. ' + ly;
    const co = [];
    if (j.chup_man_hinh) co.push('Máy nghi ảnh chụp lại màn hình');
    if (j.nghi_anh_tao) co.push('Máy nghi ảnh do AI tạo / chữ không phải viết tay');
    if (j.khac_net_chu) co.push('Nét chữ khác các lần trước của em');
    return { tt: dat ? 'dat' : 'chuaDat', tiLe, lyDo: ly.slice(0, 300), co, sachDep: k.loai === 'vo' && dat && !!j.sach_dep };
  }

  async function chepBang(moHinh, loai, anh) {
    const r = await hoiAi(moHinh, [{ text: 'Chép lại toàn bộ chữ và công thức trong ' + (loai === 'vo' ? 'ảnh bảng cô giáo viết' : 'ảnh phiếu bài tập') + ' theo đúng thứ tự, dạng văn bản thường, công thức viết gọn (vd v = s/t). Không giải thích thêm.' }].concat(anhPhan(anh)), null, 2500);
    if (!r.chu) return { chu: '', loi: r.het ? 'Hết lượt AI miễn phí' : (r.loi || 'AI không trả chữ') };
    return { chu: String(r.chu).trim() };
  }

  async function taiAnhBangB64(duongDan) {
    const ra = [];
    for (const p of (duongDan || []).slice(0, 6)) { try { ra.push('data:' + nvMime(p) + ';base64,' + await kho.docAnhVoB64(p)); } catch (e) { } }
    return ra;
  }

  return async function (fn, args) {
    if (fn === 'modNopVoTai') {
      const [token, lop, ngay, loai, anh, meta] = args;
      const k = (await may.chay(G => G.nvKiemNop_(token, lop, ngay, loai))).kq;
      const bytes = anhHopLe(anh, k.toiDa);
      const duong = await luuAnh(ngay.slice(0, 7) + '/' + k.ma, bytes);
      if (!k.noiDung && k.anhBang && k.anhBang.length) k.anhBangB64 = await taiAnhBangB64(k.anhBang);   /* chưa có chữ chép từ bảng thì gửi ảnh bảng */
      if (k.anhCu) { try { k.anhCuB64 = await kho.docAnhVoB64(k.anhCu); } catch (e) { } }   /* so nét chữ với lần đạt trước */
      const kq = await chamAi(k, anh);
      if (kq.loiAi) await kho.ghiNhatKy('nopVo AI', kq.loiAi);
      /* chống gian lận: thông tin máy chụp + giờ chụp trong ảnh, ảnh trùng với bạn khác */
      const md = Array.isArray(meta) ? meta.slice(0, anh.length) : [], co = (kq.co || []).slice();
      const maAnh = md.map(m => String((m && m.hash) || '')).filter(h => /^[0-9a-f]{64}$/.test(h));
      if (md.length && md.some(m => !m || !m.may)) co.push('ℹ️ Ảnh không có thông tin máy chụp');   /* chỉ báo cô: vài máy / trình duyệt tự xoá thông tin này */
      const cuNhat = md.map(m => m && Date.parse(m.gio || '')).filter(t => t > 0).sort()[0];
      if (cuNhat && Date.now() - cuNhat > k.gioCu * 3600 * 1000) co.push('Ảnh chụp từ ' + new Date(cuNhat + 7 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' '));
      const trung = (await may.chay(G => G.nvTrungAnh_(k.ma, k.lop, maAnh))).kq || [];
      if (trung.length) co.push('Ảnh gần giống bài của ' + trung.slice(0, 3).join(', '));
      kq.co = co; kq.maAnh = maAnh;
      if (co.some(c => c.indexOf('ℹ️') !== 0) && kq.tt === 'dat') { kq.tt = 'cho'; kq.lyDo = 'Bài đã nộp, cô sẽ xem lại bài của em.'; }
      return (await may.chay(G => G.nvGhiNop_(k.ma, k.lop, k.ngay, k.loai, duong, kq))).kq;
    }
    if (fn === 'gvNopVoBang') {
      const [token, lop, ngay, loai, anh] = args;
      const k = (await may.chay(G => G.nvKiemBang_(token, lop, ngay, loai))).kq;
      const bytes = anhHopLe(anh, 6, true);   /* cô gửi được ảnh hoặc PDF bảng / phiếu */
      const duong = await luuAnh('bang/' + ngay.slice(0, 7), bytes);
      const cb = await chepBang(k.moHinh, loai, anh);
      if (cb.loi) await kho.ghiNhatKy('nopVo đọc bảng', cb.loi);
      const kq = (await may.chay(G => G.nvGhiBang_(k.gv, k.lop, ngay, loai, duong, cb.chu || null))).kq;
      if (cb.loi) kq.loiAi = cb.loi.slice(0, 200);
      return kq;
    }
    if (fn === 'gvNopVoDocLai') {   /* đọc lại chữ từ ảnh / PDF bảng đã lưu */
      const [token, lop, ngay, loai] = args;
      const k = (await may.chay(G => G.nvBangCua_(token, lop, ngay, loai))).kq;
      if (!k.anh.length) throw new Error('Buổi này chưa có ảnh bảng.');
      const b64 = await taiAnhBangB64(k.anh.slice(0, 6));
      const cb = await chepBang(k.moHinh, loai, b64);
      if (cb.loi) { await kho.ghiNhatKy('nopVo đọc bảng', cb.loi); throw new Error('Máy chưa đọc được chữ: ' + cb.loi.slice(0, 160)); }
      await may.chay(G => G.gvNopVoSuaBang(token, lop, ngay, loai, { noiDung: cb.chu }));
      return { coChu: true, noiDung: cb.chu };
    }
    if (fn === 'gvNopVoChamLai') {   /* cô bấm: máy chấm lại các bài đang "chờ cô xem" của 1 buổi */
      const [token, lop, ngay, loai] = args;
      const ct = await may.goi('gvNopVoChiTiet', [token, lop, ngay, loai]);
      const k = (await may.chay(G => { const b = G.nvBangCua_(token, lop, ngay, loai), cfg = G.nvCfg_(); return { lop: b.lop, ngay, loai, noiDung: ct.noiDung, moHinh: b.moHinh, nguong: loai === 'vo' ? G.nvSo_(cfg, 'NOP_VO_NGUONG_VO', 70) : G.nvSo_(cfg, 'NOP_VO_NGUONG_BTVN', 80), anhBang: b.anh }; })).kq;
      if (!k.noiDung && k.anhBang.length) k.anhBangB64 = await taiAnhBangB64(k.anhBang);
      let so = 0, con = 0;
      for (const h of ct.hs) {
        if (!h.nop || h.nop.tt !== 'cho') continue;
        const anh = [];
        for (const p of h.nop.anh) { try { anh.push(await kho.docAnhVoB64(p)); } catch (e) { } }
        if (!anh.length) continue;
        const kq = await chamAi(k, anh);
        if (kq.tt === 'cho') { con++; if (kq.loiAi) await kho.ghiNhatKy('nopVo AI', kq.loiAi); break; }
        await may.chay(G => G.nvGhiNop_(h.ma, k.lop, ngay, loai, h.nop.anh, kq));
        so++;
      }
      return { so, conCho: con };
    }
    if (fn === 'gvNopVoChiTiet') {
      const r = await may.goi(fn, args);
      const tat = [].concat(r.anhBang || [], ...(r.hs || []).map(h => (h.nop && h.nop.anh) || []));
      const link = tat.length ? await kho.kyAnhVo(tat, 7200) : {};
      r.laPdf = (r.anhBang || []).map(p => /\.pdf$/i.test(p));
      r.anhBang = (r.anhBang || []).map(p => link[p] || '');
      (r.hs || []).forEach(h => { if (h.nop) h.nop.anh = (h.nop.anh || []).map(p => link[p] || ''); });
      return r;
    }
    return undefined;
  };
}

/* ===== dua.mjs ===== */
/* Đua xe cả lớp – phần chạy trực tiếp. Bảng riêng dua_phong / dua_hs / dua_tl: mỗi em chỉ sửa dòng của mình nên
   cả lớp bấm cùng giây không đè nhau. Trình duyệt hỏi lại mỗi 1–3 giây; phần này không đọc dữ liệu app (nhanh, nhẹ).
   Hàm gọi từ app:
   - Giáo viên (vé đăng nhập GV): gvDuaChuong [token, lớp] · gvDuaCu [token, lớp] · gvDuaMo [token, lớp, {chuong,phut,vach,thu,cong}] · gvDuaKetThuc [token, id]
   - Giáo viên (khoá phòng): gvDuaXem / gvDuaLenh [id, khoá, lệnh: batdau|tam|tiep|huy]
   - Học sinh: modDuaCo [token] · modDuaVao [token, id] → vé · modDuaXem [id, mã, vé] · modDuaTraLoi [id, mã, vé, stt, trả lời]
   - Học sinh ảo (chỉ phòng thử): modDuaAoVao [id, khoá GV, số thứ tự] */

const HAM_DUA = /^(gvDua(Chuong|Cu|Mo|KetThuc|Xem|Lenh)|modDua(Co|Vao|Xem|TraLoi|AoVao|Ruong)|modThanh(Mo|Diem)|gvThanh(Thu|Bang)|modDuongDiem|gvDuongBang|gvDuongBoQua|gvDuongKho|gvDuongChoLai|modDuongBang)$/;
const DUA_PHAT = 3000, DUA_TOI_THIEU = 700, DUA_COT = 'id,lop,gv,khoa_gv,trang_thai,chuong,phut,vach,het,con_lai,thu,cong,luu,tao_luc,muon,hien_da,ds,moi_ra,kieu';
/* rương vàng: [loại, giá trị, tỉ trọng] */
const RUONG = [['them', 10, 22], ['them', 20, 22], ['them', 30, 16], ['them', 50, 8], ['nhan2', 0, 5], ['mat', 25, 9], ['lay', 25, 10], ['doi', 0, 4], ['trong', 0, 4]];
function boc() { let r = Math.random() * RUONG.reduce((t, x) => t + x[2], 0); return RUONG.find(x => (r -= x[2]) < 0) || RUONG[0]; }

function taoDua({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const doc = duong => kho.bang(duong);
  const them = (bang, hang, tuy) => kho.bang(bang + (tuy || ''), { method: 'POST', headers: { Prefer: 'return=minimal' + (tuy ? ',resolution=ignore-duplicates' : '') }, body: hang });
  const sua = (duong, o) => kho.bang(duong, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: o });
  const ngauNhien = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

  /* đệm ngắn để 30 máy hỏi cùng lúc chỉ đọc cơ sở dữ liệu 1–2 lần mỗi giây */
  const demPhong = new Map(), demCau = new Map(), demHs = new Map(), demVe = new Map();
  async function nho(m, k, ms, lay) {
    const c = m.get(k);
    if (c && Date.now() - c.luc < ms) return c.v;
    const v = lay(); m.set(k, { luc: Date.now(), v });
    if (m.size > 500) m.delete(m.keys().next().value);
    try { return await v; } catch (e) { m.delete(k); throw e; }
  }
  const quen = id => { demPhong.delete(id); demHs.delete(id); };
  const phong = (id, moi) => { if (moi) demPhong.delete(id); return nho(demPhong, String(id), 700, async () => (await doc('dua_phong?select=' + DUA_COT + '&id=' + eq(id)))[0] || null); };
  const cauCua = id => nho(demCau, id, 3600e3, async () => ((await doc('dua_phong?select=cau&id=' + eq(id)))[0] || { cau: [] }).cau);
  const dsHs = id => nho(demHs, id, 600, () => doc('dua_hs?select=ma,ten,linh_vat,ao,so,dung,tien,xong,toi,vang&phong=' + eq(id)));
  const motHs = async (id, ma) => (await doc('dua_hs?select=*&phong=' + eq(id) + '&ma=' + eq(ma)))[0] || null;

  async function canPhong(id, moi) { const p = await phong(String(id || ''), moi); if (!p) throw new Error('Phòng đua đã đóng.'); return p; }
  async function canGv(id, khoa) { const p = await canPhong(id, true); if (p.khoa_gv !== String(khoa || '')) throw new Error('Không phải phòng của thầy cô.'); return p; }

  const conLai = p => p.trang_thai === 'chay' ? Math.max(0, Number(p.het) - Date.now()) : Number(p.con_lai) || 0;
  const daChay = p => p.phut * 60000 - conLai(p);
  const tt = p => p.trang_thai === 'chay' && conLai(p) <= 0 ? 'hetgio' : p.trang_thai;

  /* hạng: về đích trước đứng trên; chưa về thì ai đi xa hơn, cùng nấc thì ai tới trước */
  function xep(ds, kieu) {
    return ds.slice().sort((a, b) => {
      if (kieu === 'ruong') return (b.vang - a.vang) || (b.dung - a.dung) || String(a.ma).localeCompare(String(b.ma));
      const xa = a.xong == null ? Infinity : Number(a.xong), xb = b.xong == null ? Infinity : Number(b.xong);
      if (xa !== xb) return xa < xb ? -1 : 1;
      return (b.tien - a.tien) || (Number(a.toi) - Number(b.toi)) || String(a.ma).localeCompare(String(b.ma));
    });
  }
  async function cang(p) {
    return { id: p.id, lop: p.lop, chuong: p.chuong, phut: p.phut, vach: p.vach, thu: p.thu, cong: p.cong, luu: p.luu, tt: tt(p), conLai: conLai(p), kieu: p.kieu,
      hs: xep(await dsHs(p.id), p.kieu).map(h => ({ ma: h.ma, vang: h.vang, ten: h.ten, lv: h.linh_vat, tien: h.tien, so: h.so, dung: h.dung, xong: h.xong == null ? null : Number(h.xong) })) };
  }

  /* màn giáo viên có thêm: ai trong lớp chưa vào, câu nào đang sai nhiều (học sinh không nhận 2 mục này) */
  const demSai = new Map();
  async function cauSai(p) {
    const tl = [];
    for (let tu = 0; ; tu += 1000) { const r = await doc('dua_tl?select=ma_cau,diem&phong=' + eq(p.id) + '&order=ma.asc,stt.asc&limit=1000&offset=' + tu); tl.push(...r); if (r.length < 1000) break; }
    if (!tl.length) return [];
    const dem = {};
    tl.forEach(t => { const x = dem[t.ma_cau] || (dem[t.ma_cau] = { sai: 0, tong: 0 }); x.tong++; if (t.diem < 1) x.sai++; });
    const ds = await cauCua(p.id);
    return Object.keys(dem).filter(k => dem[k].sai).sort((a, b) => (dem[b].sai - dem[a].sai) || (dem[b].sai / dem[b].tong - dem[a].sai / dem[a].tong)).slice(0, 5).map(k => {
      const c = ds.find(x => x.MaCau === k) || {};
      let dapAn = String(c.DapAn || '');
      if (c.Loai === 'TN') try { const o = JSON.parse(c.LuaChon)['ABCD'.indexOf(dapAn)]; if (o != null) dapAn += '. ' + o; } catch (e) { }
      return { de: c.De || k, dapAn, sai: dem[k].sai, tong: dem[k].tong };
    });
  }
  async function cangGv(p) {
    const o = await cang(p), co = new Set(o.hs.map(h => h.ma));
    o.muon = p.muon;
    o.vang = (p.ds || []).filter(x => !co.has(x.ma)).map(x => x.ten);
    o.siSo = (p.ds || []).length;
    o.sai = p.trang_thai === 'cho' ? [] : await nho(demSai, p.id + p.trang_thai, p.trang_thai === 'xong' ? 500 : 3000, () => cauSai(p));
    return o;
  }

  /* thứ tự câu riêng từng em (ngồi cạnh nhau không trùng câu), hết vòng thì xáo lại */
  function chiSo(hat, n, so) {
    let h = 2166136261;
    const s = hat + '|' + Math.floor(so / n);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const j = Math.floor(h / 4294967296 * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a[so % n];
  }
  /* game một người đã xếp sẵn thứ tự (cứ 5 câu ngắn 1 câu tính dài) nên đi lần lượt; phòng cả lớp thì xáo riêng từng em */
  const viTri = (p, id, ma, n, so) => p.kieu === 'thanh' ? so % n : chiSo(id + ma, n, so);
  async function cauDang(p, h) {
    if (tt(p) !== 'chay' || h.xong != null || h.ruong >= 0) return null;
    const ds = await cauCua(p.id), c = ds[viTri(p, p.id, h.ma, ds.length, h.so)];
    let lc = []; try { lc = c.LuaChon ? JSON.parse(c.LuaChon) : []; } catch (e) { }
    return { stt: h.so, loai: c.Loai, de: c.De, luaChon: c.Loai === 'TN' ? lc : [], anh: c.Anh ? String(c.Anh).split(';') : [], cho: Math.max(0, Number(h.khoa_den) - Date.now()) };
  }
  async function choHs(p, h) { return { phong: await cang(p), toi: { ma: h.ma, tien: h.tien, chuoi: h.chuoi, dung: h.dung, so: h.so, xong: h.xong, vang: h.vang, ruong: h.ruong >= 0 ? h.ruong : null }, cau: await cauDang(p, h) }; }

  async function veHs(id, ma, ve) {
    const k = id + '|' + ma;
    if (demVe.get(k) !== String(ve)) {
      const h = await motHs(id, ma);
      if (!h) throw new Error(MOI_RA);   /* dòng của em đã bị xoá khỏi phòng */
      if (h.ve !== String(ve)) throw new Error('Em vào lại phòng nhé.');
      demVe.set(k, h.ve);
      if (demVe.size > 500) demVe.delete(demVe.keys().next().value);
    }
  }

  /* kiểm vé đăng nhập bằng dữ liệu app – chỉ làm khi vào phòng, nhớ 10 phút */
  const demToken = new Map();
  let demCo = null;
  const hsTuToken = token => nho(demToken, String(token || ''), 10 * 60e3, async () => (await may.chay(G => G.duaHs_(token))).kq);

  const MOI_RA = 'Thầy cô đã mời em ra khỏi phòng này.';
  async function vaoPhong(id, h) {
    const cu = await motHs(id, h.ma);
    if (cu) return cu.ve;
    const ve = ngauNhien(16);
    await them('dua_hs', [{ phong: id, ma: h.ma, ve, ten: h.ten, linh_vat: h.linhVat || '', ao: !!h.ao }], '?on_conflict=phong,ma');
    demHs.delete(id);
    return (await motHs(id, h.ma)).ve;
  }

  const demKhoa = new Map();
  async function traLoi(id, ma, ve, stt, tl) {
    await veHs(id, ma, ve);
    let p = await canPhong(id);
    if (tt(p) !== 'chay') p = await canPhong(id, true);
    const h = await motHs(id, ma), nay = Date.now();
    if (!h) throw new Error(MOI_RA);
    if (p.kieu === 'thanh' && String(ma).indexOf('GV') !== 0) {   /* đang chơi mà tới giờ học: không nhận câu trả lời nữa */
      let k = demKhoa.get(ma);
      if (!k || nay - k.luc > 30000) { k = { luc: nay, cau: (await may.chay(G => G.gameKhoaHs_(ma))).kq.cau }; demKhoa.set(ma, k); }
      if (k.cau) throw new Error(k.cau);
    }
    if (tt(p) !== 'chay' || h.xong != null || h.ruong >= 0 || h.so !== Number(stt)) return choHs(p, h);
    /* "Khó quá, bỏ qua" (game một người): bấm lúc nào cũng được, không tính đúng, chỉ chờ 1 giây */
    const bo = tl === '_BOQUA' && p.kieu === 'thanh' && String(ma).indexOf('GV') === 0;
    if (nay < Number(h.khoa_den) || (!bo && !h.ao && h.moc && nay - Number(h.moc) < DUA_TOI_THIEU)) return Object.assign(await choHs(p, h), { nhanh: true });
    const ds = await cauCua(id), c = ds[viTri(p, id, ma, ds.length, h.so)];
    tl = String(tl == null ? '' : tl).slice(0, 100);
    const diem = bo ? 0 : h.ao && p.thu ? (Math.random() < 0.7 ? 1 : 0) : may.G.chamCau_(c, tl);
    const dung = diem >= 1, chuoi = dung ? h.chuoi + 1 : 0, tang = dung && chuoi % 3 === 0;   /* đúng 3 câu liền: tăng tốc thêm 1 nấc */
    const tien = Math.min(p.vach, h.tien + (dung ? (tang ? 2 : 1) : 0)), chay = daChay(p);
    const moi = { so: h.so + 1, dung: h.dung + (dung ? 1 : 0), chuoi, tien, moc: dung ? nay : nay + (bo ? 1000 : DUA_PHAT), khoa_den: dung ? 0 : nay + (bo ? 1000 : DUA_PHAT) };
    if (dung) moi.toi = chay;
    if (p.kieu === 'ruong') { moi.tien = 0; if (dung) moi.ruong = h.so; }   /* đúng thì được mở 1 rương trước khi sang câu sau */
    else if (p.kieu === 'thanh') moi.tien = 0;
    else if (tien >= p.vach) moi.xong = chay;
    /* chỉ ghi nếu chưa ai ghi câu này (bấm 2 lần / mạng gửi lại) */
    const ghi = await sua('dua_hs?phong=' + eq(id) + '&ma=' + eq(ma) + '&so=eq.' + h.so, moi);
    if (!ghi || !ghi.length) return choHs(p, await motHs(id, ma));
    await them('dua_tl', [{ phong: id, ma, stt: h.so, ma_cau: c.MaCau, tra_loi: tl, diem, ms: h.moc ? Math.max(0, Math.min(3600e3, nay - Number(h.moc))) : 5000 }], '?on_conflict=phong,ma,stt');
    if (p.kieu === 'thanh' && p.gv) {   /* giữ lâu dài để xem tỷ lệ bỏ qua (phòng một người bị xoá khi mở ván mới) */
      try { await them('tc_tra_loi', [{ lop: p.gv, ma, ma_cau: String(c.MaCau), kq: bo ? 'boqua' : dung ? 'dung' : 'sai', ms: h.moc ? Math.max(0, Math.min(3600e3, Math.round(nay - Number(h.moc)))) : 0 }]); } catch (e) { }
    }
    demHs.delete(id);
    return Object.assign(await choHs(p, ghi[0]), { ketQua: { dung, tang, boQua: bo, dapAn: bo || dung || p.hien_da === false ? '' : c.DapAn, maCau: String(c.MaCau) } });
  }

  /* đổi vàng của 1 bạn mà không đè lên lần đổi khác đang chạy cùng lúc; trả [cũ, mới] */
  async function doiVang(id, ma, tinh) {
    for (let lan = 0; lan < 6; lan++) {
      const h = await motHs(id, ma);
      if (!h) return [0, 0];
      const moi = Math.max(0, Math.round(tinh(h.vang)));
      const ghi = await sua('dua_hs?phong=' + eq(id) + '&ma=' + eq(ma) + '&vang=eq.' + h.vang, { vang: moi });
      if (ghi && ghi.length) return [h.vang, moi];
    }
    return [0, 0];
  }
  async function moRuong(id, ma, ve, stt) {
    await veHs(id, ma, ve);
    const p = await canPhong(id, true);
    if (p.kieu !== 'ruong' || tt(p) !== 'chay' || !(Number(stt) >= 0)) return choHs(p, await motHs(id, ma));
    const nhan = await sua('dua_hs?phong=' + eq(id) + '&ma=' + eq(ma) + '&ruong=eq.' + Math.floor(Number(stt)), { ruong: -1, moc: Date.now() });   /* mỗi rương mở 1 lần */
    if (!nhan || !nhan.length) return choHs(p, await motHs(id, ma));
    let [loai, gt] = boc(), ban = null, so = 0;
    const khac = (await doc('dua_hs?select=ma,ten,vang&phong=' + eq(id))).filter(x => x.ma !== ma && x.vang > 0);
    if ((loai === 'lay' || loai === 'doi') && !khac.length) { loai = 'them'; gt = 20; }
    if ((loai === 'mat' || loai === 'nhan2') && !nhan[0].vang) { loai = 'them'; gt = 20; }
    if (loai === 'lay' || loai === 'doi') ban = khac[Math.floor(Math.random() * khac.length)];
    if (loai === 'them') { await doiVang(id, ma, v => v + gt); so = gt; }
    else if (loai === 'nhan2') { const [cu, moi] = await doiVang(id, ma, v => v * 2); so = moi - cu; }
    else if (loai === 'mat') { const [cu, moi] = await doiVang(id, ma, v => v - Math.ceil(v * gt / 100)); so = cu - moi; }
    else if (loai === 'lay') { const [cu, moi] = await doiVang(id, ban.ma, v => v - Math.ceil(v * gt / 100)); so = cu - moi; await doiVang(id, ma, v => v + so); }
    else if (loai === 'doi') {
      const [cuaBan] = await doiVang(id, ban.ma, () => (ban.cuaToi = nhan[0].vang));
      await doiVang(id, ma, () => cuaBan); so = cuaBan - nhan[0].vang;
    }
    demHs.delete(id);
    return Object.assign(await choHs(p, await motHs(id, ma)), { ruongKq: { loai, so, ban: ban ? ban.ten : '' } });
  }

  /* Thủ thành: phòng riêng một người (lop = '~' + mã) để chấm câu bằng đường nhanh như Đua xe; không lưu điểm */
  /* mã cố định cho mỗi giáo viên + lớp, để ván chơi thử cũng nhớ câu đã gặp */
  const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
  /* câu giáo viên bấm "Khó quá" khi chơi thử: cất chung trong tc_tra_loi (lớp đặc biệt '!kho'), game một người không ra nữa */
  const khoaKho = 'tc_tra_loi?lop=' + eq('!kho');
  const cauKho = async () => new Set((await doc(khoaKho + '&select=ma_cau')).map(r => String(r.ma_cau)));
  async function moThanh(de, ma, ten, lopHs) {
    const an = await cauKho();
    if (an.size) { const con = de.cau.filter(c => !an.has(String(c.MaCau))); if (con.length >= 5) de = Object.assign({}, de, { cau: con }); }
    /* game một người: bỏ câu trả lời ngắn (gõ đáp số) vì các em hay bấm bừa; chỉ giữ lại nếu phần còn lại quá ít */
    const chon = de.cau.filter(c => c.Loai !== 'TLN');
    if (chon.length >= 5) de = Object.assign({}, de, { cau: chon });
    const lop = '~' + ma, id = ngauNhien(10), khoa = ngauNhien(20);
    /* nhớ câu đã gặp: ván cũ giữ danh sách (cột ds) + các câu em vừa trả lời; ưu tiên câu chưa gặp, gần hết kho thì quay lại từ đầu */
    let daGap = [];
    const cu = (await doc('dua_phong?select=id,ds,cau&lop=' + eq(lop)))[0];
    if (cu) {
      const h = await motHs(cu.id, ma), ds = cu.cau || [], da = new Set(cu.ds || []);
      for (let i = 0; h && i < Math.min(h.so, ds.length); i++) da.add(ds[i % ds.length].MaCau);
      daGap = [...da];
    }
    /* game cần phản xạ: chủ yếu câu ngắn (đề + đáp án ≤ 150 chữ, không hình), cứ 5 câu ngắn thì 1 câu tính toán dài (cô chốt 29/12) */
    const dai = c => String(c.De || '').length + String([].concat(c.LuaChon || '').join('')).length + (c.Anh && String(c.Anh).length ? 200 : 0);
    const tinh = c => dai(c) > 150 && /\d/.test(String(c.De)) && /\d/.test(String(c.LuaChon || c.DapAn));
    let ngan = de.cau.filter(c => dai(c) <= 150), lau = de.cau.filter(tinh);
    if (ngan.length < 40) ngan = de.cau.slice().sort((x, y) => dai(x) - dai(y)).slice(0, 40);
    lau = lau.filter(c => !ngan.includes(c));
    /* mỗi nhóm: câu chưa gặp trước; còn quá ít thì quay lại từ đầu nhóm đó */
    const da = new Set(daGap), lay = (nhom, it) => {
      const moi = nhom.filter(c => !da.has(c.MaCau));
      if (moi.length >= Math.min(it, nhom.length)) return moi;
      nhom.forEach(c => da.delete(c.MaCau));
      return nhom;
    };
    const A = lay(ngan, 40), B = lay(lau, 5), xep = [];
    for (let i = 0, j = 0; i < A.length && xep.length < 200; i++) {
      xep.push(A[i]);
      if (i % 5 === 4 && B.length) xep.push(B[j++ % B.length]);
    }
    daGap = [...da];
    de = Object.assign({}, de, { cau: xep });
    await kho.bang('dua_phong?lop=' + eq(lop), { method: 'DELETE' });   /* ván cũ của chính người này */
    await them('dua_phong', [{ id, lop, gv: lopHs || '', khoa_gv: khoa, kieu: 'thanh', trang_thai: 'chay', chuong: de.nhan, phut: 30, vach: 30, het: Date.now() + 30 * 60000, con_lai: null, cong: false, luu: true, hien_da: true, ds: daGap, cau: de.cau }]);
    const ve = await vaoPhong(id, { ma, ten });
    const p = await canPhong(id, true);
    return Object.assign(await choHs(p, await motHs(id, ma)), { ma, ve });
  }

  const bangThanh = async lop => (await doc('tt_diem?select=ten,xp,ha' + (String(lop).indexOf('duong:') === 0 ? ',dot,giay,thoat' : '') + '&lop=' + eq(lop) + '&order=xp.desc,ha.desc,luc.asc&limit=40'));
  /* Đường cung thủ: dùng chung bảng tt_diem, khoá lớp thêm tiền tố để tách bảng xếp hạng. Chưa đủ 3 câu đúng (15 điểm) thì chưa có mèo → 0 XP */
  async function ghiDuong(id, ma, ve, xp, ha, dot, thoat) {
    await veHs(id, ma, ve);
    const p = await canPhong(id, true), h = await motHs(id, ma);
    if (p.kieu !== 'thanh' || !p.gv || !h) return { bang: null };
    const giay = Math.max(0, (Date.now() - Date.parse(p.tao_luc)) / 1000);
    xp = Math.max(0, Math.min(Math.round(Number(xp) || 0), h.dung >= 3 ? Math.ceil(giay * 120) : 0));   /* bóng tách nhiều, chơi được ×2 nên trần rộng */
    ha = Math.max(0, Math.min(Math.round(Number(ha) || 0), Math.floor(xp / 10)));
    /* thông tin ván điểm cao nhất: tới đợt mấy, chơi bao lâu, thua hay tự thoát (bản cũ không gửi thì để trống) */
    const van = { dot: Number(dot) > 0 ? Math.min(100000, Math.round(Number(dot))) : null, giay: Math.round(giay), thoat: typeof thoat === 'boolean' ? thoat : null };
    const lop = 'duong:' + p.gv, duong = 'tt_diem?lop=' + eq(lop) + '&ma=' + eq(ma);
    const cu = (await doc(duong + '&select=xp'))[0];
    if (!cu) await them('tt_diem', [Object.assign({ lop, ma, ten: h.ten, xp, ha }, van)], '?on_conflict=lop,ma');
    else if (xp > cu.xp) await sua(duong, Object.assign({ xp, ha, ten: h.ten, luc: new Date().toISOString() }, van));
    return { bang: await bangThanh(lop), ten: h.ten };
  }
  /* XP do máy học sinh báo: chặn trên theo số câu đúng và thời gian chơi (lính bắn 15 giây 1 mũi) */
  async function ghiThanh(id, ma, ve, xp, ha) {
    await veHs(id, ma, ve);
    const p = await canPhong(id, true), h = await motHs(id, ma);
    if (p.kieu !== 'thanh' || !p.gv || !h) return { bang: null };   /* giáo viên chơi thử: không ghi */
    const giay = Math.max(0, (Date.now() - Date.parse(p.tao_luc)) / 1000);
    xp = Math.max(0, Math.min(Math.round(Number(xp) || 0), Math.ceil((h.dung + Math.max(0, h.dung - 10) + Math.max(0, h.dung - 20) + 3 * giay / 5) * 6)));
    ha = Math.max(0, Math.min(Math.round(Number(ha) || 0), Math.floor(xp / 10)));
    const duong = 'tt_diem?lop=' + eq(p.gv) + '&ma=' + eq(ma);
    const cu = (await doc(duong + '&select=xp'))[0];
    if (!cu) await them('tt_diem', [{ lop: p.gv, ma, ten: h.ten, xp, ha }], '?on_conflict=lop,ma');
    else if (xp > cu.xp) await sua(duong, { xp, ha, ten: h.ten, luc: new Date().toISOString() });
    return { bang: await bangThanh(p.gv), ten: h.ten };
  }

  async function ketThuc(token, id) {
    await may.chay(G => G.gvAuth_(token));
    let p = await canPhong(id, true);
    await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(token), p.lop));
    if (p.trang_thai !== 'xong') {
      await sua('dua_phong?id=' + eq(id), { trang_thai: 'xong', con_lai: conLai(p), het: null });
      quen(id); p = await canPhong(id, true);
    }
    let luu = null;
    if (!p.thu) {
      const giu = await sua('dua_phong?id=' + eq(id) + '&luu=eq.false', { luu: true });   /* giành quyền lưu: bấm 2 lần không cộng 2 lần */
      if (giu && giu.length) {
        try {
          const hs = xep(await doc('dua_hs?select=ma,xong,tien,toi,vang,dung&phong=' + eq(id)), p.kieu), tl = [];
          for (let tu = 0; ; tu += 1000) { const r = await doc('dua_tl?select=ma,stt,ma_cau,tra_loi,diem,ms&phong=' + eq(id) + '&order=ma.asc,stt.asc&limit=1000&offset=' + tu); tl.push(...r); if (r.length < 1000) break; }
          const giay = Math.round(daChay(p) / 1000);
          const ds = hs.map((h, i) => ({ ma: h.ma, hang: i + 1, giay: h.xong == null ? giay : Math.round(Number(h.xong) / 1000), tl: tl.filter(x => x.ma === h.ma).map(x => [x.ma_cau, x.tra_loi, x.diem, x.ms]) }));
          luu = (await may.chay(G => G.duaLuu_(token, { id: p.id, lop: p.lop, chuong: p.chuong, cong: p.cong, kieu: p.kieu }, ds))).kq;
        } catch (e) { await sua('dua_phong?id=' + eq(id), { luu: false }); throw e; }
      }
      quen(id); p = await canPhong(id, true);
    }
    return Object.assign(await cangGv(p), { daLuu: luu });
  }

  return async function (fn, args) {
    const [a, b, c, d, e] = args;
    if (fn === 'gvDuaChuong') return (await may.chay(G => G.duaChuong_(a, b))).kq;
    if (fn === 'gvDuaCu') {
      const lop = (await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(a), b))).kq;
      const p = (await doc('dua_phong?select=id,khoa_gv,trang_thai,thu,luu,tao_luc&lop=' + eq(lop) + '&kieu=' + eq(c === 'ruong' ? 'ruong' : 'dua') + '&order=tao_luc.desc&limit=1'))[0];
      const con = p && !p.thu && !p.luu && Date.now() - Date.parse(p.tao_luc) < 24 * 3600e3;
      return con ? { id: p.id, khoa: p.khoa_gv } : null;
    }
    if (fn === 'gvDuaMo') {
      const o = c || {};
      const de = (await may.chay(G => G.duaDe_(a, b, o.chuong))).kq;
      /* đóng phòng chờ cũ của lớp; xoá phòng thử cũ (chỉ có dữ liệu ảo) */
      await kho.bang('dua_phong?lop=' + eq(de.lop) + '&thu=eq.true', { method: 'DELETE' });
      await sua('dua_phong?lop=' + eq(de.lop) + '&trang_thai=eq.cho', { trang_thai: 'xong', luu: true });
      demPhong.clear();
      const phut = Math.min(15, Math.max(1, Math.round(Number(o.phut) || 5))), vach = Math.min(30, Math.max(5, Math.round(Number(o.vach) || 15)));
      const id = ngauNhien(8), khoa = ngauNhien(20);
      await them('dua_phong', [{ id, lop: de.lop, gv: de.gv, khoa_gv: khoa, kieu: o.kieu === 'ruong' ? 'ruong' : 'dua', chuong: de.nhan, phut, vach, con_lai: phut * 60000, thu: !!o.thu, cong: o.cong !== false, muon: o.muon !== false, hien_da: o.hienDa !== false, ds: o.thu ? [] : de.ds, cau: de.cau }]);
      demCo = null;
      return { id, khoa };
    }
    if (fn === 'gvDuaXem') return cangGv(await canGv(a, b));
    if (fn === 'gvDuaLenh') {
      const p = await canGv(a, b), nay = Date.now();
      if (c === 'batdau' || c === 'tiep') {
        if (p.trang_thai === (c === 'batdau' ? 'cho' : 'tam')) await sua('dua_phong?id=' + eq(a), { trang_thai: 'chay', het: nay + Number(p.con_lai), con_lai: null });
        if (c === 'batdau') await sua('dua_hs?phong=' + eq(a), { moc: nay });
      } else if (c === 'tam') {
        if (p.trang_thai === 'chay') await sua('dua_phong?id=' + eq(a), { trang_thai: 'tam', con_lai: conLai(p), het: null });
      } else if (c === 'moi') {
        if (p.trang_thai === 'cho' && d) {
          await sua('dua_phong?id=' + eq(a), { moi_ra: [...(p.moi_ra || []), String(d)] });
          await kho.bang('dua_hs?phong=' + eq(a) + '&ma=' + eq(d), { method: 'DELETE' });
          demVe.delete(a + '|' + d);
        }
      } else if (c === 'huy') {
        if (p.thu) await kho.bang('dua_phong?id=' + eq(a), { method: 'DELETE' });
        else await sua('dua_phong?id=' + eq(a), { trang_thai: 'xong', luu: true, het: null });
        quen(a); demCo = null;
        return { huy: true };
      }
      quen(a); demCo = null;
      return cangGv(await canPhong(a, true));
    }
    if (fn === 'gvDuaKetThuc') return ketThuc(a, b);
    if (fn === 'modDuaCo') {
      const h = await hsTuToken(a);
      if (!demCo || Date.now() - demCo.luc > 3000) demCo = { luc: Date.now(), v: doc('dua_phong?select=id,lop,trang_thai,chuong,tao_luc,kieu&thu=eq.false&trang_thai=neq.xong&order=tao_luc.desc&limit=20') };
      const ds = await demCo.v;
      const lops = h.lops.map(may.G.boDau_);
      const p = ds.find(x => lops.includes(may.G.boDau_(x.lop)) && Date.now() - Date.parse(x.tao_luc) < 3 * 3600e3);
      return p ? { id: p.id, lop: p.lop, chuong: p.chuong, tt: p.trang_thai, kieu: p.kieu } : null;
    }
    if (fn === 'modDuaVao') {
      const h = await hsTuToken(a), p = await canPhong(b, true);
      if (p.thu || p.trang_thai === 'xong' || !h.lops.some(l => may.G.boDau_(l) === may.G.boDau_(p.lop))) throw new Error('Phòng này không mở cho em.');
      if ((p.moi_ra || []).includes(h.ma)) throw new Error(MOI_RA);
      if (p.muon === false && p.trang_thai !== 'cho' && !(await motHs(p.id, h.ma))) throw new Error('Ván đã bắt đầu, em chờ ván sau nhé.');
      const ve = await vaoPhong(p.id, h);
      return Object.assign(await choHs(p, await motHs(p.id, h.ma)), { ma: h.ma, ve });
    }
    if (fn === 'modDuaAoVao') {
      const p = await canGv(a, b);
      if (!p.thu) throw new Error('Chỉ phòng thử tải mới có học sinh ảo.');
      await may.dongBo();   /* tốn thời gian như lúc kiểm tra đăng nhập của học sinh thật */
      const so = Math.max(1, Math.min(40, Number(c) || 1)), ma = 'AO' + String(so).padStart(2, '0');
      const ve = await vaoPhong(p.id, { ma, ten: 'Bạn ảo ' + so, ao: true });
      return { ma, ve };
    }
    if (fn === 'modDuaXem') {
      await veHs(a, b, c);
      const h = await motHs(a, b);
      if (!h) throw new Error(MOI_RA);
      return choHs(await canPhong(a), h);
    }
    if (fn === 'modDuaTraLoi') return traLoi(a, b, c, d, e);
    if (fn === 'modDuaRuong') return moRuong(a, b, c, d);
    if (fn === 'modThanhMo') {
      const h = await hsTuToken(a);
      const khoa = (await may.chay(G => G.gameKhoaNay_(h.lops))).kq;
      if (khoa.cau) throw new Error(khoa.cau);
      const de = (await may.chay(G => G.thanhDe_(a))).kq;
      return Object.assign(await moThanh(de, h.ma, h.ten, h.lops[0]), { khoaSau: khoa.sau });
    }
    if (fn === 'modThanhDiem') return ghiThanh(a, b, c, d, e);
    if (fn === 'gvThanhBang') return bangThanh((await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(a), b))).kq);
    if (fn === 'modDuongDiem') return ghiDuong(a, b, c, d, e, ...args.slice(5, 7));
    if (fn === 'modDuongBang') { const h = await hsTuToken(a); return { bang: await bangThanh('duong:' + h.lops[0]), ten: h.ten, lop: h.lops[0] }; }
    if (fn === 'gvDuongBang') return bangThanh('duong:' + (await may.chay(G => G.ddLopCuaGv_(G.gvAuth_(a), b))).kq);
    if (fn === 'gvDuongBoQua') {   /* tỷ lệ trả lời sai, 10 câu sai nhiều nhất của lớp, các câu cô đã bỏ khỏi game */
      const de = (await may.chay(G => G.duaDe_(a, b, '', 5000))).kq, dong = [];
      for (let tu = 0; tu < 20000; tu += 1000) { const r = await doc('tc_tra_loi?select=ma_cau,kq&lop=' + eq(de.lop) + '&order=id.desc&limit=1000&offset=' + tu); dong.push(...r); if (r.length < 1000) break; }
      /* duaDe_ chỉ bốc câu trắc nghiệm nhanh; lấy đề của mọi câu đã ghi từ cả ngân hàng */
      const cau = new Map((await may.chay(G => G.nganHang_().map(x => [String(x.MaCau), String(x.De)]))).kq), dem = new Map();
      for (const r of dong) { if (r.kq === 'boqua') continue; const x = dem.get(r.ma_cau) || { sai: 0, tong: 0 }; x.tong++; if (r.kq === 'sai') x.sai++; dem.set(r.ma_cau, x); }
      const chu = m => String(cau.get(m) || m).slice(0, 300);
      const ds = [...dem].filter(([m, x]) => x.sai && cau.has(m)).sort((m, n) => n[1].sai - m[1].sai || n[1].sai / n[1].tong - m[1].sai / m[1].tong).slice(0, 10)
        .map(([m, x]) => ({ de: chu(m), sai: x.sai, tong: x.tong }));
      const tong = [...dem.values()].reduce((t, x) => t + x.tong, 0), sai = [...dem.values()].reduce((t, x) => t + x.sai, 0);
      return { tong, sai, ds, kho: [...await cauKho()].map(m => ({ ma: m, de: chu(m) })) };
    }
    if (fn === 'gvDuongKho') {   /* [token, phòng, mã, vé, stt]: chỉ trong ván chơi thử của giáo viên */
      await may.chay(G => G.gvAuth_(a));
      if (String(c).indexOf('GV') !== 0) throw new Error('Chỉ dùng được khi giáo viên chơi thử.');
      await veHs(b, c, d);
      const p = await canPhong(b, true), h = await motHs(b, c);
      if (p.kieu !== 'thanh' || !h || h.so !== Number(e)) return choHs(p, h);
      const ds = await cauCua(b), x = ds[viTri(p, b, c, ds.length, h.so)];
      if (!(await cauKho()).has(String(x.MaCau))) await them('tc_tra_loi', [{ lop: '!kho', ma: c, ma_cau: String(x.MaCau), kq: 'kho', ms: 0 }]);
      return traLoi(b, c, d, e, '_BOQUA');
    }
    if (fn === 'gvDuongChoLai') {   /* [token, mã câu] */
      await may.chay(G => G.gvAuth_(a));
      await kho.bang(khoaKho + '&ma_cau=' + eq(String(b)), { method: 'DELETE' });
      return true;
    }
    if (fn === 'gvThanhThu') {
      const de = (await may.chay(G => G.duaDe_(a, b, '', 5000))).kq;
      return moThanh(de, 'GV' + bam(de.gv + '|' + String(b || '')), 'Chơi thử');
    }
    return undefined;
  };
}

/* ===== avatar.mjs ===== */
/* Avatar & Vàng: ví vàng, cửa hàng, lưu bộ đang mặc. Bảng avatar_hs (mỗi em 1 dòng). Giá do máy chủ giữ.
   modAvXem [token] · modAvMua [token, mã món] · modAvLuu [token, {nen, ds, vt}] · modAvNhieu [token, [mã HS…]] */
const HAM_AV = /^modAv(Xem|Mua|Luu|Nhieu)$/;
/* mã món: [loại, độ hiếm (t thường, h hiếm, w đồ tuần, k khoá: không bán, chỉ mở bằng thành tựu/quà), giá] */
const AV_DO = {
  muLen: ['mu', 't', 60], luoiTrai: ['mu', 't', 70], noHong: ['mu', 't', 80], muCoi: ['mu', 't', 90], taiTho: ['mu', 'h', 350], muPhuThuy: ['mu', 'h', 450], vuongMien: ['mu', 'k', 0], muNoel: ['mu', 'w', 400],
  muCaoBoi: ['mu', 't', 120], muThamTu: ['mu', 't', 140], muHiepSi: ['mu', 'h', 500], trumCam: ['mu', 't', 160], trumDau: ['mu', 't', 160], trumHeo: ['mu', 'h', 350], trumEch: ['mu', 'h', 350], trumVoi: ['mu', 'h', 400], kinhLup: ['tay', 't', 90], mayAnh: ['tay', 't', 130], dayThung: ['tay', 't', 100], khienSao: ['tay', 'h', 300], noBuom: ['co', 't', 60], khanYem: ['co', 't', 80], khoacNgan: ['co', 't', 150],
  kinhTron: ['kinh', 't', 60], kinhRam: ['kinh', 't', 100], kinhTim: ['kinh', 'h', 300], kinhSao: ['kinh', 'w', 350],
  kinhBauDuc: ['kinh', 't', 90], kinhTrang: ['kinh', 't', 120], kinhLucGiac: ['kinh', 't', 130], kinhTronTim: ['kinh', 't', 130], kinhPhiCong: ['kinh', 't', 140], kinhVuong: ['kinh', 't', 150],
  kinhMeoHong: ['kinh', 'h', 320], kinhMeoBao: ['kinh', 'h', 320], kinhTheThao: ['kinh', 'h', 450],
  bongBay: ['tay', 't', 60], butChi: ['tay', 't', 80], traSua: ['tay', 't', 120], kiemGo: ['tay', 't', 150], dua: ['tay', 'h', 400], longDen: ['tay', 'w', 300],
  canhBuom: ['canh', 'h', 500], canhThien: ['canh', 'h', 700], canhDoi: ['canh', 'h', 600], aoChoang: ['canh', 't', 150],
  lapLanh: ['hu', 't', 150], timBay: ['hu', 't', 180], notNhac: ['hu', 'k', 0], lua: ['hu', 'h', 900], phaoHoa: ['hu', 'w', 500],
  meoKinhLup: ['meo', 'h', 80], meoHoaHoc: ['meo', 'h', 100], meoBanDa: ['meo', 'h', 100], meoNamCham: ['meo', 'h', 100],   /* mở khoá mèo trong Biệt đội Mèo (không phải đồ mặc) */
  nTron: ['nen', 't', 0], nSan: ['nen', 'k', 0], nLop: ['nen', 't', 100], nBien: ['nen', 't', 120], nDem: ['nen', 'h', 350], nVuTru: ['nen', 'h', 600], nTet: ['nen', 'w', 400]
};
const AV_MAX = { mu: 1, kinh: 1, co: 1, canh: 1, hu: 2, tay: 6 };
const AV_TUAN = Object.keys(AV_DO).filter(i => AV_DO[i][1] === 'w');

/* đồ bán trong tuần chứa ngày d (thứ Hai → Chủ nhật): tới hết 10/1/2027 bán cả bộ năm mới, sau đó mỗi tuần 3 món xoay vòng */
function avTuan(d) {
  const t = Math.floor((Date.parse(d + 'T00:00:00Z') / 864e5 + 3) / 7), het = new Date((t * 7 - 3 + 7) * 864e5).toISOString().slice(0, 10);
  if (d <= '2027-01-10') return { ds: AV_TUAN.slice(), het };
  return { ds: [0, 1, 2].map(i => AV_TUAN[(t * 3 + i) % AV_TUAN.length]), het };
}

/* bộ đồ gửi lên: chỉ nhận món em có, đúng số lượng mỗi loại, toạ độ trong khung */
function avChuan(m, co) {
  m = m && typeof m === 'object' ? m : {};
  const la = i => typeof i === 'string' && Object.prototype.hasOwnProperty.call(AV_DO, i), cua = i => la(i) && (i === 'nTron' || co.includes(i)), dem = {}, ds = [];
  (Array.isArray(m.ds) ? m.ds : []).slice(0, 40).forEach(i => {
    if (ds.includes(i)) return;
    if (i === 'pet') return ds.push(i);
    if (!cua(i) || AV_DO[i][0] === 'nen') return;
    const l = AV_DO[i][0]; dem[l] = (dem[l] || 0) + 1;
    if (dem[l] <= AV_MAX[l]) ds.push(i);
  });
  if (!ds.includes('pet')) ds.unshift('pet');
  const vt = {}, so = (v, a, b) => Math.round(Math.max(a, Math.min(b, Number(v))) * 10) / 10;
  Object.keys(m.vt && typeof m.vt === 'object' ? m.vt : {}).filter(k => /^[a-z0-9_]{1,16}$/.test(k)).slice(-12).forEach(k => {
    const o = {}, v = m.vt[k];
    Object.keys(v && typeof v === 'object' ? v : {}).slice(0, 40).forEach(i => {
      const p = v[i];
      if (cua(i) && Array.isArray(p) && p.length === 5 && p.every(x => Number.isFinite(Number(x)))) o[i] = [so(p[0], 0, 100), so(p[1], 0, 100), so(p[2], 5, 120), so(p[3] % 360, -360, 360), Number(p[4]) < 0 ? -1 : 1];
    });
    if (Object.keys(o).length) vt[k] = o;
  });
  /* hình theo cấp em chọn: app tự chặn cấp chưa đạt lúc vẽ */
  const cap = x => { const o = {}; Object.entries(x && typeof x === 'object' ? x : {}).slice(0, 40).forEach(([k, v]) => { if (/^[a-z0-9_]{1,16}$/.test(k) && Number.isInteger(v) && v >= 0 && v <= 9) o[k] = v; }); return o; };
  const hinh = cap(m.hinh), hoi = cap(m.hoi);   /* hoi: cấp lúc hỏi em gần nhất */
  return { nen: cua(m.nen) && AV_DO[m.nen][0] === 'nen' ? m.nen : 'nTron', ds, vt, hinh, hoi };
}

function taoAvatar({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const dong = async ma => {
    const doc = async () => (await kho.bang('avatar_hs?select=*&ma=' + eq(ma)))[0];
    let r = await doc();
    if (!r) { await kho.bang('avatar_hs?on_conflict=ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ ma }] }); r = await doc(); }
    return r;
  };
  const sua = (duong, o) => kho.bang(duong, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: o });
  /* game một người (Biệt đội Mèo, Thủ thành): mỗi câu đúng = 0,5 vàng so với luyện đề (cô My chốt 2/1/2027).
     Đếm từ nhật ký trả lời tc_tra_loi; câu dưới 2 giây không tính; làm tròn xuống theo từng ngày (giờ Việt Nam) */
  const GAME_TU = '2027-01-02', GAME_MOI_CAU = 0.5;
  const vangGame = async ma => {
    const dem = {}, o = {};
    try {
      for (let tu = 0; tu < 30000; tu += 1000) {
        const r = await kho.bang('tc_tra_loi?select=luc,ms&ma=' + eq(ma) + '&kq=' + eq('dung') + '&order=id.desc&limit=1000&offset=' + tu);
        let cu = false;
        r.forEach(x => { const d = new Date(new Date(x.luc).getTime() + 7 * 3600e3).toISOString().slice(0, 10); if (d < GAME_TU) cu = true; else if (Number(x.ms) >= 2000) dem[d] = (dem[d] || 0) + 1; });
        if (cu || r.length < 1000) break;
      }
    } catch (e) { }
    Object.keys(dem).forEach(d => { o[d] = Math.floor(dem[d] * GAME_MOI_CAU); });
    return o;
  };
  const hsCua = async token => {
    const them = await vangGame((await may.chay(G => G.avMa_(token))).kq);
    return (await may.chay(G => G.avHs_(token, them))).kq;
  };
  /* vé đăng nhập đã kiểm: nhớ 10 phút cho lưu bộ đồ + xem bạn bè (không đụng vàng) */
  const ve = new Map(), veGv = new Map();
  const maCua = async token => {
    const k = String(token || ''), c = ve.get(k);
    if (c && Date.now() - c.luc < 600e3) return c.ma;
    const ma = (await may.chay(G => G.avMa_(token))).kq;
    ve.set(k, { ma, luc: Date.now() }); if (ve.size > 800) ve.delete(ve.keys().next().value);
    return ma;
  };
  const gui = (h, r) => {
    const t = avTuan(h.homNay);
    return { vang: Math.max(0, h.tang + h.kiem - r.tieu), hom: h.hom, tran: h.tran, tang: h.tang, co: r.co, mac: r.mac, tuan: t.ds, hetTuan: t.het, homNay: h.homNay, gia: AV_DO };
  };
  return async function (fn, args) {
    const [token, a] = args;
    if (fn === 'modAvXem') { const h = await hsCua(token); return gui(h, await dong(h.ma)); }
    if (fn === 'modAvMua') {
      const id = String(a || ''), m = Object.prototype.hasOwnProperty.call(AV_DO, id) && AV_DO[id];
      if (m && m[1] === 'k') throw new Error('Món này không bán. Em đạt thành tựu để mở nhé.');
      if (!m || !m[2]) throw new Error('Không có món này.');
      const h = await hsCua(token);
      if (m[1] === 'w' && !avTuan(h.homNay).ds.includes(id)) throw new Error('Tuần này cửa hàng không bán món này.');
      for (let lan = 0; lan < 5; lan++) {
        const r = await dong(h.ma);
        if (r.co.includes(id)) return gui(h, r);                         /* bấm 2 lần: chỉ trừ vàng 1 lần */
        const con = h.tang + h.kiem - r.tieu;
        if (con < m[2]) throw new Error('Em còn thiếu ' + (m[2] - Math.max(0, con)) + ' vàng.');
        const ghi = await sua('avatar_hs?ma=' + eq(h.ma) + '&phien=eq.' + r.phien, { co: r.co.concat(id), tieu: r.tieu + m[2], phien: r.phien + 1 });
        if (ghi && ghi.length) return gui(h, ghi[0]);
      }
      throw new Error('Máy chủ đang bận, em bấm lại nhé.');
    }
    if (fn === 'modAvLuu') {
      const ma = await maCua(token), r = await dong(ma), mac = avChuan(a, r.co);
      await sua('avatar_hs?ma=' + eq(ma), { mac, luc: new Date().toISOString() });
      return { mac };
    }
    if (fn === 'modAvNhieu') {   /* giáo viên cũng xem được; vé giáo viên nhớ riêng, không dùng để mua / lưu */
      const k = String(token || '');
      if (k.startsWith('GV:')) { const c = veGv.get(k); if (!c || Date.now() - c > 600e3) { await may.chay(G => G.avXem_(token)); veGv.set(k, Date.now()); if (veGv.size > 100) veGv.delete(veGv.keys().next().value); } }
      else await maCua(token);
      const ds = (Array.isArray(a) ? a : []).map(String).filter(x => /^[A-Za-z0-9_-]{1,20}$/.test(x)).slice(0, 80), o = {};
      if (ds.length) (await kho.bang('avatar_hs?select=ma,mac&ma=in.(' + ds.map(x => '"' + x + '"').join(',') + ')')).forEach(r => { if (r.mac && r.mac.ds) o[r.ma] = r.mac; });
      return o;
    }
  };
}

/* ===== qua.mjs ===== */
/* Quà theo cấp: bấm nhận quà, vé pass BTVN, giáo viên đánh dấu đã gửi quà. Bảng qua_hs (mỗi em 1 dòng). Mốc quà do máy chủ giữ (ModQua.gs QUA_MOC).
   modQuaXem [token] · modQuaNhan [token, cấp] · modQuaDungVe [token, lớp] · gvQuaDs [token] · gvQuaGui [token, mã HS, cấp, true|false] */
const HAM_QUA = /^(modQua(Xem|Nhan|DungVe)|gvQua(Ds|Gui))$/;

/* số vé pass còn: vé từ quà đã nhận − vé đã dùng */
function quaVeCon(moc, nhan, veDung) {
  const co = moc.reduce((s, m) => s + (m.ve && nhan[m.cap] ? m.ve : 0), 0);
  return Math.max(0, co - (veDung || []).length);
}

function taoQua({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const dong = async ma => {
    const doc = async () => (await kho.bang('qua_hs?select=*&ma=' + eq(ma)))[0];
    let r = await doc();
    if (!r) { await kho.bang('qua_hs?on_conflict=ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ ma }] }); r = await doc(); }
    return r;
  };
  const sua = (bang, ma, phien, o) => kho.bang(bang + '?ma=' + eq(ma) + '&phien=eq.' + phien, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: Object.assign(o, { phien: phien + 1, luc: new Date().toISOString() }) });
  /* ghi có kiểm phiên: đọc → đổi → ghi, ai ghi trước thì người sau đọc lại (tối đa 5 lần) */
  const ghi = async (ma, doi) => {
    for (let lan = 0; lan < 5; lan++) {
      const r = await dong(ma), o = doi(r);
      if (!o) return r;
      const kq = await sua('qua_hs', ma, r.phien, o);
      if (kq && kq.length) return kq[0];
    }
    throw new Error('Máy chủ đang bận, em bấm lại nhé.');
  };
  /* trao món avatar (không bao giờ mất, không trừ vàng) */
  const traoDo = async (ma, ds) => {
    if (!ds || !ds.length) return;
    const doc = async () => (await kho.bang('avatar_hs?select=*&ma=' + eq(ma)))[0];
    for (let lan = 0; lan < 5; lan++) {
      let r = await doc();
      if (!r) { await kho.bang('avatar_hs?on_conflict=ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ ma }] }); r = await doc(); }
      const them = ds.filter(i => !r.co.includes(i));
      if (!them.length) return;
      const kq = await sua('avatar_hs', ma, r.phien, { co: r.co.concat(them) });
      if (kq && kq.length) return;
    }
    throw new Error('Máy chủ đang bận, em bấm lại nhé.');
  };
  const hsCua = async token => (await may.chay(G => G.quaHs_(token))).kq;
  const gui = (h, r) => ({
    cap: h.cap, tong: h.tong, homNay: h.homNay, hoTen: h.hoTen, lich: h.lich, khongQua: !!h.khongQua,
    moc: h.moc.map(m => Object.assign({}, m, { nhan: r.nhan[m.cap] || '', gui: (r.gui[m.cap] && r.gui[m.cap].luc) || '' })),
    ve: { con: quaVeCon(h.moc, r.nhan, r.ve_dung), dung: r.ve_dung }
  });
  return async function (fn, args) {
    const [token, a, b, c] = args;
    if (fn === 'modQuaXem') { const h = await hsCua(token); return gui(h, await dong(h.ma)); }
    if (fn === 'modQuaNhan') {
      const h = await hsCua(token), cap = Number(a), m = h.moc.find(x => x.cap === cap);
      if (h.khongQua) throw new Error('Lớp 9 vào để luyện đề nên không có quà theo cấp.');
      if (!m) throw new Error('Không có quà ở mốc này.');
      if (h.cap < cap) throw new Error('Em cần lên cấp ' + cap + ' mới nhận được quà này.');
      await traoDo(h.ma, m.do);   /* trao đồ trước: lỡ máy chủ ngắt giữa chừng thì bấm lại vẫn nhận đủ */
      const r = await ghi(h.ma, r => r.nhan[cap] ? null : { nhan: Object.assign({}, r.nhan, { [cap]: h.gio }) });
      return Object.assign(gui(h, r), { vua: cap });
    }
    if (fn === 'modQuaDungVe') {
      const h = await hsCua(token), l = h.lich.find(x => String(x.lop) === String(a)) || (h.lich.length === 1 && !a ? h.lich[0] : null);
      if (h.khongQua) throw new Error('Lớp 9 vào để luyện đề nên không dùng vé pass.');
      if (!l) throw new Error('Em chọn lớp muốn dùng vé nhé.');
      if (l.khong) throw new Error('Lớp ' + l.lop + ' không cần nộp vở ghi nữa nên không dùng vé pass.');
      if (l.homNayHoc) throw new Error(l.cauKhoa || 'Hôm nay em có buổi học, vé pass bị khoá, ngày mai mở lại.');
      const r = await ghi(h.ma, r => {
        if (r.ve_dung.some(x => x.lop === l.lop && x.buoi === l.cuoi)) throw new Error('Em đã dùng vé cho buổi này rồi.');
        if (quaVeCon(h.moc, r.nhan, r.ve_dung) < 1) throw new Error('Em chưa có vé pass BTVN.');
        return { ve_dung: r.ve_dung.concat({ lop: l.lop, buoi: l.cuoi, luc: h.gio }) };
      });
      await may.chay(G => G.quaGhiVePass_(h.ma, l.lop, l.cuoi, h.gio));   /* để Nộp vở không trừ điểm buổi này */
      return Object.assign(gui(h, r), { vuaDung: l.lop });
    }
    if (fn === 'gvQuaDs' || fn === 'gvQuaGui') {
      const g = (await may.chay(G => G.quaGv_(token))).kq, hienVat = {};
      g.moc.forEach(m => { if (m.hienVat) hienVat[m.cap] = m; });
      if (fn === 'gvQuaGui') {
        const ma = String(a || ''), cap = Number(b);
        if (!g.hs[ma]) throw new Error('Em này không thuộc lớp thầy/cô phụ trách.');
        if (!hienVat[cap]) throw new Error('Quà này không cần gửi.');
        await ghi(ma, r => {
          if (!r.nhan[cap]) throw new Error('Em chưa bấm nhận quà này.');
          const o = Object.assign({}, r.gui);
          if (c === false) { if (!o[cap]) return null; delete o[cap]; } else { if (o[cap]) return null; o[cap] = { luc: g.gio, gv: g.ten }; }
          return { gui: o };
        });
      }
      const ma = Object.keys(g.hs), qua = [], ve = [];
      for (let i = 0; i < ma.length; i += 80) {
        (await kho.bang('qua_hs?select=ma,nhan,ve_dung,gui&ma=in.(' + ma.slice(i, i + 80).map(x => '"' + x + '"').join(',') + ')')).forEach(r => {
          const h = g.hs[r.ma];
          Object.keys(r.nhan || {}).forEach(k => { if (hienVat[k]) qua.push({ ma: r.ma, hoTen: h.hoTen, lop: h.lop, cap: Number(k), ten: hienVat[k].ten, tien: hienVat[k].tien || 0, luc: r.nhan[k], gui: (r.gui[k] && r.gui[k].luc) || '', gv: (r.gui[k] && r.gui[k].gv) || '' }); });
          (r.ve_dung || []).forEach(v => ve.push({ ma: r.ma, hoTen: h.hoTen, lop: v.lop, buoi: v.buoi, luc: v.luc }));
        });
      }
      qua.sort((x, y) => (!!x.gui - !!y.gui) || (x.luc < y.luc ? 1 : -1));
      ve.sort((x, y) => (x.luc < y.luc ? 1 : -1));
      return { qua, ve, tatCa: g.tatCa };
    }
  };
}

/* ===== chat.mjs ===== */
/* Trò chuyện nhóm lớp. Bảng riêng chat_tin / chat_bao, ảnh ở kho riêng tư anh-vo.
   Số tin mới: modChatMoi [token, {lớp: id tin đã đọc}] · gvChatLop [token, {…}]
   Học sinh: modChatXem [token, lớp] · modChatGui [token, lớp, chữ, ảnh base64] · modChatBao [token, id]
   Giáo viên: gvChatLop [token] · gvChatXem [token, lớp] · gvChatGui [token, lớp, chữ, ảnh] · gvChatAn [token, id, ẩn] · gvChatTru [token, id, hoàn] · gvChatBo [token, id] */
const HAM_CHAT = /^(modChat(Xem|Gui|Bao|Moi)|gvChat(Lop|Xem|Gui|An|Tru|Bo))$/;
const CHAT_ANH_NGAY = 5, CHAT_DAI = 500, CHAT_SO_TIN = 60;

/* chỉ chặn từ tục rõ ràng, khớp nguyên từ, giữ dấu; không chặn "vl" (Vật lý), "dm" (đề-xi-mét) */
const TU_CAM = ['địt', 'đụ', 'lồn', 'cặc', 'buồi', 'đéo', 'đĩ', 'đm', 'đmm', 'đcm', 'đcmm', 'đkm', 'dcm', 'dkm', 'cdmm', 'vcl', 'vkl', 'cmm', 'cmnr', 'clm', 'fuck', 'fck', 'shit', 'bitch'];
function chatTuTuc(s) {
  return String(s || '').normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).some(w => TU_CAM.includes(w));
}

function taoChat({ kho, may }) {
  const eq = v => 'eq.' + encodeURIComponent(v);
  const trong = ds => 'in.(' + ds.map(x => '"' + String(x).replace(/["\\]/g, '\\$&') + '"').join(',') + ')';
  const demAi = new Map(), demLink = new Map(), lanGui = new Map();
  /* nhớ 45 giây để cả lớp hỏi liên tục không phải đọc dữ liệu app mỗi lần */
  async function ai(token, moi) {
    const c = demAi.get(token);
    if (!moi && c && Date.now() - c.luc < 45000) return c.v;
    const v = (await may.chay(G => G.chatAi_(token))).kq;
    demAi.set(token, { luc: Date.now(), v });
    if (demAi.size > 800) demAi.delete(demAi.keys().next().value);
    return v;
  }
  const lopCua = (a, lop) => {
    const l = a.lops.find(x => x === String(lop || '')) || (lop ? null : a.lops[0]);
    if (!l) throw new Error(a.gv ? 'Thầy/cô không phụ trách lớp này.' : 'Em không học lớp này.');
    return l;
  };
  const motTin = async (a, id) => {
    const t = (await kho.bang('chat_tin?select=*&id=' + eq(Number(id) || 0)))[0];
    if (!t || !a.lops.includes(t.lop)) throw new Error('Không thấy tin nhắn này.');
    return t;
  };
  const suaTin = (id, o) => kho.bang('chat_tin?id=' + eq(id), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: o });
  const xongBao = id => kho.bang('chat_bao?tin=' + eq(id), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { xong: true } });

  /* link ảnh giữ nguyên 50 phút để máy không tải lại ảnh mỗi lần hỏi */
  async function linkAnh(ds) {
    const can = ds.filter(p => p && !(demLink.get(p) && Date.now() - demLink.get(p).luc < 3000e3));
    if (can.length) { const o = await kho.kyAnhVo(can, 3600); Object.keys(o).forEach(p => demLink.set(p, { luc: Date.now(), url: o[p] })); }
    return p => (p && demLink.get(p) ? demLink.get(p).url : '');
  }
  async function xem(a, lop) {
    if (a.khoa) return { lop, cacLop: a.lops, khoa: a.khoa, tin: [] };
    let ds = await kho.bang('chat_tin?select=*&lop=' + eq(lop) + (a.gv ? '' : '&an=eq.false') + '&order=id.desc&limit=' + CHAT_SO_TIN);
    const bao = await kho.bang('chat_bao?select=tin,ma,ten&lop=' + eq(lop) + (a.gv ? '&xong=eq.false' : '&ma=' + eq(a.ma)));
    if (a.gv) {   /* tin bị báo cáo đã trôi lên trên vẫn phải hiện để xử lí */
      const thieu = [...new Set(bao.map(b => Number(b.tin)))].filter(i => !ds.some(t => Number(t.id) === i));
      if (thieu.length) ds = ds.concat(await kho.bang('chat_tin?select=*&id=' + trong(thieu)));
    }
    ds.sort((x, y) => Number(x.id) - Number(y.id));
    const link = await linkAnh(ds.map(t => t.anh));
    const tin = ds.map(t => {
      const o = { id: Number(t.id), ten: t.ten, gv: t.gv, minh: t.ma === a.ma, noi: t.noi, anh: link(t.anh), luc: new Date(t.tao_luc).getTime() };
      const b = bao.filter(x => Number(x.tin) === Number(t.id));
      if (a.gv) Object.assign(o, { an: t.an, tru: t.tru, bao: b.map(x => x.ten) });
      else o.daBao = b.length > 0;
      return o;
    });
    return { lop, cacLop: a.lops, khoa: '', tin };
  }

  async function gui(a, lop, noi, anh) {
    if (a.khoa) throw new Error(a.khoa);
    noi = String(noi || '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (!noi && !anh) throw new Error('Em gõ tin nhắn trước nhé.');
    if (noi.length > CHAT_DAI) throw new Error('Tin nhắn tối đa ' + CHAT_DAI + ' kí tự.');
    if (!a.gv && chatTuTuc(noi)) throw new Error('Tin có từ ngữ chưa phù hợp nên không gửi được. Em viết lại lịch sự nhé.');
    if (!a.gv && Date.now() - (lanGui.get(a.ma) || 0) < 1500) throw new Error('Em gửi chậm lại một chút nhé.');
    const ngay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    let duong = '';
    if (anh) {
      const bytes = Uint8Array.from(atob(String(anh).replace(/^data:[^,]*,/, '')), c => c.charCodeAt(0));
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.length > 2e6) throw new Error('Ảnh không hợp lệ hoặc quá lớn.');
      if (!a.gv && (await kho.bang('chat_tin?select=id&ma=' + eq(a.ma) + '&ngay=' + eq(ngay) + '&anh=neq.')).length >= CHAT_ANH_NGAY) throw new Error('Mỗi ngày em gửi tối đa ' + CHAT_ANH_NGAY + ' ảnh.');
      duong = await kho.taiAnhVo('chat/' + ngay.slice(0, 7) + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + '.jpg', bytes, 'image/jpeg');
    }
    lanGui.set(a.ma, Date.now());
    await kho.bang('chat_tin', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: [{ lop, ma: a.ma, ten: a.ten, gv: a.gv, noi, anh: duong, ngay }] });
    return xem(a, lop);
  }

  /* số tin của người khác mới hơn tin đã đọc; đếm tối đa 10 (giao diện ghi 9+) */
  const demMoi = async (a, lop, doc) => {
    const ds = await kho.bang('chat_tin?select=id&lop=' + eq(lop) + '&an=eq.false&ma=neq.' + encodeURIComponent(a.ma) + '&order=id.desc&limit=10');
    const da = Number(doc && doc[lop]) || 0;
    return ds.filter(t => Number(t.id) > da).length;
  };

  return async function (fn, args) {
    const [token, x, y, z] = args;
    const laGv = fn.indexOf('gv') === 0;
    const a = await ai(token, !/(Xem|Moi|Lop)$/.test(fn));
    if (a.gv !== laGv) throw new Error('Không đúng loại tài khoản.');
    if (fn === 'modChatXem' || fn === 'gvChatXem') return xem(a, lopCua(a, x));
    if (fn === 'modChatGui' || fn === 'gvChatGui') return gui(a, lopCua(a, x), y, z);
    if (fn === 'modChatMoi') return { so: a.khoa ? 0 : (await Promise.all(a.lops.map(l => demMoi(a, l, x)))).reduce((s, n) => s + n, 0) };
    if (fn === 'gvChatLop') {
      const bao = a.lops.length ? await kho.bang('chat_bao?select=tin,lop&xong=eq.false&lop=' + trong(a.lops)) : [];
      const moi = await Promise.all(a.lops.map(l => demMoi(a, l, x)));
      return { lop: a.lops.map((l, i) => ({ lop: l, moi: moi[i], cho: new Set(bao.filter(b => b.lop === l).map(b => String(b.tin))).size })) };
    }
    const t = await motTin(a, x);
    if (fn === 'modChatBao') {
      if (a.khoa) throw new Error(a.khoa);
      if (t.gv || t.ma === a.ma || t.an) throw new Error('Tin này không cần báo cáo.');
      await kho.bang('chat_bao?on_conflict=tin,ma', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: [{ tin: Number(t.id), ma: a.ma, ten: a.ten, lop: t.lop }] });
      return { ok: true };
    }
    if (fn === 'gvChatBo') { await xongBao(t.id); return xem(a, t.lop); }
    if (fn === 'gvChatAn') {
      const an = y !== false;
      if (!an && t.tru) throw new Error('Hoàn EXP trước rồi mới hiện lại tin này.');
      await suaTin(t.id, { an, an_boi: an ? a.ten : '' }); if (an) await xongBao(t.id);
      return xem(a, t.lop);
    }
    if (fn === 'gvChatTru') {
      if (t.gv) throw new Error('Không trừ EXP tin của giáo viên.');
      const hoan = y === true;
      const so = (await may.chay(G => G.chatPhat_(token, t.ma, t.lop, String(t.id), hoan))).kq;
      await suaTin(t.id, hoan ? { tru: 0 } : { tru: so, an: true, an_boi: a.ten });
      if (!hoan) await xongBao(t.id);
      return Object.assign(await xem(a, t.lop), { so });
    }
    throw new Error('Không có hàm ' + fn);
  };
}

/* ===== ghisheet.mjs ===== */
/* Ghi điểm đề đã giao thẳng vào Sheet lớp, qua ứng dụng web Apps Script (ban-giao/ghi-sheet/GhiSheet.gs).
   Cần 2 secret của Edge Function: GHI_SHEET_URL, GHI_SHEET_KHOA. */

function taoGhiSheet({ may, cauHinh, goiFetch }) {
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

/* ===== dich-vu.mjs ===== */
/* Xử lý yêu cầu của trang học sinh/giáo viên và trang quản trị. Dùng chung cho Edge Function và kiểm thử.
   Yêu cầu: POST, thân là chữ JSON.
   - App:       { fn, args }                          → { ok, v } | { ok:false, error }
   - Quản trị:  { quanTri: 'việc', matKhau, ... }      → { ok, ... } | { ok:false, loi } */

const HAM_MENU = [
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

function taoDichVu({ kho, gsCode, excel, matKhauQuanTri, taiSheet, khoaAi, khoaClaude, goiAi }) {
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

return { taoDichVu, taoKho, taoExcel, taiGoogle, May };
