import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockMaterials } from './mock/mockMaterials.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const M = ENDPOINTS.materials;

// خدمة المواد: الشاشات بتنادي الدوال دي بس. الشكل المتوقع للعنصر:
// { id, type: 'Video' | 'Pdf' | 'Text', title, description, url?, body?, createdAt }
// فلتر الحالة والفئة العمرية: بيتبعت للـ API كـ query string، وبيتفلتر في الموك على طول.
const qs = (params) => {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => { if (v) p.append(k, v); });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const materialsService = {
  list: ({ condition, ageGroup } = {}) => (USE_MOCK ? mockMaterials.list({ condition, ageGroup }) : api.get(M.list + qs({ condition, ageGroup }))),

  addVideo: ({ title, url, condition, ageGroup }) => (USE_MOCK
    ? mockMaterials.addVideo({ title, url, condition, ageGroup })
    : api.post(M.video, { title, url, condition, ageGroup })),

  addText: ({ title, body, condition, ageGroup }) => (USE_MOCK
    ? mockMaterials.addText({ title, body, condition, ageGroup })
    : api.post(M.text, { title, body, condition, ageGroup })),

  // رفع PDF: بنبعت FormData (client.js بيتعرف عليها ومش بيحوّلها JSON). مهلة أطول (دقيقتين) لأن الملف ممكن يكون كبير.
  uploadPdf: ({ file, title, condition, ageGroup }) => {
    if (USE_MOCK) return mockMaterials.uploadPdf({ file, title, condition, ageGroup });
    const form = new FormData();
    form.append('file', file);
    if (title) form.append('title', title);
    if (condition) form.append('condition', condition);
    if (ageGroup) form.append('ageGroup', ageGroup);
    return api.post(M.pdf, form, { timeoutMs: 120000 });
  },

  rename: (id, title) => (USE_MOCK ? mockMaterials.rename(id, title) : api.put(M.byId(id), { title })),
  remove: (id) => (USE_MOCK ? mockMaterials.remove(id) : api.delete(M.byId(id))),

  // الـ PDF محمي بتوكن، فمش ينفع نفتحه برابط مباشر: بنحمّله كـ Blob بالتوكن
  // (صفحة القراءة بتستخدمه لعرض المستند جوه الصفحة، وفتحه في تاب جديد)
  getPdfBlob: (id) => (USE_MOCK ? mockMaterials.getPdf(id) : api.blob(M.file(id))),

  async openPdf(item) {
    // التبويب بيتفتح فوراً (قبل الـ await) علشان المتصفح ما يعتبرهوش popup ويمنعه
    const win = window.open('', '_blank');
    if (!win) throw new Error('Please allow pop-ups to open the PDF.');
    try {
      const blob = await materialsService.getPdfBlob(item.id);
      const url = URL.createObjectURL(blob);
      win.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      win.close();
      throw err;
    }
  },
};
