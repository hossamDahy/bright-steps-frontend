import { dashboardService } from './dashboardService.js';
import { materialsService } from './materialsService.js';
import { mockInsights } from './mock/mockInsights.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const DAY = 86400000;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pct = (cur, prev) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null);

// بيانات Today's Insights من الـ endpoints الموجودة فعلاً (الداشبورد والمواد).
// اللي مفيش له مصدر لسه (التقارير والمواعيد ورضا أولياء الأمور وأهداف الرفع) بيرجع null،
// والشاشة بتعرضه "—" أو "No data yet" بدل ما تعرض أرقام مختلقة. لما الباك اند يضيفه نربطه هنا بس.
async function fromApi() {
  const [g35, g58, g812, materials] = await Promise.all([
    dashboardService.getOverview('3-5'), dashboardService.getOverview('5-8'), dashboardService.getOverview('8-12'),
    materialsService.list(),
  ]);

  const now = Date.now();
  const at = (m) => new Date(m.createdAt).getTime();
  const weekStart = new Date(); // بداية الأسبوع الحالي (الاثنين 00:00)
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const perDay = DAYS.map((day, i) => ({
    day,
    count: materials.filter((m) => new Date(m.createdAt) >= weekStart && (new Date(m.createdAt).getDay() + 6) % 7 === i).length,
  }));

  return {
    cards: {
      uploadedMaterials: materials.length,
      uploadedDelta: pct(materials.filter((m) => at(m) >= now - 7 * DAY).length, materials.filter((m) => at(m) >= now - 14 * DAY && at(m) < now - 7 * DAY).length),
      totalReports: null, reportsDelta: null, nextAppointments: null, appointmentsDelta: null,
      activeChildren: [g35, g58, g812].reduce((sum, g) => sum + (g.activeLearners ?? 0), 0),
    },
    // نشاط كل فئة عمرية شهرياً = أطفال خلّصوا مسار في الشهر (نفس "engagement" في الجراف بتاع كل فئة)
    ageEngagement: (g35.series ?? []).map((p, i) => ({
      month: p.month, a35: p.engagement, a58: g58.series?.[i]?.engagement ?? 0, a812: g812.series?.[i]?.engagement ?? 0 })),
    activity: perDay.map((d) => ({ day: d.day, materials: d.count, reports: null })),
    satisfaction: null,
    uploadsVsTarget: perDay.map((d) => ({ day: d.day, published: d.count, target: null })),
  };
}

export const insightsService = { get: () => (USE_MOCK ? mockInsights.get() : fromApi()) };
