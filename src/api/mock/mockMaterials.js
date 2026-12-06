// باك اند وهمي للمواد (للتطوير بدون .NET): الفيديو والنص بيتحفظوا في localStorage.
// ملفات الـ PDF بتفضل في الذاكرة بس (localStorage صغير)، فبتختفي لو عملت Refresh. في الباك اند الحقيقي بتتحفظ على السيرفر.
const KEY = 'bs_mock_materials';
const pdfs = new Map();
const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

const SEED = [
  { id: 1, type: 'Video', title: 'Supporting Your Child at Home', description: 'Video link (youtube.com)', url: 'https://www.youtube.com/', createdAt: '2026-11-20T10:00:00Z' },
  { id: 2, type: 'Text', title: 'Speech Development Tips', description: 'Talk with your child every day.', body: 'Talk with your child **every day**.\nName objects and *repeat* new words together.', createdAt: '2026-11-18T10:00:00Z' },
];

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? SEED; } catch { return SEED; } };
const write = (items) => localStorage.setItem(KEY, JSON.stringify(items));
const add = (item) => { const items = read(); const next = { ...item, id: Date.now(), createdAt: new Date().toISOString() }; write([next, ...items]); return next; };

export const mockMaterials = {
  async list() { await delay(); return [...read()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
  async addVideo({ title, url }) {
    await delay();
    const host = new URL(url).host.replace('www.', '');
    return add({ type: 'Video', title: title.trim(), description: `Video link (${host})`, url });
  },
  async addText({ title, body }) {
    await delay();
    const one = body.trim().replace(/\s+/g, ' ');
    return add({ type: 'Text', title: title.trim(), body: body.trim(), description: one.length > 90 ? `${one.slice(0, 90)}…` : one });
  },
  async uploadPdf({ file, title }) {
    await delay();
    const item = add({ type: 'Pdf', title: (title || file.name.replace(/\.pdf$/i, '')).trim(), description: `PDF document • ${(file.size / 1048576).toFixed(1)} MB` });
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
