const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const REPORTS = [
  { id: 1, doctorName: 'Dr. Mona Ahmed', type: 'Development Assessment', reportDate: '2026-11-20T00:00:00Z', summary: 'The child shows steady progress in communication and attention. Continue daily speech practice at home.' },
  { id: 2, doctorName: 'Dr. Nour Hassan', type: 'Skills Progress Report', reportDate: '2026-09-15T00:00:00Z', summary: 'Good improvement in following instructions and vocabulary. Next goal: forming short sentences.' },
];
export const mockReports = {
  async list() { await delay(); return REPORTS; },
  async next() {
    await delay();
    const at = new Date(); at.setDate(at.getDate() + 3); at.setHours(10, 0, 0, 0);
    return { id: 1, doctorName: 'Dr. Mona Ahmed', scheduledAt: at.toISOString(), notes: 'Review of the latest assessment', status: 'Scheduled' };
  },
};
