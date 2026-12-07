import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockInsights } from './mock/mockInsights.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// GET /api/Insights (أدمن): الباك اند بيحسب كل حاجة من الداتا بيز. الشكل:
// { cards, ageEngagement, activity, satisfaction (null لو مفيش بيانات), uploadsVsTarget }
export const insightsService = { get: () => (USE_MOCK ? mockInsights.get() : api.get(ENDPOINTS.insights)) };
