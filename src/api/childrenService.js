import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockChildren } from './mock/mockChildren.js';

// مسار حقيقي افتراضياً: الصفحة بتقرأ من الـ API على طول (GET /Children).
// الموك مش بديل، هو fallback لما VITE_USE_MOCK=true والـ API ما ردّش (الباك اند مقفول مثلاً).
const MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK === 'true';
const C = ENDPOINTS.children;

// مهلة قصيرة للقراءة: الصفحة بتفتح على spinner، فلو السيرفر بطيء أو التونل صاحي من النوم
// بنقطع في 8 ثواني ونقول للمستخدم إيه اللي حصل، بدل ما يقعد 20 ثانية على "Loading".
// الحفظ (PUT) مهلة أطول شوية لأنه كتابة.
const READ_TIMEOUT_MS = 8000;
const WRITE_TIMEOUT_MS = 15000;

async function live(call, fallback) {
  try {
    return await call();
  } catch (err) {
    if (!MOCK_FALLBACK || !fallback) throw err;
    console.warn('[childrenService] API failed, using mock data:', err.message);
    return fallback();
  }
}

// الشكل اللي الصفحة بتستخدمه (نفس أعمدة الجداول: Children + Parents)
export const childrenService = {
  list: () => live(() => api.get(C.list, { timeoutMs: READ_TIMEOUT_MS }), () => mockChildren.list()),
  get: (id) => live(() => api.get(C.byId(id), { timeoutMs: READ_TIMEOUT_MS }), () => mockChildren.get(id)),
  // إضافة طفل: POST /Children. الـ ParentId بيتحدد من التوكن، فمش جزء من الـ body.
  create: (child) => live(() => api.post(C.create, child, { timeoutMs: WRITE_TIMEOUT_MS }), () => mockChildren.create(child)),
  // الحفظ: أعمدة Children بس (Name, Gender, BirthDate, ConditionType, AvatarId)
  update: (id, child) => live(() => api.put(C.byId(id), child, { timeoutMs: WRITE_TIMEOUT_MS }), () => mockChildren.update(id, child)),
  // اسم ولي الأمر: Parents.FullName
  parent: (parentId) => live(() => api.get(ENDPOINTS.parents.byId(parentId), { timeoutMs: READ_TIMEOUT_MS }), () => mockChildren.parent(parentId)),
};
