// باك اند وهمي لرسائل "تواصل معنا" — نفس شكل GET /api/Contact.
// id, name, subject, email, message, createdAt, isRead
const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

const at = (daysAgo, hour, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const SEED = [
  {
    id: 6,
    name: 'منى عبد الرحمن',
    subject: 'مشكلة في حجز جلسة',
    email: 'mona.abdelrahman@example.com',
    message: 'حاولت أحجز جلسة لابني مع د. مريم من التطبيق، واختارت الميعاد وظهر إن الحجز تم، لكن الجلسة مش موجودة في قائمة المواعيد. ممكن حد يتابع معايا؟',
    createdAt: at(0, 21, 40),
    isRead: false,
  },
  {
    id: 5,
    name: 'Ahmed Samir',
    subject: 'Question about session times',
    email: 'ahmed.samir@example.com',
    message: 'Are the afternoon sessions available on Saturdays as well? The app shows morning times only for Dr. Karim, and I would like to book after 4 PM if possible.',
    createdAt: at(1, 15, 5),
    isRead: false,
  },
  {
    id: 4,
    name: 'هالة فتحي',
    subject: 'شكوى بخصوص التطبيق',
    email: 'hala.fathy@example.com',
    message: 'التطبيق بيفصل كل شوية وقت تحميل الفيديوهات، وده بيحصل معايا على الواي فاي وعلى الداتا. يا ريت تتظبط لأن ابنتي بتستخدم المواد كل يوم.',
    createdAt: at(2, 10, 30),
    isRead: true,
  },
  {
    id: 3,
    name: 'Nadia Ibrahim',
    subject: 'Payment receipt not received',
    email: 'nadia.ibrahim@example.com',
    message: 'I paid the consultation fee two days ago and still have not received a receipt by email. Could you resend it to this address?',
    createdAt: at(4, 18, 15),
    isRead: true,
  },
  {
    id: 2,
    name: 'محمود سيد',
    subject: 'استفسار عن التمارين',
    email: 'mahmoud.sayed@example.com',
    message: 'عايز أعرف التمارين المناسبة لطفل عنده 4 سنين وتأخر في الكلام، هل فيه قسم مخصص في التطبيق ولا لازم حجز جلسة تقييم الأول؟',
    createdAt: at(6, 12, 0),
    isRead: false,
  },
  {
    id: 1,
    name: 'Youssef Adel',
    subject: 'Suggestion: add an Arabic interface',
    email: 'youssef.adel@example.com',
    message: 'The platform is great, but my mother cannot use it because everything is in English. An Arabic option would make a real difference for many families.',
    createdAt: at(9, 9, 45),
    isRead: true,
  },
];

export const mockMessages = {
  async list() { await delay(); return SEED.map((m) => ({ ...m })); },
};
