import { api, ApiError } from './client.js';
import { ENDPOINTS } from './config.js';
import { findLocationField } from './doctorFields.js';
import { mockDoctors } from './mock/mockDoctors.js';

// أسماء الحقول هنا هي نفس أسماء الـ API بالحرف (DoctorResponseDto / CreateDoctorDto / UpdateDoctorDto)
// علشان ما يضيعش أي حقل في الترجمة. الفرق الوحيد: doctorId بنسميه id في الواجهة (مفاتيح React).
// الـ API مفيهوش: clinicName, slots، ومفيش فيه حقل لينك خريطة لحد آخر نسخة شفناها من السواجر،
// فاسم حقل اللوكيشن بيتقرا من رد الـ API نفسه (doctorFields.js) وما بنبعتهوش غير لما نلاقيه.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const D = ENDPOINTS.doctors;

const str = (v) => (v == null ? '' : String(v));
const numOrNull = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
};

// اسم حقل لينك اللوكيشن عند الـ API. بيتحدد أول مرة من رد حقيقي وبيفضل ثابت بعد كده.
let locationField = '';
export const getLocationField = () => locationField;

const learnLocationField = (raw) => {
  if (!locationField) locationField = findLocationField(raw);
  return locationField;
};

// رد السيرفر → الشكل اللي الشاشة بتستخدمه
export const toDoctor = (raw = {}) => {
  const field = learnLocationField(raw);
  return {
    id: raw.doctorId ?? raw.id ?? null,
    fullName: str(raw.fullName),
    email: str(raw.email),
    phone: str(raw.phone),
    licenseNumber: str(raw.licenseNumber),
    clinicAddress: str(raw.clinicAddress),
    govId: raw.govId ?? raw.governorateId ?? null,
    specialtyId: raw.specialtyId ?? null,
    website: str(raw.website ?? raw.websiteUrl),
    photoUrl: str(raw.photoUrl),
    locationLink: field ? str(raw[field]) : '',
    bio: str(raw.bio),
    yearsExperience: raw.yearsExperience ?? '',
    consultationFee: raw.consultationFee ?? '',
    latitude: raw.latitude ?? '',
    longitude: raw.longitude ?? '',
    isActive: raw.isActive !== false,
    rating: Number(raw.rating) || 0,
    reviewsCount: Number(raw.reviewsCount) || 0,
  };
};

// الشكل اللي الشاشة بتستخدمه → جسم الـ DTO بالحقول المسموحة بس (أي حقل زيادة بيترمي، مش بيتبعت بالسكوت)
export const toPayload = (doctor = {}, { withPassword = false } = {}) => {
  const body = {
    fullName: str(doctor.fullName).trim(),
    email: str(doctor.email).trim(),
    govId: numOrNull(doctor.govId),
    specialtyId: numOrNull(doctor.specialtyId),
    phone: str(doctor.phone).trim() || null,
    licenseNumber: str(doctor.licenseNumber).trim() || null,
    clinicAddress: str(doctor.clinicAddress).trim() || null,
    website: str(doctor.website).trim() || null,
    photoUrl: str(doctor.photoUrl).trim() || null,
    bio: str(doctor.bio).trim() || null,
    yearsExperience: numOrNull(doctor.yearsExperience),
    consultationFee: numOrNull(doctor.consultationFee),
    latitude: numOrNull(doctor.latitude),
    longitude: numOrNull(doctor.longitude),
    isActive: Boolean(doctor.isActive),
    // rating و reviewsCount موجودين في داتابيزه، فبنبعتهم بأسمائهم بالحرف.
    // لو الـ DTOs مابتقبلهمش، السيرفر بيتجاهلهم والفورم بيقول للمستخدم بعد الحفظ.
    rating: numOrNull(doctor.rating),
    reviewsCount: numOrNull(doctor.reviewsCount),
  };
  // لينك اللوكيشن بيتبعت بالاسم اللي الـ API بيستخدمه، ولو الـ API مابيرجّعش حقل زي ده
  // ما بنخترعش حقل جديد: الفورم بيقول للمستخدم إن القيمة مش هتتحفظ.
  if (locationField) body[locationField] = str(doctor.locationLink).trim() || null;
  if (withPassword) body.password = str(doctor.password);
  return body;
};

const toLookup = (rows, idKey, nameKey) => (Array.isArray(rows) ? rows : []).map((r) => ({
  id: r[idKey] ?? r.id,
  name: r[nameKey] ?? r.name ?? '',
}));

const asArray = (rows) => (Array.isArray(rows) ? rows : []);

export const doctorsService = {
  list: async () => {
    if (USE_MOCK) { locationField = locationField || 'locationLink'; return asArray(await mockDoctors.list()).map(toDoctor); }
    return asArray(await api.get(D.list)).map(toDoctor);
  },

  // GET /api/Doctors/{id} — نفس شكل الرد بالظبط
  get: async (id) => toDoctor(await api.get(D.byId(id))),

  // اللستات بترجع { govId, govName } و { specialtyId, specialtyName } — بنوحدها لـ { id, name }
  lookups: () => (USE_MOCK
    ? mockDoctors.lookups().then(({ governorates, specialties }) => ({
      governorates: toLookup(governorates, 'govId', 'govName'),
      specialties: toLookup(specialties, 'specialtyId', 'specialtyName'),
    }))
    : Promise.all([api.get(D.governorates), api.get(D.specialties)])
      .then(([governorates, specialties]) => ({
        governorates: toLookup(governorates, 'govId', 'govName'),
        specialties: toLookup(specialties, 'specialtyId', 'specialtyName'),
      }))),

  // POST /api/Doctors — لازم نرجّع الـ id علشان الصورة تترفع بعد الإنشاء.
  // لو الـ API رجّع 201 من غير جسم، بنجيب الصف من اللستة بالإيميل.
  create: async (doctor) => {
    if (USE_MOCK) return toDoctor(await mockDoctors.create(doctor));
    const created = toDoctor(await api.post(D.create, toPayload(doctor, { withPassword: true })));
    if (created.id) return created;
    const email = str(doctor.email).trim().toLowerCase();
    const rows = asArray(await api.get(D.list)).map(toDoctor);
    return rows.find((d) => d.email.toLowerCase() === email) ?? created;
  },

  update: async (id, doctor) => {
    if (USE_MOCK) return toDoctor(await mockDoctors.update(id, doctor));
    return toDoctor(await api.put(D.byId(id), toPayload(doctor)));
  },

  remove: (id) => (USE_MOCK ? mockDoctors.remove(id) : api.delete(D.byId(id))),

  // POST /api/Doctors/{id}/photo — multipart، حقل واحد اسمه file، بيرجّع photoUrl.
  // لو الـ endpoint مش موجود في الـ API (404/405) بنرجّع خطأ واضح بدل ما نبلع الفشل.
  uploadPhoto: async (id, file) => {
    if (USE_MOCK) return mockDoctors.uploadPhoto(id, file);
    const body = new FormData();
    body.append('file', file, file.name || 'doctor-photo.jpg');
    let res;
    try {
      res = await api.post(D.photo(id), body);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 405)) {
        throw new ApiError(
          `The API has no photo upload endpoint yet (${err.status} on POST ${D.photo(id)}), so the file was not uploaded.`,
          err.status,
        );
      }
      throw err;
    }
    const url = typeof res === 'string' ? res : (res?.photoUrl ?? res?.url ?? res?.photo ?? '');
    if (!url) throw new ApiError('The upload went through but the API did not return photoUrl.', 0);
    return String(url);
  },

  // بعد الحفظ: نقرا الدكتور تاني ونتأكد إن الحقلين اتحفظوا فعلاً، بدل ما نفترض.
  // بنقارن من الرد الخام (raw) مش من الشكل المطبّع، عشان نفرّق بين "السيرفر رجّع 0"
  // و"السيرفر مالوش دعوة بالحقل أصلاً".
  verify: async (id, expected = {}) => {
    const raw = USE_MOCK ? await mockDoctors.get(id) : await api.get(D.byId(id));
    const saved = toDoctor(raw);
    const has = (key) => Boolean(raw) && typeof raw === 'object' && Object.prototype.hasOwnProperty.call(raw, key);
    const same = (sent, got) => {
      const a = numOrNull(sent);
      const b = numOrNull(got);
      if (a === null && b === null) return true;
      if (a === null || b === null) return false;
      return Math.abs(a - b) < 1e-9;
    };
    return {
      raw,
      saved,
      locationLink: !expected.locationLink
        ? 'skipped'
        : !locationField ? 'unsupported' : (saved.locationLink ? 'saved' : 'lost'),
      photoUrl: !expected.photoUrl ? 'skipped' : (saved.photoUrl ? 'saved' : 'lost'),
      rating: expected.rating === undefined || expected.rating === null || expected.rating === ''
        ? 'skipped'
        : (!has('rating') ? 'unsupported' : (same(expected.rating, raw.rating) ? 'saved' : 'lost')),
      reviewsCount: expected.reviewsCount === undefined || expected.reviewsCount === null || expected.reviewsCount === ''
        ? 'skipped'
        : (!has('reviewsCount') ? 'unsupported' : (same(expected.reviewsCount, raw.reviewsCount) ? 'saved' : 'lost')),
    };
  },
};
