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

export function taoNopVo({ kho, may, khoaAi, khoaClaude, goiFetch }) {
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
