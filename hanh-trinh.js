/* Xuất bản số Việt Nam – "Hành trình một cuốn sách số" (khung tương tác các công đoạn).
   HTML sinh trong _CONG-CU/dung_trang.py (hàm hanh_trinh_html); dùng ở trang Multimedia và bài
   "Một cuốn sách số đi qua những đâu trước khi đến tay độc giả?".
   Bấm từng công đoạn (hoặc nút Trước/Tiếp, phím mũi tên, Home/End) để xem nội dung.
   Không có JavaScript: hiện toàn bộ nội dung các công đoạn. */
(() => {
  document.querySelectorAll('[data-jr]').forEach(box => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const prev = box.querySelector('.jr-prev');
    const next = box.querySelector('.jr-next');
    if (!tabs.length) return;
    let cur = 0;
    const show = (i, focus) => {
      cur = Math.max(0, Math.min(tabs.length - 1, i));
      tabs.forEach((t, k) => {
        const on = k === cur;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('done', k < cur);
        panels[k].hidden = !on;
      });
      box.style.setProperty('--jr', tabs.length > 1 ? cur / (tabs.length - 1) : 1);
      if (prev) prev.disabled = cur === 0;
      if (next) next.disabled = cur === tabs.length - 1;
      if (focus) tabs[cur].focus();
    };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => show(k));
      t.addEventListener('keydown', e => {
        const buoc = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (buoc) { e.preventDefault(); show(cur + buoc, true); }
        else if (e.key === 'Home') { e.preventDefault(); show(0, true); }
        else if (e.key === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
      });
    });
    if (prev) prev.addEventListener('click', () => show(cur - 1));
    if (next) next.addEventListener('click', () => show(cur + 1));
    box.classList.add('on');
    show(0);
  });
})();
