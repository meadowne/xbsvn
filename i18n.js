/* Xuất bản số Việt Nam – ĐA NGÔN NGỮ (yêu cầu 13/12). Nạp bởi script.js (bấm quả địa cầu, hoặc khi đã chọn ngôn ngữ khác
   tiếng Việt – lưu ở máy người xem, khóa xbs-lang, nên giữ nguyên khi chuyển trang / tải lại).
   Cách dịch (nội dung gốc của web là tiếng Việt, không có trang dịch riêng):
   1. GIAO DIỆN – dịch sẵn: locales/<mã>.json là bảng { "chuỗi tiếng Việt": "bản dịch" } (soạn theo bảng thuật ngữ, sinh bởi
      _CONG-CU/tao_locales.py). Mọi chữ hiển thị, aria-label, title, placeholder trùng nguyên văn một chuỗi trong bảng được
      thay ngay, không cần mạng. Chuỗi có {n} là mẫu cho một số bất kỳ.
   2. NỘI DUNG và phần giao diện còn lại – dịch tự động bằng AI qua hàm máy chủ /api/dich (Groq, khóa nằm trên máy chủ):
      chỉ dịch các đoạn tiếng Việt đang ở gần màn hình (cuộn tới đâu dịch tới đó), từng khối (đoạn văn, tiêu đề, mục danh
      sách…) kèm dấu ⟦n⟧ để giữ liên kết/định dạng. Bản dịch lưu trên máy người xem (localStorage xbs-d1|…) nên lần sau
      không dịch lại. Có thanh báo "Bản dịch tự động bằng AI" + nút xem bản gốc tiếng Việt; trang Pháp lý thêm cảnh báo
      bản dịch chỉ để tham khảo. Hàm dịch lỗi/hết lượt → giữ tiếng Việt và báo rõ.
   3. Giữ nguyên: tên web (logo), tên riêng/thương hiệu (AI được dặn giữ), mã, số; trò chơi canvas, ô nhập liệu.
   4. Tiếng Ả Rập: <html dir="rtl">, CSS trong language.css; bản đồ game, băng chuyền, hoạt cảnh giữ chiều trái → phải.
   Bảng chọn ngôn ngữ: openPicker() – ô tìm ngôn ngữ, tên bản địa, đánh dấu ngôn ngữ đang dùng, phím ↑ ↓ Enter Esc.
   THÊM NGÔN NGỮ: thêm vào _CONG-CU/tao_locales.py (NGON_NGU + cột trong tu-dien/*.txt) và LANGS của api/dich.js. */
(() => {
  if (window.xbsI18n) return;
  const KHOA = 'xbs-lang', KHOA_GOC = 'xbs-xem-goc', KHOA_DEM = 'xbs-d1|';
  const SKIP = 'script,style,noscript,code,pre,svg,textarea,select,input,[translate="no"],.notranslate,.brand b,#intro .name,.i18n-ui,[contenteditable]';
  const INLINE = new Set(['A', 'B', 'STRONG', 'EM', 'I', 'MARK', 'SPAN', 'SMALL', 'CODE', 'SUP', 'SUB', 'ABBR', 'TIME', 'Q', 'CITE', 'U', 'S', 'KBD']);
  const KHOI = new Set(['P', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'FIGCAPTION', 'BLOCKQUOTE', 'TD', 'TH', 'DD', 'DT', 'LABEL', 'LEGEND', 'SUMMARY', 'CAPTION', 'BUTTON', 'A', 'OPTION']);
  const CO_KHOI = 'p,div,ul,ol,li,table,section,article,figure,h1,h2,h3,h4,h5,h6,blockquote,header,footer,nav,aside,form,dl,details,img,video,canvas,iframe';
  const VI = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let LANGS = [], lang = 'vi', info = null, DICT = {}, PAT = [], xemGoc = false, apiHong = false, dangCho = 0, bar = null, pop = null;
  const nap = async () => { if (!LANGS.length) LANGS = (await (await fetch('locales/index.json')).json()).ngon_ngu; return LANGS; };
  try { lang = localStorage.getItem(KHOA) || 'vi'; xemGoc = sessionStorage.getItem(KHOA_GOC) === '1'; } catch (e) { lang = 'vi'; }

  /* ---------------------------------------------------------------- bảng dịch sẵn */
  const tu = s => {
    if (!s) return null;
    if (Object.prototype.hasOwnProperty.call(DICT, s)) return DICT[s];
    for (const p of PAT) { const m = p.re.exec(s); if (m) { let i = 1; return p.ra.replace(/\{n\}/g, () => m[i++]); } }
    return null;
  };
  const t = s => (lang !== 'vi' && !xemGoc && tu(s)) || s;   /* dùng cho chữ do i18n.js tự vẽ (bảng chọn, thanh báo) */

  /* ---------------------------------------------------------------- lưu bản gốc để khôi phục */
  const gocNut = new WeakMap(), daDichNut = new WeakMap(), gocAttr = new WeakMap(), gocKhoi = new WeakMap(), cuaToi = new WeakSet();
  const datNut = (n, s) => { if (!gocNut.has(n)) gocNut.set(n, n.nodeValue); const m = /^(\s*)[\s\S]*?(\s*)$/.exec(n.nodeValue); const v = m[1] + s + m[2]; n.nodeValue = v; daDichNut.set(n, v); };
  const datAttr = (el, a, s) => { const g = gocAttr.get(el) || {}; if (!(a in g)) g[a] = el.getAttribute(a); gocAttr.set(el, g); el.setAttribute(a, s); };

  /* ---------------------------------------------------------------- bộ đệm bản dịch trên máy người xem */
  const bam = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); };
  const docDem = s => { try { return localStorage.getItem(KHOA_DEM + lang + '|' + bam(s)); } catch (e) { return null; } };
  const ghiDem = (s, v) => {
    const k = KHOA_DEM + lang + '|' + bam(s);
    try { localStorage.setItem(k, v); } catch (e) {
      try { Object.keys(localStorage).filter(x => x.startsWith(KHOA_DEM)).slice(0, 400).forEach(x => localStorage.removeItem(x)); localStorage.setItem(k, v); } catch (e2) { /* bỏ qua */ }
    }
  };

  /* ---------------------------------------------------------------- hàng đợi dịch AI */
  const cho = new Map();          /* khóa → mục: { loai: 'khoi'|'nut'|'attr'|'tieude', el, nut, attr, src, ma } */
  const sanSang = new Set();
  let io = null, hen = 0, dangGui = 0;
  const kiemKhoi = el => !el.querySelector(CO_KHOI);
  /* đơn vị dịch của một nút chữ: cả khối (đoạn, tiêu đề, mục…) nếu khối chỉ chứa chữ + thẻ định dạng; không thì riêng nút đó */
  const donVi = n => {
    const p = n.parentElement; if (!p) return null;
    let k = INLINE.has(p.tagName) && p.parentElement && (KHOI.has(p.parentElement.tagName) || p.parentElement.tagName === 'DIV') ? p.parentElement : p;
    if (k !== p && !kiemKhoi(k)) k = p;
    if ((KHOI.has(k.tagName) || INLINE.has(k.tagName) || k.tagName === 'DIV') && kiemKhoi(k) && k.textContent.length < 2500) return k;
    return null;
  };
  /* chuỗi gửi AI: chữ + dấu ⟦i⟧…⟦/i⟧ cho thẻ con (liên kết, đậm…), ⟦i/⟧ cho thẻ không chữ */
  const maHoa = k => {
    let s = '', i = 0;
    k.childNodes.forEach(c => {
      if (c.nodeType === 3) s += c.nodeValue;
      else if (c.nodeType === 1) { i++; s += c.textContent.trim() && INLINE.has(c.tagName) ? `⟦${i}⟧${c.textContent}⟦/${i}⟧` : `⟦${i}/⟧`; }
    });
    return norm(s);
  };
  const apKhoi = (k, dich) => {
    const con = [...k.childNodes].filter(c => c.nodeType === 1);
    const moi = [], dung = new Set();
    const re = /⟦(\d+)\/⟧|⟦(\d+)⟧([\s\S]*?)⟦\/\2⟧/g;
    let last = 0, m;
    while ((m = re.exec(dich))) {
      if (m.index > last) moi.push(document.createTextNode(dich.slice(last, m.index)));
      const i = +(m[1] || m[2]) - 1, el = con[i];
      if (!el || dung.has(i)) return false;
      dung.add(i);
      if (m[1]) moi.push(el);
      else { const c = el.cloneNode(false); c.textContent = m[3]; cuaToi.add(c); moi.push(c); }
      last = re.lastIndex;
    }
    if (last < dich.length) moi.push(document.createTextNode(dich.slice(last)));
    if (/⟦|⟧/.test(dich.replace(re, ''))) return false;
    /* AI bỏ sót dấu của một liên kết → không áp (giữ tiếng Việt còn hơn mất liên kết); bỏ sót biểu tượng → đặt lại chỗ cũ */
    if (con.some((c, i) => !dung.has(i) && (c.tagName === 'A' || (c.querySelector && c.querySelector('a'))))) return false;
    con.forEach((c, i) => { if (!dung.has(i)) { const dau = k.firstChild === c || (k.firstChild && k.firstChild.nodeType === 3 && !k.firstChild.nodeValue.trim() && k.firstChild.nextSibling === c); dau ? moi.unshift(c) : moi.push(c); } });
    if (!gocKhoi.has(k)) gocKhoi.set(k, [...k.childNodes]);
    moi.forEach(n => { if (n.nodeType === 3) cuaToi.add(n); });
    k.replaceChildren(...moi);
    cuaToi.add(k);
    return true;
  };
  const apDung = (muc, dich) => {
    if (!dich) return;
    if (muc.loai === 'khoi') { if (!apKhoi(muc.el, dich) && !/⟦/.test(muc.src)) { if (!gocKhoi.has(muc.el)) gocKhoi.set(muc.el, [...muc.el.childNodes]); muc.el.textContent = dich.replace(/⟦\/?\d+\/?⟧/g, ''); cuaToi.add(muc.el); } }
    else if (muc.loai === 'nut') { if (muc.nut.isConnected) datNut(muc.nut, dich); }
    else if (muc.loai === 'attr') { if (norm(muc.el.getAttribute(muc.attr)) === muc.src) { datAttr(muc.el, muc.attr, dich); (muc.el.__xbsA = muc.el.__xbsA || {})[muc.attr] = dich; } }
    else if (muc.loai === 'tieude') { if (norm(document.title).startsWith(muc.src)) tieuDeDat = document.title = dich + (muc.hau || ''); }
  };
  const daXep = new WeakMap();   /* phần tử/nút → các chuỗi nguồn đã xếp hàng (khỏi xếp trùng) */
  const xepHang = muc => {
    const dem = docDem(muc.src);
    if (dem) { apDung(muc, dem); return; }
    if (apiHong) return;
    const k = muc.el || muc.nut;
    const key = muc.loai === 'attr' ? muc.attr : muc.loai;
    const id = key + '\u0001' + muc.src;
    if (k) { const s = daXep.get(k) || new Set(); if (s.has(id)) return; s.add(id); daXep.set(k, s); }
    const g = cho.get(id) || { src: muc.src, ds: [] }; g.ds.push(muc); cho.set(id, g);
    const theoDoi = muc.loai === 'tieude' ? null : (k.nodeType === 3 ? k.parentElement : k.tagName === 'OPTION' ? k.parentElement : k);
    if (!theoDoi || !io) { sanSang.add(id); henGui(); return; }
    theoDoi.__xbsId = (theoDoi.__xbsId || new Set()).add(id);
    io.observe(theoDoi);
  };
  const henGui = () => { clearTimeout(hen); hen = setTimeout(gui, 160); };
  async function gui() {
    if (apiHong || dangGui >= 2 || !sanSang.size) return;
    const lo = [];
    let dai = 0;
    for (const id of sanSang) { const g = cho.get(id); if (!g) { sanSang.delete(id); continue; } if (lo.length >= 30 || dai + g.src.length > 3500) break; lo.push(id); dai += g.src.length; }
    lo.forEach(id => sanSang.delete(id));
    if (!lo.length) return;
    dangGui++; dangCho += lo.length; veBar();
    try {
      const r = await fetch('/api/dich', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, texts: lo.map(id => cho.get(id).src) }) });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      lo.forEach((id, i) => { const g = cho.get(id); const v = j.texts && j.texts[i]; if (g && v) { ghiDem(g.src, v); g.ds.forEach(m => apDung(m, v)); } cho.delete(id); });
    } catch (e) {
      apiHong = true; lo.forEach(id => cho.delete(id));
    } finally {
      dangGui--; dangCho -= lo.length; veBar();
      if (sanSang.size && !apiHong) henGui();
    }
  }

  /* ---------------------------------------------------------------- duyệt trang */
  const boQua = el => !el || el.closest(SKIP);
  function duyet(goc) {
    if (lang === 'vi' || xemGoc) return;
    const can = new Map();
    const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
    let n;
    const ds = goc.nodeType === 3 ? [goc] : [];
    while ((n = w.nextNode())) ds.push(n);
    for (const nut of ds) {
      const p = nut.parentElement;
      if (cuaToi.has(nut) || boQua(p)) continue;
      if (daDichNut.has(nut) && daDichNut.get(nut) === nut.nodeValue) continue;
      if (daDichNut.has(nut)) { gocNut.set(nut, nut.nodeValue); daDichNut.delete(nut); }   /* web tự đổi chữ → dịch lại */
      const s = norm(nut.nodeValue);
      if (!s || !/\p{L}/u.test(s)) continue;
      const d = tu(s);
      if (d) { datNut(nut, d); continue; }
      if (!VI.test(s)) continue;
      const k = donVi(nut);
      if (k) { if (!can.has(k)) can.set(k, 1); } else xepHang({ loai: 'nut', nut, src: s });
    }
    can.forEach((_, k) => { if (VI.test(k.textContent)) xepHang({ loai: 'khoi', el: k, src: maHoa(k) }); });
    const els = goc.nodeType === 1 ? [goc, ...goc.querySelectorAll('[aria-label],[title],[placeholder],[alt]')] : [];
    for (const el of els) for (const a of ['aria-label', 'title', 'placeholder', 'alt']) {
      if (!el.hasAttribute || !el.hasAttribute(a) || el.closest('.i18n-ui,[translate="no"]')) continue;
      if (el.__xbsA && el.__xbsA[a] === el.getAttribute(a)) continue;   /* chính i18n.js vừa dịch */
      const s = norm(el.getAttribute(a)); if (!s) continue;
      const d = tu(s);
      if (d) { datAttr(el, a, d); (el.__xbsA = el.__xbsA || {})[a] = d; continue; }
      if (a !== 'alt' && VI.test(s) && s.length < 300) xepHang({ loai: 'attr', el, attr: a, src: s });
    }
  }
  /* tiêu đề tab: chỉ dịch phần trước " | " (phần sau là tên web, giữ nguyên) */
  let tieuDeDat = '';
  function dichTieuDe() {
    const s = norm(document.title); if (!s || s === tieuDeDat) return;
    const [dau, ...sau] = s.split(' | '), hau = sau.length ? ' | ' + sau.join(' | ') : '';
    if (!VI.test(dau)) return;
    const d = tu(dau);
    if (d) { tieuDeDat = document.title = d + hau; return; }
    xepHang({ loai: 'tieude', src: dau, hau });
  }

  /* ---------------------------------------------------------------- thanh báo bản dịch */
  const phapLy = () => /^pl-/.test(document.body.dataset.id || '') || /phap-ly\.html$/.test(location.pathname);
  function veBar() {
    if (lang === 'vi') return;
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'i18n-bar i18n-ui'; bar.setAttribute('role', 'status');
      const nav = document.querySelector('.navbar');
      if (nav) nav.insertAdjacentElement('afterend', bar); else document.body.prepend(bar);
    }
    const ten = info ? info.ten : lang;
    bar.innerHTML = `<div class="wrap i18n-bar-in"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-globe"/></svg>
      ${xemGoc ? `<span>${esc(ten)} → Tiếng Việt</span>` : `<span><b>${esc(t('Bản dịch tự động bằng AI'))}</b> · ${esc(ten)}</span>`}
      ${dangCho > 0 && !xemGoc ? `<span class="i18n-dang"><i aria-hidden="true"></i>${esc(t('Đang dịch…'))}</span>` : ''}
      ${apiHong && !xemGoc ? `<span class="i18n-loi">${esc(t('Dịch vụ dịch tạm thời chưa hoạt động. Phần chưa dịch đang hiển thị bản gốc tiếng Việt.'))}</span>` : ''}
      ${phapLy() && !xemGoc ? `<span class="i18n-luat">${esc(t('Bản dịch chỉ để tham khảo; văn bản tiếng Việt mới có giá trị pháp lý.'))}</span>` : ''}
      <button type="button" class="i18n-goc" data-goc>${esc(xemGoc ? t('Xem bản dịch') : t('Xem bản gốc tiếng Việt'))}</button></div>`;
    bar.querySelector('[data-goc]').onclick = () => { try { xemGoc ? sessionStorage.removeItem(KHOA_GOC) : sessionStorage.setItem(KHOA_GOC, '1'); } catch (e) { } location.reload(); };
  }

  /* ---------------------------------------------------------------- nút quả địa cầu + bảng chọn */
  function veNut() {
    document.querySelectorAll('[data-lang]').forEach(b => {
      const c = b.querySelector('.langcode');
      const ma = lang === 'zh-CN' ? '简' : lang === 'zh-TW' ? '繁' : lang.toUpperCase();
      if (c) c.textContent = lang === 'vi' ? '' : ma;
      b.classList.toggle('co-ma', lang !== 'vi');
      b.setAttribute('aria-label', t('Ngôn ngữ') + ': ' + (info ? info.ten : 'Tiếng Việt'));
      b.title = t('Ngôn ngữ');
    });
  }
  async function openPicker(btn) {
    await nap();
    if (pop) { dongPicker(); return; }
    pop = document.createElement('div');
    pop.className = 'lang-pop i18n-ui'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', t('Ngôn ngữ website'));
    const phu = l => lang === 'vi' ? l.vi : l.en;
    pop.innerHTML = `<div class="lang-head"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-globe"/></svg><b>${esc(t('Ngôn ngữ website'))}</b><span>${LANGS.length} ${esc(t('ngôn ngữ'))}</span>
        <button type="button" class="lang-x" aria-label="${esc(t('Đóng'))}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-close"/></svg></button></div>
      <input class="lang-q" type="search" autocomplete="off" placeholder="${esc(lang === 'vi' ? 'Tìm ngôn ngữ / Search language' : t('Tìm ngôn ngữ / Search language'))}" aria-label="${esc(t('Tìm ngôn ngữ / Search language'))}">
      <ul class="lang-list" role="listbox" aria-label="${esc(t('Ngôn ngữ website'))}">${LANGS.map(l => `<li role="option" aria-selected="${l.ma === lang}" tabindex="-1" data-ma="${l.ma}" data-tim="${esc((l.ma + ' ' + l.ten + ' ' + l.vi + ' ' + l.en).toLowerCase())}" lang="${l.ma}" dir="${l.dir}">
        <span class="lang-code">${l.ma.toUpperCase()}</span><span class="lang-name"><b>${esc(l.ten)}</b><small lang="${lang}">${esc(phu(l))}</small></span>${l.ma === lang ? '<svg class="ic lang-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>' : ''}</li>`).join('')}</ul>
      <p class="lang-note">${esc(t('Nội dung gốc của chuyên trang bằng tiếng Việt; tiêu đề và đoạn trích được dịch tự động khi bạn chọn ngôn ngữ khác.'))}</p>`;
    document.body.appendChild(pop);
    const r = btn.getBoundingClientRect();
    if (innerWidth > 640) { pop.style.top = Math.round(r.bottom + 10) + 'px'; pop.style[document.documentElement.dir === 'rtl' ? 'left' : 'right'] = Math.max(12, Math.round(document.documentElement.dir === 'rtl' ? r.left : innerWidth - r.right)) + 'px'; }
    btn.setAttribute('aria-expanded', 'true');
    pop.__btn = btn;
    const q = pop.querySelector('.lang-q'), items = [...pop.querySelectorAll('[data-ma]')];
    const chon = ma => { try { localStorage.setItem(KHOA, ma); sessionStorage.removeItem(KHOA_GOC); } catch (e) { } location.reload(); };
    items.forEach(li => li.addEventListener('click', () => li.dataset.ma === lang ? dongPicker() : chon(li.dataset.ma)));
    q.addEventListener('input', () => { const s = q.value.toLowerCase().trim(); items.forEach(li => { li.hidden = s && !li.dataset.tim.includes(s); }); });
    pop.querySelector('.lang-x').onclick = dongPicker;
    pop.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); dongPicker(); return; }
      const vis = items.filter(li => !li.hidden), i = vis.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (vis[i + 1] || vis[0]).focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? (i === 0 ? q : vis[vis.length - 1]) : vis[i - 1]).focus(); }
      else if (e.key === 'Enter' && document.activeElement.dataset.ma) { e.preventDefault(); document.activeElement.click(); }
      else if (e.key === 'Enter' && document.activeElement === q && vis.length) { e.preventDefault(); vis[0].click(); }
    });
    setTimeout(() => { document.addEventListener('pointerdown', ngoai, true); }, 0);
    (items.find(li => li.dataset.ma === lang) || q).scrollIntoView({ block: 'nearest' });
    q.focus();
  }
  const ngoai = e => { if (pop && !pop.contains(e.target) && !(pop.__btn && pop.__btn.contains(e.target))) dongPicker(); };
  function dongPicker() {
    if (!pop) return;
    document.removeEventListener('pointerdown', ngoai, true);
    const b = pop.__btn; pop.remove(); pop = null;
    if (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); }
  }

  /* ---------------------------------------------------------------- khởi động */
  async function batDau() {
    try { await nap(); } catch (e) { return; }
    info = LANGS.find(l => l.ma === lang) || null;
    if (!info) lang = 'vi';
    if (lang !== 'vi') {
      try { DICT = await (await fetch('locales/' + lang + '.json')).json(); } catch (e) { DICT = {}; }
      PAT = Object.keys(DICT).filter(k => k.includes('{n}')).map(k => ({ re: new RegExp('^' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{n\\\}/g, '(\\d+(?:[.,]\\d+)?)') + '$'), ra: DICT[k] }));
    }
    veNut();
    if (lang === 'vi') return;
    if (xemGoc) { veBar(); return; }
    const h = document.documentElement;
    h.lang = lang; h.dir = info.dir; h.classList.add('i18n-on'); if (info.dir === 'rtl') h.classList.add('i18n-rtl');
    if ('IntersectionObserver' in window) io = new IntersectionObserver(es => {
      es.forEach(e => { if (!e.isIntersecting) return; const s = e.target.__xbsId; if (s) { s.forEach(id => sanSang.add(id)); s.clear(); } io.unobserve(e.target); });
      henGui();
    }, { rootMargin: '700px 0px' });
    veBar();
    duyet(document.body); dichTieuDe(); veNut();
    let cho2 = new Set(), h2 = 0;
    new MutationObserver(ms => {
      ms.forEach(m => {
        if (m.type === 'characterData') { if (!cuaToi.has(m.target) && !(daDichNut.get(m.target) === m.target.nodeValue)) cho2.add(m.target); }
        else if (m.type === 'attributes') { const el = m.target; if (!(el.__xbsA && el.__xbsA[m.attributeName] === el.getAttribute(m.attributeName))) cho2.add(el); }
        else m.addedNodes.forEach(n => { if (!cuaToi.has(n) && !(n.nodeType === 1 && n.closest && n.closest('.i18n-ui'))) cho2.add(n); });
      });
      if (cho2.size) { clearTimeout(h2); h2 = setTimeout(() => { const ds = [...cho2]; cho2 = new Set(); ds.forEach(n => { if (n.isConnected) duyet(n); }); }, 120); }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] });
    const tl = document.querySelector('title');
    if (tl) new MutationObserver(() => { if (norm(document.title) !== tieuDeDat) dichTieuDe(); }).observe(tl, { childList: true });
  }

  window.xbsI18n = { openPicker, get lang() { return lang; }, t, languages: () => nap() };
  batDau();
})();
