import { api, ApiError } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockMessages } from './mock/mockMessages.js';

// رسائل وشكاوى فورم "تواصل معنا" (للأدمن فقط).
// GET /api/Contact بيرجّع آخر 100 رسالة، ومفيش فلتر ولا endpoint للقراءة/التحديد،
// فالبحث على العميل، و"تم القراءة" بيتعرض من isRead بس ومش بيتغيّر من هنا.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// بنقرا الحقلين بالشكلين (camelCase من ASP.NET، أو PascalCase لو المابّنج مختلف)
const pick = (raw, camel, pascal) => (raw?.[camel] !== undefined ? raw[camel] : raw?.[pascal]);

export const toMessage = (raw = {}) => ({
  id: pick(raw, 'id', 'Id') ?? null,
  name: String(pick(raw, 'name', 'Name') ?? ''),
  subject: String(pick(raw, 'subject', 'Subject') ?? ''),
  email: String(pick(raw, 'email', 'Email') ?? ''),
  body: String(pick(raw, 'message', 'Message') ?? ''),
  createdAt: pick(raw, 'createdAt', 'CreatedAt') ?? null,
  isRead: pick(raw, 'isRead', 'IsRead') === true,
});

const timeOf = (value) => {
  const t = value ? new Date(value).getTime() : NaN;
  return Number.isNaN(t) ? 0 : t;
};

// 401 أو 403 = مش جلسة أدمن، مش "مفيش رسائل".
const guard = (err) => {
  if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
    const denied = new Error('This page needs an admin session. Sign in from the admin login page and try again.');
    denied.code = 'ADMIN_SESSION_REQUIRED';
    denied.status = err.status;
    return denied;
  }
  return err;
};

export const messagesService = {
  // GET /api/Contact (أدمن) — الأحدث الأول.
  list: async () => {
    try {
      const rows = USE_MOCK ? await mockMessages.list() : await api.get(ENDPOINTS.contactMessages);
      return (Array.isArray(rows) ? rows : [])
        .map(toMessage)
        .sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt));
    } catch (err) {
      throw guard(err);
    }
  },
};
