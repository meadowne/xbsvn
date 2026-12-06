/* Xuất bản số Việt Nam – tương tác chung. Mỗi đoạn chỉ chạy khi trang có phần tử tương ứng. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Thông báo ngắn cuối màn hình */
let toastTimer;
function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('on'), 3200);
}
/* Nút chờ bổ sung: tìm kiếm, ngôn ngữ, mạng xã hội, Chatbox AI */
$$('[data-soon]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toast(b.dataset.soon); }));

/* Logo nền tảng: có tệp thì thay biểu tượng, chưa có thì giữ biểu tượng */
$$('.plat .art img').forEach(img => {
  const ok = () => { img.hidden = false; img.parentElement.classList.add('has-logo'); };
  img.addEventListener('load', ok);
  img.addEventListener('error', () => { img.hidden = true; });
  if (img.complete && img.naturalWidth) ok();
});

/* Nút nổi: chỉ hiện sau khi cuộn qua khối video / đầu trang; có nút về đầu trang */
const fab = $('#fab');
if (fab) {
  const gate = $('.hero .reel') || $('.band') || $('.hero');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tick = false;
  const sync = () => {
    tick = false;
    const on = gate ? gate.getBoundingClientRect().bottom < 0 : scrollY > 400;
    fab.classList.toggle('on', on);
    fab.inert = !on;
  };
  const ask = () => { if (!tick) { tick = true; requestAnimationFrame(sync); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  sync();
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
}

/* Sao chép đường dẫn trang đang xem */
function copyByHand(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) {}
  area.remove();
  return ok;
}
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const link = location.href;
  let ok = false;
  try { await navigator.clipboard.writeText(link); ok = true; } catch (e) { ok = copyByHand(link); }
  toast(ok ? 'Đã sao chép đường dẫn' : 'Chưa sao chép được. Đường dẫn: ' + link);
}));

/* Thanh điều hướng: nhớ chiều cao để cuộn tới mục không bị che, đưa mục đang mở vào tầm nhìn */
const navbar = $('.navbar');
const sizeHead = () => document.documentElement.style.setProperty('--head', navbar.offsetHeight + 'px');
sizeHead();
addEventListener('resize', sizeHead);
const current = $('.navrow nav [aria-current=page]');
if (current) {
  const nav = current.parentElement;
  nav.scrollLeft = current.offsetLeft - nav.offsetLeft - 40;
}

/* Hoạt cảnh mở đầu (chỉ ở trang chủ) */
const intro = $('#intro');
if (intro) {
  let timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const finish = () => {
    clear();
    intro.classList.add('out');
    timers.push(setTimeout(() => intro.classList.add('gone'), 650));
    document.documentElement.style.overflow = '';
    document.dispatchEvent(new Event('intro-done'));
  };
  const play = () => {
    clear();
    intro.classList.add('gone');
    intro.classList.remove('out', 'grow');
    void intro.offsetWidth;
    intro.classList.remove('gone');
    document.documentElement.style.overflow = 'hidden';
    timers.push(setTimeout(() => intro.classList.add('grow'), 3000));
    timers.push(setTimeout(finish, 3800));
  };
  $('#skip').addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !intro.classList.contains('gone')) finish(); });
  $('#replay').addEventListener('click', () => { scrollTo({ top: 0, behavior: 'instant' }); play(); });
  if (!intro.classList.contains('gone')) {
    play();
    try { sessionStorage.setItem('xbs-intro', '1'); } catch (e) {}
  }
}

/* Vòng icon quanh điện thoại */
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
function orbit(el, names, radius) {
  if (!el) return;
  el.innerHTML = names.map((n, i) =>
    `<div class="sat" style="--a:${i * 360 / names.length}deg;--r:${radius}px"><span>${n === 'EPUB' ? n : icon(n)}</span></div>`).join('');
}
orbit($('#ringA'), ['EPUB', 'head', 'shield', 'code', 'cloud', 'chip'], 265);
orbit($('#ringB'), ['book', 'users', 'pen'], 195);
$$('.eq').forEach(e => e.innerHTML = Array.from({ length: +e.dataset.n }, (_, i) =>
  `<i style="animation-delay:-${(i * 173 % 800) / 1000}s"></i>`).join(''));

/* Video: điền đường dẫn tệp vào data-video="assets/ten-video.mp4" để phát tại chỗ */
$$('.reel').forEach(reel => {
  const button = $('.playline', reel);
  button.addEventListener('click', () => {
    const file = reel.dataset.video;
    if (!file) { toast('Video sẽ được cập nhật'); return; }
    const video = document.createElement('video');
    video.src = file;
    video.controls = true;
    video.playsInline = true;
    const kids = [...reel.childNodes];
    video.addEventListener('error', () => { reel.replaceChildren(...kids); toast('Chưa tải được video. Kiểm tra lại tệp ' + file); });
    reel.replaceChildren(video);
    video.play().catch(() => {});
  });
});

/* Chatbox AI: trả lời theo bộ câu hỏi có sẵn (chưa kết nối AI) */
const chat = $('#chatbox');
if (chat) {
  const qa = JSON.parse(chat.dataset.qa), log = $('.log', chat), sugg = $('.sugg', chat), input = $('input', chat);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]+/g, ' ');
  const words = s => norm(s).split(' ').filter(w => w.length > 1);
  const say = (text, who) => { const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; };
  const answer = q => {
    const w = new Set(words(q)); let best = null, top = 0;
    qa.forEach(([k, a]) => { const kw = words(k), s = kw.filter(x => w.has(x)).length / (kw.length || 1); if (s > top) { top = s; best = a; } });
    return top >= 0.34 ? best : 'Mình chưa có câu trả lời cho câu này. Bạn thử chọn một câu gợi ý bên dưới nhé.';
  };
  const ask = q => { q = q.trim(); if (!q) return; say(q, 'me'); setTimeout(() => say(answer(q), 'bot'), 350); };
  say('Xin chào! Mình có thể giải đáp nhanh các thuật ngữ về xuất bản số. Bạn muốn hỏi gì?', 'bot');
  qa.forEach(([k]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.addEventListener('click', () => ask(k)); sugg.appendChild(b); });
  $('form', chat).addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });
  let opener = null;
  const open = (from) => { opener = from || null; chat.hidden = false; $$('[data-chat]').forEach(b => b.setAttribute('aria-expanded', 'true')); input.focus(); };
  const close = () => { chat.hidden = true; $$('[data-chat]').forEach(b => b.setAttribute('aria-expanded', 'false')); if (opener) opener.focus(); };
  $$('[data-chat]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); chat.hidden ? open(b) : close(); }));
  $('[data-chat-close]', chat).addEventListener('click', close);
  chat.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* Video giới thiệu tự phát (tắt tiếng theo quy định trình duyệt, có nút bật tiếng) khi vào web */
$$('.reel[data-autoplay]').forEach(reel => {
  let started = false;
  const start = () => {
    if (started || !$('.playline', reel)) return; started = true;
    const video = document.createElement('video');
    video.src = reel.dataset.video;
    video.muted = true; video.loop = true; video.autoplay = true; video.controls = true; video.playsInline = true;
    const kids = [...reel.childNodes];
    video.addEventListener('error', () => reel.replaceChildren(...kids));
    reel.replaceChildren(video);
    video.play().catch(() => {});
  };
  if (!intro || intro.classList.contains('gone')) start();
  else document.addEventListener('intro-done', start, { once: true });
});

/* Mạng lưới kết nối: chọn một cặp liên kết để mở thẻ tóm tắt */
const pairs = $$('.pair');
if (pairs.length) {
  const nodes = $$('.vnode'), spokes = $$('.spoke');
  const choose = (i, reveal) => {
    const wasOpen = pairs[i].classList.contains('open');
    pairs.forEach((p, j) => {
      const on = i === j && !wasOpen;
      p.classList.toggle('open', on);
      $('button', p).setAttribute('aria-expanded', on);
      $('.more', p).hidden = !on;
      nodes[j].classList.toggle('on', on);
      nodes[j].setAttribute('aria-pressed', on);
      spokes[j].classList.toggle('on', on);
    });
    if (reveal && !wasOpen) pairs[i].scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
  };
  pairs.forEach((p, i) => $('button', p).addEventListener('click', () => choose(i)));
  nodes.forEach((n, i) => {
    n.addEventListener('click', () => choose(i, true));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i, true); } });
  });
}

/* Vòng thẻ nền tảng */
const box = $('.flowbox');
if (box) {
  const cards = $$('.plat', box), dots = $$('.dots button');
  const count = cards.length;
  let now = 0;
  const show = i => {
    now = (i + count) % count;
    cards.forEach((card, j) => {
      let pos = (j - now + count) % count;
      if (pos > count / 2) pos -= count;
      card.style.setProperty('--pos', pos);
      card.style.setProperty('--abs', Math.abs(pos));
      card.classList.toggle('now', pos === 0);
      $('a', card).tabIndex = pos === 0 ? 0 : -1;
      card.setAttribute('aria-hidden', pos !== 0);
    });
    dots.forEach((d, j) => d.setAttribute('aria-current', j === now));
  };
  cards.forEach((card, j) => card.addEventListener('click', e => { if (j !== now) { e.preventDefault(); show(j); } }));
  dots.forEach((d, j) => d.addEventListener('click', () => show(j)));
  $('#prev').addEventListener('click', () => show(now - 1));
  $('#next').addEventListener('click', () => show(now + 1));
  $('.platforms').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(now - 1);
    if (e.key === 'ArrowRight') show(now + 1);
  });
  let startX = null;
  box.addEventListener('pointerdown', e => startX = e.clientX);
  box.addEventListener('pointerup', e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 50) show(now + (e.clientX < startX ? 1 : -1));
    startX = null;
  });
  show(0);
}

/* Số liệu: đếm tăng dần khi cuộn tới */
const figs = $('.figs');
if (figs) {
  const run = () => {
    figs.classList.add('seen');
    if (calm) return;
    const items = $$('[data-count]', figs).map(el => ({ el, end: +el.dataset.count, final: el.textContent }));
    const start = performance.now();
    const step = time => {
      const p = Math.min(1, (time - start) / 1500), k = 1 - Math.pow(1 - p, 3);
      items.forEach(({ el, end, final }) => {
        const value = Math.round(end * k).toLocaleString('vi-VN');
        el.textContent = p < 1 ? (el.dataset.before || '') + value + (el.dataset.after || '') : final;
      });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const watch = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { watch.disconnect(); run(); }
  }, { threshold: .3 });
  watch.observe(figs);
}

/* Lọc thuật ngữ */
const filter = $('.filter');
if (filter) {
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
  filter.addEventListener('input', () => {
    const q = plain(filter.value.trim());
    let found = 0;
    $$('#termRows>div').forEach(row => {
      const ok = plain(row.textContent).includes(q);
      row.hidden = !ok;
      found += ok;
    });
    $('#noTerm').hidden = found > 0;
  });
}