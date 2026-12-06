const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// بيانات الوضع التجريبي بأرقام التصميم (نفس الشكل اللي insightsService بيرجّعه من البيانات الحقيقية)
const A35 = [330, 410, 340, 250, 200, 230, 320, 380, 340, 330, 250, 200];
const A58 = [380, 330, 270, 200, 210, 260, 330, 360, 340, 350, 280, 150];
const A812 = [200, 260, 200, 110, 100, 140, 300, 430, 380, 300, 200, 120];
const SAT_V = [80, 88, 82, 76, 80, 72, 66, 68, 76, 94];
const SAT_B = [40, 48, 36, 24, 22, 26, 24, 26, 32, 44];

export const mockInsights = {
  async get() {
    await delay();
    return {
      cards: { uploadedMaterials: 142, uploadedDelta: 12, totalReports: 96, reportsDelta: 4, nextAppointments: 12, appointmentsDelta: 5, activeChildren: 280 },
      ageEngagement: MONTHS.map((month, i) => ({ month, a35: A35[i], a58: A58[i], a812: A812[i] })),
      activity: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
        day, materials: [140, 170, 228, 158, 120, 168, 212][i], reports: [128, 118, 226, 65, 110, 135, 110][i] })),
      satisfaction: { percent: 94, series: SAT_V.map((v, i) => ({ x: i, v, b: SAT_B[i] })) },
      uploadsVsTarget: ['Mon', 'Tue', 'Wed', 'Thu'].map((day, i) => ({ day, published: [185, 98, 170, 195][i], target: [183, 120, 248, 188][i] })),
    };
  },
};
