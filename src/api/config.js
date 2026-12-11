// ===== كل مسارات الـ API في مكان واحد =====
// الباك اند (BrightSteps.Api): /api/Auth و /api/Contact و /api/Dashboard و /api/Materials
// البادئة /api بتتضاف تلقائياً من VITE_API_URL. (ASP.NET مش حساس لحالة الحروف)
export const ENDPOINTS = {
  auth: {
    login: '/Auth/login',
    adminLogin: '/Auth/admin-login',
    register: '/Auth/register',
    forgotPassword: '/Auth/forgot-password',
    verifyCode: '/Auth/verify-code',
    resetPassword: '/Auth/reset-password',
  },
  contact: '/Contact',                                // POST  رسالة "تواصل معنا"
  dashboard: (ageGroup) => `/Dashboard/${ageGroup}`,  // GET (أدمن فقط): 3-5 / 5-8 / 8-12 / special-needs
  insights: '/Insights',                              // GET (أدمن): Today's Insights
  reports: { list: '/Reports', nextAppointment: '/Appointments/next' },   // GET (أدمن)
  specialNeeds: {
    byCondition: (c) => `/SpecialNeeds/${c}`,         // GET   كل أقسام الحالة
    section: (c, s) => `/SpecialNeeds/${c}/${s}`,     // PUT   { body }  (أدمن)
  },
  doctors: {
    list: '/Doctors',                                 // GET   ?govId&specialtyId&search
    create: '/Doctors',                               // POST  بيانات الطبيب
    byId: (id) => `/Doctors/${id}`,                   // PUT / DELETE
    photo: (id) => `/Doctors/${id}/photo`,            // POST multipart: file  (أدمن) — بيرجّع photoUrl
    governorates: '/Governorates',                    // GET   لستة فلاتر Location
    specialties: '/Specialties',                      // GET   لستة فلاتر Doctor Type
  },
  children: {
    list: '/Children',                                // GET   (أدمن/ولي أمر): كل الأطفال
    byId: (id) => `/Children/${id}`,                  // GET / PUT  بيانات الطفل
  },
  parents: {
    byId: (id) => `/Parents/${id}`,                   // GET   (أدمن/ولي أمر): FullName, Email, Phone
  },
  materials: {
    list: '/Materials',                               // GET   (أي مستخدم مسجّل)
    video: '/Materials/video',                        // POST  { title, url }   (أدمن)
    text: '/Materials/text',                          // POST  { title, body }  (أدمن)
    pdf: '/Materials/pdf',                            // POST  multipart: file, title? (أدمن)
    byId: (id) => `/Materials/${id}`,                 // PUT { title } / DELETE (أدمن)
    file: (id) => `/Materials/${id}/file`,            // GET   ملف الـ PDF (بتوكن)
  },
};
