import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Menu, Search } from 'lucide-react';
import { authService } from '../../api/authService.js';

export default function Topbar({ title, eyebrow = true, searchPlaceholder, onMenu }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const user = authService.getCurrentUser();
  const name = user?.fullName || user?.email || 'Admin';
  // الصورة الشخصية لسه مش في الداتا بيز، فبنعرض الحروف الأولى من الاسم
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  // الخروج بيعدّي على صفحة التأكيد (/admin/logout) بدل ما يخرّج المستخدم فوراً
  const handleLogout = () => { setOpen(false); navigate('/admin/logout'); };

  return (
    <header className="adm-top">
      <button type="button" className="adm-top__menu" onClick={onMenu} aria-label="Open menu"><Menu size={26} /></button>

      <div className="adm-top__title">
        {eyebrow && <p>Admin Portal {new Date().getFullYear()}</p>}
        <h1>{title}</h1>
      </div>

      <label className="adm-top__search">
        <Search size={22} aria-hidden="true" />
        <input type="search" placeholder={searchPlaceholder} aria-label="Search" />
      </label>

      <button type="button" className="adm-top__bell" aria-label="Notifications">
        <Bell size={26} aria-hidden="true" /><span className="adm-top__dot" />
      </button>

      <div className="adm-top__user">
        <button type="button" className="adm-top__userbtn" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="adm-top__avatar" aria-hidden="true">{initials}</span>
          <span className="adm-top__who"><strong>{name}</strong><small>({user?.role ?? 'Admin'})</small></span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
        {open && <button type="button" className="adm-top__menuitem" onClick={handleLogout}>Sign Out</button>}
      </div>
    </header>
  );
}
