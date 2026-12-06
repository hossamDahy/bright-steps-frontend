const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

// إجمالي المتعلمين شهرياً: كل فئة ليها منحنى مختلف (نمو ثابت / متأخر / بدري ثم يستقر / بطيء بتذبذب)
const SHAPES = {
  '3-5': [500, 900, 1400, 2000, 2200, 2450, 3100, 3350, 4100, 4600, 5000],
  '5-8': [150, 260, 380, 520, 700, 950, 1300, 1750, 2250, 2700, 3000],
  '8-12': [1800, 3000, 3900, 4700, 5300, 5800, 6100, 6400, 6600, 6850, 7000],
  'special-needs': [300, 420, 560, 640, 610, 780, 960, 1100, 1250, 1380, 1500],
};
const META = {
  '3-5': { newUsers: 250, completed: 75, yoy: 8.2, seed: 0 },
  '5-8': { newUsers: 220, completed: 80, yoy: 8.2, seed: 1.7 },
  '8-12': { newUsers: 230, completed: 90, yoy: 8.2, seed: 3.1 },
  'special-needs': { newUsers: 180, completed: 45, yoy: 5.2, seed: 4.4 },
};

// نفس الشكل اللي الباك اند الحقيقي بيرجّعه (DashboardOverview)
function build(key) {
  const totals = SHAPES[key];
  const { newUsers, completed, yoy, seed } = META[key];
  const last = totals[totals.length - 1];
  const prev = totals[totals.length - 2];
  return {
    totalLearners: last, newUsers, completedTracks: completed, yoyPercent: yoy,
    growthPercent: Math.round(((last - prev) / prev) * 1000) / 10,
    activeLearners: Math.round(last * 0.9),
    series: MONTHS.map((month, i) => ({
      month,
      totalLearners: totals[i],
      goal: Math.round((i === 0 ? totals[0] * 0.9 : totals[i - 1]) * 1.08),             // الهدف = الشهر السابق + 8%
      engagement: Math.round(totals[i] * (0.62 + 0.12 * Math.sin(i * 0.9 + seed))),    // نشاط مختلف لكل فئة
    })),
  };
}

export const mockDashboard = {
  async getOverview(ageGroup) {
    await delay();
    return build(SHAPES[ageGroup] ? ageGroup : '3-5');
  },
};
