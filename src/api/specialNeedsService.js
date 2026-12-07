import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockSpecialNeeds } from './mock/mockSpecialNeeds.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// get → [{ section, body, updatedAt }]   |   save → بيضيف أو يحدّث قسم واحد
export const specialNeedsService = {
  get: (condition) => (USE_MOCK ? mockSpecialNeeds.get(condition) : api.get(ENDPOINTS.specialNeeds.byCondition(condition))),
  save: (condition, section, body) =>
    USE_MOCK ? mockSpecialNeeds.save(condition, section, body) : api.put(ENDPOINTS.specialNeeds.section(condition, section), { body }),
};
