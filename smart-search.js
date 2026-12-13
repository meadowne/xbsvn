/* Xuất bản số Việt Nam – TÌM KIẾM THÔNG MINH (yêu cầu 13/12). Không dùng thư viện ngoài.
   Dữ liệu: search-index.json (do _CONG-CU/dung_trang.py → chi_muc_tim_kiem.py sinh từ nội dung thật của web),
   glossary.json (thuật ngữ 16 ngôn ngữ), synonyms.json (đồng nghĩa, viết tắt, thực thể, ý định). Nạp khi cần.
   Cách tìm (gọi đúng tên – KHÔNG phải tìm theo ngữ nghĩa bằng embeddings):
     1. Chuẩn hóa: chữ thường, bỏ dấu tiếng Việt, đ → d → "xuat ban dien tu" = "Xuất bản điện tử".
     2. Nhận khái niệm và thực thể từ từ điển đa ngôn ngữ: "NXB", "publisher", "出版社" → Nhà xuất bản; "DRM" → Quản lý quyền
        kỹ thuật số; "Book 365" = "Book365" = Ebook365; "電子書籍", "ebook" → Sách điện tử… Mỗi mục đã được gắn sẵn khái niệm
        lúc dựng chỉ mục nên gõ tiếng nước ngoài vẫn ra bài tiếng Việt.
     3. Từ còn lại: so khớp toàn văn (tiêu đề, sapo, hashtag, tác giả, nội dung) theo kiểu BM25; gõ sai nhẹ thì sửa theo
        khoảng cách Damerau–Levenshtein với các từ có trong dữ liệu ("Fonnos" → "Fonos") và gợi ý "Có phải bạn muốn tìm".
     4. Nhận diện ý định theo quy tắc (tìm sách, NXB, nền tảng, pháp luật, hướng dẫn, multimedia, chuyên mục, bài chuyên sâu)
        để ưu tiên loại nội dung phù hợp.
     5. Không có gì khớp thì nói rõ, không bịa kết quả; câu tìm bằng tiếng nước ngoài mà từ điển không hiểu thì (nếu máy chủ có
        hàm /api/dich) nhờ AI dịch câu tìm sang tiếng Việt rồi tìm lại, có ghi rõ.
   Giao diện: cửa sổ tìm kiếm (bấm kính lúp hoặc Ctrl/⌘ + K; Esc đóng; ↑ ↓ Enter) và trang search.html (lọc theo loại,
   chuyên mục, thời gian đăng; sắp xếp liên quan/mới nhất). Lịch sử tìm kiếm lưu trên máy người xem (xbs-tim-gan-day). */
(() => {
  if (window.xbsSearch) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
  const latin = s => /^[a-z0-9 ]+$/.test(s);
  const has = (padded, alias) => latin(alias) ? padded.includes(' ' + alias + ' ') : padded.includes(alias);
  const ICON = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const LOAI = { tin: 'Tin bài', 'phap-ly': 'Pháp lý', sach: 'Sách', mm: 'Multimedia', nxb: 'Nhà xuất bản', 'nen-tang': 'Nền tảng số', trang: 'Trang' };
  const LOAI_IC = { tin: 'news', 'phap-ly': 'scale', sach: 'book', mm: 'video', nxb: 'pen', 'nen-tang': 'cloud', trang: 'doc' };
  const TABS = ['', 'tin', 'sach', 'phap-ly', 'mm', 'nxb', 'nen-tang'];
  const CHU_DE = ['Xuất bản số', 'Bản quyền', 'Ebook', 'Audiobook', 'Book365', 'AI trong xuất bản', 'Chuyển đổi số', 'Văn hóa đọc', 'Nhà xuất bản', 'Phát hành sách'];
  const KHOA_LS = 'xbs-tim-gan-day';
  const ngay = d => d ? d.split('-').reverse().join('/') : '';

  /* ------------------------------------------------------------------ dữ liệu */
  let DATA = null;
  const nap = () => DATA || (DATA = Promise.all(['search-index.json', 'glossary.json', 'synonyms.json'].map(u =>
    fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }))).then(([I, G, S]) => chuanBi(I, G, S)).catch(e => { DATA = null; throw e; }));

  function chuanBi(I, G, S) {
    const docs = I.docs.map(d => {
      const o = { ...d, g: d.g || {}, e: d.e || {}, k: d.k || [], soBai: d.n || 0, soSach: d.ns || 0 };   /* n, ns của thẻ đơn vị: số bài, số sách */
      o.nt = ' ' + norm(d.t) + ' '; o.ns = ' ' + norm(d.s) + ' '; o.nk = ' ' + norm(o.k.join(' ')) + ' ';
      o.na = ' ' + norm(d.a) + ' '; o.nc = ' ' + norm((d.c || '') + ' ' + (d.cs || '')) + ' '; o.nx = ' ' + norm(d.x) + ' ';
      o.tf = {};
      for (const [f, s] of [['t', o.nt], ['s', o.ns], ['k', o.nk], ['a', o.na], ['c', o.nc], ['x', o.nx]]) {
        const m = new Map(); for (const w of s.split(' ')) if (w) m.set(w, (m.get(w) || 0) + 1); o.tf[f] = m;
      }
      o.len = o.tf.x.size ? o.nx.length / 7 : 0;
      return o;
    });
    const N = docs.length, df = new Map();
    docs.forEach(d => { const seen = new Set(); for (const f in d.tf) for (const w of d.tf[f].keys()) seen.add(w); seen.forEach(w => df.set(w, (df.get(w) || 0) + 1)); });
    const avgLen = docs.reduce((s, d) => s + d.len, 0) / Math.max(1, docs.filter(d => d.len).length);
    /* khái niệm: bí danh (mọi ngôn ngữ) → mã; cụm tiếng Việt để tô sáng; tên hiển thị */
    const alias = [], kn = {};
    const add = (a, loai, id) => { const n = norm(a); if (n) alias.push({ n, loai, id }); };
    for (const t of G.thuat_ngu) {
      const vi = t.vi.split(' / ').flatMap(x => [x.replace(/\s*\(.*?\)\s*/g, ' '), ...(x.match(/\((.*?)\)/) || []).slice(1)]).map(norm).filter(Boolean);
      kn[t.ma] = { ten: t.vi, hl: new Set(vi) };
      for (const [k, v] of Object.entries(t)) if (k !== 'ma') { add(v, 'kn', t.ma); add(v.replace(/\s*[（(].*?[)）]\s*/g, ' '), 'kn', t.ma); (v.match(/[（(](.*?)[)）]/) || []).slice(1).forEach(x => add(x, 'kn', t.ma)); }
      for (const a of S.khai_niem[t.ma] || []) { add(a, 'kn', t.ma); const n = norm(a); if (latin(n) && n.length > 2) kn[t.ma].hl.add(n); }
    }
    const tt = {};
    for (const e of S.thuc_the) {
      tt[e.id] = { ten: e.ten, loai: e.loai, hl: new Set(e.bi_danh.map(norm).filter(x => x.length > 2)) };
      [e.ten, ...e.bi_danh].forEach(a => add(a, 'tt', e.id));
    }
    const seenA = new Set();
    const ALIAS = alias.filter(a => { const k = a.loai + a.id + '|' + a.n; if (seenA.has(k)) return false; seenA.add(k); return true; })
      .sort((a, b) => b.n.length - a.n.length || (a.loai === 'tt' ? -1 : 1));
    const TU = Object.entries(S.tu_thuong).map(([k, v]) => ({ n: norm(k), v })).filter(x => x.n).sort((a, b) => b.n.length - a.n.length);
    const STOP = new Set(S.bo_qua.map(norm));
    const YD = S.y_dinh.map(y => ({ ...y, mau: y.mau.map(norm), tu_tieu_de: (y.tu_tieu_de || []).map(norm) }));
    /* độ hiếm của khái niệm/thực thể */
    const dfG = {}, dfE = {};
    docs.forEach(d => { for (const k in d.g) dfG[k] = (dfG[k] || 0) + 1; for (const k in d.e) dfE[k] = (dfE[k] || 0) + 1; });
    /* từ vựng để sửa lỗi gõ: các từ có trong dữ liệu (≥ 3 ký tự, không phải số) */
    const VOCAB = [...df.entries()].filter(([w]) => w.length >= 3 && !/^\d+$/.test(w) && latin(w));
    /* cụm gợi ý khi gõ: hashtag, khái niệm, thực thể, tên kệ, chuyên mục, tiêu đề sách */
    const goi = new Map();
    docs.forEach(d => (d.k || []).forEach(k => { if (k && k.length < 40) goi.set(norm(k), k); }));
    G.thuat_ngu.forEach(t => goi.set(norm(t.vi), t.vi));
    S.thuc_the.forEach(e => { if (docs.some(d => d.i === 'dv-' + e.id)) goi.set(norm(e.ten), e.ten); });
    docs.filter(d => d.l === 'sach').forEach(d => goi.set(norm(d.t), d.t));
    const GOI = [...goi.entries()].map(([n, ten]) => ({ n, ten }));
    return { docs, N, df, avgLen, ALIAS, kn, tt, TU, STOP, YD, dfG, dfE, VOCAB, GOI, byId: Object.fromEntries(docs.map(d => [d.i, d])) };
  }

  /* ------------------------------------------------------------------ phân tích câu tìm */
  function dl(a, b, max) {   /* Damerau–Levenshtein có ngưỡng */
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) {
      let lo = Infinity;
      for (let j = 1; j <= n; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
        d[i][j] = v; if (v < lo) lo = v;
      }
      if (lo > max) return max + 1;
    }
    return d[m][n];
  }

  /* nhận khái niệm, thực thể, từ thông dụng tiếng nước ngoài (cụm dài trước); trả lại phần câu còn lại */
  function nhanDien(D, A, s) {
    let rest = ' ' + s + ' ';
    for (const a of D.ALIAS) {
      if (!has(rest, a.n)) continue;
      if (a.loai === 'tt') { if (!A.tt.has(a.id)) A.tt.set(a.id, a.n); } else if (!A.kn.has(a.id)) A.kn.set(a.id, a.n);
      rest = latin(a.n) ? rest.replace(' ' + a.n + ' ', '  ') : rest.replace(a.n, ' ');
    }
    for (const t of D.TU) if (has(rest, t.n)) { A.tu.push(t); rest = latin(t.n) ? rest.replace(' ' + t.n + ' ', '  ') : rest.replace(t.n, ' '); }
    return rest.split(/\s+/).filter(Boolean);
  }
  /* sửa một từ gõ sai: từ có trong dữ liệu hoặc bí danh một từ của thực thể/khái niệm (vd. "fonnos" → "fonos") */
  function suaTu(D, w) {
    const max = w.length <= 7 ? 1 : 2;
    let best = null;
    for (const [v, f] of D.VOCAB) { if (Math.abs(v.length - w.length) > max) continue; const k = dl(w, v, max); if (k <= max && (!best || k < best.k || (k === best.k && f > best.f))) best = { v, k, f }; }
    for (const a of D.ALIAS) { if (!latin(a.n) || a.n.includes(' ') || a.n.length < 4 || Math.abs(a.n.length - w.length) > max) continue; const k = dl(w, a.n, max); if (k <= max && (!best || k < best.k)) best = { v: a.n, k, f: 1e6 }; }
    return best && best.v;
  }

  function phanTich(D, q, dangGo = false) {
    let nq = norm(q);
    const A = { q, nq, kn: new Map(), tt: new Map(), tu: [], terms: [], sua: [], yd: null, hl: [], prefix: '' };
    if (!nq) return A;
    const cuoi = dangGo && !/\s$/.test(q) ? nq.split(' ').pop() : '';
    let toks = nhanDien(D, A, nq);
    /* từ lạ (không có trong dữ liệu, không thuộc từ điển) → sửa, rồi nhận diện lại trên câu đã sửa ("xuat bna so" → "xuất bản số") */
    for (const w of toks) {
      if (D.STOP.has(w) || D.df.has(w) || /^\d+$/.test(w) || w.length < 3 || !latin(w) || (w === cuoi && w.length >= 2)) continue;
      const v = suaTu(D, w);
      if (v && v !== w) A.sua.push([w, v]);
    }
    if (A.sua.length) {
      nq = A.sua.reduce((s, [a, b]) => (' ' + s + ' ').replace(' ' + a + ' ', ' ' + b + ' ').trim(), nq);
      A.kn.clear(); A.tt.clear(); A.tu = [];
      toks = nhanDien(D, A, nq);
    }
    for (const w of toks) A.terms.push({ w, stop: D.STOP.has(w), prefix: w === cuoi && w.length >= 2 });
    /* từ thông dụng dịch sang tiếng Việt: tính như một cụm (vd. "protection" → "bảo vệ") */
    for (const t of A.tu) A.terms.push({ w: t.v, stop: false, dich: true, cum: t.v.includes(' ') });
    /* ý định (theo quy tắc) */
    const pq = ' ' + nq + ' ';
    for (const y of D.YD) if (y.mau.some(m => has(pq, m))) { A.yd = y; break; }
    if (!A.yd && A.tt.size) A.yd = D.YD.find(y => y.id === ([...A.tt.keys()].some(id => D.tt[id].loai === 'nxb') ? 'nxb' : 'nen-tang'));
    /* cụm để tô sáng */
    A.kn.forEach((al, id) => { D.kn[id].hl.forEach(p => A.hl.push(p.split(' '))); if (latin(al)) A.hl.push(al.split(' ')); });
    A.tt.forEach((al, id) => { D.tt[id].hl.forEach(p => A.hl.push(p.split(' '))); });
    A.terms.forEach(t => { if (!t.stop) A.hl.push(t.w.split(' ')); if (t.prefix) A.prefix = t.w; });
    const thuc = A.terms.filter(t => !t.stop && !t.dich).map(t => t.w);
    if (thuc.length >= 2) A.hl.push(thuc);
    A.phrase = thuc.length >= 2 ? ' ' + thuc.join(' ') + ' ' : '';
    return A;
  }

  /* ------------------------------------------------------------------ chấm điểm */
  const W = { t: 6, k: 3, a: 3, s: 2.2, c: 1.5, x: 1 };
  function diemTu(D, d, w, prefix) {
    const idf = Math.log(1 + D.N / ((D.df.get(w) || 0) + .5));
    let sc = 0;
    for (const f in W) {
      let n = d.tf[f].get(w) || 0;
      if (!n && prefix) for (const [k, c] of d.tf[f]) if (k.length > w.length && k.startsWith(w)) n += c * .8;
      if (!n) continue;
      const tfn = f === 'x' ? n * 2.2 / (n + 1.2 * (.25 + .75 * d.len / D.avgLen)) : Math.min(2, 1 + Math.log(n));
      sc += W[f] * tfn;
    }
    return sc * idf;
  }

  /* cụm nhiều chữ (từ dịch): đếm số lần xuất hiện nguyên cụm */
  function diemCum(D, d, w) {
    const p = ' ' + w + ' ';
    let sc = 0;
    for (const [f, s] of [['t', d.nt], ['k', d.nk], ['s', d.ns], ['x', d.nx]]) { const n = s.split(p).length - 1; if (n) sc += W[f] * Math.min(2, 1 + Math.log(n)); }
    return sc * 3;
  }

  function timKiem(D, A) {
    const out = [];
    if (!A.nq) return out;
    for (const d of D.docs) {
      let sc = 0, can = 0, trung = 0;
      A.kn.forEach((_, id) => {
        can++;
        const n = d.g[id] || 0;
        if (n) { trung++; const idf = Math.log(1 + D.N / (D.dfG[id] || 1)); sc += 4 * (1 + Math.log(n)) * idf; if ([...D.kn[id].hl].some(p => d.nt.includes(' ' + p + ' '))) sc += 8 * idf; }
      });
      A.tt.forEach((_, id) => {
        can++;
        const n = d.e[id] || 0;
        if (n) { trung++; sc += 5 * (1 + Math.log(n)) * Math.log(1 + D.N / (D.dfE[id] || 1)); }
        if (d.i === 'dv-' + id) sc += 60;
      });
      for (const t of A.terms) {
        if (t.stop) { if (d.tf.t.get(t.w)) sc += .3; continue; }
        can++;
        const s = t.cum ? diemCum(D, d, t.w) : diemTu(D, d, t.w, t.prefix);
        if (s) { trung++; sc += t.dich ? .8 * s : s; }
      }
      if (!can || !trung) continue;
      if (A.phrase) { if (d.nt.includes(A.phrase)) sc += 30; else if (d.ns.includes(A.phrase)) sc += 12; else if (d.nx.includes(A.phrase)) sc += 6; }
      if (A.nq.length > 3 && d.nt.includes(' ' + A.nq + ' ')) sc += 40;
      sc *= Math.pow(trung / can, 2);
      if (A.yd) {
        /* đúng loại nội dung của ý định: nhân và cộng thêm để lên đầu (vd. "tìm sách chuyên ngành" → sách, thư viện số) */
        if (A.yd.loai.includes(d.l)) sc = sc * (({ sach: 3, nxb: 2.5, 'nen-tang': 2.5, multimedia: 2, 'chuyen-muc': 2 })[A.yd.id] || 1.6) + (({ sach: 60, nxb: 40, 'nen-tang': 40, multimedia: 25, 'phap-ly': 20 })[A.yd.id] || 0);
        if (A.yd.tu_tieu_de.some(p => d.nt.includes(' ' + p + ' '))) sc *= 1.5;
        if (A.yd.id === 'chuyen-muc' && d.l === 'trang') sc *= 1.6;
      }
      if (d.d) sc *= 1 + (Date.parse(d.d) - 1.75e12) / 1e14;
      if (d.soBai || d.soSach) {   /* thẻ đơn vị: chỉ nổi lên khi câu tìm nói tới đơn vị / NXB / nền tảng; khi đó đơn vị được nhắc nhiều, có sách trong thư viện → trước */
        sc *= A.tt.size || (A.yd && ['nxb', 'nen-tang'].includes(A.yd.id)) ? 1 + Math.log(1 + d.soBai + 2 * d.soSach) / 2 : .5;
      }
      out.push({ d, sc });
    }
    out.sort((a, b) => b.sc - a.sc);
    /* bỏ kết quả quá yếu so với kết quả đầu (khớp lẻ tẻ một từ phụ trong câu dài) */
    const dau = out.find(r => !r.d.i.startsWith('dv-')) || out[0];
    const nguong = dau ? dau.sc * .05 : 0;
    return out.filter(r => r.sc >= nguong);
  }

  /* ------------------------------------------------------------------ tô sáng + đoạn trích */
  function toSang(text, A, gioiHan = 0) {
    const parts = String(text || '').split(/([\p{L}\p{N}\p{M}]+)/u);
    const words = [];
    for (let i = 1; i < parts.length; i += 2) words.push(norm(parts[i]));
    const mark = new Set();
    for (const ph of A.hl) {
      if (ph.length === 1) { words.forEach((w, k) => { if (w === ph[0] || (A.prefix === ph[0] && w.startsWith(ph[0]))) mark.add(k); }); continue; }
      for (let k = 0; k + ph.length <= words.length; k++) if (ph.every((p, j) => words[k + j] === p)) for (let j = 0; j < ph.length; j++) mark.add(k + j);
    }
    let html = '', diem = mark.size, dau = -1, pos = 0;
    parts.forEach((p, i) => {
      if (i % 2 && mark.has((i - 1) / 2)) { if (dau < 0) dau = pos; html += '<mark>' + esc(p) + '</mark>'; } else html += esc(p);
      pos += p.length;
    });
    if (gioiHan && text.length > gioiHan) {
      const a = Math.max(0, (dau < 0 ? 0 : dau) - Math.round(gioiHan * .3));
      return { html: toSang((a ? '…' : '') + text.slice(a, a + gioiHan).replace(/\s\S*$/, '') + '…', A).html, diem };
    }
    return { html, diem };
  }
  function doanTrich(d, A) {
    const ung = [d.s || ''];
    if (d.x) ung.push(...d.x.split(/\n|(?<=[.!?…])\s+/).filter(c => c.length > 30));
    let best = null;
    for (const c of ung.slice(0, 400)) { if (!c) continue; const r = toSang(c, A); if (!best || r.diem > best.diem) best = { c, diem: r.diem }; if (best.diem >= 4) break; }
    return best ? toSang(best.c, A, 230).html : '';
  }

  /* ------------------------------------------------------------------ lịch sử */
  const lichSu = () => { try { return JSON.parse(localStorage.getItem(KHOA_LS)) || []; } catch (e) { return []; } };
  const luuLS = q => { q = q.trim(); if (!q) return; try { localStorage.setItem(KHOA_LS, JSON.stringify([q, ...lichSu().filter(x => norm(x) !== norm(q))].slice(0, 8))); } catch (e) { } };
  const xoaLS = q => { try { localStorage.setItem(KHOA_LS, JSON.stringify(q === undefined ? [] : lichSu().filter(x => x !== q))); } catch (e) { } };

  /* dịch câu tìm bằng AI (chỉ khi từ điển không hiểu và máy chủ có /api/dich) */
  const dichCau = q => fetch('/api/dich', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: 'vi', loai: 'tim', texts: [q] }) })
    .then(r => r.ok ? r.json() : null).then(j => j && j.texts && j.texts[0] && norm(j.texts[0]) !== norm(q) ? j.texts[0] : null).catch(() => null);
  const ngoaiNgu = (A) => /[^\u0000-ɏḀ-ỿ\s\d.,!?'"“”‘’()\-:;]/.test(A.q) || (!/[à-ỹđ]/i.test(A.q) && A.terms.filter(t => !t.stop).length >= 2);

  /* "đã hiểu là": khái niệm/thực thể nhận ra từ từ điển */
  const daHieu = (D, A) => [...[...A.kn.keys()].map(id => D.kn[id].ten), ...[...A.tt.keys()].map(id => D.tt[id].ten), ...A.tu.map(t => t.v)];
  const cauSua = A => A.sua.length ? A.sua.reduce((s, [a, b]) => (' ' + s + ' ').replace(' ' + a + ' ', ' ' + b + ' ').trim(), A.nq) : '';

  /* ------------------------------------------------------------------ thẻ kết quả */
  function theKetQua(D, r, A, nho) {
    const d = r.d, href = esc(d.u), ext = d.ext && /^https?:/.test(d.ext);
    const meta = [`<span class="xs-type">${LOAI[d.l]}</span>`];
    if (d.c) meta.push(`<span>${esc(d.c)}${d.cs ? ' · ' + esc(d.cs) : ''}</span>`);
    if (d.d) meta.push(`<time datetime="${d.d}">${ngay(d.d)}</time>`);
    let them = '';
    if ((d.l === 'nxb' || d.l === 'nen-tang') && !nho) {
      const rel = (d.rel || []).map(i => D.byId[i]).filter(Boolean).slice(0, 3);
      if (d.soBai) them += `<p class="xs-rel"><span>Nhắc tới trong</span> <b>${d.soBai}</b> <span>bài</span>${d.soSach ? ` · <b>${d.soSach}</b> <span>sách trong thư viện</span>` : ''}${rel.length ? ': ' + rel.map(x => `<a href="${esc(x.u)}">${esc(x.t)}</a>`).join(' · ') : ''}</p>`;
    }
    if (ext && !nho) them += `<p class="xs-ext"><a href="${esc(d.ext)}" target="_blank" rel="noopener">${d.l === 'sach' ? 'Trang sách trên ' + esc(d.pf || 'nền tảng') : 'Trang chính thức'} <span aria-hidden="true">↗</span></a></p>`;
    const u = d.l === 'nxb' || d.l === 'nen-tang' ? (ext ? d.ext : d.u) : d.u;
    const target = /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
    if (nho) return `<a class="xs-item xs-opt" role="option" href="${esc(u)}"${target} data-q-save>
      <span class="xs-ic">${d.img && d.l !== 'nxb' && d.l !== 'nen-tang' ? `<img src="${esc(d.img)}" alt="" loading="lazy" decoding="async">` : ICON(LOAI_IC[d.l])}</span>
      <span class="xs-tx"><span class="xs-meta">${meta.join('')}</span><b>${toSang(d.t, A).html}</b><span class="xs-snip">${doanTrich(d, A)}</span></span></a>`;
    return `<article class="xsr">
      ${d.img && d.l !== 'nxb' && d.l !== 'nen-tang' ? `<a class="xsr-img${d.l === 'sach' ? ' bia' : ''}" href="${esc(u)}"${target} tabindex="-1" aria-hidden="true"><img src="${esc(d.img)}" alt="" loading="lazy" decoding="async"></a>` : `<span class="xsr-img xsr-ic" aria-hidden="true">${ICON(LOAI_IC[d.l])}</span>`}
      <div class="xsr-tx"><p class="xs-meta">${meta.join('')}</p>
      <h3><a href="${esc(u)}"${target} data-q-save>${toSang(d.t, A).html}</a></h3>
      <p class="xs-snip">${doanTrich(d, A)}</p>${them}
      <p class="xsr-url">${esc(/^https?:/.test(u) ? u.replace(/^https?:\/\//, '') : 'xbsvn.io.vn/' + u.replace(/^index\.html/, ''))}</p></div>
    </article>`;
  }

  /* gợi ý khi chưa có kết quả / không có kết quả */
  function goiYKhong(D, A) {
    const sua = cauSua(A);
    const lien = new Map();
    D.docs.forEach(d => (d.k || []).forEach(k => { if (k && k.length < 30 && !/^\d+$/.test(k)) lien.set(k, (lien.get(k) || 0) + 1); }));
    const top = [...lien.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k).filter(k => !/^(chuyên mục|tiểu mục|thuật ngữ)$/i.test(k)).slice(0, 10);
    const cm = [['tin-tuc.html', 'Tin tức'], ['mang-luoi-lien-ket.html', 'Mạng lưới liên kết'], ['tieu-diem-goc-nhin.html', 'Tiêu điểm & Góc nhìn'], ['phap-ly.html', 'Pháp lý'], ['multimedia.html', 'Multimedia'], ['thu-vien-tuong-tac.html', 'Thư viện tương tác']];
    return `<div class="xs-none">
      <p class="xs-none-h">Không tìm thấy nội dung phù hợp với <b>“${esc(A.q)}”</b>.</p>
      <p class="xs-none-p">Chuyên trang chưa có bài, sách hay nội dung đa phương tiện nào khớp với từ khóa này, nên không có kết quả để hiển thị.</p>
      ${sua ? `<p class="xs-none-l">Có phải bạn muốn tìm: <a href="#" data-q="${esc(sua)}">${esc(sua)}</a></p>` : ''}
      <p class="xs-none-l">Từ khóa có trong dữ liệu:</p><div class="xs-chips">${top.map(k => `<button type="button" class="xs-chip" data-q="${esc(k)}">${esc(k)}</button>`).join('')}</div>
      <p class="xs-none-l">Chuyên mục:</p><div class="xs-chips">${cm.map(([u, t]) => `<a class="xs-chip" href="${u}">${t}</a>`).join('')}</div>
      <div class="xs-none-act"><a class="xs-btn" href="index.html">${ICON('back')}Về trang chủ</a><a class="xs-btn lime" href="thu-vien-tuong-tac.html">${ICON('book')}Khám phá thư viện số</a><button type="button" class="xs-btn" data-ask>${ICON('bubble')}Hỏi trợ lý AI</button></div>
    </div>`;
  }

  const hoiAI = (q, from) => {
    if (window.xbsChat) { window.xbsChat.ask(q, from); return true; }
    const b = $('[data-chat]'); if (b) { b.click(); return true; }
    return false;
  };

  /* ================================================================== CỬA SỔ TÌM KIẾM */
  let ov = null, opener = null, tab = '', hen = 0, lanCuoi = '';
  function dungCuaSo() {
    ov = document.createElement('div');
    ov.className = 'xs-ov'; ov.hidden = true;
    ov.innerHTML = `<div class="xs-back" data-close></div>
    <div class="xs-panel" role="dialog" aria-modal="true" aria-label="Tìm kiếm trên chuyên trang">
      <form class="xs-bar" role="search" action="search.html">
        ${ICON('search')}
        <input class="xs-in" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="Bạn muốn khám phá điều gì về xuất bản số?" aria-label="Từ khóa tìm kiếm" role="combobox" aria-expanded="false" aria-controls="xs-list" aria-autocomplete="list">
        <button type="button" class="xs-x" data-clear aria-label="Xóa từ khóa" hidden>${ICON('close')}</button>
        <kbd class="xs-kbd" aria-hidden="true">${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
        <button type="button" class="xs-close" data-close aria-label="Đóng tìm kiếm"><span aria-hidden="true">Esc</span>${ICON('close')}</button>
      </form>
      <div class="xs-body" id="xs-list" role="listbox" aria-label="Gợi ý và kết quả"></div>
      <p class="xs-foot"><span><kbd>↑</kbd><kbd>↓</kbd> di chuyển</span><span><kbd>Enter</kbd> mở</span><span><kbd>Esc</kbd> đóng</span><span class="xs-how">Tìm theo từ khóa, từ đồng nghĩa và thuật ngữ 16 ngôn ngữ</span></p>
    </div>`;
    document.body.appendChild(ov);
    const inp = $('.xs-in', ov), body = $('.xs-body', ov);
    $$('[data-close]', ov).forEach(b => b.addEventListener('click', dong));
    $('[data-clear]', ov).addEventListener('click', () => { inp.value = ''; inp.focus(); veLai(); });
    inp.addEventListener('input', () => { clearTimeout(hen); hen = setTimeout(veLai, 110); });
    $('.xs-bar', ov).addEventListener('submit', e => {
      e.preventDefault();
      const act = $('.xs-opt.on', ov);
      if (act) { act.click(); return; }
      const q = inp.value.trim(); if (!q) return;
      luuLS(q); location.href = 'search.html?q=' + encodeURIComponent(q) + (tab ? '&loai=' + tab : '');
    });
    ov.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); dong(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const opts = $$('.xs-opt', ov); if (!opts.length) return;
        e.preventDefault();
        let i = opts.findIndex(o => o.classList.contains('on'));
        opts.forEach(o => o.classList.remove('on'));
        i = e.key === 'ArrowDown' ? (i + 1) % opts.length : (i <= 0 ? opts.length - 1 : i - 1);
        opts[i].classList.add('on'); opts[i].scrollIntoView({ block: 'nearest' });
        inp.setAttribute('aria-activedescendant', opts[i].id || (opts[i].id = 'xs-o' + i));
        return;
      }
      if (e.key === 'Tab') {   /* giữ phím Tab trong cửa sổ */
        const f = $$('input,button:not([hidden]),a[href]', $('.xs-panel', ov)).filter(x => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    body.addEventListener('click', e => {
      const q = e.target.closest('[data-q]');
      if (q) { e.preventDefault(); inp.value = q.dataset.q; inp.focus(); veLai(); return; }
      const x = e.target.closest('[data-ls-x]');
      if (x) { e.preventDefault(); xoaLS(x.dataset.lsX || undefined); veLai(); inp.focus(); return; }
      const t = e.target.closest('[data-tab]');
      if (t) { tab = t.dataset.tab; veLai(); return; }
      if (e.target.closest('[data-ask]')) { const qq = inp.value.trim(); luuLS(qq); dong(); hoiAI(qq, opener); return; }
      if (e.target.closest('[data-q-save]')) luuLS(inp.value);
    });
  }

  async function veLai() {
    const inp = $('.xs-in', ov), body = $('.xs-body', ov), q = inp.value;
    $('[data-clear]', ov).hidden = !q;
    lanCuoi = q;
    let D;
    try { D = await nap(); } catch (e) { body.innerHTML = '<p class="xs-msg">Chưa tải được dữ liệu tìm kiếm. Kiểm tra kết nối mạng rồi thử lại.</p>'; return; }
    if (q !== lanCuoi) return;
    inp.setAttribute('aria-expanded', 'true'); inp.removeAttribute('aria-activedescendant');
    if (!q.trim()) {
      const ls = lichSu();
      const chuDe = CHU_DE.filter(c => timKiem(D, phanTich(D, c)).length);
      body.innerHTML = (ls.length ? `<section class="xs-sec"><h3 class="xs-h">Tìm kiếm gần đây <button type="button" class="xs-link" data-ls-x="">Xóa lịch sử</button></h3>
        <ul class="xs-ls">${ls.map(x => `<li><a href="#" class="xs-opt" role="option" data-q="${esc(x)}">${ICON('search')}<span>${esc(x)}</span></a><button type="button" class="xs-lsx" data-ls-x="${esc(x)}" aria-label="Xóa “${esc(x)}” khỏi lịch sử">${ICON('close')}</button></li>`).join('')}</ul></section>` : '')
        + `<section class="xs-sec"><h3 class="xs-h">Chủ đề khám phá</h3><div class="xs-chips">${chuDe.map(c => `<button type="button" class="xs-chip xs-opt" role="option" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div></section>
        <section class="xs-sec"><h3 class="xs-h">Lối tắt</h3><div class="xs-chips">
          <a class="xs-chip xs-opt" role="option" href="thu-vien-tuong-tac.html">${ICON('book')}Thư viện tương tác</a><a class="xs-chip xs-opt" role="option" href="multimedia.html">${ICON('video')}Multimedia</a>
          <a class="xs-chip xs-opt" role="option" href="mang-luoi-cong-nghe-ban-quyen.html#thuat-ngu">${ICON('list')}Thuật ngữ &amp; Định danh</a><a class="xs-chip xs-opt" role="option" href="phap-ly.html">${ICON('scale')}Pháp lý</a></div></section>`;
      return;
    }
    const t0 = performance.now();
    const A = phanTich(D, q, true);
    let kq = timKiem(D, A);
    const nq = A.nq;
    const goiY = D.GOI.filter(g => g.n !== nq && (g.n.startsWith(nq) || g.n.includes(' ' + nq))).slice(0, 5);
    const dem = {}; kq.forEach(r => { dem[r.d.l] = (dem[r.d.l] || 0) + 1; });
    if (tab && !dem[tab]) tab = '';
    const loc = tab ? kq.filter(r => r.d.l === tab) : kq;
    let html = '';
    if (goiY.length) html += `<div class="xs-sugg"><span class="xs-h2">Gợi ý</span>${goiY.map(g => `<button type="button" class="xs-chip xs-opt" role="option" data-q="${esc(g.ten)}">${toSang(g.ten, { hl: [nq.split(' ')], prefix: nq.split(' ').pop() }).html}</button>`).join('')}</div>`;
    if (kq.length) {
      html += `<div class="xs-tabs" role="tablist" aria-label="Lọc theo loại nội dung">${TABS.filter(t => !t || dem[t]).map(t => `<button type="button" role="tab" class="xs-tab${t === tab ? ' on' : ''}" aria-selected="${t === tab}" data-tab="${t}"><span>${t ? LOAI[t] : 'Tất cả'}</span> <small>${t ? dem[t] : kq.length}</small></button>`).join('')}</div>`;
      const hieu = daHieu(D, A), sua = cauSua(A);
      html += `<p class="xs-info"><b>${loc.length}</b> <span>kết quả</span>${hieu.length ? ` · <span>Đã hiểu là</span>: ${hieu.slice(0, 4).map(h => `<i>${esc(h)}</i>`).join(', ')}` : ''}${A.yd ? ` · <span>Ý định</span>: <i>${esc(A.yd.nhan)}</i>` : ''}${sua ? ` · <span>Có phải bạn muốn tìm</span> <a href="#" data-q="${esc(sua)}">${esc(sua)}</a>?` : ''}</p>`;
      if (tab) html += `<div class="xs-list">${loc.slice(0, 12).map(r => theKetQua(D, r, A, true)).join('')}</div>`;
      else {
        const nhom = {};
        loc.forEach(r => { (nhom[r.d.l] ||= []).push(r); });
        Object.entries(nhom).sort((a, b) => b[1][0].sc - a[1][0].sc).slice(0, 6).forEach(([l, ds]) => {
          html += `<section class="xs-grp"><h3 class="xs-h">${LOAI[l]}${ds.length > 3 && l !== 'trang' ? ` <button type="button" class="xs-link" data-tab="${l}"><span>Xem tất cả</span> ${ds.length}</button>` : ''}</h3>${ds.slice(0, 3).map(r => theKetQua(D, r, A, true)).join('')}</section>`;
        });
      }
      html += `<a class="xs-all xs-opt" role="option" href="search.html?q=${encodeURIComponent(q)}${tab ? '&loai=' + tab : ''}" data-q-save><span>Xem tất cả</span> <b>${loc.length}</b> <span>kết quả trên trang tìm kiếm</span> ${ICON('arrow')}</a>`;
    } else html += goiYKhong(D, A);
    html += `<button type="button" class="xs-ask xs-opt" role="option" data-ask>${ICON('bubble')}<span><span>Hỏi trợ lý AI</span>: “${esc(q.trim())}”</span><small>Trợ lý trả lời dựa trên các bài của chuyên trang, kèm bài liên quan</small></button>`;
    html += `<p class="xs-ms" aria-live="polite"><span>Thời gian xử lý</span> <b>${Math.max(1, Math.round(performance.now() - t0))}</b> ms</p>`;
    body.innerHTML = html;
    if (!kq.length && ngoaiNgu(A)) {
      const vi = await dichCau(q);
      if (vi && lanCuoi === q) {
        const A2 = phanTich(D, vi); kq = timKiem(D, A2);
        if (kq.length) body.insertAdjacentHTML('afterbegin', `<p class="xs-info xs-ai"><span>Đã dịch câu tìm sang tiếng Việt bằng AI</span>: <a href="#" data-q="${esc(vi)}">${esc(vi)}</a></p>`);
      }
    }
  }

  function mo(from) {
    if (!ov) dungCuaSo();
    opener = from || document.activeElement;
    ov.hidden = false; document.documentElement.classList.add('xs-mo');
    const inp = $('.xs-in', ov);
    const trang = $('[data-search-page] .xsp-in');
    if (trang && !inp.value) inp.value = trang.value;
    requestAnimationFrame(() => { ov.classList.add('on'); inp.focus(); inp.select(); });
    veLai();
    nap().catch(() => { });
  }
  function dong() {
    if (!ov || ov.hidden) return;
    ov.classList.remove('on'); ov.hidden = true; document.documentElement.classList.remove('xs-mo');
    $('.xs-in', ov).setAttribute('aria-expanded', 'false');
    if (opener && opener.focus) opener.focus();
  }

  /* ================================================================== TRANG KẾT QUẢ search.html */
  async function trangKetQua(root) {
    const P = new URLSearchParams(location.search);
    const st = { q: P.get('q') || '', loai: P.get('loai') || '', cm: P.get('cm') || '', tg: P.get('tg') || '', sx: P.get('sx') || '', n: 15 };
    const inp = $('.xsp-in', root), sum = $('.xsp-sum', root), side = $('.xsp-side', root), list = $('.xsp-list', root);
    inp.value = st.q;
    let D;
    try { D = await nap(); } catch (e) { list.innerHTML = '<p class="xs-msg">Chưa tải được dữ liệu tìm kiếm. Kiểm tra kết nối mạng rồi tải lại trang.</p>'; return; }
    let A = null, kq = [], dichAI = '';
    const chay = async () => {
      const t0 = performance.now();
      A = phanTich(D, st.q); kq = timKiem(D, A); dichAI = '';
      ve(performance.now() - t0);
      /* từ điển không hiểu câu tìm tiếng nước ngoài → thử nhờ AI dịch sang tiếng Việt (nếu máy chủ có /api/dich) */
      if (!kq.length && st.q && ngoaiNgu(A)) {
        const q0 = st.q, vi = await dichCau(q0);
        if (vi && q0 === st.q) { const A2 = phanTich(D, vi), k2 = timKiem(D, A2); if (k2.length) { A = A2; kq = k2; dichAI = vi; ve(0); } }
      }
    };
    const url = () => {
      const p = new URLSearchParams();
      for (const k of ['q', 'loai', 'cm', 'tg', 'sx']) if (st[k]) p.set(k, st[k]);
      history.replaceState(null, '', 'search.html' + (p.toString() ? '?' + p : ''));
      document.title = (st.q ? '“' + st.q + '” – ' : '') + 'Tìm kiếm | Xuất bản số Việt Nam';
    };
    const ve = (ms) => {
      url();
      if (!st.q.trim()) {
        sum.innerHTML = '<p>Nhập từ khóa để tìm trong toàn bộ chuyên trang: tin bài, pháp lý, sách trong thư viện, multimedia, nhà xuất bản và nền tảng.</p>';
        side.innerHTML = ''; list.innerHTML = `<div class="xs-chips">${CHU_DE.filter(c => timKiem(D, phanTich(D, c)).length).map(c => `<button type="button" class="xs-chip" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
        return;
      }
      /* lọc */
      const theoLoai = r => !st.loai || r.d.l === st.loai;
      const theoCm = r => !st.cm || r.d.c === st.cm;
      const theoTg = r => !st.tg || (r.d.d || '').slice(0, 7) === st.tg;
      let loc = kq.filter(r => theoLoai(r) && theoCm(r) && theoTg(r));
      if (st.sx === 'moi') loc = loc.slice().sort((a, b) => (b.d.d || '').localeCompare(a.d.d || '') || b.sc - a.sc);
      const demLoai = {}; kq.filter(r => theoCm(r) && theoTg(r)).forEach(r => { demLoai[r.d.l] = (demLoai[r.d.l] || 0) + 1; });
      const demCm = new Map(); kq.filter(r => theoLoai(r) && theoTg(r)).forEach(r => { if (r.d.c) demCm.set(r.d.c, (demCm.get(r.d.c) || 0) + 1); });
      const demTg = new Map(); kq.filter(r => theoLoai(r) && theoCm(r)).forEach(r => { if (r.d.d) { const k = r.d.d.slice(0, 7); demTg.set(k, (demTg.get(k) || 0) + 1); } });
      const hieu = daHieu(D, A), sua = cauSua(A);
      sum.innerHTML = `<p class="xsp-count"><span>Tìm thấy</span> <b>${loc.length}</b> <span>kết quả cho</span> <q>${esc(st.q)}</q> <span class="xsp-ms">(<span>trong</span> ${Math.max(1, Math.round(ms))} ms)</span></p>
        ${dichAI ? `<p class="xs-info xs-ai"><span>Từ điển chưa hiểu câu tìm, đã dịch sang tiếng Việt bằng AI</span>: <b>${esc(dichAI)}</b></p>` : ''}
        ${hieu.length ? `<p class="xs-info"><span>Đã hiểu là</span>: ${hieu.slice(0, 6).map(h => `<i>${esc(h)}</i>`).join(', ')} <small>(<span>từ điển thuật ngữ và đồng nghĩa</span>)</small></p>` : ''}
        ${A.yd ? `<p class="xs-info"><span>Ý định tìm kiếm</span>: <i>${esc(A.yd.nhan)}</i> <small>(<span>nhận diện theo quy tắc</span>)</small></p>` : ''}
        ${sua ? `<p class="xs-info"><span>Có phải bạn muốn tìm</span>: <a href="#" data-q="${esc(sua)}">${esc(sua)}</a>?</p>` : ''}
        ${document.documentElement.lang && document.documentElement.lang !== 'vi' ? '<p class="xs-info"><span>Nội dung gốc của chuyên trang bằng tiếng Việt; tiêu đề và đoạn trích được dịch tự động khi bạn chọn ngôn ngữ khác.</span></p>' : ''}`;
      const radio = (ten, k, ds, tatCa) => `<fieldset class="xsp-f"><legend>${ten}</legend>
        <label><input type="radio" name="${k}" value=""${st[k] ? '' : ' checked'}> <span>${tatCa}</span></label>
        ${ds.map(([v, t, n]) => `<label><input type="radio" name="${k}" value="${esc(v)}"${st[k] === v ? ' checked' : ''}> <span>${esc(t)}</span> <small>${n}</small></label>`).join('')}</fieldset>`;
      side.innerHTML = `<h2 class="xsp-sideh">Bộ lọc</h2>`
        + radio('Chuyên mục', 'cm', [...demCm.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => [c, c, n]), 'Mọi chuyên mục')
        + radio('Thời gian đăng', 'tg', [...demTg.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([k, n]) => [k, 'Tháng ' + k.slice(5) + '/' + k.slice(0, 4), n]), 'Mọi thời gian')
        + radio('Sắp xếp', 'sx', [['moi', 'Mới nhất', '']], 'Liên quan nhất')
        + `<p class="xsp-note">Bài không có ngày đăng (sách, trang giới thiệu) không hiện khi lọc theo thời gian. Mọi nội dung gốc của chuyên trang đều bằng tiếng Việt nên không có bộ lọc ngôn ngữ.</p>`;
      const tabs = `<div class="xs-tabs xsp-tabs" role="tablist" aria-label="Loại nội dung">${TABS.map(t => `<button type="button" role="tab" class="xs-tab${t === st.loai ? ' on' : ''}" aria-selected="${t === st.loai}" data-loai="${t}"${t && !demLoai[t] ? ' disabled' : ''}><span>${t ? LOAI[t] : 'Tất cả'}</span> <small>${t ? demLoai[t] || 0 : Object.values(demLoai).reduce((a, b) => a + b, 0)}</small></button>`).join('')}</div>`;
      if (!loc.length) {
        list.innerHTML = (kq.length ? tabs : '') + (kq.length ? `<div class="xs-none"><p class="xs-none-h">Không có kết quả nào khớp với bộ lọc đang chọn.</p><button type="button" class="xs-btn" data-bo-loc>Bỏ mọi bộ lọc</button></div>` : goiYKhong(D, A));
        return;
      }
      list.innerHTML = tabs + `<div class="xsp-items">${loc.slice(0, st.n).map(r => theKetQua(D, r, A, false)).join('')}</div>`
        + (loc.length > st.n ? `<div class="xsp-more"><button type="button" class="xs-btn" data-more><span>Xem thêm</span> <b>${Math.min(15, loc.length - st.n)}</b> <span>kết quả</span></button></div>` : '')
        + `<button type="button" class="xs-ask" data-ask>${ICON('bubble')}<span><span>Hỏi trợ lý AI</span>: “${esc(st.q)}”</span><small>Trợ lý trả lời dựa trên các bài của chuyên trang, kèm bài liên quan</small></button>`;
    };
    $('.xsp-form', root).addEventListener('submit', e => { e.preventDefault(); st.q = inp.value.trim(); st.n = 15; st.cm = st.tg = ''; luuLS(st.q); chay(); });
    root.addEventListener('change', e => { const r = e.target.closest('input[type=radio]'); if (r) { st[r.name] = r.value; st.n = 15; ve(0); } });
    root.addEventListener('click', e => {
      const q = e.target.closest('[data-q]');
      if (q) { e.preventDefault(); st.q = inp.value = q.dataset.q; st.loai = st.cm = st.tg = ''; luuLS(st.q); chay(); scrollTo({ top: 0 }); return; }
      const t = e.target.closest('[data-loai]'); if (t) { st.loai = t.dataset.loai; st.n = 15; ve(0); return; }
      if (e.target.closest('[data-more]')) { st.n += 15; ve(0); return; }
      if (e.target.closest('[data-bo-loc]')) { st.loai = st.cm = st.tg = ''; ve(0); return; }
      if (e.target.closest('[data-ask]')) { hoiAI(st.q, e.target.closest('[data-ask]')); return; }
      if (e.target.closest('[data-q-save]')) luuLS(st.q);
    });
    if (st.q) luuLS(st.q);
    chay();
  }

  window.xbsSearch = { open: mo, close: dong, load: nap, _phanTich: (q) => nap().then(D => phanTich(D, q)), _tim: (q) => nap().then(D => timKiem(D, phanTich(D, q)).map(r => [r.d.l, r.d.t, +r.sc.toFixed(1)])) };
  const p = $('[data-search-page]');
  if (p) trangKetQua(p);
})();
