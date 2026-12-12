/* Xuất bản số Việt Nam – trang chủ: DÒNG THỜI GIAN XUẤT BẢN VIỆT NAM (yêu cầu 12/12, theo tệp trang_chủ.docx).
   Chỉ chạy ở trang chủ (cần phần tử #dong-thoi-gian). Không sửa script.js dùng chung.
   Cách thêm ảnh và video: điền đường dẫn vào các trường img, video, doc của từng mốc trong danh sách MOC bên dưới.
   Chưa có ảnh thì khung hiện nền màu kèm số năm; chưa có video hoặc tài liệu thì cửa sổ ghi "sẽ được cập nhật". */
(() => {
  const sec = document.getElementById('dong-thoi-gian');
  if (!sec) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DIR = 'assets/timeline/';

  /* 13 mốc lấy từ docx: y = năm hiển thị, t = tiêu đề, ev = sự kiện, ds = mô tả (có thể để trống nếu docx chỉ có một câu) */
  const MOC = [
    { y: '1945', t: 'Hình thành nền xuất bản cách mạng',
      ev: 'Sau Cách mạng tháng Tám năm 1945, các nhà xuất bản đầu tiên của chính quyền cách mạng lần lượt ra đời.',
      ds: 'Đặt nền móng cho hoạt động xuất bản cách mạng Việt Nam, đưa sách báo trở thành phương tiện phổ biến tri thức, phục vụ kháng chiến và kiến quốc.',
      img: DIR + '1945.jpg', video: '', doc: '' },
    { y: '1952', t: 'Đặt nền móng cho ngành Xuất bản – In – Phát hành',
      ev: 'Ngày 10/10/1952, Chủ tịch Hồ Chí Minh ký Sắc lệnh số 122/SL thành lập Nhà in Quốc gia.',
      ds: 'Đánh dấu bước phát triển quan trọng trong quá trình xây dựng nền móng tổ chức và quản lý ngành Xuất bản – In – Phát hành sách Việt Nam.',
      img: DIR + '1952.jpg', video: '', doc: '' },
    { y: '1957', t: 'Ban hành Sắc luật về quyền tự do xuất bản',
      ev: 'Ngày 18/06/1957, Chủ tịch nước Việt Nam Dân chủ Cộng hòa ban hành Sắc luật số 003/SLT về quyền tự do xuất bản.',
      ds: 'Xác lập những nguyên tắc pháp lý về quyền tự do xuất bản, tạo cơ sở pháp lý cho hoạt động xuất bản trong giai đoạn mới.',
      img: DIR + '1956.jpg', video: '', doc: '' },
    { y: '1959', t: 'Xác định vị trí và nhiệm vụ của ngành Xuất bản – In – Phát hành',
      ev: 'Ngày 23/11/1959, Ban Bí thư ban hành Chỉ thị số 172-CT/TW về vị trí, tính chất và nhiệm vụ của ba ngành xuất bản, in và phát hành.',
      ds: 'Góp phần xác định rõ vai trò, chức năng và nhiệm vụ của từng lĩnh vực, thúc đẩy việc tổ chức hoạt động xuất bản theo hướng thống nhất.',
      img: DIR + '1959.jpg', video: '', doc: '' },
    { y: '1975', t: 'Mở rộng hoạt động xuất bản sau thống nhất đất nước',
      ev: 'Sau ngày 30/04/1975, hoạt động xuất bản, in và phát hành được mở rộng trên phạm vi cả nước.',
      ds: 'Mở ra giai đoạn phát triển mới của ngành xuất bản trong điều kiện đất nước thống nhất, đáp ứng nhu cầu học tập, nghiên cứu và tiếp nhận tri thức của nhân dân.',
      img: DIR + '1975.jpg', video: '', doc: '' },
    { y: '1986', t: 'Bước vào thời kỳ Đổi mới',
      ev: 'Đại hội đại biểu toàn quốc lần thứ VI của Đảng khởi xướng công cuộc Đổi mới đất nước, tạo ra những thay đổi quan trọng về kinh tế, văn hóa và xã hội, tác động đến hoạt động xuất bản.',
      ds: '',
      img: DIR + '1986.jpg', video: '', doc: '' },
    { y: '1993', t: 'Ban hành Luật Xuất bản đầu tiên',
      ev: 'Ngày 07/07/1993, Quốc hội khóa IX thông qua Luật Xuất bản. Luật có hiệu lực từ ngày ban hành, thay thế Sắc luật số 003/SLT năm 1957.',
      ds: 'Đánh dấu bước phát triển quan trọng trong việc xây dựng hệ thống pháp luật chuyên ngành, tạo cơ sở pháp lý cho tổ chức và hoạt động xuất bản tại Việt Nam.',
      img: DIR + '1993.jpg', video: '', doc: '' },
    { y: '2004', t: 'Hoàn thiện hành lang pháp lý cho hoạt động xuất bản',
      ev: 'Ngày 03/12/2004, Quốc hội thông qua Luật Xuất bản số 30/2004/QH11, thay thế Luật Xuất bản năm 1993.',
      ds: 'Luật có hiệu lực từ ngày 01/07/2005.',
      img: DIR + '2004.jpg', video: '', doc: '' },
    { y: '2008', t: 'Sửa đổi, bổ sung Luật Xuất bản',
      ev: 'Ngày 03/06/2008, Quốc hội ban hành Luật số 12/2008/QH12 sửa đổi, bổ sung một số điều của Luật Xuất bản năm 2004.',
      ds: '',
      img: DIR + '2008.jpeg', video: '', doc: '' },
    { y: '2012', t: 'Đưa xuất bản điện tử vào khuôn khổ pháp luật',
      ev: 'Ngày 20/11/2012, Quốc hội thông qua Luật Xuất bản số 19/2012/QH13.',
      ds: 'Luật quy định rõ khái niệm xuất bản điện tử, xuất bản phẩm điện tử và các hoạt động liên quan.',
      img: DIR + '2012.jpg', video: '', doc: '' },
    { y: '2013', t: 'Luật Xuất bản 2012 chính thức có hiệu lực',
      ev: 'Ngày 01/07/2013, Luật Xuất bản số 19/2012/QH13 chính thức có hiệu lực, thay thế Luật Xuất bản năm 2004 và các nội dung sửa đổi năm 2008.',
      ds: '',
      img: DIR + '2013.jpg', video: '', doc: '' },
    { y: '2020', t: 'Chuyển đổi số trở thành định hướng phát triển quốc gia',
      ev: 'Ngày 03/06/2020, Thủ tướng Chính phủ ban hành Quyết định số 749/QĐ-TTg phê duyệt Chương trình Chuyển đổi số quốc gia đến năm 2025, định hướng đến năm 2030.',
      ds: '',
      img: DIR + '2020.jpg', video: '', doc: '' },
    { y: '2024 – nay', short: '2024', t: 'Định hướng đột phá về khoa học, công nghệ và chuyển đổi số',
      ev: 'Ngày 22/12/2024, Bộ Chính trị ban hành Nghị quyết số 57-NQ/TW về đột phá phát triển khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số quốc gia.',
      ds: 'Đặt ra định hướng chiến lược về phát triển công nghệ và chuyển đổi số, tạo thêm động lực để ngành xuất bản đổi mới quy trình sản xuất, quản trị và phân phối nội dung.',
      img: DIR + '2024-nay.jpg', video: '', doc: '' }
  ];

  const NS = 'http://www.w3.org/2000/svg';
  const ic = n => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ic'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<use href="#i-${n}"/>`; return s; };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const short = m => m.short || m.y;

  /* ---------- dựng dòng thời gian ---------- */
  const track = $('[data-tl]', sec), bar = $('[data-tl-bar]', sec), bg = $('.tlbg img', sec);
  const rail = el('div', 'tlrail pre');
  rail.style.setProperty('--n', MOC.length);
  rail.appendChild(el('i', 'tlline'));
  const items = [], pics = [];
  MOC.forEach((m, i) => {
    const li = el('article', `tli ${i % 2 ? 'down' : 'up'} t${i % 3}`);
    li.style.setProperty('--i', i);
    const card = el('button', 'tlcard'); card.type = 'button'; card.dataset.i = i;
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', `${m.y}: ${m.t}. Bấm để xem chi tiết`);
    const pic = el('span', 'tlpic');
    const ghost = el('b', 'tlghost', short(m)); ghost.setAttribute('aria-hidden', 'true');
    const im = el('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = m.img;
    im.addEventListener('load', () => pic.classList.add('has'));
    pic.append(ghost, ic('book'), im);
    const body = el('span', 'tlbody');
    const more = el('span', 'tlmore'); more.setAttribute('aria-hidden', 'true'); more.appendChild(ic('arrow'));
    body.append(el('span', 'tlyear', m.y), el('span', 'tlt', m.t), el('span', 'tle', m.ev), more);
    card.append(pic, body);
    li.append(el('span', 'tldot'), el('span', 'tlstem'), card);
    rail.appendChild(li); items.push(li); pics.push(pic);
    card.addEventListener('click', () => { if (!dragged) openModal(i, card); });
  });
  track.appendChild(rail);

  /* thanh tua: nhãn năm + tay kéo */
  const thumb = el('div', 'tlthumb'); thumb.setAttribute('role', 'slider'); thumb.tabIndex = 0;
  thumb.setAttribute('aria-label', 'Kéo để di chuyển dòng thời gian'); thumb.setAttribute('aria-valuemin', 1); thumb.setAttribute('aria-valuemax', MOC.length);
  const years = MOC.map((m, i) => { const b = el('button', 'tly', short(m)); b.type = 'button'; b.setAttribute('aria-label', `Tới mốc ${m.y}`); b.addEventListener('click', () => goTo(i)); return b; });
  const yrs = el('div', 'tlyears'); yrs.append(...years);
  bar.append(yrs, thumb);

  /* ---------- cuộn, tua, mốc đang xem ---------- */
  let cur = -1, tick = false;
  const maxScroll = () => Math.max(1, track.scrollWidth - track.clientWidth);
  const focusX = () => track.scrollLeft + track.clientWidth * .4;
  const nearest = () => { const fx = focusX(); let b = 0, d = 1e9; items.forEach((it, i) => { const k = Math.abs(it.offsetLeft - fx); if (k < d) { d = k; b = i; } }); return b; };
  const setActive = i => {
    if (i === cur) return;
    if (items[cur]) items[cur].classList.remove('on');
    items[i].classList.add('on'); cur = i;
    years.forEach((y, j) => y.classList.toggle('on', j === i));
    thumb.dataset.y = short(MOC[i]); thumb.setAttribute('aria-valuenow', i + 1); thumb.setAttribute('aria-valuetext', MOC[i].y);
    const p = pics[i], src = $('img', p);
    if (bg) { if (p.classList.contains('has')) { bg.src = src.currentSrc || src.src; bg.classList.add('on'); } else bg.classList.remove('on'); }
  };
  const sync = () => {
    tick = false;
    const bw = bar.clientWidth, w = Math.max(84, bw * track.clientWidth / track.scrollWidth);
    thumb.style.width = w + 'px';
    thumb.style.translate = ((bw - w) * track.scrollLeft / maxScroll()) + 'px 0';
    setActive(nearest());
  };
  const ask = () => { if (!tick) { tick = true; requestAnimationFrame(sync); } };
  track.addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  const goTo = i => {
    i = Math.max(0, Math.min(MOC.length - 1, i));
    track.scrollTo({ left: Math.max(0, Math.min(maxScroll(), items[i].offsetLeft - track.clientWidth * .4)), behavior: calm ? 'auto' : 'smooth' });
  };
  $('[data-tl-prev]', sec).addEventListener('click', () => goTo(cur - 1));
  $('[data-tl-next]', sec).addEventListener('click', () => goTo(cur + 1));
  track.addEventListener('keydown', e => {
    if (e.target !== track) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1); }
    if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    if (e.key === 'End') { e.preventDefault(); goTo(MOC.length - 1); }
  });

  /* kéo dòng thời gian bằng chuột (cảm ứng dùng vuốt ngang có sẵn của trình duyệt) */
  let dragged = false;
  (() => {
    let down = false, sx = 0, sl = 0, id = null;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; dragged = false; sx = e.clientX; sl = track.scrollLeft; id = e.pointerId;
    });
    track.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!dragged && Math.abs(dx) > 6) { dragged = true; track.setPointerCapture(id); track.classList.add('grab'); }
      if (dragged) track.scrollLeft = sl - dx;
    });
    const end = () => { if (!down) return; down = false; track.classList.remove('grab'); setTimeout(() => { dragged = false; }, 0); };
    track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
  })();

  /* kéo tay cầm trên thanh tua */
  (() => {
    let down = false, off = 0;
    const move = e => {
      const r = bar.getBoundingClientRect(), w = thumb.offsetWidth;
      const k = Math.max(0, Math.min(1, (e.clientX - r.left - off) / Math.max(1, r.width - w)));
      track.scrollLeft = k * maxScroll();
    };
    thumb.addEventListener('pointerdown', e => { down = true; off = e.clientX - thumb.getBoundingClientRect().left; thumb.setPointerCapture(e.pointerId); thumb.classList.add('grab'); e.preventDefault(); });
    thumb.addEventListener('pointermove', e => { if (down) move(e); });
    const end = () => { down = false; thumb.classList.remove('grab'); };
    thumb.addEventListener('pointerup', end); thumb.addEventListener('pointercancel', end);
    thumb.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1); }
    });
    bar.addEventListener('pointerdown', e => {   /* bấm vào chỗ trống trên thanh để nhảy tới đó */
      if (e.target.closest('.tlthumb, .tly')) return;
      const r = bar.getBoundingClientRect(), w = thumb.offsetWidth;
      track.scrollTo({ left: Math.max(0, Math.min(1, (e.clientX - r.left - w / 2) / Math.max(1, r.width - w))) * maxScroll(), behavior: calm ? 'auto' : 'smooth' });
    });
  })();

  /* chạy vào khi cuộn tới: các mốc trượt từ phải sang, nảy nhẹ */
  const play = () => { rail.classList.remove('pre'); if (!calm) rail.classList.add('go'); };
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: .18 });
    io.observe(track);
  } else play();
  sync();

  /* ---------- cửa sổ chi tiết ---------- */
  const modal = el('div', 'tlmodal'); modal.hidden = true;
  modal.innerHTML = '<div class="tlback" data-close></div><div class="tlwin" role="dialog" aria-modal="true" aria-labelledby="tlm-t"></div>';
  document.body.appendChild(modal);
  const win = $('.tlwin', modal);
  let opener = null, at = 0;
  const media = m => {
    if (!m.video && !m.doc) return null;
    const box = el('div', 'tlmedia');
    const lab = el('h4', '', 'Video và tài liệu liên quan'); box.appendChild(lab);
    if (m.video) {
      if (/\.(mp4|webm|ogg)(\?|$)/i.test(m.video)) { const v = el('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.src = m.video; box.appendChild(v); }
      else { const f = el('div', 'tlframe'); const ifr = el('iframe'); ifr.src = m.video; ifr.title = `Video: ${m.t}`; ifr.allowFullscreen = true; ifr.loading = 'lazy'; f.appendChild(ifr); box.appendChild(f); }
    }
    if (m.doc) { const a = el('a', 'btn'); a.href = m.doc; a.target = '_blank'; a.rel = 'noopener'; a.append('Mở tài liệu', (() => { const i = el('i'); i.appendChild(ic('arrow')); return i; })()); box.appendChild(a); }
    return box;
  };
  const fill = i => {
    at = i; const m = MOC[i];
    win.replaceChildren();
    const x = el('button', 'tlx'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.dataset.close = ''; x.appendChild(ic('close'));
    const left = el('div', 'tlmpic'); const big = el('b', 'tlghost', short(m)); big.setAttribute('aria-hidden', 'true'); left.append(big, ic('book'));
    if (pics[i].classList.contains('has')) { const im = el('img'); im.alt = `Hình ảnh tư liệu: ${m.t}`; im.src = $('img', pics[i]).src; left.appendChild(im); left.classList.add('has'); }
    const right = el('div', 'tlmtext');
    const h = el('h3', '', m.t); h.id = 'tlm-t';
    right.append(el('p', 'tlmyear', m.y), h);
    const ev = el('div', 'tlsec2'); ev.append(el('h4', '', 'Sự kiện'), el('p', '', m.ev)); right.appendChild(ev);
    if (m.ds) { const d = el('div', 'tlsec2'); d.append(el('h4', '', 'Mô tả'), el('p', '', m.ds)); right.appendChild(d); }
    const md = media(m); if (md) right.appendChild(md);
    const nav = el('div', 'tlmnav');
    const pv = el('button', 'tlpn'); pv.type = 'button'; pv.disabled = i === 0; pv.append(ic('back'), document.createTextNode(i ? short(MOC[i - 1]) : 'Mốc đầu')); pv.addEventListener('click', () => fill(i - 1) || focusFirst());
    const nx = el('button', 'tlpn'); nx.type = 'button'; nx.disabled = i === MOC.length - 1; nx.append(document.createTextNode(i < MOC.length - 1 ? short(MOC[i + 1]) : 'Mốc cuối'), ic('arrow')); nx.addEventListener('click', () => fill(i + 1) || focusFirst());
    nav.append(pv, nx); right.appendChild(nav);
    win.append(x, left, right);
    win.scrollTop = 0; right.scrollTop = 0;
    goTo(i);
  };
  const focusables = () => $$('button:not([disabled]), a[href], video[controls], iframe', win).filter(n => n.offsetParent !== null);
  const focusFirst = () => { const f = $('.tlx', win); if (f) f.focus(); };
  const openModal = (i, from) => {
    opener = from; fill(i); modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => { modal.classList.add('on'); focusFirst(); });
  };
  const closeModal = () => {
    modal.classList.remove('on'); document.documentElement.style.overflow = '';
    const v = $('video', win); if (v) v.pause();
    setTimeout(() => { modal.hidden = true; win.replaceChildren(); }, calm ? 0 : 220);
    if (opener) opener.focus({ preventScroll: true });
  };
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
    else if (e.key === 'ArrowRight' && !e.target.closest('video, iframe') && at < MOC.length - 1) { fill(at + 1); }
    else if (e.key === 'ArrowLeft' && !e.target.closest('video, iframe') && at > 0) { fill(at - 1); }
    else if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();