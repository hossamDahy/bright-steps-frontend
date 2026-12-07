import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockReports } from './mock/mockReports.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// report: { id, doctorName, type, summary, reportDate }  |  appointment: { id, doctorName, scheduledAt, notes, status }
export const reportsService = {
  list: () => (USE_MOCK ? mockReports.list() : api.get(ENDPOINTS.reports.list)),
  nextAppointment: () => (USE_MOCK ? mockReports.next() : api.get(ENDPOINTS.reports.nextAppointment)), // null لو مفيش موعد (204)
};
