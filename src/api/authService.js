import { api, ApiError } from './client.js';
import { ENDPOINTS } from './config.js';
import { tokenStorage } from '../utils/tokenStorage.js';
import { userFromToken, isTokenExpired } from '../utils/jwt.js';
import { mockAuth } from './mock/mockAuth.js';

// خدمة المصادقة: الشاشات بتنادي الدوال دي بس.
// VITE_USE_MOCK=true باك اند وهمي محلي | false الـ .NET الحقيقي. الشاشات نفسها ما بتتغيّرش.
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const toRoles = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const rolesOf = (user) => toRoles(user?.roles ?? user?.role);

// بنقبل أكتر من شكل لرد الدخول علشان الباك اند ما يضطرش يتطابق معانا حرفياً:
//  { token, user }  أو  { accessToken }  أو  { token } بس (وساعتها بنقرا المستخدم من الـ JWT نفسه).
function buildSession(data) {
    const token = data?.token ?? data?.accessToken ?? null;
    const fromJwt = token ? (userFromToken(token) ?? {}) : {};
    const fromServer = data?.user ?? {
        id: data?.parentId,
        fullName: data?.fullName,
        email: data?.email,
        phone: data?.phone,
    };
    const roles = toRoles(fromServer.roles ?? fromServer.role ?? fromJwt.roles ?? ['parent']);
    const user = { ...fromJwt, ...fromServer, roles };
    user.role = user.roles[0];
    return { token: token ?? 'no-token', user };
}

async function loginWith(endpoint, credentials, mockFn) {
    const data = USE_MOCK ? await mockFn(credentials) : await api.post(endpoint, credentials, { auth: false });
    if (!USE_MOCK && !(data && typeof data === 'object' && (data.token || data.accessToken))) {
        throw new ApiError('Cannot reach the server. Please make sure the backend is running.', 503);
    }
    const { token, user } = buildSession(data);
    tokenStorage.save(token, user);
    return user;
}

export const authService = {
    login: (c) => loginWith(ENDPOINTS.auth.login, { email: c.email, password: c.password }, mockAuth.login),

    adminLogin: async (c) => {
        const creds = { email: c.email, password: c.password };
        let user;
        try {
            user = await loginWith(ENDPOINTS.auth.adminLogin, creds, mockAuth.adminLogin);
        } catch (err) {
            // الباك اند بيرمي 500 على /Auth/admin-login بدل 401 (باج من ناحية السيرفر).
            // كحل مؤقت: بنجرّب /Auth/login العادي، وبعدين نتأكد من الدور هنا.
            // أول ما السيرفر يتصلح، الفرع ده مش هيتنفّذ خالص.
            if (USE_MOCK || err?.status !== 500) throw err;
            console.warn('[authService] /Auth/admin-login failed with 500, retrying through /Auth/login');
            user = await loginWith(ENDPOINTS.auth.login, creds, mockAuth.adminLogin);
        }
        // حزام أمان في الواجهة: لو السيرفر قَبِل حساب مش أدمن، ما ندخلوش (والـ .NET لازم يرفضه من عنده برضه)
        if (!authService.hasRole('Admin')) {
            tokenStorage.clear();
            throw new ApiError('This account does not have admin access.', 403);
        }
        return user;
    },

    register: ({ fullName, email, password, phone }) => {
        if (USE_MOCK) return mockAuth.register({ fullName, email, password });
        const parts = String(fullName || '').trim().split(/\s+/);
        const firstName = parts[0] || '';
        const lastName = parts.slice(1).join(' ');
        return api.post(
            ENDPOINTS.auth.register,
            { firstName, lastName, email, password, phone },
            { auth: false }
        );
    },

    forgotPassword: ({ email }) =>
        USE_MOCK ? mockAuth.forgotPassword() : api.post(ENDPOINTS.auth.forgotPassword, { emailOrPhone: email }, { auth: false }),

    logout: () => tokenStorage.clear(),
    getCurrentUser: () => tokenStorage.getUser(),

    // مسجّل = فيه توكن وما انتهتش صلاحيته (لو انتهت بنمسح الجلسة)
    isAuthenticated: () => {
        const token = tokenStorage.getToken();
        if (!token) return false;
        if (isTokenExpired(token)) { tokenStorage.clear(); return false; }
        return true;
    },

    // مقارنة الدور بدون حساسية لحالة الحروف (Admin = admin) وبتدعم أكتر من دور
    hasRole: (role) => rolesOf(tokenStorage.getUser()).some((r) => String(r).toLowerCase() === role.toLowerCase()),
};
