import { api, ApiError } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockSlots } from './mock/mockSlots.js';

// مواعيد الدكتور المتاحة (DoctorSlots) — اللي الأدمن بيضيفها والشاشة بتعرضها مقسّمة بالتاريخ.
// المسارات دي لسه مش على السيرفر؛ العقد الكامل في docs/doctor-slots-api.md.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const D = ENDPOINTS.doctorSlots;

export const SLOT_ROUTES = [
  'GET /api/DoctorSlots?doctorId=&from=&to=',
  'POST /api/DoctorSlots',
  'POST /api/DoctorSlots/bulk',
  'DELETE /api/DoctorSlots/{id}',
];

export const toSlot = (raw = {}) => ({
  id: raw.slotId ?? raw.id ?? null,
  doctorId: raw.doctorId ?? null,
  date: String(raw.date ?? raw.slotDate ?? '').slice(0, 10),
  startTime: String(raw.startTime ?? '').slice(0, 5),
  durationMinutes: Number(raw.durationMinutes ?? 30) || 30,
  isBooked: raw.isBooked === true,
});

const asArray = (rows) => (Array.isArray(rows) ? rows : []);

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// 404 أو 405 على أي مسار من مسارات المواعيد = الـ endpoints مش موجودة على السيرفر.
// بنحوّلها لخطأ واضح فيه أسماء المسارات، عشان الشاشة تقولها للمستخدم بدل ما تقع.
const guard = (err) => {
  if (err instanceof ApiError && (err.status === 404 || err.status === 405)) {
    const missing = new Error('The slots endpoints are not on the server yet.');
    missing.code = 'SLOTS_ENDPOINTS_MISSING';
    missing.routes = SLOT_ROUTES;
    missing.status = err.status;
    return missing;
  }
  return err;
};

export const slotsService = {
  // GET /api/DoctorSlots?doctorId=&from=&to= — من النهاردة لحد 180 يوم.
  list: async (doctorId) => {
    if (USE_MOCK) return asArray(await mockSlots.list(doctorId)).map(toSlot);
    const from = new Date();
    const to = new Date();
    to.setDate(to.getDate() + 180);
    const qs = `?doctorId=${encodeURIComponent(doctorId)}&from=${ymd(from)}&to=${ymd(to)}`;
    try {
      return asArray(await api.get(`${D.list}${qs}`)).map(toSlot);
    } catch (err) {
      throw guard(err);
    }
  },

  // POST /api/DoctorSlots — ميعاد واحد.
  create: async ({ doctorId, date, startTime, durationMinutes }) => {
    if (USE_MOCK) return toSlot(await mockSlots.create({ doctorId, date, startTime, durationMinutes }));
    try {
      return toSlot(await api.post(D.create, { doctorId, date, startTime, durationMinutes }));
    } catch (err) {
      throw guard(err);
    }
  },

  // POST /api/DoctorSlots/bulk — كذا ميعاد في يوم واحد.
  bulk: async ({ doctorId, date, startTimes, durationMinutes }) => {
    if (USE_MOCK) return asArray(await mockSlots.bulk({ doctorId, date, startTimes, durationMinutes })).map(toSlot);
    try {
      return asArray(await api.post(D.bulk, { doctorId, date, startTimes })).map(toSlot);
    } catch (err) {
      throw guard(err);
    }
  },

  // DELETE /api/DoctorSlots/{id}
  remove: async (id) => {
    if (USE_MOCK) return mockSlots.remove(id);
    try {
      return await api.delete(D.byId(id));
    } catch (err) {
      throw guard(err);
    }
  },
};
