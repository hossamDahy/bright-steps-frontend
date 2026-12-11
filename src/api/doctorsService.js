import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockDoctors } from './mock/mockDoctors.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const D = ENDPOINTS.doctors;

// الصورة المختارة من الجهاز بتيجي كـ Data URL للعرض، ومينفعش تتبعت جوه JSON للسيرفر.
// فبنشيلها من الجسم، وبنرفع الملف لوحده على /Doctors/{id}/photo (multipart).
const withoutLocalPhoto = (doctor) => {
  if (!doctor?.photoUrl || !String(doctor.photoUrl).startsWith('data:')) return doctor;
  const { photoUrl, ...rest } = doctor;
  return rest;
};

// خدمة الأطباء: الشاشات بتنادي الدوال دي بس. الشكل المتوقع للطبيب:
// { id, fullName, photoUrl, specialtyId, specialty, governorateId, governorate,
//   clinicName, clinicAddress, mapUrl, phone, websiteUrl, bio,
//   rating, reviewsCount, isActive, slots: [{ date, times: [] }] }
// نفس الحقول دي هي اللي صفحة الدكتور في تطبيق الـ Flutter بتعرضها،
// فأي حقل ناقص هنا بيظهر ناقص هناك.
export const doctorsService = {
  list: () => (USE_MOCK ? mockDoctors.list() : api.get(D.list)),

  // لستات الفلاتر (Doctor Type / Location) بتيجي من نفس الجداول اللي التطبيق بيقرا منها
  lookups: () => (USE_MOCK
    ? mockDoctors.lookups()
    : Promise.all([api.get(D.governorates), api.get(D.specialties)])
      .then(([governorates, specialties]) => ({ governorates, specialties }))),

  // رفع صورة الدكتور: multipart بملف واحد اسمه file (زي رفع PDF المواد)
  uploadPhoto: (id, file) => {
    if (USE_MOCK) return Promise.resolve(null); // الموك بيحفظ الصورة جوه سجل الطبيب نفسه
    const form = new FormData();
    form.append('file', file);
    return api.post(D.photo(id), form, { timeoutMs: 60000 });
  },

  create: async (doctor, photoFile) => {
    if (USE_MOCK) return mockDoctors.create(doctor); // photoUrl (Data URL) بيتحفظ في localStorage
    const created = await api.post(D.create, withoutLocalPhoto(doctor));
    const id = created?.id ?? created?.doctorId;
    if (photoFile && id) await doctorsService.uploadPhoto(id, photoFile);
    return created;
  },

  update: async (id, doctor, photoFile) => {
    if (USE_MOCK) return mockDoctors.update(id, doctor);
    const saved = await api.put(D.byId(id), withoutLocalPhoto(doctor));
    if (photoFile) await doctorsService.uploadPhoto(id, photoFile);
    return saved;
  },

  remove: (id) => (USE_MOCK ? mockDoctors.remove(id) : api.delete(D.byId(id))),
};
