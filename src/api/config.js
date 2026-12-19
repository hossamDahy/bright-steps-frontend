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
  contact: '/Contact',                                // POST  رسالة "تواصل معنا" (عام)
  contactMessages: '/Contact',                        // GET   (أدمن فقط): آخر 100 رسالة من فورم التواصل
  dashboard: (ageGroup) => `/Dashboard/${ageGroup}`,  // GET (أدمن فقط): 3-5 / 6-8 / 9-12 / special-needs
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
  doctorSlots: {
    list: '/DoctorSlots',                             // GET   ?doctorId=&from=&to=
    create: '/DoctorSlots',                           // POST  { doctorId, date, startTime, durationMinutes }
    bulk: '/DoctorSlots/bulk',                        // POST  { doctorId, date, startTimes: [] }
    byId: (id) => `/DoctorSlots/${id}`,               // DELETE
  },
  consultations: {
    list: '/Consultations',                           // GET   (أدمن/دكتور): كل الاستشارات — مفيش فلتر doctorId
    byId: (id) => `/Consultations/${id}`,             // GET / PUT / DELETE
  },
  children: {
    list: '/Children',                                // GET   (أدمن/ولي أمر): كل الأطفال
    create: '/Children',                              // POST  إضافة طفل لولي الأمر اللي في التوكن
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
