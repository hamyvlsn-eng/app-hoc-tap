/* Đọc / ghi dữ liệu App Học Tập trên Supabase qua REST (PostgREST) bằng khoá service_role.
   Dùng được cả trong Edge Function (Deno) và GitHub Actions (Node 22). */
export function taoKho(url, khoa) {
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
