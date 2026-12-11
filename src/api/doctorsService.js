import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockDoctors } from './mock/mockDoctors.js';

// أسماء الحقول هنا هي نفس أسماء الـ API بالحرف (DoctorResponseDto / CreateDoctorDto / UpdateDoctorDto)
// علشان ما يضيعش أي حقل في الترجمة. الفرق الوحيد: doctorId بنسميه id في الواجهة (مفاتيح React).
// الـ API مفيهوش: clinicName, mapUrl, slots — ولا endpoint لرفع صورة (photoUrl نص بس).
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const D = ENDPOINTS.doctors;

const str = (v) => (v == null ? '' : String(v));
const numOrNull = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
};

// رد السيرفر → الشكل اللي الشاشة بتستخدمه
export const toDoctor = (raw = {}) => ({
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
  bio: str(raw.bio),
  yearsExperience: raw.yearsExperience ?? '',
  consultationFee: raw.consultationFee ?? '',
  latitude: raw.latitude ?? '',
  longitude: raw.longitude ?? '',
  isActive: raw.isActive !== false,
  rating: Number(raw.rating) || 0,
  reviewsCount: Number(raw.reviewsCount) || 0,
});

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
  };
  if (withPassword) body.password = str(doctor.password);
  return body;
};

const toLookup = (rows, idKey, nameKey) => (Array.isArray(rows) ? rows : []).map((r) => ({
  id: r[idKey] ?? r.id,
  name: r[nameKey] ?? r.name ?? '',
}));

export const doctorsService = {
  list: async () => {
    const rows = USE_MOCK ? await mockDoctors.list() : await api.get(D.list);
    return (Array.isArray(rows) ? rows : []).map(toDoctor);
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

  create: async (doctor) => {
    if (USE_MOCK) return toDoctor(await mockDoctors.create(doctor));
    return toDoctor(await api.post(D.create, toPayload(doctor, { withPassword: true })));
  },

  update: async (id, doctor) => {
    if (USE_MOCK) return toDoctor(await mockDoctors.update(id, doctor));
    return toDoctor(await api.put(D.byId(id), toPayload(doctor)));
  },

  remove: (id) => (USE_MOCK ? mockDoctors.remove(id) : api.delete(D.byId(id))),
};
