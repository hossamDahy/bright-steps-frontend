// باك اند وهمي للأطباء (للتطوير بدون .NET): الأطباء بيتحفظوا في localStorage.
// المحافظات والتخصصات ثابتة هنا لأنها نفس اللستات اللي بتغذي فلاتر التطبيق (Doctor Type / Location).
const KEY = 'bs_mock_doctors';
const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

// نفس اللي ظاهر في تصميم الموبايل (شاشة Doctors)
export const GOVERNORATES = [
  { id: 1, name: 'Cairo' },
  { id: 2, name: 'Giza' },
  { id: 3, name: 'Alexandria' },
  { id: 4, name: 'Ismailia' },
  { id: 5, name: 'Port Said' },
  { id: 6, name: 'Mansoura' },
];

export const SPECIALTIES = [
  { id: 1, name: 'Psychologist' },
  { id: 2, name: 'Speech Therapist' },
  { id: 3, name: 'Behavioral Specialist' },
  { id: 4, name: 'Pediatrician' },
  { id: 5, name: 'Behavior & Special Education Specialist' },
];

// الحقول دي بالظبط هي اللي صفحة الدكتور في التطبيق بتعرضها
const SEED = [
  {
    id: 1,
    fullName: 'Dr. Maryam Ahmed',
    photoUrl: '',
    specialtyId: 1,
    governorateId: 1,
    clinicName: 'Dr. Maryam Ahmed Clinic',
    clinicAddress: 'Nasr City, Cairo, Egypt',
    mapUrl: 'https://maps.google.com/?q=Nasr+City+Cairo',
    phone: '+20 100 000 0001',
    websiteUrl: '',
    bio: 'Dr. Maryam Ahmed is a child psychologist with over 5 years of experience in play therapy and in supporting children with learning difficulties.',
    rating: 4.8,
    reviewsCount: 96,
    isActive: true,
    slots: [
      { date: '2026-10-26', times: ['9:00 AM', '10:30 AM'] },
      { date: '2026-10-27', times: ['11:00 AM', '12:30 PM'] },
    ],
  },
  {
    id: 2,
    fullName: 'Dr. Karim Abdullah',
    photoUrl: '',
    specialtyId: 2,
    governorateId: 2,
    clinicName: 'Dr. Karim Abdullah Clinic',
    clinicAddress: 'Dokki, Giza, Egypt',
    mapUrl: 'https://maps.google.com/?q=Dokki+Giza',
    phone: '+20 100 000 0002',
    websiteUrl: 'https://karim-speech.example.com',
    bio: 'Dr. Karim Abdullah is a qualified speech therapist with over 8 years of experience in helping children with speech and language delays, improving communication skills.',
    rating: 4.7,
    reviewsCount: 122,
    isActive: true,
    slots: [
      { date: '2026-11-25', times: ['9:00 AM', '11:00 AM'] },
      { date: '2026-11-27', times: ['10:00 AM', '1:00 PM'] },
    ],
  },
  {
    id: 3,
    fullName: 'Dr. Sarah Nabil',
    photoUrl: '',
    specialtyId: 5,
    governorateId: 3,
    clinicName: 'Dr. Sarah Nabil Clinic',
    clinicAddress: 'Smouha, Alexandria, Egypt',
    mapUrl: 'https://maps.google.com/?q=Smouha+Alexandria',
    phone: '+20 100 000 0003',
    websiteUrl: '',
    bio: 'Dr. Sarah Nabil is a behavioral specialist with over 6 years of experience in behavior modification, positive parenting, and special education for children with different needs.',
    rating: 4.9,
    reviewsCount: 120,
    isActive: true,
    slots: [
      { date: '2026-10-26', times: ['9:00 AM', '10:30 AM', '12:00 PM'] },
      { date: '2026-10-27', times: ['11:00 AM', '1:00 PM'] },
      { date: '2026-10-28', times: ['10:00 AM', '12:00 PM', '3:00 PM'] },
    ],
  },
];

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? SEED; } catch { return SEED; } };
const write = (items) => localStorage.setItem(KEY, JSON.stringify(items));

// بنضيف الاسم العربي/الإنجليزي للتخصص والمحافظة جوه العنصر،
// لأن التطبيق بيعرض النص جاهز مش بيروح يعمل Join بنفسه.
const withNames = (doctor, { governorates, specialties }) => ({
  ...doctor,
  specialty: specialties.find((s) => Number(s.id) === Number(doctor.specialtyId))?.name ?? '',
  governorate: governorates.find((g) => Number(g.id) === Number(doctor.governorateId))?.name ?? '',
});

const decorate = (items) => items.map((d) => withNames(d, { governorates: GOVERNORATES, specialties: SPECIALTIES }));

export const mockDoctors = {
  async list() { await delay(); return decorate([...read()].sort((a, b) => a.fullName.localeCompare(b.fullName))); },

  async lookups() { await delay(120); return { governorates: GOVERNORATES, specialties: SPECIALTIES }; },

  async create(doctor) {
    await delay();
    const items = read();
    const next = { ...doctor, id: Date.now(), rating: Number(doctor.rating) || 0, reviewsCount: Number(doctor.reviewsCount) || 0 };
    write([...items, next]);
    return withNames(next, { governorates: GOVERNORATES, specialties: SPECIALTIES });
  },

  async update(id, doctor) {
    await delay();
    const items = read().map((d) => (Number(d.id) === Number(id) ? { ...d, ...doctor, id: d.id } : d));
    write(items);
    const one = items.find((d) => Number(d.id) === Number(id));
    return withNames(one, { governorates: GOVERNORATES, specialties: SPECIALTIES });
  },

  async remove(id) { await delay(); write(read().filter((d) => Number(d.id) !== Number(id))); },
};
