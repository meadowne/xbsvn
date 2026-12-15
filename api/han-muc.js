/* Trang ẩn KIỂM HẠN MỨC các khóa Groq (yêu cầu 15/12) – hàm máy chủ chạy trên Vercel: GET /api/han-muc
 *
 * Chỉ trang SITE/kiem-han-muc.html gọi hàm này. Trang đó không có liên kết ở bất kỳ đâu trên web, không nằm trong
 * sitemap, không vào ô tìm kiếm và có thẻ noindex. Đường dẫn đầy đủ để xem:
 *     https://www.xbsvn.io.vn/kiem-han-muc.html#ma=<MÃ>
 *
 * VÌ SAO CẦN MÃ: repo GitHub công khai nên ai cũng đọc được tên trang này, mà mỗi lần kiểm tốn 1 lượt gọi Groq cho mỗi
 * khóa × mô hình. Mã nằm trong biến môi trường KIEM_HAN_MUC_MA (người giữ dự án Vercel tự đặt, ít nhất 12 ký tự),
 * KHÔNG ghi vào mã nguồn. Chưa đặt biến thì hàm từ chối mọi yêu cầu. Trình duyệt gửi mã trong header x-ma: phần sau dấu
 * # của đường dẫn không bao giờ được gửi lên máy chủ nên mã không nằm trong nhật ký truy cập.
 * Nhập sai mã quá 5 lần trong 15 phút thì địa chỉ IP đó bị khóa 15 phút (trong phạm vi một phiên bản hàm).
 *
 * GROQ CHO BIẾT GÌ (tài liệu console.groq.com/docs/rate-limits, đọc ngày 15/12/2026):
 *   – Mỗi phản hồi có các header x-ratelimit-*: số LƯỢT GỌI còn lại TRONG NGÀY (RPD) và số TOKEN còn lại TRONG PHÚT
 *     hiện tại (TPM), kèm thời gian đặt lại. Không có header hay API nào báo số token còn lại TRONG NGÀY (TPD).
 *   – Khi chạm trần, Groq trả 429 kèm câu kiểu "...on tokens per day (TPD): Limit 200000, Used 199850, Requested 312"
 *     → chỉ lúc đó mới biết đã dùng bao nhiêu token trong ngày. Hàm đọc câu này và trả về dạng số.
 *   – Hạn mức tính theo TÀI KHOẢN (organization), không theo khóa: các khóa tạo trong cùng một tài khoản dùng chung
 *     hạn mức, nên số liệu của chúng giống nhau (lượt gọi còn lại giảm dần 1 sau mỗi khóa vừa kiểm).
 *   Groq không có API "xem hạn mức" riêng, nên muốn đọc header phải gửi một yêu cầu thật nhưng rất nhỏ (câu hỏi 1 chữ,
 *   trả lời tối đa 1 token): mỗi khóa × mô hình tốn 1 lượt gọi và vài chục token. Mặc định chỉ kiểm mô hình chính
 *   (?mo-hinh=chinh); ?mo-hinh=tat-ca kiểm cả 3 mô hình. Kết quả được nhớ 60 giây, trong 60 giây đó không gọi lại Groq.
 *
 * Trả về: { ok, luc, bo_dem, kiem_lai_sau, mo_hinh: [...], khoa: [{so, bien, duoi}], ket_qua: [{khoa, mo_hinh,
 *   trang_thai, http, ms, luot_ngay:{con,tran,dat_lai_giay}, token_phut:{con,tran,dat_lai_giay}, han, to_chuc,
 *   cho_giay, token_lan_do, thong_bao}] }. Khóa chỉ hiện 4 ký tự cuối. Số khóa trùng cách đánh số của api/chat.js.
 */
const crypto = require('crypto');

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
/* cùng danh sách và thứ tự với api/chat.js, api/dich.js */
const MODELS = [
  { id: 'openai/gpt-oss-120b', extra: { reasoning_effort: 'low' } },
  { id: 'openai/gpt-oss-20b', extra: { reasoning_effort: 'low' } },
  { id: 'qwen/qwen3.8-27b', extra: { reasoning_effort: 'none' } }
];
const HOSTS = ['www.xbsvn.io.vn', 'xbsvn.io.vn', 'xbsvn.vercel.app', 'localhost', '127.0.0.1'];
const okHost = h => HOSTS.includes(h) || /^xbsvn[\w-]*\.vercel\.app$/.test(h);
const BIEN_MA = 'KIEM_HAN_MUC_MA';
const MA_TOI_THIEU = 12;
const NHO_MS = 60e3;            /* nhớ kết quả 60 giây */
const TONG_MS = 24e3;           /* cả lượt kiểm ≤ 24 giây (hàm Vercel được chạy tối đa 30 giây) */

/* ---------------------------------------------------------------- danh sách khóa: đọc y như api/chat.js */
const KEY_VARS = ['GROQ_API_KEY', 'GROQ_API_KEYS', ...Array.from({ length: 20 }, (_, i) => 'GROQ_API_KEY_' + (i + 1))];
const readKeys = () => {
  const list = [];
  KEY_VARS.forEach(name => {
    const found = String(process.env[name] || '').split(/[\s,;]+/).map(s => s.trim().replace(/^["']|["']$/g, '')).filter(s => s.length >= 20);
    found.forEach((k, j) => {
      if (!list.some(x => x.key === k)) list.push({ key: k, bien: name + (found.length > 1 ? ' (khóa thứ ' + (j + 1) + ' trong biến)' : '') });
    });
  });
  return list;
};

/* ---------------------------------------------------------------- mã xem trang */
const bam = s => crypto.createHash('sha256').update(String(s)).digest();
const dungMa = (ma, dat) => crypto.timingSafeEqual(bam(ma), bam(dat));
const SAI = new Map();          /* ip → [thời điểm nhập sai] */
const SAI_TOI_DA = 5, SAI_TRONG_MS = 15 * 60e3;
const saiGanDay = ip => (SAI.get(ip) || []).filter(t => Date.now() - t < SAI_TRONG_MS);
const ghiSai = ip => { const l = saiGanDay(ip); l.push(Date.now()); SAI.set(ip, l); if (SAI.size > 5000) SAI.clear(); return l.length; };

/* ---------------------------------------------------------------- đọc phản hồi của Groq */
const so = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
/* "2m59.56s", "7.66s", "1h2m3s", "250ms" hoặc số giây → số giây */
const giay = v => {
  if (v == null || v === '') return null;
  let t = 0, co = false;
  for (const x of String(v).matchAll(/([\d.]+)\s*(ms|h|m|s)/g)) { co = true; t += +x[1] * { ms: 0.001, s: 1, m: 60, h: 3600 }[x[2]]; }
  if (!co) return Number.isFinite(+v) ? +v : null;
  return Math.round(t * 10) / 10;
};
const docKetQua = (status, headers, data, ms) => {
  const h = n => (headers && headers.get ? headers.get(n) : null);
  const cap = (con, tran, datLai) => {
    const o = { con: so(h(con)), tran: so(h(tran)), dat_lai_giay: giay(h(datLai)) };
    return o.con == null && o.tran == null ? null : o;
  };
  const out = {
    http: status, ms,
    luot_ngay: cap('x-ratelimit-remaining-requests', 'x-ratelimit-limit-requests', 'x-ratelimit-reset-requests'),
    token_phut: cap('x-ratelimit-remaining-tokens', 'x-ratelimit-limit-tokens', 'x-ratelimit-reset-tokens')
  };
  const err = (data && data.error) || {};
  const msg = String(err.message || '').replace(/gsk_[A-Za-z0-9_-]+/g, 'gsk_…').replace(/\s+/g, ' ').trim();
  const org = msg.match(/organization\s+`?(org_[A-Za-z0-9]+)/i);
  if (org) out.to_chuc = '…' + org[1].slice(-6);
  const m = msg.match(/on (tokens|requests) per (minute|day) \((\w+)\):\s*Limit (\d+),\s*Used (\d+)(?:,\s*Requested (\d+))?/i);
  if (m) out.han = { loai: m[3].toUpperCase(), tran: +m[4], da_dung: +m[5], can: m[6] ? +m[6] : null };
  if (status === 200) {
    out.trang_thai = 'con';
    const u = data && data.usage;
    out.token_lan_do = u && Number.isFinite(u.total_tokens) ? u.total_tokens : null;
  } else if (status === 429) {
    out.trang_thai = 'het-luot';
    const ra = so(h('retry-after'));
    const ti = msg.match(/try again in\s+([\d.hms\s]+)/i);
    out.cho_giay = ra != null ? ra : (ti ? giay(ti[1]) : null);
  } else if (status === 401) out.trang_thai = 'khoa-sai';
  else if (status === 403) out.trang_thai = 'bi-chan';
  else if (status === 404) out.trang_thai = 'khong-co-mo-hinh';
  else if (status === 400 && err.code === 'blocked_api_access') out.trang_thai = 'cham-chi-tieu';
  else if (status === 498 || status >= 500) out.trang_thai = 'groq-qua-tai';
  else out.trang_thai = 'loi';
  if (status !== 200 && msg) out.thong_bao = msg.slice(0, 300);
  return out;
};

/* một lần đo: gửi câu hỏi 1 chữ, trả lời tối đa 1 token (Groq chê số quá nhỏ thì thử lại một lần với 32) */
const doMot = async (key, model, hanChot, toiDa = 1) => {
  const ms = Math.min(9000, hanChot - Date.now());
  if (ms < 1500) return { trang_thai: 'bo-qua', thong_bao: 'Hết thời gian của lượt kiểm, chưa kịp đo.' };
  const t0 = Date.now();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  let r, data = {};
  try {
    r = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: model.id, messages: [{ role: 'user', content: 'ok' }], temperature: 0, max_completion_tokens: toiDa, ...model.extra }),
      signal: ctl.signal
    });
    data = await r.json().catch(() => ({}));
  } catch (e) {
    return { trang_thai: 'loi-mang', ms: Date.now() - t0, thong_bao: ctl.signal.aborted ? 'Groq không trả lời sau ' + Math.round(ms / 1000) + ' giây.' : 'Không gọi được Groq.' };
  } finally { clearTimeout(timer); }
  const msg = String(data && data.error && data.error.message || '');
  if (r.status === 400 && toiDa === 1 && /max_(completion_)?tokens/i.test(msg)) return doMot(key, model, hanChot, 32);
  return docKetQua(r.status, r.headers, data, Date.now() - t0);
};

/* mỗi mô hình kiểm lần lượt khóa 1, 2, 3… (các mô hình chạy song song): khóa cùng tài khoản sẽ cho số lượt còn lại
   giảm dần đúng 1, dễ nhận ra */
const kiem = async (ds, models) => {
  const hanChot = Date.now() + TONG_MS;
  const ket = [];
  await Promise.all(models.map(async model => {
    for (let i = 0; i < ds.length; i++) {
      const r = await doMot(ds[i].key, model, hanChot);
      ket.push({ khoa: i + 1, mo_hinh: model.id, ...r });
    }
  }));
  const thuTu = id => models.findIndex(m => m.id === id);
  return ket.sort((a, b) => a.khoa - b.khoa || thuTu(a.mo_hinh) - thuTu(b.mo_hinh));
};

const NHO = new Map();          /* chế độ → { luc, data } */

module.exports = async (req, res) => {
  const send = (code, obj) => {
    res.statusCode = code;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.end(JSON.stringify(obj));
  };
  if (req.method !== 'GET') return send(405, { error: 'chi-nhan-get' });

  /* có Origin/Referer thì phải là trang của chính web (thiếu thì vẫn cho: mã mới là thứ bảo vệ chính) */
  const nguon = req.headers.origin || req.headers.referer;
  if (nguon) {
    let host = '';
    try { host = new URL(nguon).hostname; } catch (e) { host = ''; }
    if (!okHost(host)) return send(403, { error: 'sai-nguon' });
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const daSai = saiGanDay(ip);
  if (daSai.length >= SAI_TOI_DA) return send(429, { error: 'sai-qua-nhieu', cho_giay: Math.ceil((daSai[0] + SAI_TRONG_MS - Date.now()) / 1000) });

  const dat = String(process.env[BIEN_MA] || '').trim();
  if (!dat) return send(503, { error: 'chua-dat-ma', bien: BIEN_MA });
  if (dat.length < MA_TOI_THIEU) return send(503, { error: 'ma-qua-ngan', bien: BIEN_MA, toi_thieu: MA_TOI_THIEU });
  const ma = String(req.headers['x-ma'] || '').trim();
  if (!ma) return send(403, { error: 'thieu-ma' });
  if (!dungMa(ma, dat)) {
    const n = ghiSai(ip);
    await new Promise(r => setTimeout(r, 600));
    return send(403, { error: 'sai-ma', con_lan: Math.max(0, SAI_TOI_DA - n) });
  }
  SAI.delete(ip);

  const ds = readKeys();
  if (!ds.length) return send(503, { error: 'chua-cau-hinh' });

  let cheDo = '';
  try { cheDo = new URL(req.url || '/', 'http://x').searchParams.get('mo-hinh') || ''; } catch (e) { cheDo = ''; }
  if (!cheDo && req.query) cheDo = String(req.query['mo-hinh'] || '');
  const models = cheDo === 'tat-ca' ? MODELS : MODELS.slice(0, 1);
  const khoaNho = (cheDo === 'tat-ca' ? 'tat-ca' : 'chinh') + '|' + ds.map(x => x.key).join(',');

  const khoa = ds.map((x, i) => ({ so: i + 1, bien: x.bien, duoi: '…' + x.key.slice(-4) }));
  const nho = NHO.get(khoaNho);
  if (nho && Date.now() - nho.luc < NHO_MS) {
    return send(200, { ...nho.data, bo_dem: true, kiem_lai_sau: Math.ceil((nho.luc + NHO_MS - Date.now()) / 1000) });
  }
  const luc = Date.now();
  const ket_qua = await kiem(ds, models);
  const data = { ok: true, luc, mo_hinh: models.map(m => m.id), khoa, ket_qua };
  NHO.set(khoaNho, { luc, data });
  if (NHO.size > 20) NHO.clear();
  return send(200, { ...data, bo_dem: false, kiem_lai_sau: Math.ceil(NHO_MS / 1000) });
};

/* cho bộ thử _CONG-CU/thu_han_muc.js */
module.exports._noi_bo = { readKeys, docKetQua, giay, MODELS, BIEN_MA };
