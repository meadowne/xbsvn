/* Xuất bản số Việt Nam – trang Multimedia (làm lại theo yêu cầu 9/12). Chạy sau script.js (dùng $, $$, calm, toast).
   1. Video nền trong khung ON AIR: tự phát, tắt tiếng, lặp; nút tạm dừng/phát; không tự phát khi máy bật giảm chuyển động.
   2. Băng chuyền (PICK UP, NEW): vuốt/cuộn ngang, nút trước/sau, chấm; thẻ ở giữa được làm nổi.
   3. Nút ▶ trên thẻ video: phát ngay tại chỗ (khung Google Drive, hoặc đoạn trích mp4 của web).
   4. Photo story: xem toàn màn hình kiểu "story" – ảnh tự chuyển sau 5 giây, chạm/bấm hai bên hoặc phím ← → để lướt,
      Esc để đóng, rê chuột hoặc giữ ngón tay để dừng.
   5. Mini quiz: 7 câu, chọn đáp án là biết đúng/sai kèm giải thích và bài nguồn; cuối cùng chấm điểm, lưu điểm cao nhất.
   6. (13/12) Khối giới thiệu Thư viện tương tác: chữ và ảnh xem trước hiện dần khi cuộn tới (bỏ qua khi giảm chuyển động). */
(() => {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

  /* 6. hiện dần khối Thư viện tương tác */
  const lib = $('.mxlib');
  if (lib && !calm && 'IntersectionObserver' in window) {
    lib.classList.add('rv');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { lib.classList.add('in'); io.disconnect(); } }), { threshold: .18 });
    io.observe(lib);
  }

  /* 1. video nền */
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
    btn.addEventListener('click', () => { if (bg.paused) { userPaused = false; bg.play().catch(() => {}); } else { userPaused = true; bg.pause(); } });
    if (!userPaused) bg.play().catch(draw);
    draw();
    if ('IntersectionObserver' in window)
      new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) bg.pause(); else if (!userPaused) bg.play().catch(() => {}); })).observe(bg);
  }

  /* 2. băng chuyền */
  $$('[data-car]').forEach(car => {
    const track = $('.mxtrack', car), items = [...track.children], dots = $('.mxdots', car);
    let cur = 0;
    const center = () => {
      const r = track.getBoundingClientRect(), mid = r.left + r.width / 2;
      let best = 0, d = Infinity;
      items.forEach((it, i) => { const b = it.getBoundingClientRect(), x = Math.abs(b.left + b.width / 2 - mid); if (x < d) { d = x; best = i; } });
      return best;
    };
    const mark = i => {
      cur = i;
      items.forEach((it, j) => it.classList.toggle('on', j === i));
      [...dots.children].forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
    };
    const go = i => {
      i = Math.max(0, Math.min(items.length - 1, i));
      const it = items[i], r = track.getBoundingClientRect(), b = it.getBoundingClientRect();
      track.scrollBy({ left: b.left + b.width / 2 - (r.left + r.width / 2), behavior: calm ? 'auto' : 'smooth' });
      mark(i);
    };
    items.forEach((it, i) => {
      const d = el('button'); d.type = 'button'; d.setAttribute('aria-label', `Tới mục ${i + 1}`); d.addEventListener('click', () => go(i)); dots.appendChild(d);
    });
    $$('[data-step]', car).forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.step)));
    let t = 0;
    track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => mark(center()), 90); }, { passive: true });
    track.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } });
    requestAnimationFrame(() => mark(center()));
    addEventListener('resize', () => mark(center()));
  });

  /* 3. phát video tại chỗ */
  $$('.mxplay').forEach(b => b.addEventListener('click', () => {
    const shot = b.closest('.mxshot'), title = b.getAttribute('aria-label');
    let m;
    if (b.dataset.drive) {
      m = el('iframe'); m.src = `https://drive.google.com/file/d/${b.dataset.drive}/preview`; m.title = title; m.allow = 'autoplay; fullscreen'; m.allowFullscreen = true;
    } else {
      m = el('video'); m.src = b.dataset.src; m.controls = true; m.autoplay = true; m.playsInline = true; m.loop = true; m.muted = true; m.setAttribute('aria-label', title);
    }
    $$('img', shot).forEach(i => i.remove());
    b.replaceWith(m); m.focus && m.focus();
  }));

  /* 4. photo story (yêu cầu 11/12): ảnh co giãn gần kín màn hình (không cắt, nền là chính ảnh làm mờ); tự chuyển 5 giây,
        thanh tiến độ chạy theo; mũi tên / phím ← → / vuốt chuyển ngay và đếm lại từ đầu; rê chuột lên ảnh (hoặc giữ ngón tay,
        hoặc nút ❚❚) để tạm dừng; tới ảnh cuối của câu chuyện thì dừng lại và hiện nút "Đọc bài đầy đủ". */
  const dlg = $('.mxviewer'), dataEl = $('#mx-stories-data');
  if (dlg && dataEl) {
    const STORIES = JSON.parse(dataEl.textContent), WAIT = 5000;
    const bar = $('.mxvbar', dlg), stage = $('.mxvstage', dlg), img = $('img', stage), cap = $('.mxvcap', dlg), bgv = $('.mxvbg', dlg);
    const title = $('.mxvtitle', dlg), count = $('.mxvcount', dlg), more = $('.mxvmore', dlg), pbtn = $('.mxvplay', dlg);
    const nextBtn = $('.mxvnav.next', dlg), prevBtn = $('.mxvnav.prev', dlg);
    let s = 0, k = 0, timer = 0, hover = false, paused = calm, opener = null;
    const isLast = () => k === STORIES[s].photos.length - 1;
    const fit = () => {   // phóng ảnh vừa khung (kể cả ảnh nhỏ hơn khung), giữ nguyên tỉ lệ
      const p = STORIES[s].photos[k], W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      const r = Math.min(W / p.w, H / p.h);
      img.style.width = Math.floor(p.w * r) + 'px'; img.style.height = Math.floor(p.h * r) + 'px';
    };
    const stop = () => { clearTimeout(timer); timer = 0; };
    const held = () => paused || hover;
    const state = () => {
      dlg.classList.toggle('hold', held());
      const t = paused ? 'Tiếp tục tự chạy' : 'Tạm dừng tự chạy';
      pbtn.setAttribute('aria-pressed', paused); pbtn.setAttribute('aria-label', t); pbtn.classList.toggle('on', paused);
    };
    const done = () => { timer = 0; if (isLast()) dlg.classList.add('end'); else { k++; show(); } };
    const left = () => {   // thời gian còn lại của ảnh đang xem, đọc từ thanh tiến độ
      const i = $('.mxvbar span.run i', dlg); if (!i || calm) return WAIT;
      return Math.max(300, WAIT * (1 - i.getBoundingClientRect().width / i.parentElement.getBoundingClientRect().width));
    };
    const resume = () => { state(); stop(); if (!held() && !dlg.classList.contains('end')) timer = setTimeout(done, left()); };
    const show = () => {
      const st = STORIES[s], p = st.photos[k];
      $('.mxvhead .mxtag', dlg).textContent = `Photo story · ${st.label}`;
      title.textContent = st.title; title.href = st.href; more.href = st.href;
      count.textContent = `${k + 1}/${st.photos.length}`;
      img.src = p.src; img.alt = p.cap || st.title; fit();
      bgv.style.backgroundImage = `url("${p.src}")`;
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      cap.textContent = p.cap || '';
      dlg.classList.remove('end'); dlg.classList.toggle('last', isLast());
      nextBtn.disabled = isLast() && s === STORIES.length - 1; prevBtn.disabled = k === 0 && s === 0;
      bar.replaceChildren(...st.photos.map((_, j) => { const x = el('span', j < k ? 'done' : j === k ? 'run' : ''); x.style.setProperty('--t', WAIT + 'ms'); x.appendChild(el('i')); return x; }));
      stop(); state(); if (!held()) timer = setTimeout(done, WAIT);
    };
    const next = () => { if (!isLast()) k++; else if (s < STORIES.length - 1) { s++; k = 0; } else return; show(); };
    const prev = () => { if (k > 0) k--; else if (s > 0) { s--; k = STORIES[s].photos.length - 1; } else return; show(); };
    const open = (i, from) => { s = i; k = 0; opener = from; hover = false; dlg.showModal(); show(); requestAnimationFrame(fit); };
    const close = () => { stop(); if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', () => { stop(); if (opener) opener.focus(); });
    $$('[data-story]').forEach(b => b.addEventListener('click', () => open(+b.dataset.story, b)));
    nextBtn.addEventListener('click', next);
    prevBtn.addEventListener('click', prev);
    $('.mxvx', dlg).addEventListener('click', close);
    pbtn.addEventListener('click', () => { paused = !paused; resume(); });
    addEventListener('resize', () => { if (dlg.open) fit(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    });
    img.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; state(); stop(); } });
    img.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hover = false; resume(); } });
    let x0 = null, t0 = 0;
    stage.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; x0 = e.clientX; t0 = Date.now(); hover = true; state(); stop(); });
    stage.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0, quick = Date.now() - t0 < 300; x0 = null; hover = false;
      if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
      else if (quick) (e.clientX < innerWidth / 2 ? prev : next)();
      else resume();
    });
    stage.addEventListener('pointercancel', () => { x0 = null; hover = false; resume(); });
  }

  /* 5. mini quiz */
  const qBox = $('[data-quiz]'), qData = $('#mx-quiz-data');
  if (qBox && qData) {
    const Q = JSON.parse(qData.textContent), KEY = 'xbs-quiz-best';
    let i = 0, score = 0;
    const best = () => { try { return +(localStorage.getItem(KEY) || 0); } catch (e) { return 0; } };
    const confetti = () => {
      if (calm) return;
      const c = el('div', 'mxconf'); c.setAttribute('aria-hidden', 'true');
      const colors = ['#c8ff4d', '#ff86e0', '#3b30ff', '#8f6bff', '#7fff00'];
      for (let n = 0; n < 60; n++) {
        const p = el('i'); p.style.setProperty('--x', Math.random() * 100 + '%'); p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
        p.style.setProperty('--d', Math.random() * .5 + 's'); p.style.setProperty('--c', colors[n % colors.length]); c.appendChild(p);
      }
      qBox.appendChild(c); setTimeout(() => c.remove(), 2600);
    };
    const end = () => {
      const old = best(); if (score > old) { try { localStorage.setItem(KEY, String(score)); } catch (e) {} }
      const msg = score === Q.length ? 'Xuất sắc! Bạn nắm rất chắc xuất bản số.' : score >= Q.length * .6 ? 'Rất tốt! Đọc thêm vài bài là bạn thành chuyên gia.' : 'Khởi đầu ổn! Các bài viết trên chuyên trang sẽ giúp bạn hiểu thêm.';
      const box = el('div', 'mxqend');
      const sc = el('p', 'mxqscore', String(score)); sc.appendChild(el('small', '', ` / ${Q.length}`));
      const again = el('button', 'btn'); again.type = 'button'; again.append(document.createTextNode('Chơi lại')); again.appendChild(el('i')).innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-arrow"/></svg>';
      again.addEventListener('click', () => { i = 0; score = 0; ask(); });
      box.append(el('span', 'mxtag', 'Kết quả'), sc, el('p', '', msg), el('p', 'src', `Điểm cao nhất của bạn trên máy này: ${Math.max(old, score)} / ${Q.length}`), again);
      qBox.replaceChildren(box);
      if (score >= Q.length * .6) confetti();
      again.focus();
    };
    const ask = () => {
      const q = Q[i];
      const top = el('div', 'mxqtop'); const pb = el('span', 'mxqbar'); const fill = el('i'); fill.style.width = (i / Q.length * 100) + '%'; pb.appendChild(fill);
      top.append(el('span', '', `Câu ${i + 1} / ${Q.length}`), pb, el('span', '', `Điểm: ${score}`));
      const h = el('h3', 'mxqq', q.q); h.tabIndex = -1;
      const opts = el('div', 'mxqopts');
      const ex = el('div', 'mxqex'); ex.hidden = true;
      const nx = el('button', 'btn mxqnext'); nx.type = 'button'; nx.hidden = true;
      nx.textContent = i < Q.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả';
      nx.appendChild(el('i')).innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-arrow"/></svg>';
      nx.addEventListener('click', () => { i++; i < Q.length ? ask() : end(); });
      q.o.forEach((t, j) => {
        const b = el('button', 'mxqopt'); b.type = 'button'; b.append(el('b', '', 'ABCD'[j]), el('span', '', t));
        b.addEventListener('click', () => {
          const right = j === q.a; if (right) score++;
          [...opts.children].forEach((x, n) => { x.disabled = true; if (n === q.a) x.classList.add('ok'); });
          if (!right) b.classList.add('no');
          ex.replaceChildren(el('b', '', right ? 'Chính xác! ' : 'Chưa đúng. '), document.createTextNode(q.e + ' '));
          const a = el('a', '', 'Đọc bài: ' + q.t); a.href = q.href; ex.appendChild(a);
          ex.hidden = false; nx.hidden = false; nx.focus();
          $('.mxqtop span:last-child', qBox).textContent = `Điểm: ${score}`;
        });
        opts.appendChild(b);
      });
      qBox.replaceChildren(top, h, opts, ex, nx);
      if (i > 0) h.focus();
    };
    ask();
  }
})();
