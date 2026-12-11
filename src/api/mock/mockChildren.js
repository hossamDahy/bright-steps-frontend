// باك اند وهمي لملف الطفل — بيتستخدم كـ fallback بس لما VITE_USE_MOCK=true
// والـ API الحقيقي مش راد (مثلاً الباك اند مش شغال). الشكل هنا مطابق لرد الـ API:
// Children (ChildId, Name, Gender, BirthDate, ConditionType, AvatarId, ParentId) + Parents (ParentId, FullName, Email, Phone)
const CHILDREN = [
  { childId: 1, name: 'Omar Tarek', gender: 'Male', birthDate: '2019-03-14', conditionType: 'Autism', avatarId: 3, parentId: 7 },
  { childId: 2, name: 'Malak Tarek', gender: 'Female', birthDate: '2021-09-02', conditionType: 'Speech delay', avatarId: 2, parentId: 7 },
];

const PARENTS = [
  { parentId: 7, fullName: 'Tarek Mahmoud', email: 'tarek@example.com', phone: '+20 100 000 0007' },
];

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const mockChildren = {
  async list() { await delay(); return CHILDREN; },
  async get(id) { await delay(); return CHILDREN.find((c) => Number(c.childId) === Number(id)) ?? CHILDREN[0]; },
  async update(id, patch) {
    await delay();
    const i = CHILDREN.findIndex((c) => Number(c.childId) === Number(id));
    if (i >= 0) CHILDREN[i] = { ...CHILDREN[i], ...patch };
    return CHILDREN[i] ?? { ...patch, childId: id };
  },
  async parent(id) { await delay(120); return PARENTS.find((p) => Number(p.parentId) === Number(id)) ?? null; },
};
