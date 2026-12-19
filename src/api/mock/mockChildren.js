// باك اند وهمي لملف الطفل — بيتستخدم كـ fallback بس لما VITE_USE_MOCK=true
// والـ API الحقيقي مش راد (مثلاً الباك اند مش شغال). الشكل هنا مطابق لرد الـ API:
// Children (ChildId, Name, Gender, BirthDate, ConditionType, AvatarId, ParentId) + Parents (ParentId, FullName, Email, Phone)
//
// نفس سلوك السيرفر: كل حساب وليه أطفاله، والحساب الجديد بيبدأ من غير ولا طفل،
// والـ ParentId بيتحدد من صاحب الجلسة مش من الفورم.
import { tokenStorage } from '../../utils/tokenStorage.js';

const KEY = 'bs_mock_children';

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

// صاحب الجلسة الحالية (نفس id اللي mockAuth بيرجّعه)
const me = () => Number(tokenStorage.getUser()?.id) || 0;

const readAll = () => {
  try {
    const all = JSON.parse(localStorage.getItem(KEY));
    return all && typeof all === 'object' ? all : {};
  } catch { return {}; }
};
const writeAll = (all) => localStorage.setItem(KEY, JSON.stringify(all));

// أطفال الحساب الحالي — أول مرة بتبقى فاضية زي الحساب الجديد على السيرفر
const mine = () => {
  const all = readAll();
  const key = String(me());
  if (!Array.isArray(all[key])) { all[key] = []; writeAll(all); }
  return all[key];
};

const nextId = (rows) => rows.reduce((max, c) => Math.max(max, Number(c.childId) || 0), 0) + 1;

export const mockChildren = {
  async list() { await delay(); return mine(); },

  async get(id) {
    await delay();
    const rows = mine();
    return rows.find((c) => Number(c.childId) === Number(id)) ?? rows[0] ?? null;
  },

  // إضافة طفل: بيدخل أول القائمة، فالصفحة والهوم بيفتحوا عليه على طول
  async create(child) {
    await delay(450);
    const rows = mine();
    const row = {
      childId: nextId(rows),
      name: child.name,
      gender: child.gender ?? '',
      birthDate: child.birthDate ?? null,
      conditionType: child.conditionType ?? '',
      avatarId: Number(child.avatarId) || 3,
      parentId: me() || null,
    };
    const all = readAll();
    all[String(me())] = [row, ...rows];
    writeAll(all);
    return row;
  },

  async update(id, patch) {
    await delay();
    const all = readAll();
    const rows = mine();
    const i = rows.findIndex((c) => Number(c.childId) === Number(id));
    if (i >= 0) rows[i] = { ...rows[i], ...patch };
    all[String(me())] = rows;
    writeAll(all);
    return rows[i] ?? { ...patch, childId: id };
  },

  // Parents.FullName لصاحب الحساب
  async parent(id) {
    await delay(120);
    const user = tokenStorage.getUser();
    return { parentId: id, fullName: user?.fullName ?? '', email: user?.email ?? '', phone: user?.phone ?? '' };
  },
};
