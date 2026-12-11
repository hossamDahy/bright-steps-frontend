import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockChildren } from './mock/mockChildren.js';

// مسار حقيقي افتراضياً: الصفحة بتقرأ من الـ API على طول (GET /Children).
// الموك مش بديل، هو fallback لما VITE_USE_MOCK=true والـ API ما ردّش (الباك اند مقفول مثلاً).
const MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK === 'true';
const C = ENDPOINTS.children;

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
  list: () => live(() => api.get(C.list), () => mockChildren.list()),
  get: (id) => live(() => api.get(C.byId(id)), () => mockChildren.get(id)),
  // الحفظ: أعمدة Children بس (Name, Gender, BirthDate, ConditionType, AvatarId)
  update: (id, child) => live(() => api.put(C.byId(id), child), () => mockChildren.update(id, child)),
  // اسم ولي الأمر: Parents.FullName
  parent: (parentId) => live(() => api.get(ENDPOINTS.parents.byId(parentId)), () => mockChildren.parent(parentId)),
};
