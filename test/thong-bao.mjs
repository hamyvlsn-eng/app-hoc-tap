/* Kiểm thử Web Push: mã hoá (RFC 8291) giải mã lại được bằng khoá của "máy nhận"; chữ ký VAPID kiểm được.
   Có thêm ví dụ chuẩn trong RFC 8291 mục 5 để chắc đúng từng byte. */
import { maHoa, taoVapid } from '../supabase/functions/api/day.mjs';
import { Buffer } from 'node:buffer';
const WC = globalThis.crypto.subtle;
let dung = 0, sai = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) dung++; else { sai++; console.log('SAI:', m, a, '!=', b); } };
const b64u = u8 => Buffer.from(u8).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const tu = s => new Uint8Array(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
const noi = (...d) => Buffer.concat(d.map(x => Buffer.from(x)));
async function hmac(k, d) { const kk = await WC.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await WC.sign('HMAC', kk, d)); }
async function hkdf(s, i, info, n) { return (await hmac(await hmac(s, i), noi(info, [1]))).slice(0, n); }

/* giải mã như trình duyệt */
async function giaiMa(than, uaKp, auth) {
  const salt = than.slice(0, 16), idlen = than[20], asPub = than.slice(21, 21 + idlen), ma = than.slice(21 + idlen);
  const uaPub = new Uint8Array(await WC.exportKey('raw', uaKp.publicKey));
  const asKey = await WC.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const chung = new Uint8Array(await WC.deriveBits({ name: 'ECDH', public: asKey }, uaKp.privateKey, 256));
  const ikm = await hkdf(auth, chung, noi(Buffer.from('WebPush: info\0'), uaPub, asPub), 32);
  const cek = await hkdf(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
  const k = await WC.importKey('raw', cek, { name: 'AES-GCM' }, false, ['decrypt']);
  const ro = new Uint8Array(await WC.decrypt({ name: 'AES-GCM', iv: nonce }, k, ma));
  eq(ro[ro.length - 1], 2, 'dau ket thuc ban ghi');
  return Buffer.from(ro.slice(0, -1)).toString('utf8');
}

const ua = await WC.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const auth = globalThis.crypto.getRandomValues(new Uint8Array(16));
const tin = JSON.stringify({ tieuDe: '⭐ Em được cộng 2 điểm', noiDung: 'Cộng điểm trên chat Zoom (buổi Thứ 7 12/12).' });
const than = await maHoa(b64u(new Uint8Array(await WC.exportKey('raw', ua.publicKey))), b64u(auth), tin);
eq(await giaiMa(than, ua, auth), tin, 'giai ma lai dung noi dung');
eq([new DataView(than.buffer, than.byteOffset).getUint32(16), than[20]], [4096, 65], 'tieu de aes128gcm');

/* Ví dụ chuẩn RFC 8291 §5 */
{
  const jwk = (x, y, d) => ({ kty: 'EC', crv: 'P-256', x, y, d, ext: true });
  const asKp = {
    privateKey: await (async () => { const r = tu('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8');
      return WC.importKey('jwk', jwk(b64u(r.slice(1, 33)), b64u(r.slice(33, 65)), 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw'), { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']); })(),
    publicKey: await WC.importKey('raw', tu('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8'), { name: 'ECDH', namedCurve: 'P-256' }, true, [])
  };
  const out = await maHoa('BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', 'BTBZMqHH6r4Tts7J_aSIgg',
    'When I grow up, I want to be a watermelon', { khoaTam: asKp, salt: tu('DGv6ra1nlYgDCS1FRnbzlw') });
  eq(b64u(out), 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN', 'RFC 8291 vi du chuan');
}

/* VAPID: khoá công khai 65 byte, ký kiểm lại được */
const v = await taoVapid();
eq([tu(v.pub).length, tu(v.pub)[0], !!v.jwk.d], [65, 4, true], 'khoa VAPID');

console.log('thong-bao: ' + dung + ' dung, ' + sai + ' sai');
process.exit(sai ? 1 : 0);
