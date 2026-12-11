/* Xuất bản số Việt Nam – chuyên mục Mạng lưới liên kết (thiết kế lại 11/12). Chạy sau script.js (dùng $, $$, calm).
   Thẻ bài đã dựng sẵn trong HTML (dung_trang.py); tệp này chỉ lo:
   1. Nút lọc "Tin bài tiêu biểu": ẩn/hiện thẻ theo data-sets (1 thẻ hồng + các thẻ thường).
   2. Chip lọc theo hashtag (Tổng quan).
   3. Trượt tin nổi bật #01…#06 (Nhà xuất bản – Nền tảng): mũi tên, phím ← →, vuốt.
   4. Video đoạn trích tự chạy khi cuộn tới (tắt tiếng, lặp; không tự chạy khi máy bật giảm chuyển động),
      nút "Xem video đầy đủ" mở khung Google Drive tại chỗ.
   5. Hiện dần các tiểu mục trên trang chính khi cuộn tới. */
(() => {
  const reduce = typeof calm !== 'undefined' ? calm : matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. nút lọc Tin bài tiêu biểu */
  $$('[data-sets]').forEach(grid => {
    const sets = JSON.parse(grid.dataset.sets);
    const box = grid.closest('section');
    const btns = $$('[data-set]', box);
    const apply = k => {
      const s = sets[k]; if (!s) return;
      $$('.lkc', grid).forEach(c => { const i = s.n.indexOf(c.dataset.id); c.hidden = i < 0; c.style.order = i < 0 ? '' : i; });
      $$('.lkpink', grid).forEach(c => { c.hidden = c.dataset.id !== s.p; });
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.set === k));
    };
    btns.forEach(b => b.addEventListener('click', () => apply(b.dataset.set)));
  });

  /* 2. chip lọc theo hashtag */
  $$('[data-tagfilter]').forEach(bar => {
    const sec = bar.closest('section'), cards = $$('[data-tags]', sec), empty = $('.lkempty', sec);
    $$('button', bar).forEach(b => b.addEventListener('click', () => {
      const t = b.dataset.tag;
      let n = 0;
      cards.forEach(c => { const on = !t || c.dataset.tags.split('|').includes(t); c.hidden = !on; if (on) n++; });
      $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === b));
      if (empty) empty.hidden = n > 0;
    }));
  });

  /* 4. video đoạn trích + mở video đầy đủ */
  const vids = $$('video[data-auto]');
  const play = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  if ('IntersectionObserver' in window && vids.length) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !reduce && !v.closest('[hidden]')) play(v); else v.pause();
    }), { threshold: .35 });
    vids.forEach(v => io.observe(v));
  }
  $$('[data-drive]').forEach(b => b.addEventListener('click', () => {
    const m = b.closest('[data-video]'); if (!m) return;
    const f = document.createElement('iframe');
    f.src = `https://drive.google.com/file/d/${b.dataset.drive}/preview`;
    f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Video';
    m.replaceChildren(f); f.focus();
  }));

  /* 3. trượt tin nổi bật */
  $$('[data-lkslides]').forEach(box => {
    const slides = $$('[data-slide]', box), out = $('.lknt-count', box);
    let k = 0;
    const go = d => {
      const old = slides[k];
      k = (k + d + slides.length) % slides.length;
      old.hidden = true; old.classList.remove('on');
      $$('video', old).forEach(v => v.pause());
      const s = slides[k]; s.hidden = false; s.classList.add('on');
      $$('video[data-auto]', s).forEach(v => { if (!reduce) play(v); });
      if (out) out.textContent = `${k + 1} / ${slides.length}`;
    };
    $$('[data-step]', box).forEach(b => b.addEventListener('click', () => go(+b.dataset.step)));
    box.addEventListener('keydown', e => {
      if (e.target.closest('input,textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    let x0 = null;
    box.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
    box.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); });
  });

  /* thanh chuyển tiểu mục: đưa mục đang xem vào giữa khi thanh phải cuộn ngang (điện thoại) */
  const cur = $('.lkbar [aria-current]'), ol = cur && cur.closest('ol');
  if (ol && ol.scrollWidth > ol.clientWidth) ol.scrollLeft = cur.offsetLeft - (ol.clientWidth - cur.offsetWidth) / 2;

  /* 5. hiện dần khi cuộn tới */
  const rv = $$('[data-reveal]');
  if (rv.length && !reduce && 'IntersectionObserver' in window) {
    document.body.classList.add('lkjs');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    rv.forEach(x => io.observe(x));
  }
})();
