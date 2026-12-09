/* Xuất bản số Việt Nam – trang Multimedia (yêu cầu 8/12). Chạy sau script.js (dùng $, $$, calm của script.js).
   1. Video chạy nền ở đầu trang: tự phát, tắt tiếng, lặp; có nút tạm dừng/phát; không tự phát khi người xem chọn giảm chuyển động;
      dừng khi cuộn khỏi đầu trang cho nhẹ máy.
   2. Video chính của khối 01: bấm "Xem video" (hoặc bấm vào ảnh) thì thay ảnh bằng khung phát Google Drive ngay tại chỗ. */
(() => {
  const bg = $('[data-bg]'), btn = $('[data-bg-toggle]');
  if (bg && btn) {
    const ICON = { pause: 'M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z', play: 'M8 5v14l11-7z' };
    let userPaused = calm;
    const draw = () => {
      const p = bg.paused, t = p ? 'Phát video nền' : 'Tạm dừng video nền';
      btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p ? ICON.play : ICON.pause}"/></svg>`;
      btn.setAttribute('aria-label', t); btn.title = t;
    };
    bg.addEventListener('play', draw); bg.addEventListener('pause', draw);
    btn.addEventListener('click', () => {
      if (bg.paused) { userPaused = false; bg.play().catch(() => {}); } else { userPaused = true; bg.pause(); }
    });
    if (!userPaused) bg.play().catch(draw);
    draw();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) bg.pause();
        else if (!userPaused) bg.play().catch(() => {});
      })).observe(bg);
    }
  }

  $$('.mmmain').forEach(m => {
    const b = $('.mmplay[data-drive]', m), screen = $('.mmscreen', m);
    if (!b || !screen) return;
    const play = () => {
      if (b.hidden) return;
      const f = document.createElement('iframe');
      f.src = `https://drive.google.com/file/d/${b.dataset.drive}/preview`;
      f.title = b.dataset.title; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
      screen.appendChild(f); b.hidden = true; f.focus();
    };
    b.addEventListener('click', play);
    screen.style.cursor = 'pointer';
    screen.addEventListener('click', play);
  });
})();
