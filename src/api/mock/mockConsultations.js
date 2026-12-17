// باك اند وهمي للاستشارات (للتطوير بدون .NET): نفس شكل ConsultationResponseDto بالحرف.
// consultationId, parentId, doctorId, consultationDate, notes, status
// المواعيد محسوبة نسبةً لتاريخ اليوم عشان الشاشة يبان فيها مواعيد جاية وفاتت.
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

const at = (days, hour, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

// أسماء أولياء الأمور للعرض بس؛ الـ API الحقيقي بيرجّع parentId والاسم من GET /api/Parents/{id}
export const MOCK_PARENTS = {
  12: 'Sara Ali',
  18: 'Mostafa Kamal',
  27: 'Nour Ibrahim',
  34: 'Hala Fathy',
};

const SEED = [
  { consultationId: 1, doctorId: 1, parentId: 12, consultationDate: at(-12, 11, 30), status: 'Completed', notes: 'First assessment. Play-therapy plan for 12 weeks.' },
  { consultationId: 2, doctorId: 1, parentId: 27, consultationDate: at(-2, 16, 0), status: 'Completed', notes: 'Follow-up. Progress on attention tasks.' },
  { consultationId: 3, doctorId: 1, parentId: 18, consultationDate: at(0, 13, 0), status: 'Confirmed', notes: 'Initial consultation, bring the school report.' },
  { consultationId: 4, doctorId: 1, parentId: 34, consultationDate: at(3, 10, 30), status: 'Pending', notes: '' },
  { consultationId: 5, doctorId: 2, parentId: 12, consultationDate: at(-5, 9, 0), status: 'Cancelled', notes: 'Parent cancelled, needs a new slot.' },
  { consultationId: 6, doctorId: 2, parentId: 34, consultationDate: at(1, 17, 15), status: 'Confirmed', notes: 'Speech assessment for 45 minutes.' },
  { consultationId: 7, doctorId: 3, parentId: 27, consultationDate: at(6, 12, 0), status: 'Pending', notes: 'Behavior plan review.' },
];

export const mockConsultations = {
  async list() { await delay(); return [...SEED]; },
  async parent(parentId) { await delay(80); return MOCK_PARENTS[Number(parentId)] || ''; },
};
