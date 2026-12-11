/* CMS mô phỏng – Xuất bản số Việt Nam
   - Chạy hoàn toàn trên trình duyệt, không có máy chủ.
   - Bài lấy từ ../bai-viet.js (window.XBS_ARTICLES); mọi thay đổi lưu localStorage, khóa bắt đầu bằng "xbs-cms-".
   - Không bịa số liệu: chỉ số truy cập để "—"; chỉ đếm những gì có thật trong dữ liệu. */
(() => {
'use strict';

/* ========== 1. HẰNG SỐ ========== */
const BASE = (window.XBS_ARTICLES || []).slice();
const BASE_BY = Object.fromEntries(BASE.map(a => [a.id, a]));
const SMALL = new Set(BASE.map(a => a.img));
const DOMAIN = 'https://www.xbsvn.io.vn/';
const KEY = 'xbs-cms-data', META_KEY = 'xbs-cms-meta', SESSION_KEY = 'xbs-cms-session';
const DEMO_PASS = '1234567890';
const ROLES = { admin: 'Quản trị viên', btv: 'Biên tập viên', tt: 'Truyền thông' };
const ACCOUNTS = [{ u: 'admin', role: 'admin' }, { u: 'btv', role: 'btv' }, { u: 'truyenthong', role: 'tt' }];
const PERMS = [
  ['admin:access', 'Vào khu quản trị'],
  ['draft:write', 'Tạo, sửa bản nháp'],
  ['source:review', 'Kiểm tra nguồn & SEO'],
  ['content:approve', 'Duyệt nội dung'],
  ['content:publish', 'Xuất bản, lên lịch, gỡ bài'],
  ['content:edit_any', 'Sửa bài giao cho người khác'],
  ['content:archive', 'Lưu trữ, khôi phục bài'],
  ['categories:manage', 'Quản lý chuyên mục, tiểu mục'],
  ['taxonomy:manage', 'Quản lý hashtag'],
  ['media:manage', 'Quản lý thư viện Media'],
  ['analytics:view', 'Xem Analytics'],
  ['distribution:schedule', 'Lên lịch phát hành đa kênh'],
  ['roles:manage', 'Quản lý thành viên, quyền, sao lưu'],
  ['comments:moderate', 'Kiểm duyệt bình luận']
];
const ROLE_PERMS0 = {
  admin: PERMS.map(p => p[0]),
  btv: ['admin:access', 'draft:write', 'source:review', 'taxonomy:manage', 'media:manage', 'analytics:view'],
  tt: ['admin:access', 'analytics:view', 'distribution:schedule']
};
const LOCKED = { admin: ['admin:access', 'roles:manage'] }; // không cho tắt, tránh tự khóa mình
const TAGS0 = ['Xuất bản số', 'Xuất bản điện tử', 'Sách điện tử', 'Sách nói', 'Bản quyền', 'Sách lậu', 'Chuyển đổi số', 'Trí tuệ nhân tạo', 'Dữ liệu & Metadata', 'Định dạng & Tiêu chuẩn', 'Lưu chiểu', 'Luật Xuất bản', 'Quản lý nhà nước', 'Chính sách', 'Thị trường sách', 'Văn hóa đọc', 'Thư viện số', 'Học liệu số', 'Nền tảng số', 'Mạng xã hội', 'Độc giả trẻ', 'Hội sách', 'Công nghiệp văn hóa', 'Hội nhập quốc tế', 'Nhân lực xuất bản', 'Liên kết xuất bản', 'Thương mại điện tử'];
const CATS0 = [
  { key: 'tt', name: 'Tin tức', parent: '', page: 'tin-tuc.html' },
  { key: 'pl', name: 'Pháp lý', parent: '', page: 'phap-ly.html' },
  { key: 'van-ban', name: 'Văn bản và quy định', parent: 'pl', page: 'phap-ly.html#van-ban' },
  { key: 'quan-ly', name: 'Quản lý và phát triển xuất bản', parent: 'pl', page: 'phap-ly.html#quan-ly' },
  { key: 'ml', name: 'Mạng lưới liên kết', parent: '', page: 'mang-luoi-lien-ket.html' },
  { key: 'tong-quan', name: 'Tổng quan và chuỗi giá trị', parent: 'ml', page: 'mang-luoi-tong-quan.html' },
  { key: 'nxb-nen-tang', name: 'Nhà xuất bản – Nền tảng', parent: 'ml', page: 'mang-luoi-nxb-nen-tang.html' },
  { key: 'cong-nghe-ban-quyen', name: 'Xuất bản – Công nghệ & Bản quyền', parent: 'ml', page: 'mang-luoi-cong-nghe-ban-quyen.html' },
  { key: 'truyen-thong-cong-dong', name: 'Xuất bản – Truyền thông & Cộng đồng', parent: 'ml', page: 'mang-luoi-truyen-thong-cong-dong.html' },
  { key: 'giao-duc-thu-vien', name: 'Liên kết Giáo dục, Thư viện & Thị trường mở rộng', parent: 'ml', page: 'mang-luoi-giao-duc-thu-vien.html' },
  { key: 'td', name: 'Tiêu điểm & Góc nhìn', parent: '', page: 'tieu-diem-goc-nhin.html' },
  { key: 'thach-thuc', name: 'Thách thức', parent: 'td', page: 'tieu-diem-goc-nhin.html#thach-thuc' },
  { key: 'xu-huong-giai-phap', name: 'Xu hướng và Giải pháp', parent: 'td', page: 'tieu-diem-goc-nhin.html#xu-huong-giai-phap' },
  { key: 'mm', name: 'Multimedia', parent: '', page: 'multimedia.html' }
];
const PAGES = ['', 'about-us.html', 'tin-tuc.html', 'phap-ly.html', 'mang-luoi-lien-ket.html', 'mang-luoi-tong-quan.html', 'mang-luoi-nxb-nen-tang.html', 'mang-luoi-cong-nghe-ban-quyen.html', 'mang-luoi-truyen-thong-cong-dong.html', 'mang-luoi-giao-duc-thu-vien.html', 'tieu-diem-goc-nhin.html', 'multimedia.html', 'thu-vien-tuong-tac.html'];
const PUB = { published: 'Đang công khai', scheduled: 'Đã lên lịch', never: 'Chưa từng xuất bản', unpublished: 'Đã gỡ', archived: 'Lưu trữ' };
const STAGES = [['draft', 'Bản nháp'], ['editing', 'Đang biên tập'], ['review', 'Kiểm tra nguồn & SEO'], ['approval', 'Chờ duyệt']];
const STAGE = { ...Object.fromEntries(STAGES), approved: 'Đã duyệt – chờ lịch' };
const CH = { web: 'Website', fb: 'Facebook', zalo: 'Zalo OA', tiktok: 'TikTok' };
const CH_SHORT = { web: 'Web', fb: 'FB', zalo: 'Zalo', tiktok: 'TikTok' };
const CH_SRC = { fb: 'facebook', zalo: 'zalo', tiktok: 'tiktok' };
const CH_FORM = { web: 'Bài gốc trên web (URL gốc)', fb: 'Bài đăng: tiêu đề + sapo rút gọn + 3 hashtag + link', zalo: 'Tin OA: tiêu đề + 1 câu + link', tiktok: 'Video ngắn 30–60 giây (kịch bản)' };
const SOCIAL = ['fb', 'zalo', 'tiktok'];
const CH_ST = ['Bản nháp', 'Chờ duyệt', 'Đã duyệt'];
const SCH_ST = ['Chưa đăng', 'Đã lên lịch', 'Đã đăng', 'Thất bại'];
const SCH_CLS = { 'Chưa đăng': 'todo', 'Đã lên lịch': 'sched', 'Đã đăng': 'done', 'Thất bại': 'fail' };
const REF_ST = ['Chưa kiểm tra', 'Đã xác nhận', 'Cần kiểm tra lại', 'Liên kết lỗi'];
const NO_DATA = 'Chưa có dữ liệu vận hành (chưa kết nối Google Analytics)';
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FOLDER_CM = { 'tin-tuc': 'tt', 'phap-ly': 'pl', 'mang-luoi-lien-ket': 'ml', 'tieu-diem-goc-nhin': 'td' };
const FIELD_LABEL = { title: 'tiêu đề', slug: 'slug', sapo: 'sapo', body: 'nội dung', cm: 'chuyên mục', sub: 'tiểu mục', tags: 'hashtag', author: 'tác giả', reviewer: 'người kiểm tra', img: 'ảnh đại diện', alt: 'alt ảnh', related: 'bài liên quan', seoTitle: 'SEO title', meta: 'meta description', canonical: 'canonical', refs: 'tài liệu tham khảo', note: 'ghi chú cập nhật' };

/* ========== 2. HÀM TIỆN ÍCH ========== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const now = () => Date.now();
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtD = ms => { if (!ms) return '—'; const d = new Date(ms); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const fmtDT = ms => ms ? `${fmtD(ms)} ${hm(ms)}` : '—';
const toInput = ms => `${ymd(new Date(ms))}T${hm(ms)}`;
const fromInput = v => { const t = new Date(v).getTime(); return isNaN(t) ? 0 : t; };
const nextHour = () => { const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 2); return d.getTime(); };
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const slugify = s => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
const tagSlug = t => fold(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hashTag = t => '#' + fold(t).split(/[^a-z0-9]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('');
const utmVal = s => fold(s).replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
const countWords = s => (String(s || '').trim().match(/\S+/g) || []).length;
const cut = (s, n) => {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const i = s.lastIndexOf(' ', n - 1);
  return s.slice(0, i > n * 0.6 ? i : n - 1).replace(/[\s,;:.–-]+$/, '') + '…';
};
const sentences = s => (String(s || '').replace(/…$/, '').match(/[^.!?…]+[.!?…]*/g) || []).map(x => x.trim()).filter(x => x.length > 3);
const safeUrl = u => /^https?:\/\/\S+$/i.test(u || '') ? u : '';
const ic = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const opt = (v, label, sel) => `<option value="${esc(v)}"${sel ? ' selected' : ''}>${esc(label)}</option>`;
const noData = (t = NO_DATA) => `<p class="nodata">${ic('info')}<span>${esc(t)}</span></p>`;
const thumb = p => { const s = String(p || '').replace(/\.webp$/i, '-nho.webp'); return SMALL.has(s) ? s : p; };
const folderCm = p => FOLDER_CM[String(p || '').split('/')[1]] || '';
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600);
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ========== 3. TRẠNG THÁI (localStorage) ========== */
let TODAY = ymd(new Date());
const blank = () => ({ v: 1, items: {}, cats: {}, tags: [], perms: null, sched: [], cmt: {}, seq: 0, settings: { months: 12, homeHot: '', cmHot: {} } });
/* làm sạch dữ liệu đọc từ máy / tệp nhập, tránh lỗi khi thiếu trường */
function fix(x) {
  const b = blank(), o = { ...b, ...x, settings: { ...b.settings, ...(x.settings || {}) } };
  o.items = o.items && typeof o.items === 'object' ? o.items : {};
  Object.keys(o.items).forEach(id => {
    const r = o.items[id];
    if (!r || typeof r !== 'object') { delete o.items[id]; return; }
    r.hist = Array.isArray(r.hist) ? r.hist : [];
    r.notes = Array.isArray(r.notes) ? r.notes : [];
    r.ch = r.ch && typeof r.ch === 'object' ? r.ch : {};
    if (!PUB[r.pub]) r.pub = 'never';
    if (r.work && (!r.work.f || !STAGE[r.work.stage])) r.work = null;
  });
  ['tags', 'sched'].forEach(k => { if (!Array.isArray(o[k])) o[k] = []; });
  ['cats', 'cmt'].forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; });
  if (o.perms && typeof o.perms !== 'object') o.perms = null;
  return o;
}
function load() {
  try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x && x.v === 1) return fix(x); } catch (e) { /* dữ liệu hỏng: dùng bản gốc */ }
  return blank();
}
let S = load();
let CACHE = {};
function save() {
  CACHE = {};
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Trình duyệt không lưu được dữ liệu (bộ nhớ đầy hoặc bị chặn).'); }
}

/* meta description + alt ảnh đọc từ trang bài thật (lưu tạm 1 ngày) */
let META = {}, META_AT = 0;
try { const m = JSON.parse(localStorage.getItem(META_KEY) || 'null'); if (m && m.d && m.t > now() - 864e5) { META = m.d; META_AT = m.t; } } catch (e) { /* bỏ qua */ }
const SCAN = { done: false, running: false, n: 0, total: 0, fail: 0, off: false };

/* phiên đăng nhập và quyền */
let USER = null;
const rolePerms = role => (S.perms && Array.isArray(S.perms[role]) ? S.perms[role] : ROLE_PERMS0[role]) || [];
const can = p => !!USER && rolePerms(USER.role).includes(p);
const canAny = (...ps) => ps.some(can);
const accLabel = u => { const a = ACCOUNTS.find(x => x.u === u); return a ? `${a.u} (${ROLES[a.role]})` : (u || '—'); };

/* ========== 4. BÀI VIẾT: bản ghi, trường nội dung ========== */
/* Bản ghi mặc định của bài gốc: ngày đăng ≤ hôm nay = đã xuất bản, sau hôm nay = đã lên lịch */
const DEF = {};
function defRec(id) {
  const a = BASE_BY[id], pubAt = new Date(`${a.date}T${a.time || '00:00'}`).getTime();
  return { pub: a.date <= TODAY ? 'published' : 'scheduled', pubAt, updAt: 0, liveF: null, work: null, assignee: '', hist: [{ t: pubAt, who: 'Hệ thống', what: 'Nhập từ Bảng tin bài' }], notes: [], ch: {}, everPub: true };
}
const exists = id => !!(id && (S.items[id] || BASE_BY[id]));
const rec = id => S.items[id] || DEF[id] || (DEF[id] = defRec(id));
const mut = id => S.items[id] || (S.items[id] = clone(rec(id)));
const allIds = () => CACHE.ids || (CACHE.ids = [...BASE.map(a => a.id), ...Object.keys(S.items).filter(id => !BASE_BY[id])]);
const emptyF = () => ({ title: '', slug: '', sapo: '', body: '', cm: '', sub: '', tags: [], author: '', reviewer: '', img: '', alt: '', related: ['', '', ''], seoTitle: '', meta: '', canonical: '', refs: [], note: '' });
function baseF(id) {
  const a = BASE_BY[id], m = META[id] || {};
  return { ...emptyF(), title: a.title, slug: a.file.replace(/\.html$/, ''), sapo: a.sapo, cm: a.id.slice(0, 2), sub: a.subKey || '', tags: a.tags.slice(), author: a.author, img: a.cover || a.img || '', alt: m.alt || '', meta: m.desc || '' };
}
const normF = f => { const o = { ...emptyF(), ...f }; Object.keys(emptyF()).forEach(k => { if (o[k] == null) o[k] = emptyF()[k]; }); o.related = [0, 1, 2].map(i => (f.related || [])[i] || ''); return o; };
const liveF = id => { const r = rec(id); return r.liveF ? normF(r.liveF) : BASE_BY[id] ? baseF(id) : null; };
const curF = id => { const r = rec(id); return r.work ? normF(r.work.f) : (liveF(id) || emptyF()); };
const pubF = id => liveF(id) || curF(id);
const lastT = id => { const h = rec(id).hist; return h.length ? h[h.length - 1].t : 0; };
const slugLocked = id => !!BASE_BY[id] || !!rec(id).everPub;
const slugTaken = (slug, self) => allIds().some(x => x !== self && (curF(x).slug === slug || (liveF(x) || {}).slug === slug));
const diffF = (a, b) => Object.keys(FIELD_LABEL).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => FIELD_LABEL[k]);
function logH(r, what, snap) {
  r.hist.push({ t: now(), who: USER ? USER.u : 'Hệ thống', what, ...(snap ? { snap: clone(snap) } : {}) });
  if (r.hist.length > 60) r.hist.splice(1, r.hist.length - 60); // giữ dòng đầu (nhập/tạo) + 59 dòng gần nhất
}
/* quyền sửa một bài: cần draft:write; bài giao cho người khác cần thêm content:edit_any */
function canEdit(id) {
  if (!can('draft:write')) return false;
  if (can('content:edit_any')) return true;
  const r = rec(id); return !r.assignee || r.assignee === USER.u;
}
/* chuyển bước trong hàng chờ biên tập */
function allowMove(id, from, to) {
  if (!from || from === to || !STAGE[to] || to === 'approved') return false;
  if (to === 'approval') return from === 'review' && can('source:review');
  if (from === 'approval') return can('content:approve');
  if (from === 'review') return can('source:review') || (can('draft:write') && canEdit(id));
  return can('draft:write') && canEdit(id);
}

/* ========== 5. DANH MỤC, HASHTAG ========== */
function cats() {
  if (CACHE.cats) return CACHE.cats;
  const dflt = { img: '', home: false, status: 'Hiển thị', seo: '', kw: '' };
  const list = CATS0.map(c => ({ ...dflt, ...c, ...(S.cats[c.key] || {}), key: c.key, parent: c.parent, page: c.page, base: true }));
  Object.entries(S.cats).forEach(([key, c]) => { if (c && c.custom) list.push({ ...dflt, page: '', parent: '', ...c, key }); });
  return (CACHE.cats = list);
}
const catBy = k => cats().find(c => c.key === k);
const catName = k => (catBy(k) || {}).name || '';
const tops = () => cats().filter(c => !c.parent);
const subsOf = k => cats().filter(c => c.parent === k);
const catLabel = f => [catName(f.cm), f.sub ? catName(f.sub) : ''].filter(Boolean).join(' › ') || 'Chưa chọn chuyên mục';
const allTags = () => [...TAGS0, ...S.tags.filter(t => !TAGS0.includes(t))];
function catCounts() {
  const c = {};
  allIds().forEach(id => {
    const f = curF(id), pub = rec(id).pub === 'published';
    [f.cm, f.sub].filter(Boolean).forEach(k => { c[k] = c[k] || { all: 0, pub: 0 }; c[k].all++; if (pub) c[k].pub++; });
  });
  return c;
}
function tagCounts() {
  const c = {};
  allIds().forEach(id => { const pub = rec(id).pub === 'published'; curF(id).tags.forEach(t => { c[t] = c[t] || { all: 0, pub: 0 }; c[t].all++; if (pub) c[t].pub++; }); });
  return c;
}

/* ========== 6. CONTENT HEALTH SCORE (tính thật từ trường đã điền) ========== */
function health(id, f = curF(id)) {
  const r = rec(id), a = BASE_BY[id];
  const wc = f.body.trim() ? countWords(f.body) : (a ? a.words || 0 : 0);
  const needSub = subsOf(f.cm).length > 0, refs = f.refs || [], rel = f.related.filter(Boolean).length;
  const C = [
    ['Tiêu đề có, không quá 90 ký tự', 10, !!f.title && f.title.length <= 90, `${f.title.length}/90`],
    ['Slug hợp lệ (không dấu, gạch nối)', 5, SLUG_RE.test(f.slug)],
    ['Sapo có, không quá 300 ký tự', 10, !!f.sapo && f.sapo.length <= 300, `${f.sapo.length}/300`],
    ['Nội dung từ 300 chữ', 10, wc >= 300, `${wc.toLocaleString('vi-VN')} chữ`],
    [needSub ? 'Có chuyên mục và tiểu mục' : 'Có chuyên mục', 5, !!f.cm && (!needSub || !!f.sub)],
    ['Có tác giả', 5, !!f.author],
    ['Có người kiểm tra', 5, !!f.reviewer],
    ['Có ảnh đại diện', 5, !!f.img],
    ['Ảnh đại diện có mô tả (alt)', 5, !!f.img && !!f.alt],
    ['Ít nhất 3 hashtag', 10, f.tags.length >= 3, `${f.tags.length}`],
    ['Meta description 50–160 ký tự', 10, f.meta.length >= 50 && f.meta.length <= 160, `${f.meta.length}`],
    ['Có nguồn tham khảo', 10, refs.length > 0, `${refs.length}`],
    ['Mọi nguồn có ngày kiểm tra', 5, refs.length > 0 && refs.every(x => x.date)],
    ['Đủ 3 bài liên quan', 5, rel >= 3, `${rel}/3`]
  ];
  if (r.work && r.pub !== 'never') C.push(['Có ghi chú cập nhật (sửa bài đã đăng)', 5, !!f.note]);
  else if (r.pub !== 'never') C.push(['Có ngày đăng / ngày cập nhật', 5, !!(r.pubAt || r.updAt)]);
  const tot = C.reduce((s, c) => s + c[1], 0), got = C.reduce((s, c) => s + (c[2] ? c[1] : 0), 0);
  return { score: Math.round(got * 100 / tot), checks: C, ok: C.filter(c => c[2]).length };
}
const meter = s => `<span class="score"><span class="meter ${s < 50 ? 'low' : s < 75 ? 'mid' : ''}" aria-hidden="true"><i style="width:${s}%"></i></span><span><b>${s}</b>/100</span></span>`;
const healthHtml = h => `<h2>${ic('check')}Content Health Score</h2>
  <div class="hs"><div class="ring" style="--p:${h.score};--c:${h.score < 50 ? '#d4553f' : h.score < 75 ? '#d69a1d' : 'var(--lime-mid)'}" role="img" aria-label="Điểm hoàn thiện ${h.score} trên 100"><span><b>${h.score}</b><small>/100</small></span></div>
  <p class="sub">Đạt ${h.ok}/${h.checks.length} tiêu chí. Điểm tính từ các trường đã điền, không ước lượng.</p></div>
  <ul class="checks">${h.checks.map(([l, w, ok, d]) => `<li class="${ok ? 'ok' : 'no'}">${ic(ok ? 'check' : 'x')}<span>${esc(l)}${d ? ` <em>(${esc(d)})</em>` : ''}<span class="sr">${ok ? ': đạt' : ': chưa đạt'}</span></span><em>${w}đ</em></li>`).join('')}</ul>`;

/* ========== 7. SEO: lỗi tính thật ========== */
const SEO_T = { title: 'Tiêu đề quá 90 ký tự', seotitle: 'SEO title quá 60 ký tự', 'meta-empty': 'Meta description trống', 'meta-unknown': 'Chưa đọc được meta của trang', 'meta-long': 'Meta quá 160 ký tự', 'meta-short': 'Meta dưới 50 ký tự', sapo: 'Sapo trống hoặc quá 300 ký tự', img: 'Thiếu ảnh đại diện', alt: 'Ảnh thiếu alt', slug: 'Slug chưa hợp lệ' };
function seoIssues(id) {
  const f = curF(id), out = [], m = f.meta.trim(), add = (k, d) => out.push({ k, t: SEO_T[k] + (d ? ` (${d})` : '') });
  if (!f.title || f.title.length > 90) add('title', `${f.title.length}`);
  if (f.seoTitle.length > 60) add('seotitle', `${f.seoTitle.length}`);
  if (!m) add(BASE_BY[id] && !META[id] && !rec(id).liveF && !rec(id).work ? 'meta-unknown' : 'meta-empty');
  else if (m.length > 160) add('meta-long', `${m.length}`);
  else if (m.length < 50) add('meta-short', `${m.length}`);
  if (!f.sapo || f.sapo.length > 300) add('sapo', `${f.sapo.length}`);
  if (!f.img) add('img'); else if (!f.alt) add('alt');
  if (!SLUG_RE.test(f.slug)) add('slug');
  return out;
}
function sitemapUrls() {
  const pages = PAGES.map(p => ({ loc: DOMAIN + p, lastmod: '' }));
  const arts = allIds().filter(id => rec(id).pub === 'published').map(id => { const r = rec(id); return { loc: `${DOMAIN}${pubF(id).slug}.html`, lastmod: ymd(new Date(Math.max(r.pubAt || 0, r.updAt || 0))) }; });
  return [...pages, ...arts];
}
function sitemapXml() {
  const x = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls().map(u => `  <url><loc>${x(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
}
/* đọc meta description + alt ảnh đại diện từ trang bài (cùng máy chủ) */
async function scanMeta(force) {
  if (SCAN.running) return;
  if (location.protocol === 'file:') { SCAN.off = true; SCAN.done = true; return; }
  if (force) { META = {}; }
  const todo = BASE.filter(a => !META[a.id] || META[a.id].f !== a.file);
  if (!todo.length) { SCAN.done = true; return; }
  SCAN.running = true; SCAN.n = 0; SCAN.total = todo.length; SCAN.fail = 0;
  const parser = new DOMParser(); let i = 0;
  const worker = async () => {
    while (i < todo.length) {
      const a = todo[i++];
      try {
        const res = await fetch('../' + a.file, { cache: 'no-cache' });
        if (!res.ok) throw new Error(res.status);
        const doc = parser.parseFromString(await res.text(), 'text/html');
        const desc = (doc.querySelector('meta[name="description"]') || {}).content || '';
        const name = (a.cover || '').split('/').pop(), small = (a.img || '').split('/').pop();
        const im = [...doc.images].find(x => { const s = x.getAttribute('src') || ''; return (name && s.endsWith(name)) || (small && s.endsWith(small)); });
        /* ảnh đại diện không nằm trong thân bài (bài có video, bài dùng nền tạm): lấy mô tả ở og:image:alt */
        const ogAlt = (doc.querySelector('meta[property="og:image:alt"]') || {}).content || '';
        META[a.id] = { f: a.file, desc: desc.trim(), alt: ((im ? im.getAttribute('alt') || '' : '') || ogAlt).trim() };
      } catch (e) { SCAN.fail++; }
      SCAN.n++;
      const b = $('#seoScan'); if (b) b.innerHTML = scanStatus();
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  META_AT = now();
  try { localStorage.setItem(META_KEY, JSON.stringify({ t: META_AT, d: META })); } catch (e) { /* bỏ qua */ }
  SCAN.running = false; SCAN.done = true; CACHE = {};
}
function scanStatus() {
  if (SCAN.off) return `<p class="note amber">${ic('warn')}<span>Không đọc được trang bài khi mở CMS trực tiếp từ ổ đĩa (file://). Hãy mở qua máy chủ web để kiểm tra meta description và alt ảnh của ${BASE.length} bài gốc.</span></p>`;
  if (SCAN.running) return `<p class="note">${ic('refresh')}<span>Đang đọc thẻ meta từ trang bài… ${SCAN.n}/${SCAN.total}</span></p>`;
  const n = Object.keys(META).length;
  return `<p class="note lime">${ic('check')}<span>Đã đọc meta description và alt ảnh đại diện của ${n}/${BASE.length} trang bài${META_AT ? ` lúc ${fmtDT(META_AT)}` : ''}${SCAN.fail ? ` (${SCAN.fail} trang lỗi)` : ''}. Bài đã sửa trong CMS dùng giá trị trong CMS. <button class="btn sm" type="button" data-act="rescan">${ic('refresh')}Đọc lại</button></span></p>`;
}

/* ========== 8. BÌNH LUẬN (đọc thật từ localStorage xbs-cmt-*) ========== */
function readComments() {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith('xbs-cmt-')) continue;
    let arr; try { arr = JSON.parse(localStorage.getItem(k)); } catch (e) { continue; }
    if (!Array.isArray(arr)) continue;
    const id = k.slice(8);
    arr.forEach(c => { if (c && typeof c === 'object') out.push({ id, n: String(c.n ?? ''), b: String(c.b ?? ''), t: +c.t || 0 }); });
  }
  return out.sort((a, b) => b.t - a.t);
}
const cmtKey = c => `${c.id}|${c.t}|${c.n}`;
const cmtStatus = c => S.cmt[cmtKey(c)] || 'pending';
const CMT_ST = { pending: 'Chờ duyệt', ok: 'Đã duyệt', hidden: 'Đã ẩn' };

/* ========== 9. HỘP THOẠI ========== */
function modal(title, body, buttons = [['Đóng', 'close']], opts = {}) {
  const d = $('#dlg');
  if (d.open) d.close('replaced');
  d.className = opts.wide ? 'wide' : '';
  d.innerHTML = `<form method="dialog" class="dlgform"><header><h2 id="dlgT">${esc(title)}</h2><button class="x" value="close" formnovalidate aria-label="Đóng">${ic('close')}</button></header><div class="dlgbody">${body}</div><footer>${buttons.map(([l, v, cls]) => `<button class="btn ${cls || ''}" value="${v}"${['close', 'cancel'].includes(v) ? ' formnovalidate' : ''}>${esc(l)}</button>`).join('')}</footer></form>`;
  d.setAttribute('aria-labelledby', 'dlgT');
  d.returnValue = '';
  return new Promise(res => {
    d.addEventListener('close', () => res(d.returnValue), { once: true });
    d.showModal();
    if (opts.onOpen) opts.onOpen(d);
    const first = $('.dlgbody input:not([type=hidden]), .dlgbody select, .dlgbody textarea', d);
    if (first) first.focus();
  });
}
async function ask(title, label, { type = 'textarea', value = '', ok = 'Xác nhận', hint = '' } = {}) {
  const input = type === 'textarea' ? `<textarea id="askV" rows="4" required maxlength="1000">${esc(value)}</textarea>` : `<input id="askV" type="${type}" value="${esc(value)}" required>`;
  const r = await modal(title, `<div class="field"><label for="askV">${esc(label)}</label>${input}${hint ? `<small class="hint">${esc(hint)}</small>` : ''}</div>`, [['Hủy', 'cancel'], [ok, 'ok', 'pri']]);
  return r === 'ok' ? $('#askV').value.trim() : null;
}
async function askTime(title, value) {
  const v = await ask(title, 'Ngày giờ xuất bản', { type: 'datetime-local', value: toInput(value && value > now() ? value : nextHour()), ok: 'Lên lịch' });
  if (v === null) return null;
  const t = fromInput(v);
  if (!t || t <= now()) { toast('Thời điểm lên lịch phải ở tương lai.'); return null; }
  return t;
}
async function confirmBox(title, msg, ok = 'Đồng ý', danger = false) {
  return (await modal(title, `<p>${esc(msg)}</p>`, [['Hủy', 'cancel'], [ok, 'ok', danger ? 'warn' : 'pri']])) === 'ok';
}

/* ========== 10. QUY TRÌNH XUẤT BẢN ========== */
/* Duyệt & xuất bản ngay phiên bản đang xử lý */
function doPublish(id) {
  const r = mut(id), w = r.work; if (!w) return;
  r.liveF = clone(normF(w.f));
  if (r.pub === 'published') { r.updAt = now(); r.updNote = w.f.note || ''; logH(r, 'Duyệt & xuất bản bản cập nhật – giữ URL gốc' + (w.f.note ? `. Ghi chú: ${w.f.note}` : ''), r.liveF); }
  else if (r.pub === 'never' || r.pub === 'scheduled') { r.pub = 'published'; r.pubAt = now(); logH(r, 'Duyệt & xuất bản', r.liveF); }
  else { r.pub = 'published'; r.updAt = now(); r.updNote = w.f.note || ''; logH(r, 'Duyệt & xuất bản lại – giữ URL gốc', r.liveF); }
  r.everPub = true; r.work = null;
}
/* Duyệt & lên lịch: bài đang công khai thì lên lịch bản cập nhật, bài khác thì lên lịch xuất bản */
function doSchedule(id, at) {
  const r = mut(id), w = r.work; if (!w) return;
  if (r.pub === 'published') { w.stage = 'approved'; w.schedAt = at; w.apBy = USER.u; logH(r, `Duyệt bản cập nhật, lên lịch xuất bản lúc ${fmtDT(at)}`); }
  else { r.liveF = clone(normF(w.f)); r.pub = 'scheduled'; r.pubAt = at; r.work = null; r.everPub = true; logH(r, `Duyệt & lên lịch xuất bản lúc ${fmtDT(at)}`, r.liveF); }
}
/* bản cập nhật đã duyệt: thay bản công khai, giữ URL gốc */
function applyWork(r, t, who, what) {
  const w = r.work; r.liveF = clone(normF(w.f)); r.updAt = t; r.updNote = w.f.note || '';
  r.hist.push({ t, who, what, snap: clone(r.liveF) }); r.work = null;
}
/* chạy định kỳ: tự xuất bản bài/bản cập nhật đến giờ */
function tick() {
  let changed = false; const t = now();
  if (ymd(new Date()) !== TODAY) { TODAY = ymd(new Date()); Object.keys(DEF).forEach(k => delete DEF[k]); changed = true; }
  Object.values(S.items).forEach(r => {
    if (r.pub === 'scheduled' && r.pubAt && r.pubAt <= t) { r.pub = 'published'; r.everPub = true; r.hist.push({ t: r.pubAt, who: 'Hệ thống', what: 'Tự động xuất bản theo lịch' }); changed = true; }
    if (r.work && r.work.stage === 'approved' && r.work.schedAt && r.work.schedAt <= t) { applyWork(r, r.work.schedAt, 'Hệ thống', 'Tự động xuất bản bản cập nhật theo lịch – giữ URL gốc'); changed = true; }
  });
  if (changed) save();
  return changed;
}
function createDraft(title, cm) {
  let id;
  do { S.seq = (S.seq || 0) + 1; id = 'nh-' + pad(S.seq); } while (exists(id));
  const f = emptyF(); f.title = title; f.cm = cm;
  let slug = slugify(title) || id, k = 2; const s0 = slug;
  while (slugTaken(slug, id)) slug = `${s0}-${k++}`;
  f.slug = slug;
  S.items[id] = { pub: 'never', pubAt: 0, updAt: 0, liveF: null, work: { f, stage: 'draft', by: USER.u, t: now() }, assignee: USER.u, hist: [], notes: [], ch: {}, everPub: false, created: now(), createdBy: USER.u };
  logH(S.items[id], 'Tạo bản nháp', f);
  save();
  location.hash = '#/bai/' + id;
}

/* ========== 11. ĐA KÊNH: dựng bản nháp theo quy tắc cố định (không dùng AI) ========== */
function utmUrl(f, src, med, camp) {
  const u = new URL(`${DOMAIN}${f.slug}.html`);
  u.searchParams.set('utm_source', src); u.searchParams.set('utm_medium', med); u.searchParams.set('utm_campaign', camp);
  return u.toString();
}
function genChannel(f) {
  const tags3 = f.tags.slice(0, 3).map(hashTag).join(' ');
  const sapo = f.sapo.replace(/\s+/g, ' ').trim(), sents = sentences(sapo);
  const fb = [f.title, '', cut(sapo, 220), '', tags3, '', `Đọc bài đầy đủ: ${utmUrl(f, 'facebook', 'social', f.slug)}`].join('\n');
  const zalo = [f.title, cut(sents[0] || sapo, 160), `Xem chi tiết: ${utmUrl(f, 'zalo', 'social', f.slug)}`].join('\n');
  const ideas = (sents.length ? sents : [sapo]).slice(0, 3).map((s, i) => `  ${i + 1}. ${cut(s, 140)}`).join('\n');
  const tiktok = [
    'KỊCH BẢN VIDEO NGẮN 30–60 GIÂY (bản nháp – biên tập viên cần sửa)',
    `[0–5 giây] Mở đầu – nêu vấn đề bằng tiêu đề: "${f.title}"`,
    `[5–45 giây] Ý chính (lấy từ sapo):\n${ideas}`,
    '[45–60 giây] Kêu gọi: "Đọc bài đầy đủ trên Xuất bản số Việt Nam – link ở phần mô tả/bio."',
    'Hình ảnh gợi ý: ảnh đại diện của bài + chữ chạy theo từng ý.',
    `Hashtag: ${tags3}`,
    `Link (đặt ở bio): ${utmUrl(f, 'tiktok', 'social', f.slug)}`
  ].join('\n');
  return { fb, zalo, tiktok };
}
/* lịch nhắc .ics (RFC 5545): giờ UTC, gập dòng ≤ 75 byte, nhắc trước 15 phút */
function icsText(entries) {
  const utc = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const escI = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const enc = new TextEncoder();
  const foldL = line => { let out = '', cur = '', bytes = 0; for (const ch of line) { const b = enc.encode(ch).length; if (bytes + b > 73) { out += cur + '\r\n '; cur = ''; bytes = 1; } cur += ch; bytes += b; } return out + cur; };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Xuat ban so Viet Nam//CMS mo phong//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Lịch đăng đa kênh – Xuất bản số Việt Nam'];
  entries.forEach(e => {
    const f = pubF(e.item), link = utmUrl(f, CH_SRC[e.ch] || 'social', 'social', f.slug);
    L.push('BEGIN:VEVENT', `UID:${e.id}@xbsvn.io.vn`, `DTSTAMP:${utc(now())}`, `DTSTART:${utc(e.at)}`, `DTEND:${utc(e.at + 15 * 60000)}`,
      `SUMMARY:${escI(`Đăng ${CH[e.ch]}: ${f.title}`)}`,
      `DESCRIPTION:${escI(`Nhắc đăng thủ công lên ${CH[e.ch]} (CMS mô phỏng không tự đăng).\nBài: ${f.title}\nLink: ${link}${e.note ? `\nGhi chú: ${e.note}` : ''}`)}`,
      `URL:${link}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escI(`Sắp đến giờ đăng ${CH[e.ch]}`)}`, 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.map(foldL).join('\r\n') + '\r\n';
}
/* sự kiện lịch: bài website theo ngày đăng thật + lịch người dùng tạo */
function calEvents() {
  const ev = [];
  allIds().forEach(id => {
    const r = rec(id);
    if (r.pub === 'published' || r.pub === 'scheduled') ev.push({ ch: 'web', at: r.pubAt, item: id, st: r.pub === 'published' ? 'Đã đăng' : 'Đã lên lịch' });
    if (r.work && r.work.stage === 'approved') ev.push({ ch: 'web', at: r.work.schedAt, item: id, st: 'Đã lên lịch', upd: true });
  });
  S.sched.forEach(e => { if (exists(e.item)) ev.push(e); });
  return ev;
}
const evTitle = e => exists(e.item) ? pubF(e.item).title : '(bài đã xóa)';
function attention() {
  const lim = (() => { const d = new Date(); d.setMonth(d.getMonth() - (S.settings.months || 12)); return d.getTime(); })();
  const out = { recheck: [], stale: [], nodate: [], mine: [] };
  allIds().forEach(id => {
    const r = rec(id), f = curF(id);
    if (f.refs.some(x => x.status === 'Cần kiểm tra lại' || x.status === 'Liên kết lỗi' || (x.date && new Date(x.date).getTime() < lim))) out.recheck.push(id);
    if (r.pub === 'published' && Math.max(r.pubAt || 0, r.updAt || 0) < lim) out.stale.push(id);
    if ((r.pub === 'published' || r.pub === 'scheduled') && (!f.refs.length || f.refs.some(x => !x.date))) out.nodate.push(id);
    if (USER && r.assignee === USER.u) out.mine.push(id);
  });
  return out;
}
function distStats() {
  const t = now(), day = t + 864e5;
  const open = e => e.st === 'Chưa đăng' || e.st === 'Đã lên lịch';
  const S2 = S.sched.filter(e => exists(e.item));
  let next24 = S2.filter(e => open(e) && e.at > t && e.at <= day).length, pending = 0;
  allIds().forEach(id => {
    const r = rec(id);
    if (r.pub === 'scheduled' && r.pubAt > t && r.pubAt <= day) next24++;
    if (r.work && r.work.stage === 'approved' && r.work.schedAt <= day) next24++;
    pending += Object.values(r.ch || {}).filter(c => c && c.status === 'Chờ duyệt').length;
  });
  return { manual: S2.filter(e => open(e) && e.at <= t).length, fail: S2.filter(e => e.st === 'Thất bại').length, next24, pending };
}

/* ========== 12. KHUNG, MENU, ĐIỀU HƯỚNG ========== */
const NAV = [
  ['tong-quan', 'Tổng quan', 'grid', () => can('admin:access')],
  ['kho', 'Kho nội dung', 'stack', () => canAny('draft:write', 'source:review', 'content:approve', 'content:publish', 'content:edit_any')],
  ['hang-cho', 'Hàng chờ biên tập', 'kanban', () => canAny('draft:write', 'source:review', 'content:approve')],
  ['phe-duyet', 'Phê duyệt', 'check', () => canAny('content:approve', 'content:publish')],
  ['danh-muc', 'Chuyên mục / Hashtag', 'tag', () => canAny('categories:manage', 'taxonomy:manage')],
  ['media', 'Media', 'image', () => can('media:manage')],
  ['binh-luan', 'Bình luận / Báo cáo', 'chat', () => can('comments:moderate')],
  ['thanh-vien', 'Thành viên / Quyền', 'users', () => can('roles:manage')],
  ['seo', 'SEO', 'search', () => canAny('draft:write', 'source:review', 'content:publish')],
  ['phat-hanh', 'Phát hành đa kênh', 'send', () => can('distribution:schedule')],
  ['analytics', 'Analytics', 'chart', () => can('analytics:view')],
  ['cai-dat', 'Lưu trữ / Cài đặt', 'archive', () => canAny('content:archive', 'roles:manage')]
];
const okView = k => { const n = NAV.find(x => x[0] === k); return !!n && n[3](); };
let CUR = { name: '', arg: '' }, curHash = '', dirty = false;
let ED = { id: null, editable: false, tagOrder: [] };
const UI = { kho: { st: '', cm: '', q: '', sort: 'new' }, cal: null, cmt: 'all', seo: '', media: { cm: '', q: '' }, an: { time: '28', ch: '', src: '', type: '' }, tab: 'trang' };

function navBadges() {
  const b = { 'hang-cho': 0, 'phe-duyet': 0, 'binh-luan': 0 };
  allIds().forEach(id => { const w = rec(id).work; if (w && w.stage !== 'approved') b['hang-cho']++; if (w && w.stage === 'approval') b['phe-duyet']++; });
  if (can('comments:moderate')) b['binh-luan'] = readComments().filter(c => cmtStatus(c) === 'pending').length;
  return b;
}
function renderNav() {
  const b = navBadges(), cur = (VIEWS[CUR.name] || {}).nav || CUR.name;
  $('#nav').innerHTML = NAV.filter(n => n[3]()).map(([k, label, icon]) => `<a href="#/${k}"${cur === k ? ' aria-current="page"' : ''}>${ic(icon)}<span>${esc(label)}</span>${b[k] ? `<span class="nb">${b[k]}<span class="sr"> mục cần xử lý</span></span>` : ''}</a>`).join('');
}
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [name = '', ...rest] = raw.split('/').map(s => { try { return decodeURIComponent(s); } catch (e) { return s; } });
  return { name: name || 'tong-quan', arg: rest.join('/') };
}
const noAccess = () => `<div class="card empty">${ic('lock')}<p><b>Bạn không có quyền vào mục này.</b></p><p>Vai trò ${esc(ROLES[USER.role])} chỉ dùng được các mục hiện trên menu.</p><a class="btn" href="#/tong-quan">Về Tổng quan</a></div>`;
function route(keepFocus) {
  if (!USER) return;
  const { name, arg } = parseHash();
  const key = VIEWS[name] ? name : 'tong-quan', v = VIEWS[key];
  CUR = { name: key, arg }; curHash = location.hash;
  closeMenu();
  const main = $('#main');
  $('#pageTitle').textContent = v.t;
  if (!okView(v.nav || key)) { main.innerHTML = noAccess(); }
  else { main.innerHTML = v.r(arg); if (v.after) v.after(arg); }
  renderNav();
  if (!keepFocus) { $('#pageTitle').focus({ preventScroll: true }); window.scrollTo(0, 0); }
}
/* làm mới nhẹ (sau khi đọc meta, tới giờ đăng…) – không phá thao tác đang dở */
function softRefresh() {
  if (!USER || dirty) return;
  const ae = document.activeElement;
  if (ae && $('#main').contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { renderNav(); return; }
  if (CUR.name === 'kho') renderKhoList();
  else if (CUR.name === 'seo') renderSeoList();
  else if (['tong-quan', 'hang-cho', 'phe-duyet'].includes(CUR.name) || (CUR.name === 'bai' && !ED.editable)) route(true);
  renderNav();
}
function openMenu() { $('#side').classList.add('open'); $('#scrim').hidden = false; $('#menuBtn').setAttribute('aria-expanded', 'true'); $('#menuBtn').setAttribute('aria-label', 'Đóng menu'); const a = $('#nav a'); if (a) a.focus(); }
function closeMenu() { const s = $('#side'); if (!s.classList.contains('open')) return; s.classList.remove('open'); $('#scrim').hidden = true; $('#menuBtn').setAttribute('aria-expanded', 'false'); $('#menuBtn').setAttribute('aria-label', 'Mở menu'); }
const pubBadge = r => `<span class="badge b-${r.pub}">${PUB[r.pub]}</span>`;
const stageBadge = r => r.work ? `<span class="badge b-${r.work.stage}">${STAGE[r.work.stage]}</span>${r.work.rejected ? ' <span class="badge b-red">Bị từ chối</span>' : ''}` : '<span class="sub">—</span>';
const extLink = (file, label = 'Xem trên web', cls = 'btn sm') => `<a class="${cls}" href="../${esc(file)}" target="_blank" rel="noopener">${ic('ext')}${esc(label)}<span class="sr"> (mở tab mới)</span></a>`;
/* danh sách chọn bài, nhóm theo chuyên mục */
function artOptions(sel, states = ['published', 'scheduled'], exclude = '') {
  const ids = allIds().filter(id => id !== exclude && (states.includes(rec(id).pub) || id === sel));
  const grp = c => ids.filter(id => pubF(id).cm === c.key).sort((a, b) => (rec(b).pubAt || 9e15) - (rec(a).pubAt || 9e15));
  const other = ids.filter(id => !catBy(pubF(id).cm) || catBy(pubF(id).cm).parent);
  return tops().map(c => { const g = grp(c); return g.length ? `<optgroup label="${esc(c.name)}">${g.map(id => opt(id, cut(pubF(id).title, 90), id === sel)).join('')}</optgroup>` : ''; }).join('')
    + (other.length ? `<optgroup label="Chưa có chuyên mục">${other.map(id => opt(id, cut(pubF(id).title || '(Chưa có tiêu đề)', 90), id === sel)).join('')}</optgroup>` : '');
}
function mediaList() {
  const map = new Map();
  const add = (p, id) => { if (!p) return; if (!map.has(p)) map.set(p, { path: p, ids: [] }); if (id && !map.get(p).ids.includes(id)) map.get(p).ids.push(id); };
  BASE.forEach(a => add(a.cover));
  allIds().forEach(id => add(curF(id).img, id));
  return [...map.values()];
}
const mediaTitle = m => m.ids.length ? curF(m.ids[0]).title : ((BASE.find(a => a.cover === m.path) || {}).title || m.path.split('/').pop());

/* ========== 13. TỔNG QUAN ========== */
function tileGroup(title, icon, tiles, foot = '') {
  return `<section class="card"><h2>${ic(icon)}${esc(title)}</h2><div class="tiles">${tiles.map(([label, val, href, cls]) => {
    const inner = `<b>${val === null ? '—' : val}</b><span>${esc(label)}</span>`;
    return href ? `<a class="tile ${cls || ''}" href="${href}">${inner}</a>` : `<div class="tile ${val === null ? 'na' : ''} ${cls || ''}">${inner}</div>`;
  }).join('')}</div>${foot}</section>`;
}
function flowHtml() {
  return `<ol class="flow">
    <li><span class="num">1</span><b>CMS trung tâm</b><small>Một nơi soạn, duyệt, lưu mọi bài và phiên bản</small></li>
    <li><span class="num">2</span><b>Chuẩn hóa nội dung gốc</b><small>Tiêu đề, sapo, ảnh + alt, hashtag, nguồn, SEO</small></li>
    <li><span class="num">3</span><b>Chuyển đổi theo nền tảng</b><span class="plats"><i>Website</i><i>Facebook</i><i>Zalo</i><i>TikTok</i></span></li>
    <li><span class="num">4</span><b>Đo lường</b><small>Analytics, Search Console, số liệu từng kênh (chưa kết nối)</small></li>
    <li><span class="num">5</span><b>Lưu trữ – Đánh giá – Cập nhật</b><small>Sửa theo quy trình, giữ URL gốc</small></li>
  </ol>`;
}
function vOverview() {
  const ids = allIds(), R = ids.map(rec);
  const nPub = k => R.filter(r => r.pub === k).length, nSt = k => R.filter(r => r.work && r.work.stage === k).length;
  const att = attention(), ds = distStats(), months = S.settings.months || 12;
  const K = okView('kho') ? k => `#/kho/${k}` : () => '', D = okView('phat-hanh') ? '#/phat-hanh' : '';
  const pend = readComments().filter(c => cmtStatus(c) === 'pending').length;
  const nNew = ids.filter(id => !BASE_BY[id]).length, t = now();
  const up = ids.filter(id => { const r = rec(id); return (r.pub === 'scheduled' && r.pubAt > t) || (r.work && r.work.stage === 'approved'); })
    .map(id => [id, rec(id).pub === 'scheduled' ? rec(id).pubAt : rec(id).work.schedAt]).sort((a, b) => a[1] - b[1]).slice(0, 6);
  const cmtTile = `<b>${pend}</b><span>Bình luận chờ duyệt (trên trình duyệt này)</span>`;
  return `
  <section class="card hello"><div><h2>Xin chào, ${esc(USER.u)} – ${esc(ROLES[USER.role])}</h2>
    <p>Hôm nay ${fmtD(t)}. Kho có ${ids.length} bài: ${BASE.length} bài nhập từ Bảng tin bài${nNew ? ` và ${nNew} bài tạo trong CMS` : ''}.</p>
    <div class="perms" aria-label="Quyền của bạn">${rolePerms(USER.role).map(p => `<span>${esc(p)}</span>`).join('')}</div></div></section>
  <div class="grid g2">
    ${tileGroup('Bài viết', 'stack', [['Đang công khai', nPub('published'), K('published')], ['Đã gỡ', nPub('unpublished'), K('unpublished')], ['Chưa từng xuất bản', nPub('never'), K('never')], ['Lưu trữ', nPub('archived'), K('archived')], ['Lên lịch', nPub('scheduled'), K('scheduled')]])}
    ${tileGroup('Phiên bản đang xử lý', 'edit', STAGES.map(([k, l]) => [l, nSt(k), K(k)]))}
    ${tileGroup('Cần chú ý', 'warn', [['Cần kiểm tra lại nguồn', att.recheck.length, K('recheck')], [`Quá ${months} tháng chưa cập nhật`, att.stale.length, K('stale')], ['Chưa có ngày xác nhận nguồn', att.nodate.length, K('nodate')], ['Bài giao cho bạn', att.mine.length, K('mine')]])}
    ${tileGroup('Phát hành đa kênh', 'send', [['Cần đăng thủ công', ds.manual, D, ds.manual ? 'hot' : ''], ['Lỗi', ds.fail, D, ds.fail ? 'hot' : ''], ['Lịch 24 giờ tới', ds.next24, D], ['Bản kênh chờ duyệt', ds.pending, D]], '<p class="sub" style="margin-top:8px">Đếm từ lịch đăng và bản đa kênh tạo trong CMS.</p>')}
    ${tileGroup('Website 7 ngày', 'chart', [['Người dùng', null], ['Lượt xem', null], ['Phiên', null], ['Thời gian tương tác', null]], noData())}
    <section class="card"><h2>${ic('chat')}Bình luận & tài khoản</h2>
      <div class="tiles">${can('comments:moderate') ? `<a class="tile" href="#/binh-luan">${cmtTile}</a>` : `<div class="tile">${cmtTile}</div>`}</div>
      <h3>Tài khoản theo vai trò</h3>
      <ul class="roles">${Object.entries(ROLES).map(([k, l]) => `<li><span>${l}</span><b>${ACCOUNTS.filter(a => a.role === k).length}</b></li>`).join('')}</ul>
      <p class="sub">3 tài khoản demo, không có tài khoản thật.</p></section>
  </div>
  <section class="card"><h2>${ic('send')}Quy trình nội dung đa kênh</h2>${flowHtml()}</section>
  <section class="card"><h2>${ic('cal')}Sắp xuất bản trên website</h2>${up.length ? `<ul class="list">${up.map(([id, at]) => `<li><span>${okView('kho') ? `<a class="linkbtn" href="#/bai/${esc(id)}">${esc(pubF(id).title)}</a>` : esc(pubF(id).title)}${rec(id).work && rec(id).work.stage === 'approved' ? ' <span class="badge b-approved">Bản cập nhật</span>' : ''}</span><small>${fmtDT(at)}</small></li>`).join('')}</ul>` : '<p class="empty">Không có bài nào đang chờ đến lịch.</p>'}</section>`;
}

/* ========== 14. KHO NỘI DUNG ========== */
const KHO_ST = [
  ['Công khai', Object.entries(PUB)],
  ['Phiên bản đang xử lý', [['work', 'Có phiên bản đang xử lý'], ...STAGES, ['approved', STAGE.approved]]],
  ['Cần chú ý', [['recheck', 'Cần kiểm tra lại nguồn'], ['stale', 'Quá hạn cập nhật'], ['nodate', 'Chưa có ngày xác nhận nguồn'], ['mine', 'Bài giao cho bạn']]]
];
const catOptions = sel => tops().map(t => opt(t.key, t.name, t.key === sel) + subsOf(t.key).map(s => opt(s.key, `   › ${s.name}`, s.key === sel)).join('')).join('');
function vLibrary(arg) {
  if (arg) UI.kho.st = arg;
  const K = UI.kho;
  return `${can('draft:write') ? `<form class="card" data-form="newDraft" novalidate><h2>${ic('plus')}Tạo bản nháp mới</h2>
      <div class="row"><div class="field grow"><label for="ndTitle">Tiêu đề</label><input id="ndTitle" name="title" maxlength="200" required></div>
      <div class="field"><label for="ndCm">Chuyên mục</label><select id="ndCm" name="cm">${tops().map(c => opt(c.key, c.name)).join('')}</select></div>
      <button class="btn pri">${ic('plus')}Tạo nháp</button></div></form>` : ''}
  <section class="card">
    <div class="filters" role="search" aria-label="Lọc bài">
      <div class="field"><label for="kSt">Trạng thái</label><select id="kSt" name="st" data-change="kho">${opt('', 'Tất cả trạng thái')}${KHO_ST.map(([g, list]) => `<optgroup label="${g}">${list.map(([v, l]) => opt(v, l, v === K.st)).join('')}</optgroup>`).join('')}</select></div>
      <div class="field"><label for="kCm">Chuyên mục</label><select id="kCm" name="cm" data-change="kho">${opt('', 'Tất cả chuyên mục')}${catOptions(K.cm)}</select></div>
      <div class="field grow"><label for="kQ">Tìm theo tiêu đề</label><input id="kQ" name="q" type="search" data-input="kho" value="${esc(K.q)}" autocomplete="off"></div>
      <div class="field"><label for="kSort">Sắp xếp</label><select id="kSort" name="sort" data-change="kho">${[['new', 'Mới cập nhật'], ['date', 'Ngày đăng mới nhất'], ['score', 'Điểm hoàn thiện thấp trước'], ['title', 'Tiêu đề A → Z']].map(([v, l]) => opt(v, l, v === K.sort)).join('')}</select></div>
    </div>
    <p class="sub" id="kCount" aria-live="polite"></p>
    <div class="tablewrap" id="khoList" style="margin-top:8px"></div>
  </section>`;
}
function renderKhoList() {
  const box = $('#khoList'); if (!box) return;
  const { st, cm, q, sort } = UI.kho, qq = fold(q.trim());
  const att = ['recheck', 'stale', 'nodate', 'mine'].includes(st) ? attention() : null;
  const ids = allIds().filter(id => {
    const r = rec(id), f = curF(id);
    if (st) {
      if (PUB[st]) { if (r.pub !== st) return false; }
      else if (st === 'work') { if (!r.work) return false; }
      else if (STAGE[st]) { if (!r.work || r.work.stage !== st) return false; }
      else if (att && !att[st].includes(id)) return false;
    }
    if (cm && f.cm !== cm && f.sub !== cm) return false;
    if (qq && !fold(f.title).includes(qq) && !fold((liveF(id) || {}).title).includes(qq)) return false;
    return true;
  });
  const H = Object.fromEntries(ids.map(id => [id, health(id).score]));
  const sorters = { new: (a, b) => lastT(b) - lastT(a), date: (a, b) => (rec(b).pubAt || 9e15) - (rec(a).pubAt || 9e15), score: (a, b) => H[a] - H[b], title: (a, b) => curF(a).title.localeCompare(curF(b).title, 'vi') };
  ids.sort(sorters[sort] || sorters.new);
  $('#kCount').textContent = `Hiển thị ${ids.length} / ${allIds().length} bài`;
  box.innerHTML = ids.length ? `<table class="tbl"><thead><tr><th scope="col">Bài</th><th scope="col">Công khai</th><th scope="col">Phiên bản đang xử lý</th><th scope="col">Hoàn thiện</th><th scope="col">Người được giao</th><th scope="col">Cập nhật</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>${ids.map(id => {
    const r = rec(id), f = curF(id), a = BASE_BY[id];
    return `<tr><td class="t"><a class="linkbtn" href="#/bai/${esc(id)}">${esc(f.title || '(Chưa có tiêu đề)')}</a><small>${esc(catLabel(f))} · ${esc(id)}</small></td>
      <td>${pubBadge(r)}<small>${r.pubAt ? fmtDT(r.pubAt) : ''}</small></td><td>${stageBadge(r)}</td><td>${meter(H[id])}</td>
      <td>${r.assignee ? esc(r.assignee) : '<span class="sub">Chưa giao</span>'}</td><td class="num">${fmtDT(lastT(id))}</td>
      <td class="acts"><a class="btn sm" href="#/bai/${esc(id)}">${ic('edit')}Mở</a>${a ? `<a class="btn sm icon" href="../${esc(a.file)}" target="_blank" rel="noopener" title="Xem trên web" aria-label="Xem trên web (mở tab mới)">${ic('ext')}</a>` : ''}</td></tr>`;
  }).join('')}</tbody></table>` : '<p class="empty">Không có bài nào khớp bộ lọc.</p>';
}

/* ========== 15. TRÌNH SOẠN BÀI ========== */
const subOptions = (cm, sel) => { const s = subsOf(cm); return s.length ? opt('', '— Chọn tiểu mục —') + s.map(c => opt(c.key, c.name, c.key === sel)).join('') : opt('', 'Chuyên mục này không có tiểu mục'); };
const imgPrev = p => p ? `<img src="../${esc(thumb(p))}" alt="" width="180" height="112">` : '<span class="noimg">Chưa có ảnh</span>';
const cnt = (id, max, min) => `<span class="count" data-cnt="${id}" data-max="${max}"${min ? ` data-min="${min}"` : ''}></span>`;
const refRow = (x = {}) => `<div class="refrow" data-ref>
  <input name="rName" value="${esc(x.name)}" aria-label="Tên tài liệu" placeholder="Tên tài liệu, cơ quan ban hành…" class="full" maxlength="200">
  <input name="rUrl" type="url" value="${esc(x.url)}" aria-label="URL tài liệu" placeholder="https://…" class="full" maxlength="500">
  <input name="rDate" type="date" value="${esc(x.date)}" aria-label="Ngày kiểm tra nguồn">
  <select name="rSt" aria-label="Trạng thái nguồn">${REF_ST.map(s => opt(s, s, s === (x.status || REF_ST[0]))).join('')}</select>
  <button class="btn icon warn" type="button" data-act="delRef" aria-label="Xóa nguồn này">${ic('trash')}</button></div>`;
const REF_HEAD = '<div class="refrow refhead" aria-hidden="true"><span>Tên tài liệu</span><span>URL</span><span>Ngày kiểm tra</span><span>Trạng thái</span><span></span></div>';

function edNotice(id, editable, frozen) {
  const r = rec(id), w = r.work, out = [];
  if (!w) {
    const btn = canEdit(id) && r.pub !== 'never' ? `<button class="btn sm pri" type="button" data-act="startUpdate" data-id="${esc(id)}">${ic('copy')}Tạo bản sao nháp để cập nhật</button>` : '';
    out.push(['lime', 'info', `Đang xem bản ${r.pub === 'published' ? 'công khai' : 'hiện hành'} (chỉ đọc). Muốn sửa: tạo bản sao nháp – bản công khai giữ nguyên cho tới khi bản sửa được duyệt và xuất bản lại, giữ URL gốc.`, btn]);
    if (!canEdit(id)) out.push(['amber', 'lock', !can('draft:write') ? 'Vai trò của bạn không có quyền draft:write – chỉ xem.' : `Bài đang giao cho ${r.assignee}; cần quyền content:edit_any để sửa.`]);
  } else {
    if (r.pub !== 'never') out.push(['lime', 'info', 'Đây là bản sao nháp để cập nhật bài đã có trên web; bản công khai chưa thay đổi.']);
    if (frozen) out.push(['amber', 'lock', w.stage === 'approval' ? 'Phiên bản đang chờ duyệt – nội dung bị khóa. Người duyệt có thể trả lại để sửa.' : `Đã duyệt, chờ xuất bản lúc ${fmtDT(w.schedAt)} – nội dung bị khóa.`]);
    else if (!editable) out.push(['amber', 'lock', !can('draft:write') ? 'Vai trò của bạn không có quyền draft:write – chỉ xem.' : `Bài đang giao cho ${r.assignee}; cần quyền content:edit_any để sửa.`]);
    if (w.rejected) out.push(['red', 'warn', `Bị từ chối: ${w.rejected}`]);
  }
  return out.map(([c, i, t, b]) => `<div class="note ${c}">${ic(i)}<div>${esc(t)}${b ? `<div style="margin-top:8px">${b}</div>` : ''}</div></div>`).join('');
}
function wfButtons(id) {
  const r = rec(id), w = r.work, B = [], qid = esc(id);
  const b = (label, act, cls = '', icon = 'chevr') => B.push(`<button class="btn ${cls}" type="button" data-act="${act}" data-id="${qid}">${ic(icon)}${esc(label)}</button>`);
  const mv = (to, label, cls = '', icon = 'chevr') => { if (allowMove(id, w.stage, to)) B.push(`<button class="btn ${cls}" type="button" data-act="move" data-id="${qid}" data-to="${to}">${ic(icon)}${esc(label)}</button>`); };
  const A = can('content:approve'), P = can('content:publish'), AR = can('content:archive');
  if (!w) {
    if (r.pub === 'published') { if (P) b('Gỡ khỏi web', 'unpublish', 'warn', 'x'); if (AR) b('Lưu trữ', 'archive', '', 'archive'); }
    if (r.pub === 'unpublished') { if (P) b('Xuất bản lại', 'republish', 'pri', 'send'); if (AR) b('Lưu trữ', 'archive', '', 'archive'); }
    if (r.pub === 'archived' && AR) b('Khôi phục từ lưu trữ', 'unarchive', '', 'refresh');
    if (r.pub === 'scheduled' && P) { b('Xuất bản ngay', 'publishNow', 'pri', 'send'); b('Đổi lịch', 'reschedule', '', 'cal'); b('Hủy lịch (về Chờ duyệt)', 'cancelSched', 'warn', 'x'); }
    if (r.pub !== 'never' && canEdit(id)) b('Tạo bản sao nháp để cập nhật', 'startUpdate', '', 'copy');
  } else {
    if (w.stage === 'draft') { mv('editing', 'Bắt đầu biên tập', 'pri'); mv('review', 'Gửi kiểm tra nguồn & SEO'); }
    if (w.stage === 'editing') { mv('review', 'Gửi kiểm tra nguồn & SEO', 'pri'); mv('draft', 'Về bản nháp', '', 'chevl'); }
    if (w.stage === 'review') { mv('approval', 'Đạt – gửi duyệt', 'pri', 'check'); mv('editing', 'Trả về biên tập', '', 'chevl'); }
    if (w.stage === 'approval') { if (A && P) { b('Duyệt & xuất bản', 'approve', 'pri', 'send'); b('Duyệt & lên lịch', 'approveSched', '', 'cal'); } if (A) { b('Trả lại kèm nhận xét', 'returnW', '', 'chevl'); b('Từ chối', 'reject', 'warn', 'x'); } }
    if (w.stage === 'approved' && P) { b('Xuất bản ngay', 'publishNow', 'pri', 'send'); b('Đổi lịch', 'reschedule', '', 'cal'); b('Hủy lịch (về Chờ duyệt)', 'cancelSched', 'warn', 'x'); }
  }
  return B.length ? `<div class="wfbtns">${B.join('')}</div>` : `<p class="sub">Vai trò ${esc(ROLES[USER.role])} không có thao tác ở bước này.</p>`;
}
function workflowCard(id) {
  const r = rec(id), w = r.work;
  const idx = w ? ['draft', 'editing', 'review', 'approval', 'approved'].indexOf(w.stage) : -1;
  const steps = [...STAGES.map(s => s[1]), 'Xuất bản'];
  const cls = i => !w ? (r.pub === 'never' ? '' : 'done') : i < idx ? 'done' : i === idx ? 'cur' : '';
  const canAssign = can('content:edit_any') || (can('draft:write') && (!r.assignee || r.assignee === USER.u));
  return `<section class="card" id="wfCard"><h2>${ic('kanban')}Quy trình</h2>
    <dl class="kv"><dt>Công khai</dt><dd>${pubBadge(r)}${r.pubAt ? ` <small class="sub">${fmtDT(r.pubAt)}</small>` : ''}</dd>
      <dt>Phiên bản</dt><dd>${w ? stageBadge(r) : '<span class="sub">Không có bản đang xử lý</span>'}</dd>
      ${r.updAt ? `<dt>Cập nhật</dt><dd>${fmtDT(r.updAt)}</dd>` : ''}
      <dt><label for="wfAs">Người được giao</label></dt><dd><select id="wfAs" data-change="assign" data-id="${esc(id)}"${canAssign ? '' : ' disabled'}>${opt('', 'Chưa giao')}${ACCOUNTS.map(x => opt(x.u, accLabel(x.u), x.u === r.assignee)).join('')}</select></dd></dl>
    <ol class="steps" aria-label="Các bước">${steps.map((s, i) => `<li class="${cls(i)}"${cls(i) === 'cur' ? ' aria-current="step"' : ''}>${esc(s)}</li>`).join('')}</ol>
    ${wfButtons(id)}</section>`;
}
function notesCard(id) {
  const r = rec(id), canNote = canAny('draft:write', 'source:review', 'content:approve');
  return `<section class="card" id="notesCard"><h2>${ic('chat')}Nhận xét biên tập</h2>
    ${r.notes.length ? `<ul class="notes">${r.notes.slice().reverse().map(n => `<li><b>${esc(n.who)}</b><small>${fmtDT(n.t)}</small><p>${esc(n.text)}</p></li>`).join('')}</ul>` : '<p class="sub" style="margin-bottom:10px">Chưa có nhận xét.</p>'}
    ${canNote ? `<form data-form="note" data-id="${esc(id)}" class="stack" novalidate><label class="sr" for="noteTxt">Nhận xét mới</label><textarea id="noteTxt" name="text" rows="3" placeholder="Viết nhận xét cho người biên tập…" maxlength="1000"></textarea><div><button class="btn sm dark">${ic('plus')}Thêm nhận xét</button></div></form>` : ''}</section>`;
}
function chBox(id, k, canCh) {
  const c = (rec(id).ch || {})[k] || {};
  if (!c.text) return '';
  return `<details class="chbox" open><summary>${CH[k]} – ${esc(c.status || 'Bản nháp')}${c.t ? ` · ${fmtDT(c.t)}` : ''}</summary>
    <div class="stack"><label class="sr" for="ch-${k}">Nội dung ${CH[k]}</label><textarea id="ch-${k}" rows="${k === 'tiktok' ? 11 : 7}"${canCh ? '' : ' readonly'}>${esc(c.text)}</textarea>
    <div class="row c"><label for="chs-${k}" class="sub">Trạng thái</label><select id="chs-${k}" style="width:auto"${canCh ? '' : ' disabled'}>${CH_ST.map(s => `<option${s === c.status ? ' selected' : ''}${s === 'Đã duyệt' && !can('content:approve') && c.status !== 'Đã duyệt' ? ' disabled' : ''}>${s}</option>`).join('')}</select>
    ${canCh ? `<button class="btn sm pri" type="button" data-act="saveCh" data-id="${esc(id)}" data-ch="${k}">Lưu bản ${CH[k]}</button>` : ''}<button class="btn sm" type="button" data-act="copy" data-src="ch-${k}">${ic('copy')}Sao chép</button></div></div></details>`;
}
function channelCard(id) {
  const r = rec(id), canCh = canAny('draft:write', 'distribution:schedule');
  const nextSch = k => { const e = S.sched.filter(x => x.item === id && x.ch === k && x.st !== 'Đã đăng').sort((a, b) => a.at - b.at)[0]; return e ? `${fmtDT(e.at)} · ${e.st}` : '—'; };
  const webWhen = r.work && r.work.stage === 'approved' ? `Cập nhật ${fmtDT(r.work.schedAt)}` : (r.pub === 'published' || r.pub === 'scheduled') ? fmtDT(r.pubAt) : '—';
  const rows = [['web', CH_FORM.web, pubBadge(r), webWhen], ...SOCIAL.map(k => { const c = (r.ch || {})[k]; return [k, CH_FORM[k], c && c.text ? `<span class="badge ${c.status === 'Đã duyệt' ? 'b-ok' : c.status === 'Chờ duyệt' ? 'b-approval' : 'b-draft'}">${esc(c.status || 'Bản nháp')}</span>` : '<span class="sub">Chưa tạo</span>', nextSch(k)]; })];
  return `<section class="card chcard" id="chCard"><h2>${ic('send')}Phiên bản đa kênh</h2>
    <div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Kênh</th><th scope="col">Hình thức</th><th scope="col">Trạng thái</th><th scope="col">Lịch đăng</th></tr></thead><tbody>${rows.map(([k, f, s, w]) => `<tr><td><b>${CH[k]}</b></td><td>${esc(f)}</td><td>${s}</td><td class="num">${esc(w)}</td></tr>`).join('')}</tbody></table></div>
    <div class="row c" style="margin-top:12px">${canCh ? `<button class="btn dark" type="button" data-act="genCh" data-id="${esc(id)}">${ic('refresh')}Dựng bản nháp từ nội dung gốc</button>` : ''}${okView('phat-hanh') ? `<a class="btn" href="#/phat-hanh/${esc(id)}">${ic('cal')}Lên lịch đăng</a>` : ''}</div>
    <div class="note amber" style="margin-top:10px">${ic('warn')}<span>Bản nháp sinh theo quy tắc cố định, không dùng AI: Facebook = tiêu đề + sapo rút gọn + 3 hashtag + link; Zalo = tiêu đề + 1 câu + link; TikTok = khung kịch bản 30–60 giây. Biên tập viên cần đọc và sửa trước khi đăng.</span></div>
    ${SOCIAL.map(k => chBox(id, k, canCh)).join('')}</section>`;
}
function historyCard(id) {
  const r = rec(id), canR = canEdit(id) && !(r.work && ['approval', 'approved'].includes(r.work.stage));
  const rows = r.hist.map((h, i) => [h, i]).reverse();
  return `<section class="card" id="histCard"><h2>${ic('refresh')}Lịch sử phiên bản</h2>
    <div class="scrollbox"><table class="tbl"><thead><tr><th scope="col">Thời gian</th><th scope="col">Người</th><th scope="col">Thay đổi</th><th scope="col"><span class="sr">Khôi phục</span></th></tr></thead><tbody>
    ${rows.map(([h, i]) => { const has = h.snap || (i === 0 && BASE_BY[id]); return `<tr><td class="num">${fmtDT(h.t)}</td><td>${esc(h.who || 'Hệ thống')}</td><td>${esc(h.what)}</td><td class="acts">${has && canR ? `<button class="btn sm" type="button" data-act="restore" data-id="${esc(id)}" data-i="${i}">Khôi phục</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table></div><p class="sub" style="margin-top:8px">Khôi phục = chép nội dung phiên bản đó vào bản nháp đang xử lý; bản công khai không đổi cho tới khi được duyệt.</p></section>`;
}

function vEditor(id) {
  if (!exists(id)) return `<div class="card empty"><p>Không tìm thấy bài “${esc(id)}”.</p><a class="btn" href="#/kho">Về Kho nội dung</a></div>`;
  const r = rec(id), a = BASE_BY[id], w = r.work, f = curF(id);
  const locked = slugLocked(id), frozen = !!w && ['approval', 'approved'].includes(w.stage);
  const editable = !!w && canEdit(id) && !frozen;
  ED = { id, editable, tagOrder: f.tags.slice() };
  dirty = false;
  const tagList = [...allTags(), ...f.tags.filter(t => !allTags().includes(t))];
  return `<div class="edhead"><a class="btn sm" href="#/kho">${ic('back')}Kho nội dung</a><div class="badges">${pubBadge(r)} ${stageBadge(r)}</div>
    <div class="acts"><button class="btn sm" type="button" data-act="preview">${ic('eye')}Xem trước</button>${a ? extLink(a.file) : `<span class="btn sm" aria-disabled="true" title="Bài tạo trong bản mô phỏng chưa có trang thật">${ic('ext')}Chưa có trang web</span>`}</div></div>
  ${edNotice(id, editable, frozen)}
  <div class="edgrid"><div class="edmain">
    <form id="edForm" class="card form" data-form="editor" novalidate>
      <fieldset id="edFs" class="stack"${editable ? '' : ' disabled'}><legend class="sr">Nội dung bài viết</legend>
        <div class="field"><div class="lab"><label for="fTitle">Tiêu đề</label>${cnt('fTitle', 90)}</div><input id="fTitle" name="title" value="${esc(f.title)}" maxlength="200" required aria-describedby="fTitle-h"><small class="hint" id="fTitle-h">Gợi ý không quá 90 ký tự.</small></div>
        <div class="field"><label for="fSlug">Slug (đường dẫn bài)</label><div class="slugrow"><span>xbsvn.io.vn/</span><input id="fSlug" name="slug" value="${esc(f.slug)}"${locked ? ' readonly aria-readonly="true"' : ''} data-auto="${!locked && f.slug === slugify(f.title) ? 1 : 0}" spellcheck="false" maxlength="90" aria-describedby="fSlug-h"><span>.html</span></div>
          <small class="hint" id="fSlug-h">${locked ? `<span class="lockline">${ic('lock')}Bài đã xuất bản – giữ URL gốc, không sửa slug.</span>` : 'Tự tạo từ tiêu đề; chữ thường không dấu, nối bằng gạch ngang.'}</small></div>
        <div class="field"><div class="lab"><label for="fSapo">Sapo</label>${cnt('fSapo', 300)}</div><textarea id="fSapo" name="sapo" rows="3" maxlength="600" aria-describedby="fSapo-h">${esc(f.sapo)}</textarea><small class="hint" id="fSapo-h">Đoạn tóm tắt đầu bài, gợi ý không quá 300 ký tự.</small></div>
        <div class="field"><div class="lab"><label for="fBody">Nội dung</label><span class="count" data-words="fBody"></span></div><textarea id="fBody" name="body" rows="9" placeholder="${a ? 'Để trống = giữ nguyên nội dung đầy đủ trên trang bài.' : 'Viết nội dung bài…'}">${esc(f.body)}</textarea>
          ${a ? `<small class="hint">Nội dung đầy đủ (${(a.words || 0).toLocaleString('vi-VN')} chữ) nằm ở trang bài; bản mô phỏng chỉ lưu bản sửa trong trình duyệt.</small>` : ''}</div>
        <div class="two"><div class="field"><label for="fCm">Chuyên mục</label><select id="fCm" name="cm" data-change="edCm">${opt('', '— Chọn chuyên mục —')}${tops().map(c => opt(c.key, c.name, c.key === f.cm)).join('')}</select></div>
          <div class="field"><label for="fSub">Tiểu mục</label><select id="fSub" name="sub">${subOptions(f.cm, f.sub)}</select></div></div>
        <fieldset class="field"><legend><span>Hashtag</span><span class="count" id="tagCount"></span></legend>
          <div class="chips">${tagList.map(t => `<label class="chip"><input type="checkbox" name="tag" value="${esc(t)}"${f.tags.includes(t) ? ' checked' : ''} data-change="edTag"><span>${esc(t)}</span></label>`).join('')}</div>
          <small class="hint">Chọn từ bộ từ khóa chung, tối đa 12 (nên từ 3).</small></fieldset>
        <div class="two"><div class="field"><label for="fAuthor">Tác giả</label><input id="fAuthor" name="author" value="${esc(f.author)}" maxlength="120"></div>
          <div class="field"><label for="fRev">Người kiểm tra</label><select id="fRev" name="reviewer">${opt('', '— Chưa có —')}${ACCOUNTS.map(x => opt(x.u, accLabel(x.u), x.u === f.reviewer)).join('')}</select></div></div>
        <div class="field"><span class="lab" id="fImgL">Ảnh đại diện</span><div class="imgpick" role="group" aria-labelledby="fImgL"><span id="fImgBox">${imgPrev(f.img)}</span>
          <div><input type="hidden" name="img" id="fImg" value="${esc(f.img)}">
            <div class="row c"><button class="btn sm" type="button" data-act="pickImg">${ic('image')}Chọn từ thư viện Media</button><button class="btn sm" type="button" data-act="clearImg">Bỏ ảnh</button></div>
            <span class="path" id="fImgPath">${esc(f.img || 'Chưa chọn ảnh')}</span>
            <div class="field"><label for="fAlt">Mô tả ảnh (alt)</label><input id="fAlt" name="alt" value="${esc(f.alt)}" maxlength="200" placeholder="Mô tả ngắn nội dung ảnh"></div></div></div></div>
        <fieldset class="field"><legend>3 bài liên quan</legend><div class="stack">
          ${[0, 1, 2].map(i => `<div><label class="sr" for="fRel${i}">Bài liên quan ${i + 1}</label><select id="fRel${i}" name="rel${i}">${opt('', `— Bài liên quan ${i + 1} —`)}${artOptions(f.related[i], ['published', 'scheduled'], id)}</select></div>`).join('')}
          <div class="row c"><button class="btn sm" type="button" data-act="suggestRel">${ic('tag')}Gợi ý theo hashtag chung</button><small class="hint">Để trống thì trang bài tự chọn “Tin liên quan” theo hashtag chung như web hiện tại.</small></div></div></fieldset>
        <div class="formsec"><h3>SEO</h3>
          <div class="field"><div class="lab"><label for="fSeoT">SEO title</label>${cnt('fSeoT', 60)}</div><input id="fSeoT" name="seoTitle" value="${esc(f.seoTitle)}" maxlength="120" aria-describedby="fSeoT-h"><small class="hint" id="fSeoT-h">Để trống = dùng tiêu đề bài. Google thường hiện khoảng 60 ký tự.</small></div>
          <div class="field"><div class="lab"><label for="fMeta">Meta description</label>${cnt('fMeta', 160, 50)}</div><textarea id="fMeta" name="meta" rows="3" maxlength="400" aria-describedby="fMeta-h">${esc(f.meta)}</textarea><small class="hint" id="fMeta-h">Nên 50–160 ký tự.${a && META[id] && !r.liveF && !w ? ' Giá trị đang hiện đọc từ thẻ meta của trang bài.' : ''}</small></div>
          <div class="field"><label for="fCanon">Canonical</label><input id="fCanon" name="canonical" type="url" value="${esc(f.canonical)}" placeholder="${esc(DOMAIN + f.slug + '.html')}" maxlength="300" aria-describedby="fCanon-h"><small class="hint" id="fCanon-h">Để trống = dùng URL gốc của bài.</small></div></div>
        <div class="formsec"><h3>Tài liệu tham khảo</h3>
          <div class="refs" id="refs">${f.refs.length ? REF_HEAD + f.refs.map(x => refRow(x)).join('') : ''}</div>
          <p class="sub" id="refEmpty"${f.refs.length ? ' hidden' : ''}>Chưa có nguồn tham khảo.</p>
          <div><button class="btn sm" type="button" data-act="addRef">${ic('plus')}Thêm nguồn</button></div></div>
        <div class="formsec"><h3>Ghi chú cập nhật</h3>
          <div class="field"><label for="fNote">Ghi chú cho lần sửa này</label><textarea id="fNote" name="note" rows="3" maxlength="600" aria-describedby="fNote-h">${esc(f.note)}</textarea><small class="hint" id="fNote-h">${r.pub !== 'never' ? 'Nên ghi lý do và nội dung sửa; thời điểm cập nhật được ghi tự động khi xuất bản lại.' : 'Ghi chú nội bộ cho lần biên tập này.'}</small></div>
          ${r.updAt ? `<p class="sub">Cập nhật công khai gần nhất: ${fmtDT(r.updAt)}${r.updNote ? ` – ${esc(r.updNote)}` : ''}</p>` : ''}</div>
      </fieldset>
      <div class="formact"><button class="btn pri" type="submit"${editable ? '' : ' disabled'}>${ic('check')}Lưu phiên bản</button>
        <button class="btn" type="button" data-act="preview">${ic('eye')}Xem trước</button>
        ${w && r.pub !== 'never' && canEdit(id) && !frozen ? `<button class="btn warn" type="button" data-act="discard" data-id="${esc(id)}">${ic('trash')}Hủy bản sao nháp</button>` : ''}
        ${r.pub === 'never' && canEdit(id) ? `<button class="btn warn" type="button" data-act="delDraft" data-id="${esc(id)}">${ic('trash')}Xóa bản nháp</button>` : ''}
        <span class="sub" id="saveState" aria-live="polite">${editable ? '' : 'Chỉ xem'}</span></div>
    </form>
    ${channelCard(id)}
    ${historyCard(id)}
  </div>
  <aside class="edside" aria-label="Quy trình và chất lượng bài">${workflowCard(id)}<section class="card" id="health">${healthHtml(health(id))}</section>${notesCard(id)}</aside></div>`;
}
function readForm() {
  const F = $('#edForm'), v = n => (F.elements[n] && F.elements[n].value != null ? F.elements[n].value : '');
  const checked = $$('input[name="tag"]:checked', F).map(x => x.value);
  return {
    title: v('title').trim(), slug: v('slug').trim(), sapo: v('sapo').trim(), body: v('body').trim(), cm: v('cm'), sub: v('sub'),
    tags: [...ED.tagOrder.filter(t => checked.includes(t)), ...checked.filter(t => !ED.tagOrder.includes(t))],
    author: v('author').trim(), reviewer: v('reviewer'), img: v('img'), alt: v('alt').trim(),
    related: [0, 1, 2].map(i => v('rel' + i)), seoTitle: v('seoTitle').trim(), meta: v('meta').trim(), canonical: v('canonical').trim(),
    refs: $$('[data-ref]', F).map(row => ({ name: $('[name=rName]', row).value.trim(), url: $('[name=rUrl]', row).value.trim(), date: $('[name=rDate]', row).value, status: $('[name=rSt]', row).value })).filter(x => x.name || x.url),
    note: v('note').trim()
  };
}
function updCounters() {
  $$('[data-cnt]').forEach(c => { const el = document.getElementById(c.dataset.cnt); if (!el) return; const n = el.value.length, max = +c.dataset.max, min = +(c.dataset.min || 0); c.textContent = `${n}/${max}`; c.classList.toggle('over', n > max || (min > 0 && n > 0 && n < min)); });
  $$('[data-words]').forEach(c => { const el = document.getElementById(c.dataset.words); if (el) c.textContent = `${countWords(el.value)} chữ`; });
  const tc = $('#tagCount');
  if (tc) { const boxes = $$('#edForm input[name="tag"]'), n = boxes.filter(x => x.checked).length; tc.textContent = `${n}/12`; tc.classList.toggle('over', n > 12); boxes.forEach(x => { x.disabled = !x.checked && n >= 12; }); }
}
let hTimer;
function markDirty() {
  if (!ED.editable) return;
  dirty = true;
  const s = $('#saveState'); if (s) s.textContent = 'Có thay đổi chưa lưu';
  updCounters();
  clearTimeout(hTimer);
  hTimer = setTimeout(() => { const h = $('#health'); if (h && $('#edForm')) h.innerHTML = healthHtml(health(ED.id, readForm())); }, 200);
}
function afterEditor() {
  const F = $('#edForm'); if (!F) return;
  updCounters();
  const onInput = e => {
    const t = e.target;
    if (t.name === 'title') { const s = $('#fSlug'); if (s && s.dataset.auto === '1' && !s.readOnly) s.value = slugify(t.value); }
    if (t.name === 'slug') t.dataset.auto = '0';
    markDirty();
  };
  F.addEventListener('input', onInput);
  F.addEventListener('change', onInput);
}
/* lưu phiên bản đang xử lý; silent = lưu trước khi chuyển bước */
function saveEditor(silent) {
  const id = ED.id, F = $('#edForm');
  if (!F || !ED.editable || !rec(id).work) return true;
  const f = readForm();
  $$('[aria-invalid]', F).forEach(x => x.removeAttribute('aria-invalid'));
  const bad = (name, msg) => { const el = F.elements[name]; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } toast(msg); return false; };
  if (!f.title) return bad('title', 'Tiêu đề không được để trống.');
  if (slugLocked(id)) f.slug = (liveF(id) || curF(id)).slug;
  else if (!SLUG_RE.test(f.slug)) return bad('slug', 'Slug chỉ gồm chữ thường không dấu, số và gạch ngang.');
  else if (slugTaken(f.slug, id)) return bad('slug', 'Slug này đã có bài khác dùng.');
  if (f.canonical && !safeUrl(f.canonical)) return bad('canonical', 'Canonical phải là URL bắt đầu bằng http:// hoặc https://');
  if (f.refs.some(x => x.url && !safeUrl(x.url))) { toast('URL tài liệu tham khảo phải bắt đầu bằng http:// hoặc https://'); return false; }
  if (f.tags.length > 12) { toast('Tối đa 12 hashtag.'); return false; }
  const r = mut(id), ch = diffF(normF(r.work.f), f);
  if (!ch.length) { dirty = false; if (!silent) { toast('Không có thay đổi để lưu.'); const s = $('#saveState'); if (s) s.textContent = ''; } return true; }
  r.work.f = f; r.work.t = now();
  logH(r, `Lưu phiên bản – sửa ${ch.join(', ')}`, f);
  save(); dirty = false;
  if (!silent) { route(true); toast('Đã lưu phiên bản.'); }
  return true;
}

/* ========== 16. HÀNG CHỜ BIÊN TẬP (kanban) ========== */
function kCard(id, k, i) {
  const f = curF(id), r = rec(id), prev = (STAGES[i - 1] || [])[0], next = (STAGES[i + 1] || [])[0];
  const canPrev = prev && allowMove(id, k, prev), canNext = next && allowMove(id, k, next);
  const drag = STAGES.some(([s]) => s !== k && allowMove(id, k, s));
  return `<li class="kcard" data-id="${esc(id)}"${drag ? ' draggable="true"' : ''}>
    <a href="#/bai/${esc(id)}" class="kt">${esc(f.title || '(Chưa có tiêu đề)')}</a><small>${esc(catLabel(f))}${r.pub !== 'never' ? ' · bản cập nhật' : ''}</small>
    <div class="kmeta"><span>${ic('user')}${esc(r.assignee || 'Chưa giao')}</span><span>${health(id).score}/100</span></div>
    ${r.work.rejected ? '<span class="badge b-red">Bị từ chối</span>' : ''}
    <div class="kbtns">${canPrev ? `<button class="btn sm icon" type="button" data-act="move" data-id="${esc(id)}" data-to="${prev}" aria-label="Chuyển “${esc(cut(f.title, 40))}” về ${STAGE[prev]}">${ic('chevl')}</button>` : ''}${canNext ? `<button class="btn sm icon" type="button" data-act="move" data-id="${esc(id)}" data-to="${next}" aria-label="Chuyển “${esc(cut(f.title, 40))}” sang ${STAGE[next]}">${ic('chevr')}</button>` : ''}</div></li>`;
}
function vQueue() {
  const by = Object.fromEntries(STAGES.map(([k]) => [k, []]));
  allIds().forEach(id => { const w = rec(id).work; if (w && by[w.stage]) by[w.stage].push(id); });
  Object.values(by).forEach(l => l.sort((a, b) => rec(b).work.t - rec(a).work.t));
  return `<p class="note">${ic('info')}<span>Kéo thẻ sang cột khác hoặc dùng nút mũi tên. Chuyển sang “Chờ duyệt” cần quyền source:review (chỉ từ “Kiểm tra nguồn & SEO”); rời “Chờ duyệt” cần content:approve. Bài đã đăng muốn sửa: mở bài và bấm “Tạo bản sao nháp để cập nhật”.</span></p>
  <div class="kanban">${STAGES.map(([k, name], i) => `<section class="kcol" aria-labelledby="kc-${k}"><h2 id="kc-${k}">${name} <span class="badge">${by[k].length}</span></h2>
    <ul class="klist" data-drop="${k}">${by[k].map(id => kCard(id, k, i)).join('') || `<li class="kempty">Trống${i === 0 && can('draft:write') ? ' – tạo nháp ở Kho nội dung' : ''}</li>`}</ul></section>`).join('')}</div>`;
}
function moveStage(id, to) {
  const w0 = rec(id).work; if (!w0) return;
  const from = w0.stage; if (from === to) return;
  if (!allowMove(id, from, to)) { toast('Vai trò của bạn không được chuyển bước này.'); return; }
  if (CUR.name === 'bai' && dirty && !saveEditor(true)) return;
  const r = mut(id); r.work.stage = to; r.work.t = now();
  if (to === 'approval') { r.work.sentBy = USER.u; r.work.sentAt = now(); delete r.work.rejected; }
  logH(r, `Chuyển bước: ${STAGE[from]} → ${STAGE[to]}`);
  save(); route(true);
  toast(`Đã chuyển sang “${STAGE[to]}”.`);
  const card = $(`.kcard[data-id="${CSS.escape(id)}"] .kt`); if (card) card.focus();
}

/* ========== 17. PHÊ DUYỆT ========== */
function vApproval() {
  const A = can('content:approve'), P = can('content:publish'), t = now();
  const wait = allIds().filter(id => (rec(id).work || {}).stage === 'approval').sort((a, b) => (rec(a).work.sentAt || 0) - (rec(b).work.sentAt || 0));
  const sched = allIds().filter(id => { const r = rec(id); return r.pub === 'scheduled' || (r.work && r.work.stage === 'approved'); })
    .map(id => [id, rec(id).work && rec(id).work.stage === 'approved' ? rec(id).work.schedAt : rec(id).pubAt]).sort((a, b) => a[1] - b[1]);
  const b = (act, id, label, cls = '', icon = 'chevr') => `<button class="btn sm ${cls}" type="button" data-act="${act}" data-id="${esc(id)}">${ic(icon)}${label}</button>`;
  return `${A ? '' : `<p class="note amber">${ic('lock')}<span>Vai trò của bạn chưa có quyền content:approve – chỉ xem danh sách.</span></p>`}
  <section class="card"><h2>${ic('check')}Chờ duyệt (${wait.length})</h2>${wait.length ? `<div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Bài</th><th scope="col">Loại</th><th scope="col">Gửi duyệt</th><th scope="col">Hoàn thiện</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>
    ${wait.map(id => { const r = rec(id), f = curF(id); return `<tr><td class="t"><a class="linkbtn" href="#/bai/${esc(id)}">${esc(f.title)}</a><small>${esc(catLabel(f))}</small></td><td>${r.pub === 'never' ? 'Bài mới' : 'Bản cập nhật'}</td><td>${esc(r.work.sentBy || '—')}<small>${fmtDT(r.work.sentAt)}</small></td><td>${meter(health(id).score)}</td>
      <td class="acts">${A && P ? b('approve', id, 'Duyệt & xuất bản', 'pri', 'send') + b('approveSched', id, 'Lên lịch', '', 'cal') : ''}${A ? b('returnW', id, 'Trả lại', '', 'chevl') + b('reject', id, 'Từ chối', 'warn', 'x') : ''}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<p class="empty">Không có bài chờ duyệt. Bài đến đây sau bước “Kiểm tra nguồn & SEO”.</p>'}</section>
  <section class="card"><h2>${ic('cal')}Đã duyệt, chờ đến lịch (${sched.length})</h2>${sched.length ? `<div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Bài</th><th scope="col">Loại</th><th scope="col">Lịch xuất bản</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>
    ${sched.map(([id, at]) => { const r = rec(id), upd = r.work && r.work.stage === 'approved'; return `<tr><td class="t"><a class="linkbtn" href="#/bai/${esc(id)}">${esc((upd ? curF(id) : pubF(id)).title)}</a><small>${esc(catLabel(pubF(id)))}</small></td><td>${upd ? 'Bản cập nhật' : 'Bài mới'}</td><td class="num">${fmtDT(at)}${at <= t ? ' <span class="badge b-review">Đến giờ</span>' : ''}</td>
      <td class="acts">${P ? b('publishNow', id, 'Xuất bản ngay', 'pri', 'send') + b('reschedule', id, 'Đổi lịch', '', 'cal') + b('cancelSched', id, 'Hủy lịch', 'warn', 'x') : ''}</td></tr>`; }).join('')}
    </tbody></table></div><p class="sub" style="margin-top:8px">Gồm các bài có ngày đăng sau hôm nay trong Bảng tin bài và bài được lên lịch trong CMS. Đến giờ, bài tự chuyển sang “Đang công khai”.</p>` : '<p class="empty">Không có bài chờ đến lịch.</p>'}</section>`;
}

/* ========== 18. CHUYÊN MỤC / TIỂU MỤC / HASHTAG ========== */
function vTax() {
  const C = can('categories:manage'), T = can('taxonomy:manage'), cc = catCounts(), tc = tagCounts();
  const rows = tops().flatMap(t => [t, ...subsOf(t.key)]);
  const tags = allTags().slice().sort((a, b) => ((tc[b] || {}).all || 0) - ((tc[a] || {}).all || 0) || a.localeCompare(b, 'vi'));
  return `<section class="card"><h2>${ic('stack')}Chuyên mục & tiểu mục${C ? `<span class="spacer"></span><button class="btn sm pri" type="button" data-act="catEdit">${ic('plus')}Thêm danh mục</button>` : ''}</h2>
    ${C ? '' : `<p class="note" style="margin-bottom:12px">${ic('lock')}<span>Chỉ xem: cần quyền categories:manage để thêm/sửa danh mục.</span></p>`}
    <div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Tên</th><th scope="col">Cấp</th><th scope="col" class="num">Số bài</th><th scope="col" class="num">Đang công khai</th><th scope="col">Trang trên web</th><th scope="col">Trang chủ</th><th scope="col">Trạng thái</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>
    ${rows.map(c => { const n = cc[c.key] || { all: 0, pub: 0 }; return `<tr><td>${c.parent ? '<span aria-hidden="true">↳ </span>' : ''}<b>${esc(c.name)}</b>${c.parent ? `<small>Thuộc ${esc(catName(c.parent))}</small>` : ''}${c.custom ? '<small>Tạo trong CMS (mô phỏng)</small>' : ''}</td><td>${c.parent ? 'Tiểu mục' : 'Chuyên mục'}</td><td class="num">${n.all}</td><td class="num">${n.pub}</td>
      <td>${c.page ? `<a href="../${esc(c.page)}" target="_blank" rel="noopener">${esc(c.page)}<span class="sr"> (mở tab mới)</span></a>` : '<span class="sub">Chưa có trang</span>'}</td><td>${c.home ? 'Có' : 'Không'}</td><td>${c.status === 'Ẩn' ? '<span class="badge b-never">Ẩn</span>' : '<span class="badge b-published">Hiển thị</span>'}</td>
      <td class="acts">${C ? `<button class="btn sm" type="button" data-act="catEdit" data-key="${esc(c.key)}" aria-label="Sửa ${esc(c.name)}">${ic('edit')}Sửa</button>${c.custom && !n.all && !subsOf(c.key).length ? `<button class="btn sm warn" type="button" data-act="catDel" data-key="${esc(c.key)}" aria-label="Xóa ${esc(c.name)}">Xóa</button>` : ''}` : ''}</td></tr>`; }).join('')}
    </tbody></table></div><p class="sub" style="margin-top:8px">Số bài đếm thật từ kho (gồm cả bài chưa công khai). Thay đổi ở đây chỉ là mô phỏng, không đổi menu web thật.</p></section>
  <section class="card"><h2>${ic('tag')}Hashtag (${allTags().length})</h2>
    ${T ? `<form class="row" data-form="addTag" style="margin-bottom:12px" novalidate><div class="field grow"><label for="newTag">Thêm hashtag vào bộ từ khóa chung</label><input id="newTag" name="tag" maxlength="40" required></div><button class="btn pri">${ic('plus')}Thêm</button></form>` : `<p class="note" style="margin-bottom:12px">${ic('lock')}<span>Chỉ xem: cần quyền taxonomy:manage để thêm hashtag.</span></p>`}
    <div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Hashtag</th><th scope="col" class="num">Số bài</th><th scope="col" class="num">Đang công khai</th><th scope="col">Trang hashtag</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>
    ${tags.map(t => { const n = tc[t] || { all: 0, pub: 0 }, custom = !TAGS0.includes(t); return `<tr><td><b>#${esc(t)}</b>${custom ? '<small>Thêm trong CMS (mô phỏng)</small>' : ''}</td><td class="num">${n.all}</td><td class="num">${n.pub}</td><td>${custom ? '<span class="sub">Chưa có trên web</span>' : `<a href="../hashtag.html?tag=${encodeURIComponent(tagSlug(t))}" target="_blank" rel="noopener">hashtag.html?tag=${esc(tagSlug(t))}<span class="sr"> (mở tab mới)</span></a>`}</td><td class="acts">${T && custom && !n.all ? `<button class="btn sm warn" type="button" data-act="tagDel" data-tag="${esc(t)}" aria-label="Xóa hashtag ${esc(t)}">Xóa</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table></div></section>`;
}

/* ========== 19. MEDIA ========== */
function vMedia() {
  const M = UI.media;
  return `<section class="card"><p class="note">${ic('info')}<span>Thư viện gồm ảnh đại diện của các bài trên web (mỗi ảnh có bản lớn và bản nhỏ), đã bỏ trùng. Tải ảnh mới cần máy chủ lưu trữ – bản mô phỏng chỉ dùng ảnh có sẵn.</span></p>
    <div class="filters" style="margin-top:12px"><div class="field"><label for="mCm">Chuyên mục (thư mục ảnh)</label><select id="mCm" name="cm" data-change="media">${opt('', 'Tất cả')}${CATS0.filter(c => Object.values(FOLDER_CM).includes(c.key)).map(c => opt(c.key, catName(c.key), c.key === M.cm)).join('')}</select></div>
      <div class="field grow"><label for="mQ">Tìm theo tên bài hoặc tên tệp</label><input id="mQ" name="q" type="search" data-input="media" value="${esc(M.q)}" autocomplete="off"></div></div>
    <p class="sub" id="mCount" aria-live="polite"></p><ul class="mgrid" id="mGrid" style="margin-top:10px"></ul></section>`;
}
function renderMedia() {
  const g = $('#mGrid'); if (!g) return;
  const q = fold(UI.media.q.trim());
  const list = mediaList().filter(m => (!UI.media.cm || folderCm(m.path) === UI.media.cm) && (!q || fold(`${m.path} ${mediaTitle(m)} ${m.ids.map(id => curF(id).title).join(' ')}`).includes(q)));
  $('#mCount').textContent = `${list.length} ảnh`;
  g.innerHTML = list.map(m => `<li><button type="button" class="mitem" data-act="media" data-path="${esc(m.path)}"><img src="../${esc(thumb(m.path))}" alt="" loading="lazy" width="320" height="200"><span class="mcap"><b>${esc(mediaTitle(m))}</b>${m.ids.length ? `${m.ids.length} bài đang dùng` : 'Chưa bài nào dùng'}</span></button></li>`).join('') || '<li class="empty">Không có ảnh phù hợp.</li>';
}

/* ========== 20. BÌNH LUẬN / BÁO CÁO ========== */
function vComments() {
  const all = readComments(), f = UI.cmt, n = k => all.filter(c => cmtStatus(c) === k).length;
  const list = all.filter(c => f === 'all' || cmtStatus(c) === f);
  const sample = BASE.filter(a => rec(a.id).pub === 'published').sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))[0];
  const title = id => exists(id) ? pubF(id).title : `Bài ${id}`;
  return `<section class="card"><h2>${ic('chat')}Bình luận lưu trên trình duyệt này</h2>
    <p class="note">${ic('info')}<span>Bình luận người xem viết ở trang bài được lưu trong trình duyệt (chưa có máy chủ), nên CMS chỉ thấy bình luận trên chính trình duyệt này. Duyệt/Ẩn là ghi nhận trong CMS mô phỏng – trang bài hiện chưa đọc trạng thái này. Xóa sẽ xóa thật khỏi trình duyệt.</span></p>
    <div class="tiles" style="margin:14px 0"><div class="tile"><b>${all.length}</b><span>Tổng bình luận</span></div><div class="tile"><b>${n('pending')}</b><span>Chờ duyệt</span></div><div class="tile"><b>${n('ok')}</b><span>Đã duyệt</span></div><div class="tile"><b>${n('hidden')}</b><span>Đã ẩn</span></div></div>
    ${all.length ? `<div class="filters"><div class="field"><label for="cmtF">Lọc</label><select id="cmtF" data-change="cmt">${[['all', 'Tất cả'], ...Object.entries(CMT_ST)].map(([v, l]) => opt(v, l, v === f)).join('')}</select></div></div>
    ${list.length ? `<div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Bài</th><th scope="col">Người viết</th><th scope="col">Nội dung</th><th scope="col">Thời gian</th><th scope="col">Trạng thái</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>
    ${list.map(c => { const st = cmtStatus(c), d = `data-id="${esc(c.id)}" data-t="${c.t}" data-n="${esc(c.n)}"`; return `<tr><td class="t">${BASE_BY[c.id] ? `<a href="../${esc(BASE_BY[c.id].file)}" target="_blank" rel="noopener">${esc(title(c.id))}<span class="sr"> (mở tab mới)</span></a>` : esc(title(c.id))}</td><td><b>${esc(c.n)}</b></td><td style="white-space:pre-wrap;overflow-wrap:anywhere;max-width:380px">${esc(c.b)}</td><td class="num">${fmtDT(c.t)}</td>
      <td><span class="badge ${st === 'ok' ? 'b-ok' : st === 'hidden' ? 'b-never' : 'b-review'}">${CMT_ST[st]}</span></td>
      <td class="acts">${st !== 'ok' ? `<button class="btn sm" type="button" data-act="cmtSet" data-st="ok" ${d}>Duyệt</button>` : ''}${st !== 'hidden' ? `<button class="btn sm" type="button" data-act="cmtSet" data-st="hidden" ${d}>Ẩn</button>` : ''}<button class="btn sm warn" type="button" data-act="cmtDel" ${d}>Xóa</button></td></tr>`; }).join('')}
    </tbody></table></div>` : '<p class="empty">Không có bình luận ở trạng thái này.</p>'}`
    : `<div class="empty"><p>Chưa có bình luận nào lưu trên trình duyệt này.</p><p>Hãy thử bình luận ở một trang bài${sample ? `, ví dụ “${esc(sample.title)}”` : ''}, rồi quay lại đây.</p>${sample ? extLink(sample.file, 'Mở trang bài để thử bình luận', 'btn') : ''}</div>`}</section>
  <section class="card"><h2>${ic('warn')}Báo cáo vi phạm</h2><p class="sub">Chưa có báo cáo nào. Trang bài hiện chưa có nút “Báo cáo bình luận”, nên mục này để trống.</p></section>`;
}

/* ========== 21. THÀNH VIÊN / QUYỀN ========== */
function vMembers() {
  const M = can('roles:manage');
  return `<section class="card"><h2>${ic('users')}Tài khoản demo</h2><div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Tài khoản</th><th scope="col">Vai trò</th><th scope="col" class="num">Bài được giao</th><th scope="col">Ghi chú</th></tr></thead><tbody>
    ${ACCOUNTS.map(a => `<tr><td><b>${a.u}</b>${a.u === USER.u ? ' <span class="badge b-ok">Bạn</span>' : ''}</td><td>${ROLES[a.role]}</td><td class="num">${allIds().filter(id => rec(id).assignee === a.u).length}</td><td class="sub">Tài khoản demo, dùng chung mật khẩu demo</td></tr>`).join('')}
    </tbody></table></div></section>
  <section class="card"><h2>${ic('lock')}Ma trận quyền</h2>
    <p class="sub" style="margin-bottom:12px">${M ? 'Bật/tắt ô để đổi quyền của vai trò; có hiệu lực ngay trên trình duyệt này (đăng xuất rồi đăng nhập tài khoản khác để thử). Hai quyền admin:access và roles:manage của Quản trị viên bị khóa để tránh tự khóa mình.' : 'Chỉ xem.'}</p>
    <div class="tablewrap"><table class="tbl matrix"><thead><tr><th scope="col">Quyền</th>${Object.values(ROLES).map(l => `<th scope="col">${l}</th>`).join('')}</tr></thead><tbody>
    ${PERMS.map(([p, d]) => `<tr><th scope="row"><code>${p}</code><small>${esc(d)}</small></th>${Object.keys(ROLES).map(role => { const on = rolePerms(role).includes(p), lock = (LOCKED[role] || []).includes(p); return `<td><input type="checkbox" data-change="perm" data-role="${role}" data-perm="${p}"${on ? ' checked' : ''}${!M || lock ? ' disabled' : ''} aria-label="${esc(ROLES[role])}: ${p}">${lock ? `<span class="lockc">${ic('lock')}<span class="sr">bị khóa</span></span>` : ''}</td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div>
    ${M ? `<div class="row" style="margin-top:12px"><button class="btn" type="button" data-act="permReset">${ic('refresh')}Khôi phục quyền mặc định</button></div>` : ''}</section>`;
}

/* ========== 22. SEO ========== */
function vSeo() {
  const urls = sitemapUrls();
  return `<section class="card"><h2>${ic('search')}Trạng thái lập chỉ mục</h2><div class="tiles">${['Trang đã lập chỉ mục', 'Trang bị loại trừ', 'Lượt hiển thị trên Google', 'Lượt nhấp từ Google'].map(l => `<div class="tile na"><b>—</b><span>${l}</span></div>`).join('')}</div>${noData('Chưa kết nối Google Search Console – chưa có dữ liệu lập chỉ mục.')}</section>
  <section class="card"><h2>${ic('link')}Sitemap</h2><p>Sinh từ dữ liệu CMS: <b>${urls.length}</b> địa chỉ (${PAGES.length} trang chính và chuyên mục + ${urls.length - PAGES.length} bài đang công khai), tên miền <code>${DOMAIN}</code>.</p>
    <div class="row" style="margin:12px 0"><button class="btn pri" type="button" data-act="sitemap">${ic('download')}Tải sitemap.xml</button></div>
    <details><summary class="sub">Xem trước nội dung</summary><pre class="code">${esc(sitemapXml().split('\n').slice(0, 22).join('\n'))}\n…</pre></details></section>
  <section class="card"><h2>${ic('warn')}Bài cần sửa SEO</h2><div id="seoScan"></div>
    <div class="filters" style="margin-top:12px"><div class="field"><label for="seoF">Loại lỗi</label><select id="seoF" data-change="seo">${opt('', 'Tất cả loại lỗi')}${Object.entries(SEO_T).map(([k, l]) => opt(k, l, k === UI.seo)).join('')}</select></div></div>
    <div id="seoList"></div></section>`;
}
function renderSeoList() {
  const sb = $('#seoScan'), box = $('#seoList'); if (!box) return;
  sb.innerHTML = scanStatus();
  const rows = allIds().filter(id => rec(id).pub !== 'archived').map(id => [id, seoIssues(id)]).filter(([, is]) => is.length);
  const c = {}; rows.forEach(([, is]) => is.forEach(x => { c[x.k] = (c[x.k] || 0) + 1; }));
  const list = UI.seo ? rows.filter(([, is]) => is.some(x => x.k === UI.seo)) : rows;
  box.innerHTML = `<div class="tiles" style="margin-bottom:12px"><div class="tile"><b>${rows.length}</b><span>Bài có ít nhất 1 lỗi</span></div>${Object.entries(c).map(([k, n]) => `<div class="tile"><b>${n}</b><span>${esc(SEO_T[k])}</span></div>`).join('')}</div>
    ${list.length ? `<div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Bài</th><th scope="col">Công khai</th><th scope="col">Vấn đề</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>${list.map(([id, is]) => `<tr><td class="t">${okView('kho') ? `<a class="linkbtn" href="#/bai/${esc(id)}">${esc(curF(id).title || '(Chưa có tiêu đề)')}</a>` : esc(curF(id).title)}<small>${esc(catLabel(curF(id)))}</small></td><td>${pubBadge(rec(id))}</td><td><div class="chips">${is.map(x => `<span class="badge ${x.k === 'meta-unknown' ? 'b-never' : 'b-review'}">${esc(x.t)}</span>`).join('')}</div></td><td class="acts">${okView('kho') ? `<a class="btn sm" href="#/bai/${esc(id)}">${ic('edit')}Sửa</a>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">Không có bài nào mắc lỗi này.</p>'}`;
}

/* ========== 23. PHÁT HÀNH ĐA KÊNH ========== */
function todoHtml() {
  const t = now(), day = t + 864e5, items = [];
  const btn = (act, attrs, label, cls = '') => `<button class="btn sm ${cls}" type="button" data-act="${act}" ${attrs}>${label}</button>`;
  S.sched.filter(e => exists(e.item)).forEach(e => {
    const title = evTitle(e), d = `data-eid="${esc(e.id)}"`;
    if ((e.st === 'Chưa đăng' || e.st === 'Đã lên lịch') && e.at <= t) items.push([0, `Đến giờ đăng thủ công lên ${CH[e.ch]}`, title, e.at, btn('schedMark', `${d} data-st="Đã đăng"`, 'Đánh dấu đã đăng', 'pri') + btn('schedMark', `${d} data-st="Thất bại"`, 'Báo lỗi', 'warn')]);
    else if (e.st === 'Thất bại') items.push([1, `Đăng thất bại trên ${CH[e.ch]} – cần đăng lại`, title, e.at, btn('schedEdit', d, 'Đổi lịch')]);
    else if (e.st !== 'Đã đăng' && e.at > t && e.at <= day) items.push([2, `Trong 24 giờ tới: ${CH[e.ch]}`, title, e.at, '']);
  });
  allIds().forEach(id => {
    const r = rec(id), title = pubF(id).title;
    Object.entries(r.ch || {}).forEach(([k, c]) => {
      if (!c || !c.text) return;
      if (c.status === 'Chờ duyệt') items.push([3, `Bản ${CH[k]} chờ duyệt`, title, c.t, okView('kho') ? `<a class="btn sm" href="#/bai/${esc(id)}">Mở bài</a>` : '']);
      if (c.status === 'Đã duyệt' && !S.sched.some(e => e.item === id && e.ch === k)) items.push([4, `Bản ${CH[k]} đã duyệt nhưng chưa có lịch đăng`, title, c.t, `<a class="btn sm" href="#/phat-hanh/${esc(id)}">Lên lịch</a>`]);
    });
    if (r.pub === 'scheduled' && r.pubAt > t && r.pubAt <= day) items.push([2, 'Website tự xuất bản trong 24 giờ tới', title, r.pubAt, '']);
  });
  items.sort((a, b) => a[0] - b[0] || a[3] - b[3]);
  return `<h2>${ic('check')}Việc cần làm (${items.length})</h2>${items.length ? `<ul class="list">${items.map(([, what, title, at, acts]) => `<li><span><b>${esc(what)}</b><br><span class="sub">${esc(title)} · ${fmtDT(at)}</span></span><span class="row c" style="flex:none">${acts}</span></li>`).join('')}</ul>` : '<p class="empty">Không có việc cần làm. Tạo lịch đăng bên dưới; lịch đến giờ sẽ hiện ở đây để đăng thủ công.</p>'}`;
}
const evBtn = e => `<button class="ev ch-${e.ch} st-${SCH_CLS[e.st]}" type="button" data-act="ev" ${e.id ? `data-eid="${esc(e.id)}"` : `data-item="${esc(e.item)}" data-at="${e.at}"`} title="${esc(`${CH[e.ch]} ${hm(e.at)} – ${evTitle(e)} (${e.st})`)}"><b>${CH_SHORT[e.ch]}</b> ${hm(e.at)} · ${esc(evTitle(e))}<span class="sr"> – ${esc(e.st)}${e.upd ? ', bản cập nhật' : ''}</span></button>`;
const WD = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
function monthEvents() {
  const { y, m, ch, st } = UI.cal, from = new Date(y, m, 1).getTime(), to = new Date(y, m + 1, 1).getTime();
  return calEvents().filter(e => e.at >= from && e.at < to && (!ch || e.ch === ch) && (!st || e.st === st)).sort((a, b) => a.at - b.at);
}
function renderCal() {
  const box = $('#calBox'); if (!box) return;
  const { y, m, ch, st } = UI.cal, lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const evs = monthEvents(), byDay = {};
  evs.forEach(e => { const d = new Date(e.at).getDate(); (byDay[d] = byDay[d] || []).push(e); });
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<td class="blank"></td>');
  for (let d = 1; d <= days; d++) {
    const list = byDay[d] || [], today = ymd(new Date(y, m, d)) === TODAY;
    cells.push(`<td class="${today ? 'today' : ''}${list.length ? '' : ' noev'}"><div class="dn"><span>${d}<span class="wd">/${m + 1} · ${WD[(lead + d - 1) % 7]}</span></span>${today ? '<span>Hôm nay</span>' : ''}</div><div class="evs">${list.slice(0, 3).map(evBtn).join('')}${list.length > 3 ? `<button class="more" type="button" data-act="calDay" data-d="${d}">+${list.length - 3} mục nữa</button>` : ''}</div></td>`);
  }
  while (cells.length % 7) cells.push('<td class="blank"></td>');
  const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);
  box.innerHTML = `<div class="calbar">
    <button class="btn icon" type="button" data-act="calNav" data-d="-1" aria-label="Tháng trước">${ic('chevl')}</button><h3 aria-live="polite">Tháng ${m + 1}/${y}</h3><button class="btn icon" type="button" data-act="calNav" data-d="1" aria-label="Tháng sau">${ic('chevr')}</button>
    <button class="btn sm" type="button" data-act="calNav" data-d="0">Tháng này</button>
    <div class="field"><label for="calCh">Kênh</label><select id="calCh" name="ch" data-change="cal">${opt('', 'Tất cả kênh')}${Object.entries(CH).map(([k, l]) => opt(k, l, k === ch)).join('')}</select></div>
    <div class="field"><label for="calSt">Trạng thái</label><select id="calSt" name="st" data-change="cal">${opt('', 'Tất cả trạng thái')}${SCH_ST.map(s => opt(s, s, s === st)).join('')}</select></div>
    <button class="btn spacer" type="button" data-act="ics">${ic('download')}Tải lịch nhắc .ics</button></div>
    <p class="sub" style="margin-bottom:8px">${evs.length} mục trong tháng. Bài website hiện theo ngày đăng thật; lịch Facebook/Zalo/TikTok chỉ có khi bạn tạo.</p>
    ${evs.length ? '' : '<p class="empty" style="margin-bottom:10px">Không có mục nào trong tháng với bộ lọc này.</p>'}
    <div class="tablewrap"><table class="cal"><caption class="sr">Lịch phát hành tháng ${m + 1}/${y}</caption><thead><tr>${WD.map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>
    <div class="legend"><span><i style="background:var(--lime-soft);border:1px solid var(--lime-mid)"></i>Đã đăng</span><span><i style="background:var(--blue-soft);border:1px solid #9db6ea"></i>Đã lên lịch</span><span><i style="background:#eef2f3;border:1px solid #c9d6d8"></i>Chưa đăng</span><span><i style="background:var(--red-soft);border:1px solid #e59a90"></i>Thất bại</span><span>Viền trái: Web · FB · Zalo · TikTok</span></div>`;
}
const schedStates = ['published', 'scheduled', 'never', 'unpublished'];
function schedFields(e = {}, pre = '') {
  return `<div class="two"><div class="field"><label for="sCh">Kênh</label><select id="sCh" name="ch">${SOCIAL.map(k => opt(k, CH[k], k === e.ch)).join('')}</select></div>
    <div class="field"><label for="sAt">Ngày giờ đăng</label><input id="sAt" name="when" type="datetime-local" required value="${toInput(e.at || nextHour())}"></div></div>
    <div class="field"><label for="sItem">Bài</label><select id="sItem" name="art" required>${opt('', '— Chọn bài —')}${artOptions(e.item || pre, schedStates)}</select></div>
    <div class="two"><div class="field"><label for="sSt">Trạng thái</label><select id="sSt" name="st">${SCH_ST.map(s => opt(s, s, s === (e.st || 'Đã lên lịch'))).join('')}</select></div>
    <div class="field"><label for="sNote">Ghi chú</label><input id="sNote" name="note" maxlength="200" value="${esc(e.note)}"></div></div>`;
}
function schedList() {
  const list = S.sched.slice().sort((a, b) => a.at - b.at);
  if (!list.length) return '<p class="empty">Chưa có lịch đăng nào. Lịch đa kênh mặc định trống – chỉ hiện lịch bạn tạo.</p>';
  return `<div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Lúc</th><th scope="col">Kênh</th><th scope="col">Bài</th><th scope="col">Trạng thái</th><th scope="col">Ghi chú</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>
    ${list.map(e => `<tr><td class="num">${fmtDT(e.at)}</td><td><b>${CH[e.ch]}</b></td><td class="t">${esc(evTitle(e))}<small>Tạo bởi ${esc(e.by || '—')}</small></td>
      <td><label class="sr" for="ss-${esc(e.id)}">Trạng thái</label><select id="ss-${esc(e.id)}" data-change="schedSt" data-eid="${esc(e.id)}" style="width:auto">${SCH_ST.map(s => opt(s, s, s === e.st)).join('')}</select></td>
      <td>${esc(e.note || '')}</td><td class="acts"><button class="btn sm" type="button" data-act="schedEdit" data-eid="${esc(e.id)}">${ic('edit')}Sửa</button><button class="btn sm warn" type="button" data-act="schedDel" data-eid="${esc(e.id)}" aria-label="Xóa lịch">${ic('trash')}</button></td></tr>`).join('')}
    </tbody></table></div>`;
}
function vDist(arg) {
  if (!UI.cal) { const d = new Date(); UI.cal = { y: d.getFullYear(), m: d.getMonth(), ch: '', st: '' }; }
  const pre = exists(arg) ? arg : '';
  return `<div class="note amber">${ic('warn')}<span>Tự động đăng lên Facebook, Zalo OA, TikTok cần API và quyền ứng dụng của từng nền tảng. Bản mô phỏng chỉ xuất nội dung và lịch nhắc (.ics) để đăng thủ công; trạng thái “Đã đăng” do người đăng tự đánh dấu, CMS không giả lập đăng thành công.</span></div>
  <section class="card" id="todoCard">${todoHtml()}</section>
  <section class="card"><h2>${ic('cal')}Lịch phát hành</h2><div id="calBox"></div></section>
  <div class="grid g2">
    <section class="card"><h2>${ic('plus')}Tạo lịch đăng</h2><form class="form" data-form="sched" novalidate>${schedFields({}, pre)}<div><button class="btn pri">${ic('plus')}Thêm vào lịch</button></div></form></section>
    <section class="card"><h2>${ic('link')}Tạo link UTM</h2><form class="form" data-form="utm" novalidate>
      <div class="field"><label for="uItem">Bài</label><select id="uItem" name="art" required>${opt('', '— Chọn bài —')}${artOptions(pre)}</select></div>
      <div class="two"><div class="field"><label for="uSrc">utm_source</label><input id="uSrc" name="src" list="uSrcL" value="facebook" required><datalist id="uSrcL"><option value="facebook"><option value="zalo"><option value="tiktok"><option value="email"><option value="newsletter"></datalist></div>
        <div class="field"><label for="uMed">utm_medium</label><input id="uMed" name="med" list="uMedL" value="social" required><datalist id="uMedL"><option value="social"><option value="referral"><option value="email"><option value="qr"></datalist></div></div>
      <div class="field"><label for="uCamp">utm_campaign</label><input id="uCamp" name="camp" placeholder="để trống = dùng slug của bài" maxlength="80"></div>
      <div><button class="btn pri">${ic('link')}Tạo link</button></div>
      <div class="field"><label for="uOut">Link UTM</label><div class="out"><input id="uOut" readonly><button class="btn" type="button" data-act="copy" data-src="uOut">${ic('copy')}Sao chép</button></div><small class="hint">Giá trị được chuẩn hóa: chữ thường, không dấu. Link UTM giúp Google Analytics tách nguồn truy cập khi đã kết nối.</small></div></form></section>
  </div>
  <section class="card"><h2>${ic('send')}Danh sách lịch đăng (${S.sched.length})</h2>${schedList()}</section>
  <section class="card"><h2>${ic('edit')}Soạn nội dung theo kênh</h2><form class="form" data-form="gen" novalidate>
    <div class="row"><div class="field grow"><label for="gItem">Bài</label><select id="gItem" name="art" required>${opt('', '— Chọn bài —')}${artOptions(pre, schedStates)}</select></div><button class="btn dark">${ic('refresh')}Dựng bản nháp</button></div>
    <div id="genOut"></div></form></section>`;
}

/* ========== 24. ANALYTICS ========== */
const KPIS = [
  ['Người dùng', 'Số người (thiết bị, trình duyệt) khác nhau truy cập web trong khoảng thời gian chọn.', 'Xem xu hướng so với kỳ trước, tỷ lệ người mới/quay lại và so giữa các kênh dẫn về.'],
  ['Phiên', 'Một lượt truy cập liên tục; một người có thể có nhiều phiên.', 'Đặt cạnh số người dùng để biết mức quay lại; theo dõi phiên từ từng kênh sau mỗi đợt đăng bài.'],
  ['Lượt xem', 'Tổng số lần trang được mở.', 'So giữa các bài cùng chuyên mục, cùng thời điểm đăng; lượt xem cao chưa chắc là đọc hết.'],
  ['Trang/phiên', 'Số trang trung bình xem trong một phiên.', 'Cho biết bài liên quan, chuyên mục, hashtag có dẫn người đọc đi tiếp không; so trước/sau khi đổi bố cục.'],
  ['Thời gian tương tác', 'Thời gian trang thực sự mở ở tiền cảnh (GA4: engagement time).', 'Đặt cạnh độ dài bài (số chữ): bài dài cần thời gian dài hơn; so các bài cùng độ dài.'],
  ['Tỷ lệ thoát', 'GA4: tỷ lệ phiên không tương tác (ngắn, một trang, không có sự kiện chính).', 'Đọc theo loại trang và nguồn: trang bài đọc xong rồi rời đi chưa hẳn là xấu.'],
  ['Tỷ lệ chuyển đổi', 'Tỷ lệ phiên có hành động mục tiêu (gửi bình luận, gửi form liên hệ, chia sẻ…).', 'Mục tiêu do nhóm tự khai báo trong GA4; so theo kênh và theo chiến dịch UTM.']
];
const TABS = [['trang', 'Trang'], ['nguon', 'Nguồn'], ['chuyen-doi', 'Chuyển đổi'], ['hanh-trinh', 'Hành trình'], ['mxh', 'Mạng xã hội']];
const dashTable = (head, rows) => `<div class="tablewrap"><table class="tbl dash"><thead><tr>${head.map((h, i) => `<th scope="col"${i ? ' class="num"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td class="num${c === '—' ? ' na' : ''}">${c}</td>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function tabPanel(k) {
  const D = '—';
  if (k === 'trang') {
    const pages = [['Trang chủ', ''], ...allIds().filter(id => rec(id).pub === 'published').map(id => [esc(cut(pubF(id).title, 80)), `${pubF(id).slug}.html`])];
    return `<div class="scrollbox">${dashTable(['Trang', 'Lượt xem', 'Thời gian tương tác', 'Tỷ lệ thoát'], pages.map(([t]) => [t, D, D, D]))}</div>${noData()}`;
  }
  if (k === 'nguon') return dashTable(['Nguồn', 'Người dùng', 'Phiên', 'Tỷ lệ chuyển đổi'], ['Tìm kiếm tự nhiên', 'Trực tiếp', 'Mạng xã hội', 'Trang giới thiệu', 'Email'].map(s => [s, D, D, D])) + noData();
  if (k === 'chuyen-doi') return dashTable(['Sự kiện mục tiêu', 'Số lần', 'Tỷ lệ'], ['Gửi bình luận ở trang bài', 'Gửi form liên hệ (trang Chúng tôi)', 'Bấm Thích', 'Chia sẻ bài', 'Truy cập qua link UTM'].map(s => [s, D, D])) + `<p class="sub" style="margin-top:8px">Cần khai báo các sự kiện này là sự kiện chính (key event) trong GA4.</p>` + noData();
  if (k === 'hanh-trinh') return dashTable(['Bước', 'Số phiên', 'Tỷ lệ đi tiếp'], ['Trang vào (trang chủ / tìm kiếm / mạng xã hội)', 'Trang chuyên mục hoặc hashtag', 'Trang bài', 'Bài liên quan', 'Hành động mục tiêu'].map(s => [s, D, D])) + noData();
  const posted = c => S.sched.filter(e => e.ch === c && e.st === 'Đã đăng').length;
  return dashTable(['Kênh', 'Tiếp cận', 'Tương tác', 'Nhấp về web', 'Bài đã đăng (đánh dấu trong lịch)'], SOCIAL.map(c => [CH[c], D, D, D, posted(c)])) + noData('Chưa kết nối số liệu Facebook, Zalo OA, TikTok. Cột cuối đếm thật từ lịch đăng trong CMS.');
}
function vAnalytics() {
  const A = UI.an, sel = (id, name, label, opts) => `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${name}" data-change="an">${opts.map(([v, l]) => opt(v, l, A[name] === v)).join('')}</select></div>`;
  return `<section class="card"><div class="filters">${sel('aT', 'time', 'Thời gian', [['7', '7 ngày qua'], ['28', '28 ngày qua'], ['90', '90 ngày qua'], ['365', '12 tháng qua']])}${sel('aCh', 'ch', 'Kênh', [['', 'Tất cả kênh'], ...Object.entries(CH)])}${sel('aSrc', 'src', 'Nguồn truy cập', [['', 'Tất cả nguồn'], ['organic', 'Tìm kiếm tự nhiên'], ['direct', 'Trực tiếp'], ['social', 'Mạng xã hội'], ['referral', 'Trang giới thiệu'], ['email', 'Email']])}${sel('aType', 'type', 'Loại trang', [['', 'Tất cả loại trang'], ['home', 'Trang chủ'], ['cm', 'Trang chuyên mục'], ['art', 'Trang bài'], ['tag', 'Trang hashtag'], ['about', 'Chúng tôi']])}
    <button class="btn spacer" type="button" data-act="csv">${ic('download')}Xuất CSV</button></div>
    ${noData(NO_DATA + '. Bộ lọc sẵn sàng, sẽ áp dụng khi có dữ liệu.')}</section>
  <section class="card"><h2>${ic('chart')}Chỉ số chính</h2><div class="kpis">${KPIS.map(k => `<div class="tile na"><b>—</b><span>${k[0]}</span></div>`).join('')}</div>
    <div class="chart-empty" style="margin-top:14px" role="img" aria-label="Khung biểu đồ theo ngày, chưa có dữ liệu"><span>Biểu đồ theo ngày – chưa có dữ liệu (chưa kết nối Google Analytics)</span></div></section>
  <section class="card"><h2>${ic('info')}Ý nghĩa các chỉ số và cách đánh giá</h2><div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Chỉ số</th><th scope="col">Ý nghĩa</th><th scope="col">Cách đánh giá</th></tr></thead><tbody>${KPIS.map(([n, m, e]) => `<tr><td><b>${n}</b></td><td>${m}</td><td>${e}</td></tr>`).join('')}</tbody></table></div>
    <p class="sub" style="margin-top:8px">Không dùng ngưỡng tốt/xấu cố định: mỗi chỉ số nên so với chính web theo thời gian, theo kênh và theo loại bài.</p></section>
  <section class="card"><h2>${ic('grid')}Báo cáo chi tiết</h2><div class="tabs" role="tablist" aria-label="Nhóm báo cáo">${TABS.map(([k, l]) => `<button role="tab" type="button" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${UI.tab === k}" tabindex="${UI.tab === k ? 0 : -1}" data-act="tab" data-k="${k}">${l}</button>`).join('')}</div>
    ${TABS.map(([k]) => `<div role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${UI.tab === k ? '' : ' hidden'}>${tabPanel(k)}</div>`).join('')}</section>`;
}

/* ========== 25. LƯU TRỮ / CÀI ĐẶT ========== */
function vSettings() {
  const AR = can('content:archive'), M = can('roles:manage');
  const arch = allIds().filter(id => rec(id).pub === 'archived');
  const stale = attention().stale.length, hot = k => (BASE.find(a => a.hot && a.id.startsWith(k + '-')) || {}).id || '';
  return `<section class="card"><h2>${ic('archive')}Lưu trữ nóng / lạnh</h2>
    <div class="grid g2"><div class="note lime">${ic('info')}<div><b>Lưu trữ nóng</b><br>Bài lưu trữ vẫn nằm trong CMS: gỡ khỏi web nhưng giữ URL gốc, lịch sử, nhận xét; khôi phục ngay bằng một thao tác.</div></div>
      <div class="note">${ic('info')}<div><b>Lưu trữ lạnh</b><br>Bài lưu trữ lâu, ít dùng được xuất thành gói JSON cất ngoài hệ thống (ổ đĩa, Drive) để CMS gọn nhẹ; cần thì nhập lại từ bản sao lưu.</div></div></div>
    <h3>Bài đang lưu trữ (${arch.length})</h3>
    ${arch.length ? `<div class="tablewrap"><table class="tbl"><thead><tr><th scope="col">Bài</th><th scope="col">Lưu trữ lúc</th><th scope="col">Người lưu trữ</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>${arch.map(id => { const r = rec(id); return `<tr><td class="t"><a class="linkbtn" href="#/bai/${esc(id)}">${esc(pubF(id).title)}</a><small>${esc(catLabel(pubF(id)))}</small></td><td class="num">${fmtDT(r.archAt)}</td><td>${esc(r.archBy || '—')}</td><td class="acts">${AR ? `<button class="btn sm" type="button" data-act="unarchive" data-id="${esc(id)}">${ic('refresh')}Khôi phục</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="row" style="margin-top:12px"><button class="btn" type="button" data-act="coldExport">${ic('download')}Tải gói lưu trữ lạnh (JSON)</button></div>` : '<p class="empty">Chưa có bài nào được lưu trữ. Dùng nút “Lưu trữ” ở cột Quy trình trong trình soạn bài.</p>'}</section>
  ${M ? `<section class="card"><h2>${ic('download')}Sao lưu & khôi phục</h2>
    <p class="sub">Bản sao lưu gồm toàn bộ trạng thái CMS trên trình duyệt này (bài đã sửa, phiên bản, nhận xét, lịch đăng, danh mục, quyền, cài đặt). Không gồm bình luận của người xem.</p>
    <div class="row" style="margin-top:12px"><button class="btn pri" type="button" data-act="backup">${ic('download')}Tải bản sao lưu JSON</button>
      <button class="btn" type="button" data-act="importPick">${ic('upload')}Nhập bản sao lưu JSON</button><input id="importFile" type="file" accept="application/json,.json" data-change="import" hidden>
      <button class="btn warn" type="button" data-act="reset">${ic('refresh')}Khôi phục dữ liệu gốc</button></div></section>
  <form class="card" data-form="months" novalidate><h2>${ic('cal')}Nhắc cập nhật</h2>
    <div class="row"><div class="field"><label for="setM">Nhắc cập nhật bài sau (số tháng)</label><input id="setM" name="m" type="number" min="1" max="60" value="${S.settings.months}" required style="width:160px"></div><button class="btn pri">Lưu</button></div>
    <p class="sub" style="margin-top:8px">Bài đang công khai quá số tháng này chưa cập nhật sẽ hiện ở “Cần chú ý” (Tổng quan). Hiện có <b>${stale}</b> bài quá hạn.</p></form>
  <form class="card form" data-form="home" novalidate><h2>${ic('home')}Cấu hình trang chủ (mô phỏng)</h2>
    <p class="note">${ic('info')}<span>Chỉ lưu trong CMS; trang chủ thật không đổi. Mặc định lấy theo đánh dấu “nổi bật” trong Bảng tin bài.</span></p>
    <div class="field"><label for="hHot">Bài nổi bật trên trang chủ</label><select id="hHot" name="home">${opt('', '— Theo trang chủ hiện tại —')}${artOptions(S.settings.homeHot)}</select></div>
    <div class="two">${['tt', 'pl', 'ml', 'td'].map(k => { const sel = S.settings.cmHot[k] || hot(k); const ids = allIds().filter(id => pubF(id).cm === k && ['published', 'scheduled'].includes(rec(id).pub)); return `<div class="field"><label for="hc-${k}">Bài nổi bật – ${esc(catName(k))}</label><select id="hc-${k}" name="cm-${k}">${opt('', '— Chưa chọn —')}${ids.map(id => opt(id, cut(pubF(id).title, 80), id === sel)).join('')}</select></div>`; }).join('')}</div>
    <div><button class="btn pri">Lưu cấu hình</button></div></form>` : ''}`;
}

/* ========== 26. BẢNG MỤC ========== */
const VIEWS = {
  'tong-quan': { t: 'Tổng quan', r: vOverview },
  kho: { t: 'Kho nội dung', r: vLibrary, after: renderKhoList },
  bai: { t: 'Trình soạn bài', r: vEditor, after: afterEditor, nav: 'kho' },
  'hang-cho': { t: 'Hàng chờ biên tập', r: vQueue },
  'phe-duyet': { t: 'Phê duyệt', r: vApproval },
  'danh-muc': { t: 'Chuyên mục / Tiểu mục / Hashtag', r: vTax },
  media: { t: 'Media', r: vMedia, after: renderMedia },
  'binh-luan': { t: 'Bình luận / Báo cáo', r: vComments },
  'thanh-vien': { t: 'Thành viên / Quyền', r: vMembers },
  seo: { t: 'SEO', r: vSeo, after: renderSeoList },
  'phat-hanh': { t: 'Phát hành đa kênh', r: vDist, after: renderCal },
  analytics: { t: 'Analytics', r: vAnalytics },
  'cai-dat': { t: 'Lưu trữ / Cài đặt', r: vSettings }
};

/* ========== 27. THAO TÁC (nút data-act) ========== */
/* bọc thao tác quy trình: lưu nháp đang dở, chạy, lưu, vẽ lại */
const wf = (fn, msg) => async el => {
  const id = el.dataset.id || ED.id; if (!exists(id)) return;
  if (CUR.name === 'bai' && dirty && !saveEditor(true)) return;
  if ((await fn(id, el)) === false) return;
  save(); route(true); if (msg) toast(msg);
};
const ACT = {
  skip: (el, e) => { e.preventDefault(); const m = $('#app').hidden ? $('#lgUser') : $('#main'); m.focus(); },
  logout: async () => {
    if (dirty && !(await confirmBox('Đăng xuất', 'Có thay đổi chưa lưu trong trình soạn. Đăng xuất và bỏ thay đổi?', 'Đăng xuất', true))) return;
    dirty = false; USER = null; sessionStorage.removeItem(SESSION_KEY); $('#main').innerHTML = ''; history.replaceState(null, '', location.pathname); showLogin();
  },
  reset: async () => {
    if (!(await confirmBox('Khôi phục dữ liệu gốc', 'Xóa mọi thay đổi trong CMS mô phỏng trên trình duyệt này (bài đã sửa, phiên bản, nhận xét, lịch đăng, danh mục, quyền, cài đặt) và quay về dữ liệu từ Bảng tin bài. Bình luận của người xem không bị xóa. Không hoàn tác được.', 'Khôi phục', true))) return;
    localStorage.removeItem(KEY); S = blank(); CACHE = {}; Object.keys(DEF).forEach(k => delete DEF[k]); dirty = false;
    UI.kho = { st: '', cm: '', q: '', sort: 'new' };
    if (!rolePerms(USER.role).includes('admin:access')) { ACT.logout(); return; }
    if (location.hash === '#/tong-quan') route(); else location.hash = '#/tong-quan';
    toast('Đã khôi phục dữ liệu gốc.');
  },
  closeDlg: () => { const d = $('#dlg'); if (d.open) d.close(); },
  rescan: async () => { scanMeta(true).then(() => { softRefresh(); toast('Đã đọc lại meta từ trang bài.'); }); const b = $('#seoScan'); if (b) b.innerHTML = scanStatus(); },
  /* trình soạn */
  preview: () => {
    const id = ED.id, f = $('#edForm') ? readForm() : curF(id), r = rec(id);
    const seoT = cut(f.seoTitle || `${f.title} | Xuất bản số Việt Nam`, 60), desc = cut(f.meta || f.sapo, 160);
    modal('Xem trước', `<div class="pv"><h3 class="sub">Thẻ bài trên web</h3>
      <article class="pvcard">${f.img ? `<img src="../${esc(thumb(f.img))}" alt="${esc(f.alt)}">` : '<span class="noimg"></span>'}<div><span class="tag">${esc(f.sub ? catName(f.sub) : (catName(f.cm) || 'Chưa có chuyên mục'))}</span><h4>${esc(f.title || '(Chưa có tiêu đề)')}</h4><p>${esc(cut(f.sapo, 170))}</p><small class="sub">${esc(f.author || 'Chưa có tác giả')} · ${r.pubAt ? fmtD(r.pubAt) : 'Chưa xuất bản'}</small></div></article>
      <h3 class="sub">Kết quả tìm kiếm Google (mô phỏng)</h3>
      <div class="serp"><div class="site"><span class="fav" aria-hidden="true">XB</span><div><b>Xuất bản số Việt Nam</b><small>www.xbsvn.io.vn › ${esc(f.slug)}</small></div></div><span class="st">${esc(seoT)}</span><p>${esc(desc || 'Chưa có meta description – Google sẽ tự trích một đoạn trong bài.')}</p></div>
      <p class="hint">Mô phỏng bố cục; Google có thể tự chọn tiêu đề và đoạn mô tả khác, độ dài hiển thị thay đổi theo thiết bị.</p></div>`, [['Đóng', 'close']], { wide: true });
  },
  pickImg: async () => {
    let picked = '';
    const body = `<div class="filters"><div class="field"><label for="mpCm">Chuyên mục</label><select id="mpCm">${opt('', 'Tất cả')}${CATS0.filter(c => Object.values(FOLDER_CM).includes(c.key)).map(c => opt(c.key, catName(c.key))).join('')}</select></div></div>
      <ul class="mgrid mpickgrid">${mediaList().map(m => `<li data-cm="${folderCm(m.path)}"><button type="button" class="mitem" data-path="${esc(m.path)}"><img src="../${esc(thumb(m.path))}" alt="" loading="lazy" width="320" height="200"><span class="mcap"><b>${esc(mediaTitle(m))}</b>${m.ids.length} bài dùng</span></button></li>`).join('')}</ul>`;
    const res = await modal('Chọn ảnh đại diện từ Media', body, [['Đóng', 'close']], { wide: true, onOpen: d => {
      $('#mpCm', d).addEventListener('change', e => $$('li[data-cm]', d).forEach(li => { li.hidden = !!e.target.value && li.dataset.cm !== e.target.value; }));
      $('.mgrid', d).addEventListener('click', e => { const b = e.target.closest('[data-path]'); if (b) { picked = b.dataset.path; d.close('pick'); } });
    } });
    if (res === 'pick' && picked) setImg(picked);
  },
  clearImg: () => setImg(''),
  addRef: () => { const box = $('#refs'); if (!box.querySelector('.refhead')) box.insertAdjacentHTML('afterbegin', REF_HEAD); box.insertAdjacentHTML('beforeend', refRow()); $('#refEmpty').hidden = true; const rows = $$('[data-ref]', box); $('[name=rName]', rows[rows.length - 1]).focus(); markDirty(); },
  delRef: el => { el.closest('[data-ref]').remove(); if (!$$('#refs [data-ref]').length) { $('#refs').innerHTML = ''; $('#refEmpty').hidden = false; } markDirty(); $('[data-act="addRef"]').focus(); },
  suggestRel: () => {
    const F = readForm(), sc = x => { const g = pubF(x); return g.tags.filter(t => F.tags.includes(t)).length * 3 + (g.cm === F.cm ? 1 : 0); };
    const top = allIds().filter(x => x !== ED.id && rec(x).pub === 'published').map(x => [x, sc(x)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || rec(b[0]).pubAt - rec(a[0]).pubAt).slice(0, 3);
    if (!top.length) { toast('Chưa có bài trùng hashtag hoặc chuyên mục để gợi ý.'); return; }
    [0, 1, 2].forEach(i => { $('#fRel' + i).value = top[i] ? top[i][0] : ''; });
    markDirty(); toast(`Đã gợi ý ${top.length} bài theo quy tắc của web: 3 điểm mỗi hashtag chung, 1 điểm nếu cùng chuyên mục.`);
  },
  startUpdate: wf(id => {
    if (!canEdit(id) || rec(id).work) return false;
    const r = mut(id), f = clone(liveF(id) || curF(id)); f.note = '';
    r.work = { f, stage: 'draft', by: USER.u, t: now() };
    if (!r.assignee) r.assignee = USER.u;
    logH(r, 'Tạo bản sao nháp từ bài gốc để cập nhật (bản công khai giữ nguyên)', f);
  }, 'Đã tạo bản sao nháp. Bản công khai giữ nguyên cho tới khi được duyệt.'),
  discard: wf(async id => {
    if (!canEdit(id) || !(await confirmBox('Hủy bản sao nháp', 'Bỏ toàn bộ bản sao nháp đang xử lý? Bản công khai giữ nguyên.', 'Hủy bản sao', true))) return false;
    dirty = false; const r = mut(id); r.work = null; logH(r, 'Hủy bản sao nháp – giữ bản công khai');
  }, 'Đã hủy bản sao nháp.'),
  delDraft: async el => {
    const id = el.dataset.id;
    if (!canEdit(id) || rec(id).pub !== 'never' || !(await confirmBox('Xóa bản nháp', `Xóa hẳn “${cut(curF(id).title, 80)}” khỏi CMS mô phỏng? Không hoàn tác được.`, 'Xóa', true))) return;
    dirty = false;
    if (BASE_BY[id]) { const r = mut(id); r.work = null; logH(r, 'Xóa phiên bản nháp'); }
    else { delete S.items[id]; S.sched = S.sched.filter(e => e.item !== id); }
    save(); location.hash = '#/kho'; toast('Đã xóa bản nháp.');
  },
  genCh: async el => {
    const id = el.dataset.id;
    if (!canAny('draft:write', 'distribution:schedule')) return;
    const r0 = rec(id);
    if (SOCIAL.some(k => r0.ch && r0.ch[k] && r0.ch[k].text) && !(await confirmBox('Dựng lại bản nháp đa kênh', 'Bản nháp các kênh hiện có sẽ bị thay bằng bản dựng mới từ nội dung gốc. Tiếp tục?', 'Dựng lại'))) return;
    const g = genChannel(curF(id)), r = mut(id); r.ch = r.ch || {};
    SOCIAL.forEach(k => { r.ch[k] = { text: g[k], status: 'Bản nháp', t: now(), by: USER.u }; });
    logH(r, 'Dựng bản nháp đa kênh (Facebook, Zalo OA, TikTok) từ nội dung gốc');
    save(); $('#chCard').outerHTML = channelCard(id); $('#histCard').outerHTML = historyCard(id); renderNav();
    toast('Đã dựng bản nháp 3 kênh – biên tập viên cần sửa trước khi đăng.');
  },
  saveCh: el => {
    const id = el.dataset.id, k = el.dataset.ch, r = mut(id); r.ch = r.ch || {};
    const old = r.ch[k] || {}, text = $('#ch-' + k).value.trim();
    let st = $('#chs-' + k).value;
    if (st === 'Đã duyệt' && !can('content:approve')) st = old.status === 'Đã duyệt' && text === old.text ? 'Đã duyệt' : 'Chờ duyệt';
    r.ch[k] = { text, status: st, t: now(), by: USER.u };
    logH(r, `Lưu bản ${CH[k]} (${st})`);
    save(); $('#chCard').outerHTML = channelCard(id); $('#histCard').outerHTML = historyCard(id); renderNav();
    toast(`Đã lưu bản ${CH[k]}.`);
  },
  restore: async el => {
    const id = el.dataset.id, h = rec(id).hist[+el.dataset.i]; if (!h || !canEdit(id)) return;
    const snap = h.snap ? normF(h.snap) : BASE_BY[id] ? baseF(id) : null; if (!snap) return;
    if (dirty && !(await confirmBox('Khôi phục phiên bản', 'Thay đổi chưa lưu sẽ mất. Tiếp tục?', 'Khôi phục', true))) return;
    const r = mut(id), lf = liveF(id);
    if (slugLocked(id) && lf) snap.slug = lf.slug; // giữ URL gốc
    if (r.work) { r.work.f = clone(snap); r.work.t = now(); } else r.work = { f: clone(snap), stage: 'draft', by: USER.u, t: now() };
    logH(r, `Khôi phục nội dung phiên bản lúc ${fmtDT(h.t)} vào bản nháp`, r.work.f);
    save(); dirty = false; route(true); toast('Đã khôi phục vào bản nháp đang xử lý.');
  },
  move: el => moveStage(el.dataset.id, el.dataset.to),
  /* phê duyệt, xuất bản */
  approve: wf(async id => {
    if (!can('content:approve') || !can('content:publish')) return false;
    const upd = rec(id).pub === 'published';
    if (!(await confirmBox('Duyệt & xuất bản', `Xuất bản ngay “${cut(curF(id).title, 80)}”?${upd ? ' Bản công khai sẽ được thay bằng bản sửa, giữ nguyên URL, ghi thời điểm cập nhật.' : ''}`, 'Duyệt & xuất bản'))) return false;
    doPublish(id);
  }, 'Đã duyệt và xuất bản.'),
  approveSched: wf(async id => {
    if (!can('content:approve') || !can('content:publish')) return false;
    const t = await askTime('Duyệt & lên lịch'); if (!t) return false;
    doSchedule(id, t);
  }, 'Đã duyệt và lên lịch.'),
  returnW: wf(async id => {
    if (!can('content:approve')) return false;
    const msg = await ask('Trả lại kèm nhận xét', 'Nhận xét gửi người biên tập', { ok: 'Trả lại' }); if (!msg) return false;
    const r = mut(id); r.work.stage = 'editing'; r.work.t = now(); r.notes.push({ t: now(), who: USER.u, text: `Trả lại: ${msg}` }); logH(r, 'Trả lại biên tập kèm nhận xét');
  }, 'Đã trả lại về “Đang biên tập”.'),
  reject: wf(async id => {
    if (!can('content:approve')) return false;
    const msg = await ask('Từ chối phiên bản', 'Lý do từ chối', { ok: 'Từ chối' }); if (!msg) return false;
    const r = mut(id); r.work.stage = 'draft'; r.work.rejected = msg; r.work.t = now(); r.notes.push({ t: now(), who: USER.u, text: `Từ chối: ${msg}` }); logH(r, 'Từ chối – trả về bản nháp');
  }, 'Đã từ chối, phiên bản về “Bản nháp”.'),
  publishNow: wf(async id => {
    if (!can('content:publish') || !(await confirmBox('Xuất bản ngay', `Xuất bản ngay “${cut(pubF(id).title, 80)}” thay vì chờ lịch?`, 'Xuất bản ngay'))) return false;
    const r = mut(id);
    if (r.work && r.work.stage === 'approved') applyWork(r, now(), USER.u, 'Xuất bản ngay bản cập nhật đã duyệt – giữ URL gốc');
    else if (r.pub === 'scheduled') { r.pub = 'published'; r.pubAt = now(); r.everPub = true; logH(r, 'Xuất bản ngay (bỏ lịch cũ)'); }
  }, 'Đã xuất bản.'),
  reschedule: wf(async id => {
    if (!can('content:publish')) return false;
    const r0 = rec(id), cur = r0.work && r0.work.stage === 'approved' ? r0.work.schedAt : r0.pubAt;
    const t = await askTime('Đổi lịch xuất bản', cur); if (!t) return false;
    const r = mut(id);
    if (r.work && r.work.stage === 'approved') r.work.schedAt = t; else r.pubAt = t;
    logH(r, `Đổi lịch xuất bản: ${fmtDT(cur)} → ${fmtDT(t)}`);
  }, 'Đã đổi lịch.'),
  cancelSched: wf(async id => {
    if (!can('content:publish') || !(await confirmBox('Hủy lịch', 'Hủy lịch xuất bản và đưa bài về “Chờ duyệt”?', 'Hủy lịch', true))) return false;
    const r = mut(id);
    if (r.work && r.work.stage === 'approved') { r.work.stage = 'approval'; delete r.work.schedAt; }
    else { const lf = liveF(id); r.pub = 'never'; r.pubAt = 0; if (!r.work) r.work = { f: clone(lf || emptyF()), stage: 'approval', by: USER.u, t: now(), sentBy: USER.u, sentAt: now() }; }
    logH(r, 'Hủy lịch xuất bản – về Chờ duyệt');
  }, 'Đã hủy lịch, bài về “Chờ duyệt”.'),
  unpublish: wf(async id => {
    if (!can('content:publish') || !(await confirmBox('Gỡ khỏi web', `Gỡ “${cut(pubF(id).title, 80)}” khỏi web? URL gốc được giữ để có thể xuất bản lại.`, 'Gỡ bài', true))) return false;
    const r = mut(id); r.pub = 'unpublished'; logH(r, 'Gỡ khỏi web – giữ URL gốc');
  }, 'Đã gỡ bài khỏi web.'),
  republish: wf(id => { if (!can('content:publish')) return false; const r = mut(id); r.pub = 'published'; r.updAt = now(); logH(r, 'Xuất bản lại – giữ URL gốc'); }, 'Đã xuất bản lại.'),
  archive: wf(async id => {
    if (!can('content:archive') || !(await confirmBox('Lưu trữ bài', `Lưu trữ “${cut(pubF(id).title, 80)}”? Bài bị gỡ khỏi web, vẫn giữ trong CMS và khôi phục được.`, 'Lưu trữ'))) return false;
    const r = mut(id); r.pub = 'archived'; r.archAt = now(); r.archBy = USER.u; logH(r, 'Lưu trữ (gỡ khỏi web, giữ URL gốc)');
  }, 'Đã lưu trữ bài.'),
  unarchive: wf(id => { if (!can('content:archive')) return false; const r = mut(id); r.pub = 'unpublished'; logH(r, 'Khôi phục từ lưu trữ – chưa công khai'); }, 'Đã khôi phục, bài ở trạng thái “Đã gỡ”.'),
  /* danh mục, hashtag */
  catEdit: async el => {
    if (!can('categories:manage')) return;
    const key = el.dataset.key || '', c = key ? catBy(key) : { name: '', parent: '', img: '', home: false, status: 'Hiển thị', seo: '', kw: '' };
    const lockParent = c.base || (key && subsOf(key).length);
    const body = `<p class="note">${ic('info')}<span>Mô phỏng: lưu trong trình duyệt, không đổi menu và trang thật.</span></p>
      <div class="field"><label for="cName">Tên danh mục</label><input id="cName" value="${esc(c.name)}" required maxlength="80"></div>
      <div class="field"><label for="cParent">Danh mục cha</label><select id="cParent"${lockParent ? ' disabled' : ''}>${opt('', 'Không – là chuyên mục cấp 1')}${tops().filter(t => t.key !== key).map(t => opt(t.key, t.name, t.key === c.parent)).join('')}</select>${c.base ? '<small class="hint">Danh mục gốc của web: không đổi cấp.</small>' : ''}</div>
      <div class="field"><label for="cImg">Ảnh đại diện (từ Media)</label><select id="cImg">${opt('', '— Chưa chọn —')}${mediaList().map(m => opt(m.path, cut(mediaTitle(m), 70), m.path === c.img)).join('')}</select><div id="cImgPrev" class="imgpick">${imgPrev(c.img)}</div></div>
      <label class="row c"><input type="checkbox" id="cHome"${c.home ? ' checked' : ''}> Hiển thị trên trang chủ</label>
      <div class="field"><label for="cStt">Trạng thái</label><select id="cStt">${['Hiển thị', 'Ẩn'].map(s => opt(s, s, s === c.status)).join('')}</select></div>
      <div class="field"><div class="lab"><label for="cSeo">Mô tả SEO</label>${cnt('cSeo', 160)}</div><textarea id="cSeo" rows="3" maxlength="300">${esc(c.seo)}</textarea></div>
      <div class="field"><label for="cKw">Từ khóa (cách nhau bằng dấu phẩy)</label><input id="cKw" value="${esc(c.kw)}" maxlength="200"></div>`;
    const res = await modal(key ? 'Sửa danh mục' : 'Thêm danh mục', body, [['Hủy', 'cancel'], ['Lưu', 'ok', 'pri']], { onOpen: d => { updCounters(); d.addEventListener('input', updCounters); $('#cImg', d).addEventListener('change', e => { $('#cImgPrev', d).innerHTML = imgPrev(e.target.value); }); } });
    if (res !== 'ok') return;
    const name = $('#cName').value.trim(); if (!name) { toast('Cần nhập tên danh mục.'); return; }
    const data = { name, img: $('#cImg').value, home: $('#cHome').checked, status: $('#cStt').value, seo: $('#cSeo').value.trim(), kw: $('#cKw').value.trim() };
    if (key) { S.cats[key] = { ...(S.cats[key] || {}), ...data }; if (!lockParent) S.cats[key].parent = $('#cParent').value; }
    else { const s = slugify(name) || now().toString(36); let k = 'c-' + s, n = 2; while (catBy(k)) k = `c-${s}-${n++}`; S.cats[k] = { custom: true, parent: $('#cParent').value, ...data }; }
    save(); route(true); toast('Đã lưu danh mục.');
  },
  catDel: async el => {
    const k = el.dataset.key, c = catBy(k);
    if (!can('categories:manage') || !c || !c.custom || !(await confirmBox('Xóa danh mục', `Xóa danh mục “${c.name}”?`, 'Xóa', true))) return;
    delete S.cats[k]; save(); route(true); toast('Đã xóa danh mục.');
  },
  tagDel: async el => {
    const t = el.dataset.tag;
    if (!can('taxonomy:manage') || !(await confirmBox('Xóa hashtag', `Xóa hashtag “${t}” khỏi bộ từ khóa?`, 'Xóa', true))) return;
    S.tags = S.tags.filter(x => x !== t); save(); route(true); toast('Đã xóa hashtag.');
  },
  /* media */
  media: el => {
    const p = el.dataset.path, m = mediaList().find(x => x.path === p); if (!m) return;
    const sm = thumb(p);
    modal('Chi tiết ảnh', `<div class="mdetail"><img id="mdImg" src="../${esc(p)}" alt="">
      <dl class="kv"><dt>Ảnh lớn</dt><dd><code>${esc(p)}</code></dd><dt>Ảnh nhỏ</dt><dd>${sm !== p ? `<code>${esc(sm)}</code>` : '—'}</dd><dt>Kích thước</dt><dd id="mdSize">Đang đọc…</dd><dt>Thư mục</dt><dd>${esc(catName(folderCm(p)) || '—')}</dd></dl>
      <h3>Bài dùng ảnh (${m.ids.length})</h3>${m.ids.length ? `<ul class="list">${m.ids.map(id => `<li><span>${okView('kho') ? `<a class="linkbtn" href="#/bai/${esc(id)}" data-act="closeDlg">${esc(curF(id).title)}</a>` : esc(curF(id).title)}</span>${BASE_BY[id] ? extLink(BASE_BY[id].file) : ''}</li>`).join('')}</ul>` : '<p class="sub">Chưa bài nào dùng ảnh này.</p>'}</div>`,
      [['Đóng', 'close']], { wide: true, onOpen: d => { const im = $('#mdImg', d), fill = () => { const s = $('#mdSize', d); if (s) s.textContent = im.naturalWidth ? `${im.naturalWidth} × ${im.naturalHeight} px` : 'Không đọc được'; }; if (im.complete) fill(); else { im.onload = fill; im.onerror = fill; } } });
  },
  /* bình luận */
  cmtSet: el => { if (!can('comments:moderate')) return; S.cmt[`${el.dataset.id}|${el.dataset.t}|${el.dataset.n}`] = el.dataset.st; save(); route(true); toast(el.dataset.st === 'ok' ? 'Đã duyệt bình luận.' : 'Đã ẩn bình luận (ghi nhận trong CMS).'); },
  cmtDel: async el => {
    if (!can('comments:moderate') || !(await confirmBox('Xóa bình luận', 'Xóa hẳn bình luận này khỏi trình duyệt? Không hoàn tác được.', 'Xóa', true))) return;
    const key = 'xbs-cmt-' + el.dataset.id; let arr = [];
    try { arr = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { arr = []; }
    const i = Array.isArray(arr) ? arr.findIndex(c => c && String(+c.t || 0) === el.dataset.t && String(c.n ?? '') === el.dataset.n) : -1;
    if (i < 0) { toast('Không tìm thấy bình luận (có thể đã bị xóa).'); route(true); return; }
    arr.splice(i, 1); localStorage.setItem(key, JSON.stringify(arr));
    delete S.cmt[`${el.dataset.id}|${el.dataset.t}|${el.dataset.n}`]; save(); route(true); toast('Đã xóa bình luận.');
  },
  permReset: async () => { if (!can('roles:manage') || !(await confirmBox('Khôi phục quyền mặc định', 'Đưa ma trận quyền về mặc định?', 'Khôi phục'))) return; S.perms = null; save(); route(true); toast('Đã khôi phục quyền mặc định.'); },
  /* SEO */
  sitemap: () => { download('sitemap.xml', sitemapXml(), 'application/xml;charset=utf-8'); toast(`Đã tải sitemap.xml (${sitemapUrls().length} địa chỉ).`); },
  /* phát hành đa kênh */
  calNav: el => { const d = +el.dataset.d, c = UI.cal; if (!d) { const n = new Date(); c.y = n.getFullYear(); c.m = n.getMonth(); } else { c.m += d; if (c.m < 0) { c.m = 11; c.y--; } if (c.m > 11) { c.m = 0; c.y++; } } renderCal(); },
  calDay: el => { const d = +el.dataset.d, list = monthEvents().filter(e => new Date(e.at).getDate() === d); modal(`Ngày ${d}/${UI.cal.m + 1}/${UI.cal.y}`, `<div class="evs">${list.map(evBtn).join('')}</div>`, [['Đóng', 'close']]); },
  ev: async el => {
    if (el.dataset.eid) { ACT.schedEdit(el); return; }
    const id = el.dataset.item, r = rec(id), at = +el.dataset.at;
    await modal('Bài trên website', `<p><b>${esc(pubF(id).title)}</b></p><dl class="kv"><dt>Trạng thái</dt><dd>${pubBadge(r)}</dd><dt>Thời điểm</dt><dd>${fmtDT(at)}</dd><dt>Chuyên mục</dt><dd>${esc(catLabel(pubF(id)))}</dd></dl>
      <div class="row">${okView('kho') ? `<a class="btn" href="#/bai/${esc(id)}" data-act="closeDlg">${ic('edit')}Mở trình soạn</a>` : ''}${BASE_BY[id] ? extLink(BASE_BY[id].file, 'Xem trên web', 'btn') : ''}</div>`, [['Đóng', 'close']]);
  },
  schedEdit: async el => {
    const e = S.sched.find(x => x.id === el.dataset.eid); if (!e || !can('distribution:schedule')) return;
    const res = await modal('Sửa lịch đăng', `<div class="form">${schedFields(e)}</div>`, [['Hủy', 'cancel'], ['Lưu', 'ok', 'pri']]);
    if (res !== 'ok') return;
    const at = fromInput($('#sAt').value), item = $('#sItem').value;
    if (!at || !exists(item)) { toast('Cần chọn bài và ngày giờ hợp lệ.'); return; }
    Object.assign(e, { ch: $('#sCh').value, at, item, st: $('#sSt').value, note: $('#sNote').value.trim(), t: now() });
    save(); route(true); toast('Đã cập nhật lịch đăng.');
  },
  schedDel: async el => {
    if (!can('distribution:schedule') || !(await confirmBox('Xóa lịch đăng', 'Xóa mục lịch đăng này?', 'Xóa', true))) return;
    S.sched = S.sched.filter(x => x.id !== el.dataset.eid); save(); route(true); toast('Đã xóa lịch đăng.');
  },
  schedMark: el => { const e = S.sched.find(x => x.id === el.dataset.eid); if (!e || !can('distribution:schedule')) return; e.st = el.dataset.st; e.t = now(); save(); route(true); toast(`Đã đánh dấu “${e.st}”.`); },
  ics: () => {
    const list = S.sched.filter(e => (e.st === 'Chưa đăng' || e.st === 'Đã lên lịch') && exists(e.item) && (!UI.cal.ch || e.ch === UI.cal.ch));
    if (!list.length) { toast('Chưa có lịch đăng nào cần nhắc (trạng thái Chưa đăng / Đã lên lịch). Hãy tạo lịch đăng trước.'); return; }
    download(`lich-dang-xbsvn-${TODAY}.ics`, icsText(list), 'text/calendar;charset=utf-8'); toast(`Đã tải lịch nhắc .ics gồm ${list.length} mục.`);
  },
  genSave: async el => {
    const id = el.dataset.id; if (!exists(id) || !canAny('draft:write', 'distribution:schedule')) return;
    const r0 = rec(id);
    if (SOCIAL.some(k => r0.ch && r0.ch[k] && r0.ch[k].text) && !(await confirmBox('Lưu vào bài', 'Bài đã có bản đa kênh; thay bằng nội dung đang hiện?', 'Thay'))) return;
    const r = mut(id); r.ch = r.ch || {};
    SOCIAL.forEach(k => { r.ch[k] = { text: $('#g-' + k).value.trim(), status: 'Bản nháp', t: now(), by: USER.u }; });
    logH(r, 'Lưu bản nháp đa kênh từ mục Phát hành đa kênh'); save(); toast('Đã lưu 3 bản nháp vào “Phiên bản đa kênh” của bài.');
    $('#todoCard').innerHTML = todoHtml();
  },
  /* analytics */
  tab: el => {
    UI.tab = el.dataset.k;
    $$('[role=tab]').forEach(t => { const on = t.dataset.k === UI.tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    $$('[role=tabpanel]').forEach(p => { p.hidden = p.id !== 'panel-' + UI.tab; });
  },
  csv: () => {
    const head = ['Mã bài', 'Tiêu đề', 'Chuyên mục', 'Tiểu mục', 'Trạng thái công khai', 'Ngày đăng', 'Số chữ', 'Đường dẫn'];
    const rows = allIds().map(id => { const r = rec(id), f = pubF(id); return [id, f.title, catName(f.cm), f.sub ? catName(f.sub) : '', PUB[r.pub], r.pubAt ? fmtDT(r.pubAt) : '', f.body.trim() ? countWords(f.body) : (BASE_BY[id] ? BASE_BY[id].words : 0), `${DOMAIN}${f.slug}.html`]; });
    const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    download(`xbsvn-danh-sach-bai-${TODAY}.csv`, '﻿' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
    toast('Đã xuất CSV danh sách bài và số chữ (không có số liệu truy cập).');
  },
  /* lưu trữ, cài đặt */
  backup: () => { download(`xbs-cms-sao-luu-${TODAY}.json`, JSON.stringify({ app: 'xbs-cms', v: 1, exported: new Date().toISOString(), data: S }, null, 2), 'application/json'); toast('Đã tải bản sao lưu.'); },
  importPick: () => $('#importFile').click(),
  coldExport: () => {
    const items = allIds().filter(id => rec(id).pub === 'archived').map(id => ({ id, fields: pubF(id), record: rec(id) }));
    download(`xbs-cms-luu-tru-lanh-${TODAY}.json`, JSON.stringify({ app: 'xbs-cms-cold', exported: new Date().toISOString(), items }, null, 2), 'application/json');
    toast(`Đã tải gói lưu trữ lạnh (${items.length} bài).`);
  }
};
function setImg(p) { $('#fImg').value = p; $('#fImgBox').innerHTML = imgPrev(p); $('#fImgPath').textContent = p || 'Chưa chọn ảnh'; markDirty(); }

/* ========== 28. THAY ĐỔI Ô CHỌN / Ô NHẬP ========== */
const CHG = {
  kho: el => { UI.kho[el.name] = el.value; renderKhoList(); },
  media: el => { UI.media.cm = el.value; renderMedia(); },
  cmt: el => { UI.cmt = el.value; route(true); $('#cmtF') && $('#cmtF').focus(); },
  seo: el => { UI.seo = el.value; renderSeoList(); },
  cal: el => { UI.cal[el.name] = el.value; renderCal(); const n = $('#' + el.id); if (n) n.focus(); },
  an: el => { UI.an[el.name] = el.value; toast('Đã đổi bộ lọc – chưa có dữ liệu để hiển thị.'); },
  edCm: el => { $('#fSub').innerHTML = subOptions(el.value, ''); },
  edTag: el => {
    if (el.checked) {
      if ($$('#edForm input[name="tag"]:checked').length > 12) { el.checked = false; toast('Tối đa 12 hashtag.'); updCounters(); return; }
      if (!ED.tagOrder.includes(el.value)) ED.tagOrder.push(el.value);
    } else ED.tagOrder = ED.tagOrder.filter(t => t !== el.value);
    updCounters();
  },
  assign: el => {
    const id = el.dataset.id, r = mut(id), v = el.value;
    if (!(can('content:edit_any') || (can('draft:write') && (!r.assignee || r.assignee === USER.u)))) { el.value = r.assignee; return; }
    r.assignee = v; logH(r, v ? `Giao bài cho ${v}` : 'Bỏ giao bài'); save();
    if (dirty) { $('#histCard').outerHTML = historyCard(id); renderNav(); } else route(true);
    toast(v ? `Đã giao bài cho ${v}.` : 'Đã bỏ giao bài.');
  },
  perm: el => {
    const { role, perm } = el.dataset;
    if (!can('roles:manage') || (LOCKED[role] || []).includes(perm)) { el.checked = !el.checked; return; }
    S.perms = S.perms ? clone(S.perms) : clone(ROLE_PERMS0);
    Object.keys(ROLE_PERMS0).forEach(k => { if (!Array.isArray(S.perms[k])) S.perms[k] = ROLE_PERMS0[k].slice(); });
    const arr = S.perms[role], i = arr.indexOf(perm);
    if (el.checked && i < 0) arr.push(perm); if (!el.checked && i >= 0) arr.splice(i, 1);
    save(); renderNav();
    toast(`${el.checked ? 'Đã cấp' : 'Đã bỏ'} quyền ${perm} cho ${ROLES[role]}.`);
  },
  schedSt: el => { const e = S.sched.find(x => x.id === el.dataset.eid); if (!e || !can('distribution:schedule')) return; e.st = el.value; e.t = now(); save(); $('#todoCard').innerHTML = todoHtml(); renderCal(); renderNav(); toast(`Đã đổi trạng thái: ${e.st}.`); },
  import: el => {
    const file = el.files && el.files[0]; if (!file) return;
    const rd = new FileReader();
    rd.onload = async () => {
      el.value = '';
      let x; try { x = JSON.parse(rd.result); } catch (e) { toast('Tệp không phải JSON hợp lệ.'); return; }
      const d = x && x.app === 'xbs-cms' ? x.data : x;
      if (!d || d.v !== 1 || !d.items || typeof d.items !== 'object') { toast('Tệp không đúng định dạng sao lưu của CMS này.'); return; }
      if (!(await confirmBox('Nhập bản sao lưu', `Thay toàn bộ dữ liệu CMS hiện tại bằng bản sao lưu${x.exported ? ` lúc ${fmtDT(Date.parse(x.exported))}` : ''}?`, 'Nhập', true))) return;
      S = fix(d); save(); Object.keys(DEF).forEach(k => delete DEF[k]); tick();
      if (!rolePerms(USER.role).includes('admin:access')) { ACT.logout(); return; }
      route(); toast('Đã nhập bản sao lưu.');
    };
    rd.readAsText(file);
  }
};
const INP = {
  kho: el => { UI.kho.q = el.value; renderKhoList(); },
  media: el => { UI.media.q = el.value; renderMedia(); }
};

/* ========== 29. GỬI BIỂU MẪU ========== */
const FORM = {
  login: f => {
    const u = f.elements.user.value.trim().toLowerCase(), p = f.elements.pass.value, err = $('#loginErr');
    const acc = ACCOUNTS.find(a => a.u === u);
    if (!acc || p !== DEMO_PASS) { err.textContent = 'Sai tên đăng nhập hoặc mật khẩu.'; f.elements.pass.value = ''; (u ? f.elements.pass : f.elements.user).focus(); return; }
    if (!rolePerms(acc.role).includes('admin:access')) { err.textContent = 'Vai trò của tài khoản này đang bị tắt quyền admin:access.'; return; }
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ u: acc.u, t: now() })); } catch (e) { /* phiên chỉ trong bộ nhớ */ }
    err.textContent = ''; f.reset(); $('#lgPass').type = 'password'; $('#lgShow').textContent = 'Hiện'; $('#lgShow').setAttribute('aria-pressed', 'false');
    startApp(acc);
  },
  newDraft: f => {
    const t = f.elements.title, title = t.value.trim();
    if (!title) { t.setAttribute('aria-invalid', 'true'); t.focus(); toast('Nhập tiêu đề bản nháp.'); return; }
    if (!can('draft:write')) return;
    createDraft(title, f.elements.cm.value);
  },
  editor: () => saveEditor(false),
  note: f => {
    const id = f.dataset.id, text = f.elements.text.value.trim();
    if (!text) { f.elements.text.focus(); toast('Nhập nội dung nhận xét.'); return; }
    if (!canAny('draft:write', 'source:review', 'content:approve')) return;
    const r = mut(id); r.notes.push({ t: now(), who: USER.u, text }); save();
    $('#notesCard').outerHTML = notesCard(id); toast('Đã thêm nhận xét.'); $('#noteTxt').focus();
  },
  addTag: f => {
    const t = f.elements.tag.value.trim().replace(/^#+/, '').replace(/\s+/g, ' ');
    if (!t) { f.elements.tag.focus(); toast('Nhập tên hashtag.'); return; }
    if (allTags().some(x => fold(x) === fold(t))) { toast('Hashtag này đã có trong bộ từ khóa.'); return; }
    if (!can('taxonomy:manage')) return;
    S.tags.push(t); save(); route(true); toast(`Đã thêm hashtag “${t}”.`);
  },
  sched: f => {
    if (!can('distribution:schedule')) return;
    const at = fromInput(f.elements.when.value), item = f.elements.art.value;
    if (!item) { f.elements.art.focus(); toast('Chọn bài cần đăng.'); return; }
    if (!at) { f.elements.when.focus(); toast('Chọn ngày giờ đăng.'); return; }
    S.sched.push({ id: 'l' + now().toString(36) + Math.random().toString(36).slice(2, 6), ch: f.elements.ch.value, at, item, st: f.elements.st.value, note: f.elements.note.value.trim(), by: USER.u, t: now() });
    const d = new Date(at); UI.cal.y = d.getFullYear(); UI.cal.m = d.getMonth();
    save(); route(true); toast('Đã thêm vào lịch đăng.');
  },
  utm: f => {
    const item = f.elements.art.value; if (!item) { f.elements.art.focus(); toast('Chọn bài cần tạo link.'); return; }
    const p = pubF(item), src = utmVal(f.elements.src.value), med = utmVal(f.elements.med.value), camp = utmVal(f.elements.camp.value) || p.slug;
    if (!src || !med) { toast('Cần utm_source và utm_medium.'); return; }
    f.elements.src.value = src; f.elements.med.value = med; f.elements.camp.value = camp;
    $('#uOut').value = utmUrl(p, src, med, camp); $('#uOut').focus(); $('#uOut').select();
    toast('Đã tạo link UTM.');
  },
  gen: f => {
    const id = f.elements.art.value; if (!id) { f.elements.art.focus(); toast('Chọn bài.'); return; }
    const g = genChannel(curF(id)), canSave = canAny('draft:write', 'distribution:schedule');
    $('#genOut').innerHTML = `<div class="note amber" style="margin-top:12px">${ic('warn')}<span>Bản nháp dựng theo quy tắc cố định (không dùng AI) – cần biên tập lại trước khi đăng.</span></div>
      <div class="grid g3" style="margin-top:12px">${SOCIAL.map(k => `<div class="field"><div class="lab"><label for="g-${k}">${CH[k]}</label><button class="btn sm" type="button" data-act="copy" data-src="g-${k}">${ic('copy')}Sao chép</button></div><textarea id="g-${k}" rows="12" class="chtext">${esc(g[k])}</textarea></div>`).join('')}</div>
      ${canSave ? `<div class="row" style="margin-top:10px"><button class="btn pri" type="button" data-act="genSave" data-id="${esc(id)}">Lưu vào bài (bản nháp đa kênh)</button></div>` : ''}`;
    $('#g-fb').focus();
  },
  months: f => {
    const m = Math.round(+f.elements.m.value);
    if (!(m >= 1 && m <= 60)) { f.elements.m.focus(); toast('Nhập số tháng từ 1 đến 60.'); return; }
    S.settings.months = m; save(); route(true); toast(`Đã lưu: nhắc cập nhật sau ${m} tháng.`);
  },
  home: f => {
    S.settings.homeHot = f.elements.home.value;
    ['tt', 'pl', 'ml', 'td'].forEach(k => { S.settings.cmHot[k] = f.elements['cm-' + k].value; });
    save(); toast('Đã lưu cấu hình trang chủ (mô phỏng).');
  }
};
ACT.copy = async el => {
  const src = document.getElementById(el.dataset.src);
  if (!src || !src.value) { toast('Chưa có nội dung để sao chép.'); return; }
  try { await navigator.clipboard.writeText(src.value); toast('Đã sao chép.'); }
  catch (e) { src.focus(); src.select(); toast('Đã chọn nội dung – nhấn Ctrl+C để sao chép.'); }
};

/* ========== 30. SỰ KIỆN CHUNG, KHỞI ĐỘNG ========== */
let DRAG = null;
function bindGlobal() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b && ACT[b.dataset.act] && !b.disabled) ACT[b.dataset.act](b, e);
  });
  document.addEventListener('change', e => { const t = e.target.closest('[data-change]'); if (t && CHG[t.dataset.change]) CHG[t.dataset.change](t, e); });
  document.addEventListener('input', e => { const t = e.target.closest('[data-input]'); if (t && INP[t.dataset.input]) INP[t.dataset.input](t, e); });
  document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); if (FORM[f.dataset.form]) FORM[f.dataset.form](f, e); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#side').classList.contains('open')) { closeMenu(); $('#menuBtn').focus(); }
    const t = e.target;
    if (t.getAttribute && t.getAttribute('role') === 'tab' && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
      const tabs = $$('[role=tab]', t.parentElement), i = tabs.indexOf(t);
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault(); tabs[n].focus(); tabs[n].click();
    }
  });
  /* kéo-thả thẻ hàng chờ */
  document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('.kcard[draggable=true]'); if (!c) return; DRAG = c.dataset.id; e.dataTransfer.setData('text/plain', DRAG); e.dataTransfer.effectAllowed = 'move'; c.classList.add('dragging'); });
  document.addEventListener('dragend', () => { $$('.dragging').forEach(x => x.classList.remove('dragging')); $$('.klist.over').forEach(x => x.classList.remove('over')); DRAG = null; });
  document.addEventListener('dragover', e => { const l = e.target.closest && e.target.closest('[data-drop]'); if (!l || !DRAG) return; const w = rec(DRAG).work; if (w && allowMove(DRAG, w.stage, l.dataset.drop)) { e.preventDefault(); l.classList.add('over'); } });
  document.addEventListener('dragleave', e => { const l = e.target.closest && e.target.closest('[data-drop]'); if (l && !l.contains(e.relatedTarget)) l.classList.remove('over'); });
  document.addEventListener('drop', e => { const l = e.target.closest && e.target.closest('[data-drop]'); if (!l || !DRAG) return; e.preventDefault(); const id = DRAG; DRAG = null; moveStage(id, l.dataset.drop); });
  window.addEventListener('hashchange', () => {
    if (!USER || location.hash === curHash) return;
    if (dirty && !window.confirm('Có thay đổi chưa lưu trong trình soạn. Rời trang và bỏ thay đổi?')) { history.replaceState(null, '', curHash); return; }
    dirty = false; const d = $('#dlg'); if (d.open) d.close(); route();
  });
  window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('storage', e => { if (e.key && e.key.startsWith('xbs-cmt-')) softRefresh(); });
  $('#menuBtn').addEventListener('click', () => ($('#side').classList.contains('open') ? closeMenu() : openMenu()));
  $('#scrim').addEventListener('click', closeMenu);
  $('#logoutBtn').addEventListener('click', () => ACT.logout());
  $('#resetBtn').addEventListener('click', () => ACT.reset());
  $('.skip').addEventListener('click', e => ACT.skip(null, e));
  $('#lgShow').addEventListener('click', () => { const p = $('#lgPass'), show = p.type === 'password'; p.type = show ? 'text' : 'password'; $('#lgShow').textContent = show ? 'Ẩn' : 'Hiện'; $('#lgShow').setAttribute('aria-pressed', String(show)); });
  /* bấm tên tài khoản demo trên màn hình đăng nhập: điền sẵn tên + mật khẩu demo */
  $$('.demo-acc [data-fill]').forEach(b => b.addEventListener('click', () => {
    $('#lgUser').value = b.dataset.fill; $('#lgPass').value = DEMO_PASS; $('#loginErr').textContent = '';
    $('#login button[type=submit]').focus();
  }));
}
function showLogin() { USER = null; $('#app').hidden = true; $('#login').hidden = false; setTimeout(() => $('#lgUser').focus(), 0); }
function startApp(acc) {
  USER = acc;
  $('#login').hidden = true; $('#app').hidden = false;
  $('#who').innerHTML = `<span class="avatar" aria-hidden="true">${esc(acc.u.slice(0, 2))}</span><span><b>${esc(acc.u)}</b><small>${esc(ROLES[acc.role])}</small></span>`;
  tick();
  if (!/^#\//.test(location.hash)) history.replaceState(null, '', '#/tong-quan');
  route();
  if (!SCAN.done && !SCAN.running) scanMeta().then(softRefresh);
}
function boot() {
  bindGlobal();
  if (!BASE.length) { $('#login').hidden = false; $('#loginErr').textContent = 'Không tải được danh sách bài (../bai-viet.js).'; return; }
  let s = null; try { s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { s = null; }
  const acc = s && ACCOUNTS.find(a => a.u === s.u);
  if (acc && rolePerms(acc.role).includes('admin:access')) startApp(acc); else showLogin();
  setInterval(() => { if (tick()) softRefresh(); }, 60000);
}
boot();
})();
