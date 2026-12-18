import { api } from './client.js';
import { ENDPOINTS } from './config.js';
import { mockMessages } from './mock/mockMessages.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

// إرسال رسالة التواصل (عامة: مفيش حاجة لتوكن).
export const contactService = {
  send: async ({ name, subject, email, message }) => {
    // وضع mock: الرسالة بتتحفظ في بيانات الـ mock وبتظهر في صندوق الأدمن،
    // ومفيش أي نداء للسيرفر الحقيقي.
    if (USE_MOCK) {
      await delay();
      return mockMessages.send({ name, subject, email, message });
    }
    return api.post(ENDPOINTS.contact, { name, subject, email, message }, { auth: false });
  },
};
