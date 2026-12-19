// باك اند وهمي للمواد (للتطوير بدون .NET): الفيديو والنص بيتحفظوا في localStorage.
// ملفات الـ PDF بتفضل في الذاكرة بس (localStorage صغير)، فبتختفي لو عملت Refresh. في الباك اند الحقيقي بتتحفظ على السيرفر.
// كل مادة معاها condition و ageGroup، والقائمة بتتفلتر بيهم (نفس اللي هيتبعت للـ API الحقيقي).
const KEY = 'bs_mock_materials';
const pdfs = new Map();
const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

const SEED = [
  { id: 1, type: 'Video', title: 'Social Stories: Playing with Friends', description: 'Video link (youtube.com)', url: 'https://www.youtube.com/', condition: 'autism', ageGroup: '6-8', createdAt: '2026-12-14T09:20:00Z' },
  { id: 2, type: 'Text', title: 'Preparing for the School Day', description: 'A calm start makes the rest of the day easier.', body: 'A calm start makes the rest of the day easier.\nShow the plan, name each step, and praise every try.', condition: 'autism', ageGroup: '6-8', createdAt: '2026-12-11T11:00:00Z' },
  { id: 3, type: 'Video', title: 'Feelings Cards in Action', description: 'Video link (youtube.com)', url: 'https://www.youtube.com/', condition: 'autism', ageGroup: '3-5', createdAt: '2026-12-10T10:00:00Z' },
  { id: 4, type: 'Text', title: 'Understanding Feelings', description: 'Name the feeling, then show what helps.', body: 'Name the feeling, then show what helps.', condition: 'autism', ageGroup: '9-12', createdAt: '2026-12-08T10:00:00Z' },
  { id: 5, type: 'Video', title: 'Everyday Talk at Home', description: 'Video link (youtube.com)', url: 'https://www.youtube.com/', condition: 'speech-delay', ageGroup: '3-5', createdAt: '2026-12-06T10:00:00Z' },
  { id: 6, type: 'Text', title: 'Speech Development Tips', description: 'Talk with your child every day.', body: 'Talk with your child **every day**.\nName objects and *repeat* new words together.', condition: 'speech-delay', ageGroup: '6-8', createdAt: '2026-11-18T10:00:00Z' },
  { id: 7, type: 'Video', title: 'Supporting Your Child at Home', description: 'Video link (youtube.com)', url: 'https://www.youtube.com/', condition: 'down-syndrome', ageGroup: '3-5', createdAt: '2026-11-20T10:00:00Z' },
  { id: 8, type: 'Text', title: 'Daily Routines That Work', description: 'Small steps, same order, every day.', body: 'Small steps, same order, every day.', condition: 'down-syndrome', ageGroup: '6-8', createdAt: '2026-11-16T10:00:00Z' },
  { id: 9, type: 'Text', title: 'Building Independence', description: 'Let them try first, help only when needed.', body: 'Let them try first, help only when needed.', condition: 'down-syndrome', ageGroup: '9-12', createdAt: '2026-11-14T10:00:00Z' },
  { id: 10, type: 'Video', title: 'Short Focus Games', description: 'Video link (youtube.com)', url: 'https://www.youtube.com/', condition: 'adhd', ageGroup: '3-5', createdAt: '2026-11-12T10:00:00Z' },
  { id: 11, type: 'Text', title: 'Breaking Tasks Into Steps', description: 'One instruction at a time, then praise.', body: 'One instruction at a time, then praise.', condition: 'adhd', ageGroup: '6-8', createdAt: '2026-11-10T10:00:00Z' },
  { id: 12, type: 'Text', title: 'Planning the Week Together', description: 'Write the plan where everyone can see it.', body: 'Write the plan where everyone can see it.', condition: 'adhd', ageGroup: '9-12', createdAt: '2026-11-08T10:00:00Z' },
];

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? SEED; } catch { return SEED; } };
const write = (items) => localStorage.setItem(KEY, JSON.stringify(items));
const add = (item) => { const items = read(); const next = { ...item, id: Date.now(), createdAt: new Date().toISOString() }; write([next, ...items]); return next; };

export const mockMaterials = {
  async list({ condition, ageGroup } = {}) {
    await delay();
    return [...read()]
      .filter((m) => (condition ? m.condition === condition : true))
      // المادة اللي ملهاش ageGroup بتظهر لكل الفئات (نفس المطلوب من السيرفر لما يفلتر بالفئة)
      .filter((m) => (ageGroup ? !m.ageGroup || m.ageGroup === ageGroup : true))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async addVideo({ title, url, condition, ageGroup }) {
    await delay();
    const host = new URL(url).host.replace('www.', '');
    return add({ type: 'Video', title: title.trim(), description: `Video link (${host})`, url, condition, ageGroup });
  },
  async addText({ title, body, condition, ageGroup }) {
    await delay();
    const one = body.trim().replace(/\s+/g, ' ');
    return add({ type: 'Text', title: title.trim(), body: body.trim(), description: one.length > 90 ? `${one.slice(0, 90)}…` : one, condition, ageGroup });
  },
  async uploadPdf({ file, title, condition, ageGroup }) {
    await delay();
    const item = add({ type: 'Pdf', title: (title || file.name.replace(/\.pdf$/i, '')).trim(), description: `PDF document • ${(file.size / 1048576).toFixed(1)} MB`, condition, ageGroup });
    pdfs.set(item.id, file);
    return item;
  },
  async rename(id, title) { await delay(); write(read().map((m) => (m.id === id ? { ...m, title } : m))); },
  async remove(id) { await delay(); pdfs.delete(id); write(read().filter((m) => m.id !== id)); },
  async getPdf(id) {
    const f = pdfs.get(id);
    if (!f) throw new Error('In demo mode a PDF can only be opened in the same session it was uploaded.');
    return f;
  },
};
