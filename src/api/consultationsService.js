import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockConsultations } from './mock/mockConsultations.js';

// المواعيد في المشروع ده = الاستشارات المحجوزة (Consultations)، مش جدول مواعيد متاحة.
// الـ API بيرجّع ConsultationResponseDto: consultationId, parentId, doctorId, consultationDate, notes, status
// ومفيش فلتر doctorId في المسار، فبنفلتر على العميل.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const toConsultation = (raw = {}) => ({
  id: raw.consultationId ?? raw.id ?? null,
  parentId: raw.parentId ?? null,
  doctorId: raw.doctorId ?? null,
  date: raw.consultationDate ?? raw.date ?? null,
  notes: raw.notes == null ? '' : String(raw.notes),
  status: raw.status == null ? '' : String(raw.status),
});

const timeOf = (value) => {
  const t = value ? new Date(value).getTime() : NaN;
  return Number.isNaN(t) ? 0 : t;
};

// أسماء أولياء الأمور بتتقرا مرة واحدة لكل parentId وبتتخزن؛ لو الـ endpoint رفض أو مفيش اسم
// بنسيب الخانة فاضية والشاشة بتعرض "Parent #id" بدالها.
const parentNames = new Map();

export const consultationsService = {
  // GET /api/Consultations — الأحدث الأول.
  listByDoctor: async (doctorId) => {
    const rows = USE_MOCK ? await mockConsultations.list() : await api.get(ENDPOINTS.consultations.list);
    return (Array.isArray(rows) ? rows : [])
      .map(toConsultation)
      .filter((c) => Number(c.doctorId) === Number(doctorId))
      .sort((a, b) => timeOf(b.date) - timeOf(a.date));
  },

  // GET /api/Parents/{id} — الاسم للعرض بس. أي فشل بيترجع '' من غير ما يوقف الشاشة.
  parentName: async (parentId) => {
    if (!parentId) return '';
    const key = Number(parentId);
    if (parentNames.has(key)) return parentNames.get(key);
    let name = '';
    try {
      const raw = USE_MOCK ? { fullName: await mockConsultations.parent(key) } : await api.get(ENDPOINTS.parents.byId(parentId));
      name = raw?.fullName ?? raw?.name ?? '';
    } catch {
      name = '';
    }
    parentNames.set(key, name);
    return name;
  },
};
