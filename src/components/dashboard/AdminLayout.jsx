import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import './dashboard.css';

// الهيكل المشترك لكل صفحات الأدمن: Sidebar + شريط علوي + محتوى الصفحة.
// أي صفحة أدمن جديدة (رفع المواد، التقارير...) بنلفّها بيه فتاخد نفس التصميم من غير تكرار.
export default function AdminLayout({ title, eyebrow = true, searchPlaceholder = 'Search student records, courses...', children }) {
  const [menuOpen, setMenuOpen] = useState(false); // القائمة الجانبية على الموبايل بس

  return (
    <div className="adm">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen && <button type="button" className="adm__overlay" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <div className="adm__body">
        <Topbar title={title} eyebrow={eyebrow} searchPlaceholder={searchPlaceholder} onMenu={() => setMenuOpen(true)} />
        <main className="adm__main">{children}</main>
      </div>
    </div>
  );
}
