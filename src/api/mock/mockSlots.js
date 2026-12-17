// باك اند وهمي لمواعيد الدكتور (DoctorSlots) — نفس عقد docs/doctor-slots-api.md.
// slotId, doctorId, date, startTime, durationMinutes, isBooked
// البيانات بتتحفظ في localStorage عشان الإضافة والحذف يشتغلوا في وضع الموك.
const KEY = 'bs_mock_slots';
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// أقرب يوم في الأسبوع الجاي (مش النهاردة) — عشان الشاشة يبان فيها تواريخ حقيقية.
const nextDow = (dow, weeksAhead = 0) => {
  const d = new Date();
  const diff = ((dow - d.getDay() + 7) % 7) || 7;
  d.setDate(d.getDate() + diff + weeksAhead * 7);
  return ymd(d);
};

const SEED = [
  { slotId: 1, doctorId: 1, date: nextDow(6), startTime: '09:00', durationMinutes: 30, isBooked: false },
  { slotId: 2, doctorId: 1, date: nextDow(6), startTime: '10:30', durationMinutes: 30, isBooked: false },
  { slotId: 3, doctorId: 1, date: nextDow(6), startTime: '12:00', durationMinutes: 30, isBooked: true },
  { slotId: 4, doctorId: 1, date: nextDow(1, 1), startTime: '09:00', durationMinutes: 30, isBooked: false },
  { slotId: 5, doctorId: 1, date: nextDow(1, 1), startTime: '11:00', durationMinutes: 45, isBooked: false },
  { slotId: 6, doctorId: 2, date: nextDow(6), startTime: '14:00', durationMinutes: 30, isBooked: false },
];

const read = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(raw) ? raw : SEED;
  } catch {
    return SEED;
  }
};
const write = (items) => localStorage.setItem(KEY, JSON.stringify(items));
const nextId = (items) => items.reduce((max, s) => Math.max(max, Number(s.slotId) || 0), 0) + 1;

const addOne = (items, { doctorId, date, startTime, durationMinutes }) => {
  const clash = items.some((s) => Number(s.doctorId) === Number(doctorId) && s.date === date && s.startTime === startTime);
  if (clash) throw new Error('That time is already added for this doctor.');
  const slot = {
    slotId: nextId(items),
    doctorId: Number(doctorId),
    date,
    startTime,
    durationMinutes: Number(durationMinutes) || 30,
    isBooked: false,
  };
  items.push(slot);
  return slot;
};

export const mockSlots = {
  async list(doctorId) {
    await delay();
    return read()
      .filter((s) => Number(s.doctorId) === Number(doctorId))
      .sort((a, b) => (a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date)));
  },

  async create(slot) {
    await delay();
    const items = read();
    const created = addOne(items, slot);
    write(items);
    return created;
  },

  async bulk({ doctorId, date, startTimes, durationMinutes }) {
    await delay();
    const items = read();
    const created = (startTimes || []).map((startTime) => addOne(items, { doctorId, date, startTime, durationMinutes }));
    write(items);
    return created;
  },

  async remove(id) {
    await delay(150);
    write(read().filter((s) => Number(s.slotId) !== Number(id)));
  },
};
