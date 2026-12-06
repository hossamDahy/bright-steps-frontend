import { ArrowLeft, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import { authService } from '../api/authService.js';
import '../components/dashboard/logout.css';

// صفحة تأكيد الخروج: Cancel بيرجّعك للصفحة اللي كنت فيها، و Log Out بيمسح الجلسة ويودّيك لدخول الأدمن.
export default function LogoutPage() {
  const navigate = useNavigate();
  const cancel = () => (window.history.length > 1 ? navigate(-1) : navigate('/dashboard'));
  const confirmLogout = () => {
    authService.logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <AdminLayout title="Logout Page" searchPlaceholder="Search reports, appointments, patients...">
      <div className="lo">
        <header className="lo__head">
          <h2>Logout</h2>
          <p>Thank you for being part of Bright Steps</p>
        </header>
        <section className="lo__card" aria-labelledby="lo-title">
          <span className="lo__icon" aria-hidden="true"><LogOut size={64} /></span>
          <h3 id="lo-title">Are you sure you want to log out?</h3>
          <p>You will be signed out of your account.<br />Any unsaved changes might be lost</p>
          <div className="lo__actions">
            <button type="button" className="lo__cancel" onClick={cancel}><ArrowLeft size={20} aria-hidden="true" /> Cancel</button>
            <button type="button" className="lo__confirm" onClick={confirmLogout}>Log Out <LogOut size={20} aria-hidden="true" /></button>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
