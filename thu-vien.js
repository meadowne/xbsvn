/* Xuất bản số Việt Nam – landing "Thư viện tương tác" (yêu cầu 11/12). Chạy sau script.js (dùng toast nếu có).
   Dữ liệu (20 sách, 4 kệ = 4 hệ đọc, 8 câu trắc nghiệm, tâm trạng, 7 ngày) nhúng ở <script id="tv-data"> do dung_trang.py sinh.
   1. XP + hạng của bookverse (Khách tham quan 0 · Độc giả mới 100 · Độc giả văn minh 250 · Đại sứ bản quyền 500), cộng dồn:
      tham quan kệ +10, tác giả +10, bản quyền +20, mở nguồn sách +30, mini quiz bản quyền +50, khám phá đủ 20 cuốn +100,
      trắc nghiệm gu +15, đọc xong 1 cuốn +20, "Thêm tất cả vào Balo" +25 (1 lần), mỗi ngày thử thách +10, đủ 7 ngày +50.
      Mỗi mục chỉ cộng một lần. Lưu localStorage (xbs-tvtt, xbs-tvtt-7ngay); nút "Đặt lại tiến độ" trong Nhiệm vụ.
   2. Bản đồ pixel của bookverse (canvas 320×224): bấm kệ / gáy sách, hoặc bật điều khiển nhân vật (WASD, E), thủ thư + mini quiz.
   3. Danh mục, "Đang xu hướng", hộp chi tiết sách (image7: A−/A+, gợi ý cùng chủ đề, bản quyền & khai thác, link nền tảng).
   4. Trắc nghiệm 8 câu: +1 điểm/trục; ≥5/8 rất rõ; 3–4 và hơn trục nhì ≥2 khá rõ + 1 nhánh phụ; chênh ≤1 → Hệ lai (chọn trục).
   5. Gợi ý theo tâm trạng; 6. Thử thách 7 ngày. */
(() => {
  const dataEl = document.getElementById('tv-data');
  if (!dataEl) return;
  const D = JSON.parse(dataEl.textContent);
  const B = D.sach, SH = D.ke, HE = D.he, CAU = D.cau, TT = D.tt;
  const q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = typeof calm !== 'undefined' ? calm : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FM = { audio: 'Sách nói', ebook: 'Ebook', print: 'Sách in' };
  const PFC = { Fonos: '#ff7a45', Waka: '#2ea8ff', Ebook365: '#7b5cff', 'NXB Trẻ': '#e83f5b', Fahasa: '#e0262d' };
  const verb = b => b.pf === 'Fonos' || (b.pf === 'Waka' && b.fm === 'audio') ? 'Nghe trên ' + b.pf : b.fm === 'ebook' ? 'Đọc trên ' + b.pf : 'Xem sách tại ' + b.pf;
  const ICO = {
    search: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-search"/></svg>',
    'i-search': '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-search"/></svg>',
    'i-heart': '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg>',
    'i-book': '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-book"/></svg>',
    'i-chart': '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chart"/></svg>',
    bag: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l1 12H5zM9 8V6a3 3 0 016 0v2"/></svg>',
    check: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    out: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/></svg>',
    pulse: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>'
  };

  /* ---------------------------------------------------------------- 1. trạng thái, XP, hạng */
  const KEY = 'xbs-tvtt', KEY7 = 'xbs-tvtt-7ngay';
  let S = { d: {}, bag: [], xp: 0, read: [], gu: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  if (!Array.isArray(S.read)) S.read = [];
  S.bag = (S.bag || []).filter(i => B[i]);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const RK = [[0, 'Khách tham quan'], [100, 'Độc giả mới'], [250, 'Độc giả văn minh'], [500, 'Đại sứ bản quyền']];
  const rankOf = xp => { let i = RK.length - 1; while (RK[i][0] > xp) i--; return i; };
  let tt;
  const say = m => {
    if (typeof toast === 'function') toast(m);
    const e = q('#tx'); if (!e) return;
    e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600);
  };
  function hud() {
    const i = rankOf(S.xp), n = RK[i + 1];
    q('#rk').textContent = RK[i][1];
    q('#xp').textContent = S.xp + ' XP' + (n ? ' · còn ' + (n[0] - S.xp) + ' tới “' + n[1] + '”' : ' · hạng cao nhất');
    q('#bar').style.width = (n ? (S.xp - RK[i][0]) / (n[0] - RK[i][0]) * 100 : 100) + '%';
    q('#bagn').textContent = S.bag.length;
  }
  function gain(k, xp, m) {
    if (S.d[k]) return false;
    S.d[k] = 1; const a = rankOf(S.xp); S.xp += xp; const b = rankOf(S.xp);
    say('+' + xp + ' XP · ' + m + (b > a ? ' · Lên hạng “' + RK[b][1] + '”' : ''));
    save(); hud(); return true;
  }
  const cnt = re => Object.keys(S.d).filter(k => re.test(k)).length;

  /* ---------------------------------------------------------------- 2. bản đồ pixel (bookverse) */
  const T = 16, W = 20, H = 14;
  const sol = [...Array(H)].map(() => Array(W).fill(0)), blk = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) sol[j][i] = 1; };
  blk(0, 0, W, 2); blk(0, 0, 1, H); blk(W - 1, 0, 1, H); blk(0, H - 1, W, 1); SH.forEach(s => blk(s.x, s.y, 5, 2)); blk(8, 3, 4, 1); blk(2, 10, 2, 1); blk(15, 10, 2, 1); blk(1, 12, 1, 1); blk(18, 12, 1, 1);
  const cv = q('#cv'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const RR = c => (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x | 0, y | 0, w, h); }, R = RR(g);
  const BC = ['#e85d75', '#f5c542', '#4ecdc4', '#9be34a', '#b79cff', '#ff8f6b', '#5cc4ff'], DEC = ['#7a5c8a', '#4a7a6a', '#8a6a3a', '#5a6a8a', '#8a4a4a'];
  const slot = k => 76 / SH[k].b.length;
  function mkBg() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 224; const r = RR(c.getContext('2d'));
    for (let j = 2; j < H; j++) for (let i = 0; i < W; i++) r(i * T, j * T, T, T, (i + j) % 2 ? '#29265b' : '#332f69');
    r(0, 0, 320, 32, '#211d50'); r(0, 26, 320, 6, '#17143b'); r(0, 31, 320, 1, '#c9ff5266'); r(0, 32, 16, 176, '#211d50'); r(304, 32, 16, 176, '#211d50'); r(0, 208, 320, 16, '#211d50'); r(144, 200, 32, 8, '#2d5a3d');
    [56, 236].forEach(w => { r(w, 5, 28, 17, '#0b1f28'); r(w + 2, 7, 24, 13, '#2a6a78'); r(w + 13, 7, 2, 13, '#0b1f28'); r(w + 2, 12, 24, 2, '#0b1f28'); });
    r(96, 120, 128, 56, '#423171'); r(96, 120, 128, 1, '#c9ff52'); r(96, 175, 128, 1, '#c9ff52'); r(96, 120, 1, 56, '#c9ff52'); r(223, 120, 1, 56, '#c9ff52');
    SH.forEach((s, k) => {
      const X = s.x * T, Y = s.y * T; r(X - 1, Y - 1, 82, 34, '#4a2c18'); r(X, Y, 80, 32, '#6b4226'); r(X + 2, Y + 2, 76, 12, '#2c1a0e'); r(X + 2, Y + 17, 76, 13, '#2c1a0e'); r(X, Y + 14, 80, 3, '#8a5a3b'); r(X, Y + 30, 80, 2, '#8a5a3b');
      for (let i = 0; i < 18; i++) { const h = 6 + ((i * 7 + k) % 5); r(X + 4 + i * 4, Y + 14 - h, 3, h, DEC[(i + k) % 5]); }
    });
    r(128, 48, 64, 16, '#6b4226'); r(128, 48, 64, 6, '#a8734a'); r(134, 42, 4, 6, '#c9ff52'); r(133, 41, 6, 2, '#c9ff52'); r(164, 45, 10, 3, '#e85d75');
    [32, 240].forEach(X => { r(X, 160, 32, 12, '#a8734a'); r(X, 170, 32, 4, '#6b4226'); r(X - 4, 176, 6, 6, '#2fd6c0'); r(X + 30, 176, 6, 6, '#2fd6c0'); r(X + 10, 157, 9, 3, '#ffc94d'); r(X + 20, 157, 6, 3, '#ff8f6b'); });
    [[16, 192], [288, 192]].forEach(([X, Y]) => { r(X + 3, Y + 8, 10, 8, '#8a5a3b'); r(X, Y + 1, 16, 8, '#2f9e44'); r(X + 5, Y - 4, 6, 6, '#c9ff52'); });
    return c;
  }
  const BG = mkBg();
  function spr(X, Y, d, f, p, bob) {
    Y -= bob | 0; R(X - 5, Y - 1, 10, 2, '#0005');
    R(X - 3, Y - 4 + (f == 1 ? -1 : 0), 3, 4, p.p); R(X, Y - 4 + (f == 2 ? -1 : 0), 3, 4, p.p); R(X - 4, Y - 10, 8, 6, p.s); R(X - 5, Y - 9, 1, 4, p.s); R(X + 4, Y - 9, 1, 4, p.s); R(X - 3, Y - 16, 6, 6, p.k); R(X - 3, Y - 17, 6, 3, p.h);
    if (d == 1) R(X - 3, Y - 15, 6, 5, p.h);
    else if (d == 0) { R(X - 2, Y - 13, 1, 1, '#111'); R(X + 1, Y - 13, 1, 1, '#111'); if (p.g) R(X - 3, Y - 14, 6, 1, '#111'); }
    else { R(X + (d == 2 ? -3 : 1), Y - 13, 1, 1, '#111'); R(X + (d == 2 ? 1 : -4), Y - 16, 3, 5, p.h); }
  }
  const PL = { s: '#c9ff52', p: '#15323d', k: '#f2c9a0', h: '#2b1b12' }, NP = { s: '#ff86e0', p: '#6b4226', k: '#f2c9a0', h: '#7a4b2b', g: 1 };
  const P = { x: 152, y: 146, d: 0 }, K = { l: 0, r: 0, u: 0, d: 0 };
  let tg = null, run = 0, vis = 1, mo = 0, t0 = 0, an = 0;
  const hit = (x, y) => [[-4, -5], [4, -5], [-4, 0], [4, 0]].some(([a, b]) => sol[Math.floor((y + b) / T)]?.[Math.floor((x + a) / T)] !== 0);
  function move(dt) {
    const dx = K.r - K.l, dy = K.d - K.u; an = (dx || dy) ? an + dt * 8 : 0; if (!(dx || dy)) return;
    const v = 54 * dt / ((dx && dy) ? 1.414 : 1);
    if (dx && !hit(P.x + dx * v, P.y)) P.x += dx * v; if (dy && !hit(P.x, P.y + dy * v)) P.y += dy * v;
    P.d = dx ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
  }
  function target() {
    let best = null, bd = 99;
    SH.forEach((s, k) => { const w = slot(k); s.b.forEach((id, i) => { const bx = s.x * T + 2 + w * (i + .5), fy = (s.y + 2) * T; if (P.y > fy && P.y < fy + 26) { const d = Math.abs(P.x - bx); if (d <= w / 2 + 1 && d < bd) { bd = d; best = { t: 'b', id }; } } }); });
    if (!best && Math.abs(P.x - 160) <= 44 && P.y > 64 && P.y < 92) best = { t: 'n' };
    if (!best) [[48, 168], [256, 168]].forEach(([x, y]) => { if (Math.hypot(P.x - x, P.y - y) < 34) best = { t: 'c' }; });
    SH.forEach((s, k) => { if (P.x > s.x * T - 10 && P.x < (s.x + 5) * T + 10 && P.y > s.y * T && P.y < (s.y + 2) * T + 30) gain('v' + k, 10, 'Tham quan kệ ' + (k + 1)); });
    tg = best; const pr = q('#pr'); if (!best) { pr.hidden = true; return; } pr.hidden = false; const kb = '<kbd>E</kbd>';
    pr.innerHTML = best.t == 'b' ? `${kb}Xem sách <em>${esc(B[best.id].t.length > 34 ? B[best.id].t.slice(0, 32) + '…' : B[best.id].t)}</em>` : best.t == 'n' ? kb + 'Nói chuyện với thủ thư' : kb + 'Góc đọc: mở balo';
  }
  function draw() {
    g.drawImage(BG, 0, 0);
    SH.forEach((s, k) => {
      const w = slot(k);
      s.b.forEach((id, i) => {
        const X = s.x * T + 2 + i * w, bw = Math.max(8, w - 2), h = [10, 12, 9, 11, 12, 10][i % 6], on = tg && tg.t == 'b' && tg.id == id, Y = s.y * T + 30 - (on ? 2 : 0), c = BC[(id * 3 + k) % 7];
        R(X, Y - h, bw, h, c); R(X, Y - h, 2, h, '#0003'); R(X + 3, Y - h + 2, bw - 5, 1, '#fff7'); R(X + 3, Y - h + 4, bw - 5, 1, S.d['o' + id] ? '#fffb' : '#fff3');
        if (S.bag.includes(id)) R(X + bw / 2 - 1, Y - h - 3, 3, 2, '#c9ff52');
        if (on) { R(X - 1, Y - h - 1, bw + 2, 1, '#fff'); R(X - 1, Y - h - 1, 1, h + 1, '#fff'); R(X + bw, Y - h - 1, 1, h + 1, '#fff'); const a = Math.sin(t0 * 6) * 1.5; R(X + bw / 2 - 3, Y - h - 9 + a, 6, 1, '#fff'); R(X + bw / 2 - 2, Y - h - 8 + a, 4, 1, '#fff'); R(X + bw / 2 - 1, Y - h - 7 + a, 2, 1, '#fff'); }
      });
    });
    spr(160, 46, 0, 0, NP, Math.sin(t0 * 2) > .6 ? 1 : 0);
    if (tg && tg.t == 'n') { R(158, 22 + Math.sin(t0 * 6), 4, 5, '#c9ff52'); R(158, 29, 4, 2, '#c9ff52'); }
    spr(P.x, P.y, P.d, an ? (Math.floor(an) % 2 ? 1 : 2) : 0, PL);
  }
  let last = 0;
  function loop(t) { requestAnimationFrame(loop); const dt = Math.min((t - last) / 1000, .05); last = t; if (vis && !reduce) t0 += dt; if (run && vis && !mo) { move(dt); target(); } if (vis) draw(); }

  /* ---------------------------------------------------------------- 3. cửa sổ */
  const M = q('#md'), MC = M.firstElementChild;
  let cur = 0, mver = 0, opener = null, fs = 16;
  try { fs = +localStorage.getItem(KEY + '-fs') || 16; } catch (e) {}
  const clr = () => { K.l = K.r = K.u = K.d = 0; };
  function show(h, c, wide) {
    mver++; if (M.hidden) opener = document.activeElement;
    MC.className = 'mc' + (wide ? ' wide' : ''); MC.style.setProperty('--sc', c || '#c9ff52');
    MC.innerHTML = '<button type="button" class="x" aria-label="Đóng">×</button>' + h;
    M.hidden = false; mo = 1; clr(); MC.scrollTop = 0; q('.x', MC).focus();
  }
  function hide() { mver++; M.hidden = true; mo = 0; if (opener && opener.focus) opener.focus({ preventScroll: true }); }
  const shelfOf = id => SH[B[id].k];
  const cover = (b, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${b.cv}" alt="" width="${b.cw}" height="${b.ch}" loading="lazy" decoding="async">`;
  const BD = { pd: 'Đã hết thời hạn bảo hộ quyền tài sản', pr: 'Còn trong thời hạn bảo hộ', tr: 'Tác phẩm dịch – còn bảo hộ' };
  const CP = b => b.s == 'pd'
    ? `Tác giả mất năm ${b.dy}, đã hơn 50 năm nên quyền tài sản đối với nguyên tác hết thời hạn bảo hộ (Điều 27 Luật Sở hữu trí tuệ). Tên tác giả và sự toàn vẹn tác phẩm vẫn phải được tôn trọng; bản in, bản ghi âm hiện nay có thể có quyền liên quan riêng của đơn vị phát hành.`
    : b.s == 'tr' ? 'Tác phẩm dịch: nguyên tác và bản dịch tiếng Việt đều có quyền riêng của tác giả, dịch giả và đơn vị nắm bản quyền. Website chỉ giới thiệu và dẫn tới nguồn phát hành chính thức, không đăng lại nội dung.'
      : 'Website chỉ giới thiệu thông tin và dẫn tới nguồn phát hành chính thức, không đăng lại nội dung sách.';
  const dn = (x, id, xp) => S.d[x + id] ? '✓' : '+' + xp + ' XP';
  function book(id) {
    const b = B[id], k = b.k, s = SH[k]; cur = id;
    gain('v' + k, 10, 'Khám phá kệ ' + (k + 1));
    if (!S.d['o' + id]) { S.d['o' + id] = 1; save(); if (cnt(/^o\d+$/) == B.length) gain('all', 100, 'Khám phá đủ ' + B.length + ' đầu sách'); }
    const read = S.read.includes(id), inBag = S.bag.includes(id);
    const sug = s.b.filter(x => x != id).slice(0, 3);
    show(`<div class="bk-top"><p class="bk-crumb">Khám phá / <b>Chi tiết sách</b></p><span class="bk-pf" style="--c:${PFC[b.pf] || '#7b5cff'}"><i></i>${esc(b.pf)}</span></div>
<div class="bk">
  <div class="bk-l">${cover(b, 'bk-cov')}<div><span class="bk-fm">${FM[b.fm]}</span><small>Bản quyền thuộc ${esc(b.p)}${b.pf !== b.p ? ' · Phát hành trên ' + esc(b.pf) : ''}</small></div></div>
  <div class="bk-m"><h3>${esc(b.t)}</h3><p class="bk-au">${esc(b.a)}</p><span class="bk-shelf" style="--c:${s.c}">Kệ 0${k + 1} · ${esc(s.n)}</span>
    <div class="bk-read"><div class="bk-read-h"><button type="button" data-fs="-1" aria-label="Giảm cỡ chữ">A−</button><button type="button" data-fs="1" aria-label="Tăng cỡ chữ">A+</button><span>Giới thiệu</span></div><p class="bk-text" id="bkText" style="font-size:${fs}px">${esc(b.gt)}</p></div>
    <div class="bk-ex" id="ex" aria-live="polite"></div>
    <h4>Gợi ý cùng chủ đề</h4><div class="bk-sug">${sug.map(x => `<button type="button" data-b="${x}">${cover(B[x])}<span>${esc(B[x].t)}<small>${esc(B[x].a)} · ${FM[B[x].fm]}</small></span></button>`).join('')}</div>
  </div>
  <div class="bk-r">
    <button type="button" class="bk-b p1${inBag ? ' on' : ''}" data-a="bag">${ICO.bag}${inBag ? 'Đã lưu trong balo' : 'Lưu vào balo'}</button>
    <button type="button" class="bk-b p2${read ? ' on' : ''}" data-a="read">${ICO.check}${read ? 'Đã đọc xong' : 'Đánh dấu đọc xong'} <small>${dn('r', id, 20)}</small></button>
    <a class="bk-b" data-a="s" href="${esc(b.l)}" target="_blank" rel="noopener">${ICO.out}${esc(verb(b))} <small>${dn('s', id, 30)}</small></a>
    <div class="ma"><button type="button" data-a="a">Về tác giả <small>${dn('a', id, 10)}</small></button><button type="button" data-a="c">Bản quyền <small>${dn('c', id, 20)}</small></button></div>
    <div class="bk-cp"><h5>Bản quyền &amp; khai thác</h5><dl><dt>Nhà xuất bản</dt><dd>${esc(b.p)}</dd><dt>Nền tảng có sách</dt><dd>${esc(b.pf)} (${FM[b.fm].toLowerCase()})</dd></dl></div>
  </div>
</div>`, s.c, true);
    renderCatalog();
  }
  MC.addEventListener('click', e => {
    const f = e.target.closest('[data-fs]');
    if (f) { fs = Math.min(24, Math.max(13, fs + 2 * +f.dataset.fs)); const t = q('#bkText'); if (t) t.style.fontSize = fs + 'px'; try { localStorage.setItem(KEY + '-fs', fs); } catch (er) {} return; }
    const a = e.target.closest('[data-a]');
    if (a) {
      const b = B[cur], x = a.dataset.a, sm = a.querySelector('small'), ex = q('#ex');
      if (x == 'a') { ex.textContent = b.ay; gain('a' + cur, 10, 'Tìm hiểu tác giả'); sm.textContent = '✓'; }
      if (x == 'c') { ex.innerHTML = `<b>${BD[b.s]}.</b> ${esc(CP(b))}`; gain('c' + cur, 20, 'Kiểm tra bản quyền'); sm.textContent = '✓'; }
      if (x == 's') { gain('s' + cur, 30, 'Mở nguồn sách chính thức'); if (sm) sm.textContent = '✓'; }
      if (x == 'read') {
        const i = S.read.indexOf(cur); i < 0 ? S.read.push(cur) : S.read.splice(i, 1);
        if (i < 0) gain('r' + cur, 20, 'Đọc xong “' + (b.t.length > 28 ? b.t.slice(0, 26) + '…' : b.t) + '”'); else say('Đã bỏ đánh dấu đọc xong');
        save(); a.classList.toggle('on', i < 0); a.innerHTML = `${ICO.check}${i < 0 ? 'Đã đọc xong' : 'Đánh dấu đọc xong'} <small>${dn('r', cur, 20)}</small>`;
      }
      if (x == 'bag') { const i = S.bag.indexOf(cur); i < 0 ? S.bag.push(cur) : S.bag.splice(i, 1); save(); hud(); say(i < 0 ? 'Đã thêm vào balo' : 'Đã bỏ khỏi balo'); a.classList.toggle('on', i < 0); a.innerHTML = ICO.bag + (i < 0 ? 'Đã lưu trong balo' : 'Lưu vào balo'); renderCatalog(); }
      return;
    }
    const bk = e.target.closest('[data-b]'); if (bk) book(+bk.dataset.b);
  });
  const grid = ids => `<div class="gl">${ids.map(i => `<button type="button" data-b="${i}" style="--c:${shelfOf(i).c}">${cover(B[i])}<span>${esc(B[i].t)}<small>${esc(B[i].a)}</small></span></button>`).join('')}</div>`;
  const bag = h => show(`<div class="mh">${h || 'Balo của bạn'}</div>${S.bag.length ? grid(S.bag) : '<p>Balo đang trống. Chọn sách từ danh mục hoặc bấm vào kệ rồi chọn “Lưu vào balo”.</p>'}<p class="mnote">Bấm vào một cuốn để mở lại thông tin.</p>`);
  const list = () => show('<div class="mh">Danh sách ' + B.length + ' đầu sách</div>' + SH.map((s, k) => `<h4>Kệ 0${k + 1} – ${esc(s.n)}</h4>` + grid(s.b)).join(''));
  function mis() {
    const n = cnt(/^o\d+$/), d7 = cnt(/^d\d$/);
    const r = [['Tham quan các kệ sách', cnt(/^v\d$/) + '/4 · +10 XP/kệ'], ['Mở thông tin sách', n + '/' + B.length], ['Tìm hiểu tác giả', cnt(/^a\d+$/) + '/' + B.length + ' · +10 XP'],
      ['Kiểm tra bản quyền', cnt(/^c\d+$/) + '/' + B.length + ' · +20 XP'], ['Mở nguồn sách chính thức', cnt(/^s\d+$/) + '/' + B.length + ' · +30 XP'],
      ['Đánh dấu đọc xong', cnt(/^r\d+$/) + '/' + B.length + ' · +20 XP'], ['Trắc nghiệm gu đọc', (S.d.gu ? 'Đã hoàn thành' : 'Chưa làm') + ' · +15 XP'],
      ['Thêm tất cả gợi ý vào Balo', (S.d.bagall ? 'Đã nhận' : 'Chưa') + ' · +25 XP'], ['Thử thách 7 ngày', d7 + '/7 · +10 XP/ngày, đủ 7 ngày +50'],
      ['Mini quiz bản quyền', (S.d.q ? 'Đã hoàn thành' : 'Chưa làm') + ' · +50 XP'], ['Khám phá đủ ' + B.length + ' đầu sách', (S.d.all ? 'Hoàn thành' : n + '/' + B.length) + ' · +100 XP']];
    show('<div class="mh">Nhiệm vụ &amp; hạng</div><div class="ms">' + r.map(x => `<span>${x[0]}</span><b>${x[1]}</b>`).join('') + `</div><p class="mnote">Hạng: Độc giả mới (100 XP) · Độc giả văn minh (250 XP) · Đại sứ bản quyền (500 XP). Mỗi nhiệm vụ nhận điểm một lần cho mỗi cuốn sách. Tiến độ lưu trên trình duyệt này.</p><div class="ma"><button type="button" data-reset>Đặt lại tiến độ</button></div>`);
  }
  const Q = [['Theo Điều 27 Luật Sở hữu trí tuệ, quyền tài sản với tác phẩm văn học thường được bảo hộ đến khi nào?', ['Hết 10 năm sau khi xuất bản', 'Hết 50 năm tiếp theo năm tác giả qua đời', 'Mãi mãi, không bao giờ hết hạn'], 1],
    ['Muốn đọc trọn vẹn một cuốn sách còn bản quyền, cách phù hợp nhất là gì?', ['Chép lại toàn văn đăng lên web', 'Tải bản scan trên diễn đàn', 'Mua, mượn hoặc đọc qua nền tảng, nhà xuất bản chính thức'], 2],
    ['Khi nguyên tác đã hết hạn bảo hộ quyền tài sản, điều gì vẫn cần giữ?', ['Ghi đúng tên tác giả và giữ toàn vẹn tác phẩm', 'Không cần giữ gì nữa', 'Phải xin phép trả nhuận bút mãi mãi'], 0],
    ['Vì sao website về xuất bản số không đăng sách lậu?', ['Vì tệp sách lậu quá nặng', 'Vi phạm quyền tác giả, gây thiệt hại cho tác giả và nhà xuất bản', 'Vì không ai muốn đọc'], 1]];
  function talk() { show(`<div class="mh">Thủ thư</div><p><b>“Chào bạn!”</b> Thư viện giới thiệu sách và dẫn bạn tới nguồn đọc chính thức, không đăng lại nội dung còn bản quyền. Bạn muốn thử sức với ${Q.length} câu hỏi về bản quyền không?</p><div class="ma"><button type="button" data-q="0" class="pri">Làm mini quiz ${S.d.q ? '(đã nhận XP)' : '(+50 XP)'}</button></div>`); }
  function quiz(i, sc) { const x = Q[i]; show(`<div class="mh">Mini quiz bản quyền · ${i + 1}/${Q.length}</div><p><b>${x[0]}</b></p>` + x[1].map((o, j) => `<button type="button" class="qo" data-o="${j}">${o}</button>`).join('')); MC.dataset.i = i; MC.dataset.sc = sc; }
  MC.addEventListener('click', e => {
    if (e.target.closest('[data-reset]')) {
      if (!confirm('Đặt lại toàn bộ XP, balo, sách đã đọc và thử thách 7 ngày trên trình duyệt này?')) return;
      S = { d: {}, bag: [], xp: 0, read: [], gu: null }; save(); try { localStorage.removeItem(KEY7); } catch (er) {}
      days7 = Array(7).fill(false); drawDays(); hud(); renderCatalog(); drawRes(); drawMood(); hide(); say('Đã đặt lại tiến độ'); return;
    }
    if (e.target.closest('[data-q]')) { quiz(0, 0); return; }
    const o = e.target.closest('[data-o]'); if (!o || o.disabled) return;
    const i = +MC.dataset.i, sc = +MC.dataset.sc, ok = +o.dataset.o == Q[i][2];
    qa('.qo', MC).forEach((b, j) => { b.disabled = true; if (j == Q[i][2]) b.classList.add('ok'); }); if (!ok) o.classList.add('no');
    const v = mver;
    setTimeout(() => {
      if (v !== mver) return;
      if (i + 1 < Q.length) quiz(i + 1, sc + ok);
      else { const f = sc + ok; if (f >= 3) gain('q', 50, 'Hoàn thành mini quiz bản quyền'); show(`<div class="mh">Kết quả</div><p><b>Bạn đúng ${f}/${Q.length} câu.</b> ${f >= 3 ? 'Chúc mừng, bạn đã nắm những điều cơ bản về bản quyền!' : 'Hãy xem phần “Bản quyền” trong từng cuốn sách rồi thử lại nhé.'}</p><div class="ma"><button type="button" data-q="0">Làm lại</button></div>`); }
    }, 900);
  });
  function act() { if (mo || !run || !tg) return; if (tg.t == 'b') book(tg.id); else if (tg.t == 'n') talk(); else bag('Góc đọc – sách trong balo'); }
  M.addEventListener('click', e => { if (e.target == M || e.target.closest('.x')) hide(); });
  const km = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  addEventListener('keydown', e => {
    if (e.key == 'Escape' && !M.hidden) { hide(); return; }
    if (!run || !vis || document.activeElement !== cv || mo) return;
    if (km[e.key]) { K[km[e.key]] = 1; e.preventDefault(); } else if (e.key == 'e' || e.key == 'E' || e.key == ' ') { act(); e.preventDefault(); } else if (e.key == 'b' || e.key == 'B') bag();
  });
  addEventListener('keyup', e => { if (km[e.key]) K[km[e.key]] = 0; }); addEventListener('blur', clr); cv.addEventListener('blur', clr);
  qa('#pad [data-k]').forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); K[k] = 1; }; ['pointerup', 'pointerleave', 'pointercancel'].forEach(v => b.addEventListener(v, () => K[k] = 0)); });
  q('#act').onclick = act; q('#bBag').onclick = () => bag(); q('#bMis').onclick = mis; q('#bList').onclick = list; q('#bAll').onclick = list;
  q('#bFull').onclick = () => { const a = q('#tvApp'); try { document.fullscreenElement ? document.exitFullscreen() : a.requestFullscreen(); } catch (e) {} };

  /* danh mục */
  let selected = -1;
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  function renderCatalog() {
    const qs = norm(q('#search').value.trim());
    const ids = B.filter(b => (selected === -1 || b.k === selected) && (!qs || norm(b.t + ' ' + b.a + ' ' + b.p + ' ' + b.pf).includes(qs)));
    q('#catTitle').textContent = (selected < 0 ? 'Tất cả sách' : 'Kệ 0' + (selected + 1) + ' – ' + SH[selected].n) + ' · ' + ids.length + ' cuốn';
    qa('#tabs button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.k === selected));
    qa('.xl-maplabel').forEach(x => x.setAttribute('aria-pressed', +x.dataset.shelf === selected));
    q('#items').innerHTML = ids.length ? ids.map(b => `<button type="button" class="xl-item" data-open="${b.id}">${cover(b)}<span class="xl-item-text"><b>${esc(b.t)}</b><small>${esc(b.a)} · ${FM[b.fm]} · ${esc(b.pf)}${S.bag.includes(b.id) ? ' · ✓ Trong balo' : ''}${S.read.includes(b.id) ? ' · ✓ Đã đọc' : ''}</small></span><span class="xl-item-arrow" aria-hidden="true">›</span></button>`).join('') : '<p class="xl-empty">Không tìm thấy sách. Thử từ khóa khác.</p>';
  }
  function selectShelf(k, clear = true) { selected = k; if (clear) q('#search').value = ''; if (k >= 0) gain('v' + k, 10, 'Khám phá kệ ' + (k + 1)); renderCatalog(); q('#items').scrollTop = 0; }
  q('#tabs').innerHTML = [-1, ...SH.map((_, k) => k)].map(k => `<button type="button" data-k="${k}" aria-pressed="false">${k < 0 ? 'Tất cả' : 'Kệ 0' + (k + 1)}</button>`).join('');
  q('#tabs').onclick = e => { const b = e.target.closest('[data-k]'); if (b) selectShelf(+b.dataset.k); };
  q('#search').addEventListener('input', () => { selected = -1; renderCatalog(); });
  q('#items').onclick = e => { const b = e.target.closest('[data-open]'); if (b) book(+b.dataset.open); };
  SH.forEach((s, k) => {
    const x = (s.x * T + 40) / 320 * 100, y = s.y * T / 224 * 100;
    for (const type of ['label', 'hot']) {
      const b = document.createElement('button'); b.type = 'button';
      b.className = type === 'label' ? 'xl-maplabel' : 'xl-hot';
      b.style.cssText = `left:${x}%;top:${type === 'label' ? y - 1 : (s.y * T + 34) / 224 * 100}%;--sc:${s.c}`;
      b.textContent = type === 'label' ? '0' + (k + 1) + ' · ' + s.s : 'Xem ' + s.b.length + ' sách';
      b.setAttribute('aria-label', 'Xem kệ 0' + (k + 1) + ' – ' + s.n);
      if (type === 'label') { b.dataset.shelf = k; b.setAttribute('aria-pressed', 'false'); }
      b.onclick = () => { selectShelf(k); if (matchMedia('(max-width:900px)').matches) q('#catTitle').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); };
      q('#stage').append(b);
    }
  });
  q('#npc').onclick = talk;
  q('#go').onclick = () => {
    run = run ? 0 : 1; clr(); q('#go').setAttribute('aria-pressed', !!run); q('#go').textContent = run ? '■ Dừng điều khiển' : '▶ Điều khiển nhân vật';
    q('#controls').classList.toggle('xl-playing', !!run);
    if (run) { cv.focus({ preventScroll: true }); say('WASD hoặc phím mũi tên để di chuyển · E để tương tác'); } else { q('#pr').hidden = true; tg = null; }
  };
  cv.addEventListener('click', e => {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 320 / r.width, y = (e.clientY - r.top) * 224 / r.height;
    for (let k = 0; k < SH.length; k++) { const s = SH[k], X = s.x * T, Y = s.y * T; if (x >= X && x < X + 80 && y >= Y && y <= Y + 32) { selectShelf(k); if (y >= Y + 17) book(s.b[Math.max(0, Math.min(s.b.length - 1, Math.floor((x - X - 2) / slot(k))))]); return; } }
    if (x >= 128 && x <= 192 && y >= 32 && y <= 64) { talk(); return; }
    if (run) cv.focus({ preventScroll: true });
  });
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 320 / r.width, y = (e.clientY - r.top) * 224 / r.height; cv.style.cursor = SH.some(s => x >= s.x * T && x < s.x * T + 80 && y >= s.y * T && y <= s.y * T + 32) || (x >= 128 && x <= 192 && y >= 32 && y <= 64) ? 'pointer' : 'default'; });

  /* "Đang xu hướng" */
  q('#tvTrend').innerHTML = D.xh.map(i => { const b = B[i]; return `<button type="button" class="tvt" data-open="${i}">${cover(b)}<span><b>${esc(b.t)}</b><small>${esc(b.a)}</small><span class="tvt-f"><span class="fmchip ${b.fm}">${FM[b.fm]}</span><span class="tvt-go">${b.fm === 'audio' ? 'Nghe thử' : 'Xem nhanh'}</span></span></span></button>`; }).join('');
  q('#tvTrend').onclick = e => { const b = e.target.closest('[data-open]'); if (b) book(+b.dataset.open); };

  /* ---------------------------------------------------------------- 4. trắc nghiệm hệ đọc */
  const LET = ['A', 'B', 'C', 'D'];
  let step = 0, ans = Array(CAU.length).fill(-1), done = false, pick = null;
  const box = q('#tvqBox'), res = q('#tvqRes');
  function score() { const sc = [0, 0, 0, 0]; ans.forEach(a => { if (a >= 0) sc[a]++; }); return sc; }
  function verdict() {
    const sc = score(), top = Math.max(...sc), n = ans.filter(a => a >= 0).length;
    if (!n) return null;
    const ord = sc.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const near = ord.filter(([v]) => top - v <= 1).map(([, i]) => i);
    if (top >= 5) return { kind: 'ro', main: ord[0][1], sc };
    if (top - ord[1][0] >= 2) return { kind: 'kha', main: ord[0][1], sub: ord[1][0] > 0 ? ord[1][1] : null, sc };
    return { kind: 'lai', main: ord[0][1], near, sc };
  }
  function drawQ() {
    const c = CAU[step];
    q('#tvqN').textContent = `Câu ${step + 1} / ${CAU.length}`;
    q('#tvqBar').style.width = ((ans.filter(a => a >= 0).length) / CAU.length * 100) + '%';
    box.innerHTML = `<p class="tvq-q">${esc(c.q)}</p><div class="tvq-opts" role="radiogroup" aria-label="Chọn một đáp án">${c.o.map((o, i) => `<button type="button" class="tvq-o" role="radio" aria-checked="${ans[step] === i}" data-qa="${i}" style="--c:${SH[i].c}"><span><b>${LET[i]}.</b>${esc(o)}</span>${ICO[HE[i].ic]}</button>`).join('')}</div>`;
    q('#tvqPrev').disabled = step === 0;
    const last = step === CAU.length - 1;
    q('#tvqNext').disabled = ans[step] < 0;
    q('#tvqNext').textContent = last ? (done ? 'Xem lại kết quả ✓' : 'Hoàn thành · +15 XP') : 'Câu tiếp theo →';
  }
  function drawRes() {
    const v = verdict();
    if (!v) { res.innerHTML = `<h3>${ICO.pulse}Gu đọc của bạn (dự đoán tạm thời)</h3><p class="tvres-empty">Trả lời câu hỏi bên cạnh: sau mỗi câu, khung này dự đoán hệ đọc của bạn, gợi ý định dạng, nền tảng phù hợp và 3 cuốn sách trên kệ tương ứng.</p>`; return; }
    const main = v.kind === 'lai' && pick !== null && v.near.includes(pick) ? pick : v.main;
    const h = HE[main], s = SH[main];
    const pfs = [...new Set(s.b.map(i => B[i].pf))];
    const books = s.b.filter(i => !S.read.includes(i)).concat(s.b.filter(i => S.read.includes(i))).slice(0, 3);
    const answered = ans.filter(a => a >= 0).length;
    const clar = v.kind === 'ro' ? 'Gu rất rõ nét' : v.kind === 'kha' ? 'Gu khá rõ' + (v.sub !== null ? ' · nhánh phụ: ' + SH[v.sub].n : '') : 'Hệ độc giả lai';
    const laiTxt = v.kind === 'lai' ? `<p>Bạn linh hoạt giữa ${v.near.map(i => '<b>' + esc(SH[i].n) + '</b>').join(' × ')}. Chọn một trục chính để áp dụng lên kệ sách:</p><div class="tvpick">${v.near.map(i => `<button type="button" data-pick="${i}" aria-pressed="${i === main}" style="--c:${SH[i].c}">${esc(SH[i].n)}</button>`).join('')}</div>` : `<p>${esc(h.cd)}</p>`;
    res.innerHTML = `<h3>${ICO.pulse}Gu đọc của bạn ${done ? '' : '(dự đoán tạm thời · ' + answered + '/' + CAU.length + ' câu)'}</h3>
<span class="tvclar${v.kind === 'lai' ? ' lai' : ''}">${esc(clar)}</span><br>
<span class="tvhe" style="--c:${s.c}">${ICO[h.ic]}${esc(v.kind === 'lai' ? 'Hệ Độc giả Lai' : h.n)}</span>
${laiTxt}
<div class="tvscore">${HE.map((x, i) => `<div style="--c:${SH[i].c}"><span>${esc(SH[i].n.split(' – ')[0])}</span><i><b style="width:${v.sc[i] / CAU.length * 100}%"></b></i><em>${v.sc[i]}</em></div>`).join('')}</div>
<div class="tvres-sec"><h4>Thể loại trọng tâm</h4><span class="big">${esc(h.tl)}</span></div>
<div class="tvres-sec"><h4>Định dạng khuyến nghị</h4><span class="big">${h.dd.join(' &amp; ')}</span><div class="tvpills">${h.dd.map(d => `<span class="tvpill">${d}</span>`).join('')}</div></div>
<div class="tvres-sec"><h4>Nền tảng phù hợp nhất</h4><div class="tvpills">${pfs.map(p => `<span class="tvpill"><i style="width:9px;height:9px;border-radius:3px;background:${PFC[p] || '#7b5cff'}"></i>${esc(p)}</span>`).join('')}</div></div>
<div class="tvres-sec"><h4>3 sách gợi ý trên kệ 0${main + 1}</h4><div class="tvres-books">${books.map(i => `<button type="button" data-open="${i}">${cover(B[i])}${esc(B[i].t)}<small>${FM[B[i].fm]} · ${esc(B[i].pf)}</small></button>`).join('')}</div></div>
<button type="button" class="tvbtn tvapply" data-apply="${main}" ${done ? '' : 'disabled title="Hoàn thành 8 câu để áp dụng"'}>Áp dụng gu này lên kệ sách →${S.d.gu ? '' : '<em>+15 XP</em>'}</button>
<button type="button" class="tvlink tvres-redo" data-redo>Làm lại trắc nghiệm</button>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-qa]'); if (!b) return;
    ans[step] = +b.dataset.qa; pick = null; drawQ(); drawRes();
    q(`[data-qa="${ans[step]}"]`, box).focus();
  });
  box.addEventListener('keydown', e => {
    const b = e.target.closest('[data-qa]'); if (!b) return;
    const i = +b.dataset.qa, k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (k) { e.preventDefault(); const n = (i + k + 4) % 4; ans[step] = n; drawQ(); drawRes(); q(`[data-qa="${n}"]`, box).focus(); }
  });
  q('#tvqPrev').onclick = () => { if (step > 0) { step--; drawQ(); } };
  q('#tvqNext').onclick = () => {
    if (ans[step] < 0) return;
    if (step < CAU.length - 1) { step++; drawQ(); q('.tvq-o', box).focus(); return; }
    done = true; gain('gu', 15, 'Hoàn thành trắc nghiệm gu đọc'); drawQ(); drawRes();
    if (matchMedia('(max-width:900px)').matches) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  res.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { book(+o.dataset.open); return; }
    const p = e.target.closest('[data-pick]'); if (p) { pick = +p.dataset.pick; drawRes(); return; }
    if (e.target.closest('[data-redo]')) { step = 0; ans = Array(CAU.length).fill(-1); done = false; pick = null; drawQ(); drawRes(); q('#he-doc').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    const a = e.target.closest('[data-apply]');
    if (a && !a.disabled) {
      const k = +a.dataset.apply; S.gu = k; save(); selectShelf(k); drawMood(); drawRes();
      say('Đã áp dụng gu “' + SH[k].n + '” lên kệ sách');
      q('#thu-vien').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  });

  /* ---------------------------------------------------------------- 5. gợi ý theo tâm trạng */
  let mood = TT[0].k;
  const inMood = k => B.filter(b => b.md.includes(k)).map(b => b.id);
  const mbook = i => { const b = B[i]; return `<div class="tvmb">${cover(b)}<div><b>${esc(b.t)}</b><small>${esc(b.a)}</small><div class="tvmb-f"><span class="fmchip ${b.fm}">${FM[b.fm]}</span><span class="tvpill">${esc(b.pf)}</span><button type="button" data-open="${i}">Xem trên kệ</button></div></div></div>`; };
  let moodIds = [];
  function drawMood() {
    const gu = Number.isInteger(S.gu) ? S.gu : null;
    q('#tvGu').innerHTML = gu !== null ? `${ICO.search}Khớp gu trắc nghiệm: ${esc(SH[gu].n)}` : `${ICO.search}Chưa có gu đọc · <a class="tvlink" href="#he-doc">làm trắc nghiệm</a>`;
    q('#tvGuReset').hidden = gu === null;
    const best = gu === null ? null : TT.map(t => [inMood(t.k).filter(i => B[i].k === gu).length, t.k]).sort((a, b) => b[0] - a[0])[0];
    q('#tvMoods').innerHTML = TT.map(t => { const n = inMood(t.k).length; return `<button type="button" class="tvmc" role="radio" aria-checked="${t.k === mood}" data-mood="${t.k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${t.ic}"/></svg><b>${esc(t.t)}</b><span>${esc(t.d)}</span><small>${best && best[0] > 0 && best[1] === t.k ? 'Được khuyên dùng cho bạn · ' : ''}${n} đầu sách</small></button>`; }).join('');
    const ids = inMood(mood), t = TT.find(x => x.k === mood);
    let r1 = gu !== null ? ids.filter(i => B[i].k === gu) : [];
    if (gu !== null && !r1.length) r1 = SH[gu].b.slice();
    r1 = r1.slice(0, 3);
    const r2 = ids.filter(i => !r1.includes(i)).slice(0, 3);
    q('#tvMh1').textContent = gu !== null ? 'Phù hợp nhất với hệ của bạn · ' + SH[gu].n : 'Phù hợp nhất với hệ của bạn';
    q('#tvMr1').innerHTML = r1.length ? r1.map(mbook).join('') : '<p class="tvmood-empty">Làm trắc nghiệm “Bạn thuộc hệ đọc nào?” để nhận gợi ý theo gu của bạn.</p>';
    q('#tvMh2').textContent = 'Đang nổi bật trong ngữ cảnh này · ' + t.t;
    q('#tvMr2').innerHTML = r2.length ? r2.map(mbook).join('') : '<p class="tvmood-empty">Các sách của ngữ cảnh này đã có ở hàng trên.</p>';
    moodIds = [...r1, ...r2];
    q('#tvMn').textContent = 'Đã chọn ' + moodIds.length + ' đầu sách phù hợp với tâm trạng của bạn';
    q('#tvAddAll').lastChild.textContent = S.d.bagall ? 'Thêm tất cả vào Balo' : 'Thêm tất cả vào Balo (+25 XP)';
  }
  q('#tvMoods').addEventListener('click', e => { const b = e.target.closest('[data-mood]'); if (b) { mood = b.dataset.mood; drawMood(); q(`[data-mood="${mood}"]`).focus(); } });
  q('#tvMoods').addEventListener('keydown', e => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault();
    const i = TT.findIndex(x => x.k === mood); mood = TT[(i + k + TT.length) % TT.length].k; drawMood(); q(`[data-mood="${mood}"]`).focus();
  });
  q('#tam-trang').addEventListener('click', e => { const o = e.target.closest('.tvmood-list [data-open]'); if (o) { const i = +o.dataset.open; selectShelf(B[i].k); book(i); } });
  q('#tvGuReset').onclick = () => { S.gu = null; save(); drawMood(); say('Đã đặt lại gu đọc'); };
  q('#tvAddAll').onclick = () => {
    let n = 0; moodIds.forEach(i => { if (!S.bag.includes(i)) { S.bag.push(i); n++; } }); save(); hud(); renderCatalog();
    if (!gain('bagall', 25, 'Thêm ' + moodIds.length + ' sách gợi ý vào balo')) say(n ? 'Đã thêm ' + n + ' sách vào balo' : 'Các sách này đã có trong balo');
    drawMood();
  };

  /* ---------------------------------------------------------------- 6. thử thách 7 ngày */
  let days7 = Array(7).fill(false);
  try { const v = JSON.parse(localStorage.getItem(KEY7) || 'null'); if (Array.isArray(v) && v.length === 7) days7 = v.map(Boolean); } catch (e) {}
  const RING = 2 * Math.PI * 52;
  function drawDays() {
    q('#tvDays').innerHTML = D.ngay.map((t, i) => `<li class="tvday"><label><input type="checkbox" data-day="${i}" ${days7[i] ? 'checked' : ''}><span class="bx" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span><span class="dl">NGÀY 0${i + 1}</span><b>${esc(t)}</b><em>${S.d['d' + i] ? '✓ +10 XP' : '+10 XP'}</em></label></li>`).join('');
    const n = days7.filter(Boolean).length;
    q('#tvCount').textContent = n + '/7'; q('#tvPct').textContent = 'Tiến độ ' + Math.round(n / 7 * 100) + '%';
    q('#tvRing').style.strokeDashoffset = RING * (1 - n / 7);
    q('#tvCongrats').textContent = n === 7 ? '✦ Chúc mừng! Bạn đã hoàn thành thử thách 7 ngày cùng sách.' : n ? 'Còn ' + (7 - n) + ' ngày nữa để nhận thưởng +50 XP.' : '';
    try { localStorage.setItem(KEY7, JSON.stringify(days7)); } catch (e) {}
  }
  q('#tvDays').addEventListener('change', e => {
    const b = e.target.closest('[data-day]'); if (!b) return; const i = +b.dataset.day;
    days7[i] = b.checked;
    if (b.checked) gain('d' + i, 10, 'Thử thách ngày ' + (i + 1));
    if (days7.every(Boolean)) gain('ch7', 50, 'Hoàn thành thử thách 7 ngày');
    drawDays(); q(`[data-day="${i}"]`).focus();
  });
  q('#tvReset').onclick = () => { days7 = Array(7).fill(false); drawDays(); say('Đã đặt lại thử thách (XP đã nhận được giữ nguyên)'); };

  /* khởi động */
  renderCatalog(); drawQ(); drawRes(); drawMood(); drawDays(); hud();
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting ? 1 : 0; }, { threshold: .05 }).observe(q('#tvApp'));
  requestAnimationFrame(loop);

  /* 13/12: mở thẳng một cuốn từ kết quả tìm kiếm của web – đường dẫn thu-vien-tuong-tac.html#sach-<mã sách> */
  const moTheoDuongDan = () => {
    const m = /^#sach-(.+)$/.exec(location.hash);
    const i = m ? B.findIndex(b => b.ma === decodeURIComponent(m[1])) : -1;
    if (i < 0) return;
    q('#thu-vien').scrollIntoView({ block: 'start' });
    book(i);
  };
  addEventListener('hashchange', moTheoDuongDan);
  moTheoDuongDan();
})();
