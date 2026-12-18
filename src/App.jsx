import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import UserHomePage from './pages/UserHomePage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AdminMaterialsPage from './pages/AdminMaterialsPage.jsx';
import AdminMaterialsConditionsPage from './pages/AdminMaterialsConditionsPage.jsx';
import AdminMaterialsConditionPage from './pages/AdminMaterialsConditionPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import LogoutPage from './pages/LogoutPage.jsx';
import AdminReportsPage from './pages/AdminReportsPage.jsx';
import AdminSpecialNeedsPage from './pages/AdminSpecialNeedsPage.jsx';
import AdminDoctorsPage from './pages/AdminDoctorsPage.jsx';
import AdminMessagesPage from './pages/AdminMessagesPage.jsx';
import MaterialViewerPage from './pages/MaterialViewerPage.jsx';
import ChildProfilePage from './pages/ChildProfilePage.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import { authService } from './api/authService.js';

// لو الـ API رجّع 401 (التوكن انتهى)، client.js بيطلق الحدث ده، وإحنا بنحوّل المستخدم لصفحة الدخول.
function AuthWatcher() {
  const navigate = useNavigate();
  useEffect(() => {
    const onUnauthorized = () => navigate('/login', { replace: true });
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, [navigate]);
  return null;
}

// أي لينك مش موجود في الراوتر (زي /materials/:id قبل ما نضيفه) كان بيرمي المستخدم على "/" (صفحة الويب العامة)
// وده كان بيبان كأنه خرج من الحساب. دلوقتي: المسجّل يروح لصفحته، والزائر يروح للصفحة العامة.
function NotFoundRedirect() {
  return <Navigate to={authService.isAuthenticated() ? '/home' : '/'} replace />;
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthWatcher />
      <Routes>
        {/* صفحات عامة */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* للمستخدم المسجّل (ولي الأمر) */}
        <Route path="/home" element={<ProtectedRoute><UserHomePage /></ProtectedRoute>} />

        {/* ملف الطفل (شاشة Kids Profile في التطبيق) — بتفتح من كارت Child's Profile */}
        <Route path="/child-profile" element={<ProtectedRoute><ChildProfilePage /></ProtectedRoute>} />
        <Route path="/child-profile/:id" element={<ProtectedRoute><ChildProfilePage /></ProtectedRoute>} />

        {/* صفحة قراءة المادة (فيديو/PDF/نص) — بتفتح من كروت Teaching Materials ومن مكتبة الأدمن */}
        <Route path="/materials/:id" element={<ProtectedRoute><MaterialViewerPage /></ProtectedRoute>} />

        {/* للأدمن فقط: role="Admin"، ولو مش مسجّل يروح لدخول الأدمن مش المستخدم */}
        <Route path="/dashboard" element={<ProtectedRoute role="Admin" loginPath="/admin/login"><InsightsPage /></ProtectedRoute>} />
        <Route
          path="/dashboard/:ageGroup"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><DashboardPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/materials"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><AdminMaterialsConditionsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/materials/:condition"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><AdminMaterialsConditionPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/materials/:condition/:bracket"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><AdminMaterialsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/logout"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><LogoutPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/reports"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><AdminReportsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/special-needs"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><AdminSpecialNeedsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/doctors"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><AdminDoctorsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/messages"
          element={<ProtectedRoute role="Admin" loginPath="/admin/login"><AdminMessagesPage /></ProtectedRoute>}
        />
        <Route path="*" element={<NotFoundRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
