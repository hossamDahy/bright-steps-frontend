import { tokenStorage } from '../utils/tokenStorage.js';

// عنوان الـ API من .env (بنشيل أي / في الآخر علشان ما يطلعش //)
const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const TIMEOUT_MS = 20000; // لو السيرفر ما ردّش في 20 ثانية نقطع بدل ما الـ Loading يفضل للأبد

// خطأ موحّد: كل الشاشات بتتعامل مع شكل واحد للخطأ.
export class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.status = status; // كود HTTP (0 = مفيش اتصال)
    this.errors = errors; // أخطاء الحقول من ASP.NET: { Email: ['...'] }
  }
}

const firstValidationMessage = (errors) => {
  const first = Object.values(errors ?? {})[0];
  return Array.isArray(first) ? first[0] : first;
};

// بنحدد رسالة مفهومة للمستخدم من أي شكل رد بيرجعه الـ .NET.
const fallbackMessage = (status) =>
  status === 401 ? 'Invalid email or password.' : `Request failed (${status})`;

// بنحدد رسالة مفهومة للمستخدم من أي شكل رد بيرجعه الـ .NET.
function extractMessage(data, status) {
  if (status >= 500) return 'Something went wrong on the server. Please try again later.'; // ما نعرضش تفاصيل Exception للمستخدم
  if (typeof data === 'string') return data.length < 200 && !data.trim().startsWith('<') ? data : `Request failed (${status})`;
  return data?.message || firstValidationMessage(data?.errors) || data?.detail || data?.title || `Request failed (${status})`;
}


// الدالة الأساسية: كل الطلبات بتعدّي من هنا (headers والتوكن والأخطاء والمهلة في مكان واحد).
async function request(path, { method = 'GET', body, auth = true, signal, asBlob = false, timeoutMs = TIMEOUT_MS } = {}) {
  const headers = { Accept: 'application/json' };
  // رفع ملف (FormData): المتصفح بيحدد الـ Content-Type بنفسه مع الـ boundary، فما بنكتبوش إحنا
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  const token = tokenStorage.getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`; // الـ .NET بيقرأه من Authorization: Bearer ...

  // مهلة + إمكانية الإلغاء من برا (signal) بنفس الـ controller
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  if (signal) signal.aborted ? controller.abort() : signal.addEventListener('abort', () => controller.abort(), { once: true });

  try {
    let res;
    try {
      res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      // fetch بيرمي خطأ بس لو مفيش اتصال (السيرفر واقف أو CORS أو مهلة)
      throw new ApiError(timedOut ? 'The server took too long to respond.' : 'Cannot reach the server. Please try again later.', 0);
    }

    // نقرأ الجسم كنص ونحاول JSON: الرد ممكن يبقى فاضي (204) أو نص عادي أو صفحة خطأ HTML
    if (res.ok && asBlob) return await res.blob(); // تحميل ملف (PDF) كـ Blob
    const text = res.status === 204 ? '' : await res.text();
    let data = null;
    if (text) { try { data = JSON.parse(text); } catch { data = text; } }

    if (!res.ok) {
      // 401 يعني "الجلسة انتهت" بس لو إحنا فعلاً بعتنا توكن.
      // لو كان فشل تسجيل دخول (مفيش توكن) ده خطأ عادي ("Invalid email or password") وما نحوّلش المستخدم.
      if (res.status === 401 && auth && token) {
        tokenStorage.clear();
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
      throw new ApiError(extractMessage(data, res.status), res.status, data?.errors ?? null);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  blob: (path, opts) => request(path, { ...opts, method: 'GET', asBlob: true }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
  delete: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
};
