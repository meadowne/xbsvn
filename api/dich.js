/* Dịch tự động bằng AI cho đa ngôn ngữ (yêu cầu 13/12) – hàm máy chủ chạy trên Vercel: POST /api/dich
 *
 * Trình duyệt (SITE/i18n.js) gửi { lang: "en", texts: ["đoạn 1", "đoạn 2", …] } – các đoạn tiếng Việt đang hiện trên
 * màn hình mà bộ dịch giao diện (SITE/locales/*.json) chưa có. Hàm hỏi Groq rồi trả { texts: [bản dịch…] } đúng thứ tự.
 *   – Kèm bảng thuật ngữ chuyên ngành (_thuat-ngu.js, sinh từ glossary.json) để dịch đúng thuật ngữ xuất bản.
 *   – Giữ nguyên tên riêng, tên thương hiệu, ISBN, đường dẫn, số liệu; giữ các dấu ⟦1⟧…⟦/1⟧, ⟦2/⟧ (định dạng, liên kết).
 *   – Văn bản pháp luật: dịch sát nghĩa, không thêm bớt (trình duyệt hiện thêm cảnh báo "chỉ để tham khảo").
 *   – loai: "tim" → dịch CÂU TÌM KIẾM tiếng nước ngoài sang tiếng Việt (smart-search.js dùng khi từ điển không hiểu).
 *
 * Dùng CHUNG các khóa Groq của chatbox (GROQ_API_KEY, GROQ_API_KEY_1…20 – cách thêm ghi ở đầu api/chat.js), nên dùng
 * chung hạn mức miễn phí; khóa nằm trên máy chủ, không lộ ra trình duyệt. Thứ tự thử: gpt-oss-120b → gpt-oss-20b → qwen,
 * khóa/mô hình hết lượt (429) thì nghỉ đúng thời gian Groq báo. Đã dịch thì nhớ trong phiên bản hàm (bộ đệm), trình
 * duyệt còn lưu riêng trên máy người xem nên mỗi đoạn thường chỉ phải dịch một lần.
 * Không có khóa / hết lượt / lỗi → trả lỗi, trình duyệt giữ bản gốc tiếng Việt và báo rõ cho người xem.
 *
 * Chặn lạm dụng: chỉ nhận POST từ trang của chính web, tối đa 40 đoạn và 9.000 ký tự mỗi lần, 30 lần/phút mỗi IP.
 * GET /api/dich: xem hàm đã nhận bao nhiêu khóa (không lộ khóa).
 */
const TN = require('./_thuat-ngu.js');

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODELS = [
  { id: 'openai/gpt-oss-120b', extra: { reasoning_effort: 'low' } },
  { id: 'openai/gpt-oss-20b', extra: { reasoning_effort: 'low' } },
  { id: 'qwen/qwen3.8-27b', extra: { reasoning_effort: 'none' } }
];
const LANGS = {
  en: 'English', 'zh-CN': 'Simplified Chinese', 'zh-TW': 'Traditional Chinese (Taiwan)', ja: 'Japanese', ko: 'Korean', fr: 'French',
  de: 'German', es: 'Spanish', ru: 'Russian', th: 'Thai', id: 'Indonesian', ms: 'Malay', pt: 'Portuguese (Brazil)', ar: 'Arabic', hi: 'Hindi',
  vi: 'Vietnamese'
};
const HOSTS = ['www.xbsvn.io.vn', 'xbsvn.io.vn', 'xbsvn.vercel.app', 'localhost', '127.0.0.1'];
const okHost = h => HOSTS.includes(h) || /^xbsvn[\w-]*\.vercel\.app$/.test(h);

/* ---------------------------------------------------------------- khóa (giống api/chat.js) */
const KEY_VARS = ['GROQ_API_KEY', 'GROQ_API_KEYS', ...Array.from({ length: 20 }, (_, i) => 'GROQ_API_KEY_' + (i + 1))];
const readKeys = () => {
  const keys = [];
  KEY_VARS.forEach(name => String(process.env[name] || '').split(/[\s,;]+/).map(s => s.trim().replace(/^["']|["']$/g, ''))
    .filter(s => s.length >= 20).forEach(k => { if (!keys.includes(k)) keys.push(k); }));
  return keys;
};
const REST = new Map();
const resting = (key, model) => (REST.get(key + '|' + model) || 0) > Date.now();
const rest = (key, model, ms) => REST.set(key + '|' + model, Date.now() + Math.min(Math.max(ms, 5000), 24 * 3600e3));
const waitMs = (headers, data) => {
  const ra = parseFloat(headers && headers.get && headers.get('retry-after'));
  if (ra > 0) return ra * 1000;
  const m = String(data && data.error && data.error.message || '').match(/try again in\s+([\d.hms\s]+)/i);
  let t = 0;
  if (m) for (const x of m[1].matchAll(/([\d.]+)\s*(ms|h|m|s)/g)) t += +x[1] * { ms: 1, s: 1e3, m: 6e4, h: 36e5 }[x[2]];
  return t > 0 ? t : 60e3;
};

/* ---------------------------------------------------------------- bộ đệm + giới hạn tốc độ (mỗi phiên bản hàm) */
const CACHE = new Map();
const nho = (k, v) => { if (CACHE.size > 5000) CACHE.delete(CACHE.keys().next().value); CACHE.set(k, v); };
const HITS = new Map();
const limited = ip => {
  const now = Date.now(), list = (HITS.get(ip) || []).filter(t => now - t < 60000);
  list.push(now); HITS.set(ip, list);
  if (HITS.size > 5000) HITS.clear();
  return list.length > 30;
};

/* ---------------------------------------------------------------- lời dặn cho AI */
const thuatNgu = (texts, lang) => {
  if (lang === 'vi') return '';
  const all = texts.join('\n').toLowerCase();
  const ds = TN.filter(t => t.vi.split(' / ').some(v => all.includes(v.replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase())))
    .map(t => `- ${t.vi} → ${t[lang] || t.en}`);
  return ds.length ? '\nGlossary (use these equivalents for publishing terms):\n' + ds.slice(0, 40).join('\n') : '';
};
const loiDan = (lang, n, texts) => [
  `You are a professional translator for "Xuất bản số Việt Nam" (Vietnam Digital Publishing), a Vietnamese website about the digital publishing industry.`,
  `Translate each of the ${n} Vietnamese texts into ${LANGS[lang]}.`,
  'Rules:',
  '- Write natural, accurate, fluent language suitable for publishing professionals and general readers; do not translate word-for-word.',
  '- Keep unchanged: personal names, names of brands, platforms, companies and products (Waka, Fonos, Voiz FM, ViLIB, Amazon KDP, Ebook365, Thái Hà Books…), the site name "Xuất bản số Việt Nam", ISBN, URLs, e-mail addresses, numbers and digits in dates. Vietnamese organization names may be translated with their usual English/target-language name.',
  '- Markers such as ⟦1⟧ … ⟦/1⟧ and ⟦2/⟧ mark links or formatting: keep every marker exactly once, placed around the corresponding translated words.',
  '- Legal and regulatory texts: translate faithfully, without adding, omitting or interpreting anything.',
  '- If a text is already not Vietnamese (e.g. a name or code), return it unchanged.',
  `- Reply with ONLY a JSON object {"t": [...]} containing exactly ${n} strings in the same order.` + thuatNgu(texts, lang)
].join('\n');
const loiDanTim = () => 'Translate the following website search query into short natural Vietnamese search keywords about publishing (no explanation). Keep brand names. Reply with ONLY JSON {"t": ["..."]}.';

const goiGroq = async (key, model, messages, maxTok) => {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 22000);
  try {
    const r = await fetch(GROQ_URL, {
      method: 'POST', signal: ctl.signal,
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: model.id, messages, temperature: 0.2, max_completion_tokens: maxTok, ...model.extra })
    });
    const data = await r.json().catch(() => ({}));
    return { status: r.status, data, headers: r.headers };
  } finally { clearTimeout(timer); }
};
const docJson = (s, n) => {
  s = String(s || '').replace(/<think>[\s\S]*?<\/think>/g, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) return null;
  try {
    const j = JSON.parse(s.slice(a, b + 1));
    const t = Array.isArray(j) ? j : j.t || j.texts || j.translations;
    return Array.isArray(t) && t.length === n && t.every(x => typeof x === 'string') ? t : null;
  } catch (e) { return null; }
};

module.exports = async (req, res) => {
  const send = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); };
  const keys = readKeys();
  if (req.method === 'GET') return send(200, { ok: true, configured: keys.length > 0, keys: keys.length, langs: Object.keys(LANGS) });
  if (req.method !== 'POST') return send(405, { error: 'chi-nhan-post' });
  let from = '';
  try { from = new URL(req.headers.origin || req.headers.referer || '').hostname; } catch (e) { from = ''; }
  if (!okHost(from)) return send(403, { error: 'sai-nguon' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  if (limited(ip)) return send(429, { error: 'qua-nhanh' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const lang = String(body.lang || ''), tim = body.loai === 'tim';
  const texts = Array.isArray(body.texts) ? body.texts.map(x => String(x || '')) : [];
  if (!LANGS[lang] || (lang === 'vi' && !tim)) return send(400, { error: 'sai-ngon-ngu' });
  if (!texts.length || texts.length > 40 || texts.some(t => t.length > 2500) || texts.join('').length > 9000) return send(400, { error: 'qua-dai' });
  if (!keys.length) return send(503, { error: 'chua-cau-hinh' });

  const out = texts.map(t => CACHE.get(lang + '|' + (tim ? 't|' : '') + t) || null);
  const thieu = texts.map((t, i) => out[i] == null && t.trim() ? i : -1).filter(i => i >= 0);
  texts.forEach((t, i) => { if (!t.trim()) out[i] = t; });
  if (!thieu.length) return send(200, { texts: out, cached: true });
  const src = thieu.map(i => texts[i]);
  const messages = [
    { role: 'system', content: tim ? loiDanTim() : loiDan(lang, src.length, src) },
    { role: 'user', content: JSON.stringify(tim ? { q: src[0] } : { texts: src }) }
  ];
  const maxTok = Math.min(8000, 600 + Math.ceil(src.join('').length * 1.6));
  for (const model of MODELS) {
    if (resting('*', model.id)) continue;
    let allRest = true;
    for (const key of keys) {
      if (resting(key, '*') || resting(key, model.id)) continue;
      allRest = false;
      let r;
      try { r = await goiGroq(key, model, messages, maxTok); } catch (e) { continue; }
      if (r.status === 401 || r.status === 403) { rest(key, '*', 24 * 3600e3); continue; }
      if (r.status === 429) { rest(key, model.id, waitMs(r.headers, r.data)); continue; }
      if (r.status !== 200) continue;
      const t = docJson(r.data && r.data.choices && r.data.choices[0] && r.data.choices[0].message && r.data.choices[0].message.content, src.length);
      if (!t) continue;
      thieu.forEach((i, k) => { out[i] = t[k]; nho(lang + '|' + (tim ? 't|' : '') + texts[i], t[k]); });
      return send(200, { texts: out, model: model.id });
    }
    if (allRest) continue;
  }
  return send(503, { error: 'het-luot-hoac-loi' });
};
