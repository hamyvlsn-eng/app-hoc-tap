/* Lõi chạy mã Google Apps Script (gs/*.gs) ngoài Google – dùng chung cho Supabase Edge Function (Deno) và GitHub Actions (Node).
   - Không dùng vm (Supabase không có): mã .gs chạy trong new Function, các dịch vụ Google được truyền vào làm tham số.
   - Dữ liệu: các "tab" giữ trong bộ nhớ; trước mỗi lần gọi đối chiếu số phiên với Postgres, chỉ tải tab đã đổi;
     sau lần gọi ghi các tab đã sửa trong 1 giao dịch (luu_thay_doi). Bị lần gọi khác ghi chồng → chạy lại. */
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { Buffer } from 'node:buffer';

export const TZ = 'Asia/Ho_Chi_Minh';

export function dinhDangNgay(d, tz, f) {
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
export function catDuoi(h) {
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
export function giaiNen(buf) {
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

export class CanNhap extends Error { constructor(tieuDe, loiNhac) { super('CAN_NHAP'); this.tieuDe = tieuDe; this.loiNhac = loiNhac; } }
class ThieuNgoai extends Error { constructor(id) { super('THIEU_NGOAI ' + id); this.id = id; } }

/** Tên các hàm / biến cấp ngoài cùng của mã .gs (để thay cho globalThis[fn]). */
function tenCapNgoai(code) {
  const ds = new Set();
  code.replace(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm, (m, n) => ds.add(n));
  code.replace(/^var\s+([A-Za-z_$][\w$]*)/gm, (m, n) => ds.add(n));
  return [...ds];
}

/* ---------- Bộ máy ---------- */
export class May {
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
