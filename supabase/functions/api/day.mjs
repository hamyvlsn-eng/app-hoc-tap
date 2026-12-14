/* Gửi thông báo đẩy (Web Push: RFC 8291 mã hoá aes128gcm + RFC 8292 VAPID), chỉ dùng WebCrypto (globalThis.crypto.subtle)
   nên chạy được cả trên Supabase Edge (Deno) lẫn GitHub Actions (Node 22). Không cần thư viện ngoài.
   Khoá VAPID tự sinh lần đầu, lưu trong kv 'TB_VAPID' (bảng kv chỉ máy chủ đọc được). */
import { Buffer } from 'node:buffer';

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
export async function taoVapid() {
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
export async function maHoa(p256dh, authB64, noiDung, thu) {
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
export async function guiMot(may, vapid, sub, noiDung) {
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
export async function layVapid(may) {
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
export async function guiHangCho(may) {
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
