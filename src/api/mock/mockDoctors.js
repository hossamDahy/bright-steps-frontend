// باك اند وهمي للأطباء (للتطوير بدون .NET): الأطباء بيتحفظوا في localStorage.
// الشكل هنا مطابق للـ API الحقيقي (DoctorResponseDto) علشان الشاشة تتمرن على نفس الحقول:
// doctorId, govId, website, clinicAddress, yearsExperience, consultationFee, latitude, longitude.
const KEY = 'bs_mock_doctors';
const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

// نفس شكل /api/Governorates و /api/Specialties
export const GOVERNORATES = [
  { govId: 1, govName: 'Cairo' },
  { govId: 2, govName: 'Giza' },
  { govId: 3, govName: 'Alexandria' },
  { govId: 4, govName: 'Ismailia' },
  { govId: 5, govName: 'Port Said' },
  { govId: 6, govName: 'Mansoura' },
];

export const SPECIALTIES = [
  { specialtyId: 1, specialtyName: 'Psychologist' },
  { specialtyId: 2, specialtyName: 'Speech Therapist' },
  { specialtyId: 3, specialtyName: 'Behavioral Specialist' },
  { specialtyId: 4, specialtyName: 'Pediatrician' },
  { specialtyId: 5, specialtyName: 'Behavior & Special Education Specialist' },
];

const SEED = [
  {
    doctorId: 1,
    fullName: 'Dr. Maryam Ahmed',
    email: 'maryam@brightsteps.com',
    phone: '+20 100 000 0001',
    licenseNumber: 'EG-PSY-1042',
    clinicAddress: 'Nasr City, Cairo, Egypt',
    govId: 1,
    specialtyId: 1,
    website: '',
    photoUrl: '',
    bio: 'Dr. Maryam Ahmed is a child psychologist with over 5 years of experience in play therapy and in supporting children with learning difficulties.',
    yearsExperience: 5,
    consultationFee: 300,
    latitude: 30.0511,
    longitude: 31.3656,
    isActive: true,
    rating: 4.8,
    reviewsCount: 96,
  },
  {
    doctorId: 2,
    fullName: 'Dr. Karim Abdullah',
    email: 'karim@brightsteps.com',
    phone: '+20 100 000 0002',
    licenseNumber: 'EG-SLP-2210',
    clinicAddress: 'Dokki, Giza, Egypt',
    govId: 2,
    specialtyId: 2,
    website: 'https://karim-speech.example.com',
    photoUrl: '',
    bio: 'Dr. Karim Abdullah is a qualified speech therapist with over 8 years of experience in helping children with speech and language delays, improving communication skills.',
    yearsExperience: 8,
    consultationFee: 250,
    latitude: 30.0389,
    longitude: 31.2123,
    isActive: true,
    rating: 4.7,
    reviewsCount: 122,
  },
  {
    doctorId: 3,
    fullName: 'Dr. Sarah Nabil',
    email: 'sarah@brightsteps.com',
    phone: '+20 100 000 0003',
    licenseNumber: 'EG-BEH-3388',
    clinicAddress: 'Smouha, Alexandria, Egypt',
    govId: 3,
    specialtyId: 5,
    website: '',
    photoUrl: '',
    bio: 'Dr. Sarah Nabil is a behavioral specialist with over 6 years of experience in behavior modification, positive parenting, and special education for children with different needs.',
    yearsExperience: 6,
    consultationFee: 200,
    latitude: 31.2156,
    longitude: 29.9553,
    isActive: true,
    rating: 4.9,
    reviewsCount: 120,
  },
];

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? SEED; } catch { return SEED; } };
const write = (items) => localStorage.setItem(KEY, JSON.stringify(items));

export const mockDoctors = {
  async list() { await delay(); return [...read()].sort((a, b) => String(a.fullName).localeCompare(String(b.fullName))); },

  async lookups() { await delay(120); return { governorates: GOVERNORATES, specialties: SPECIALTIES }; },

  async create(doctor) {
    await delay();
    const items = read();
    const next = { ...doctor, doctorId: Date.now(), rating: 0, reviewsCount: 0 };
    write([...items, next]);
    return next;
  },

  async update(id, doctor) {
    await delay();
    const items = read().map((d) => (Number(d.doctorId) === Number(id) ? { ...d, ...doctor, doctorId: d.doctorId } : d));
    write(items);
    return items.find((d) => Number(d.doctorId) === Number(id));
  },

  async remove(id) { await delay(); write(read().filter((d) => Number(d.doctorId) !== Number(id))); },
};
