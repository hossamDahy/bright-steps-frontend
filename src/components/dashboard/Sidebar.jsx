import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown, FileBarChart, Heart, Layers, LayoutDashboard, LogOut, Mail, Settings, Stethoscope, Upload } from 'lucide-react';
import { AGE_GROUPS } from '../../data/dashboardContent.js';

// أدوات الأدمن: اللي ليها "to" روابط فعلية، والباقي لسه أزرار شكلية (TODO لما نبني صفحاتها).
const TOOLS = [
  { label: 'Upload Teaching Materials', Icon: Upload, to: '/admin/materials' },
  { label: 'Special Needs Information', Icon: Heart, to: '/admin/special-needs' },
  { label: 'Reports & Follow-up', Icon: FileBarChart, to: '/admin/reports' },
  { label: 'Doctors & Appointments', Icon: Stethoscope, to: '/admin/doctors' },
  { label: 'Messages & Complaints', Icon: Mail, to: '/admin/messages' },
];

export default function Sidebar({ open, onClose }) {
  const [expanded, setExpanded] = useState(true); // فتح/قفل قائمة Dashboard الفرعية

  return (
    <aside className={`adm-side ${open ? 'is-open' : ''}`}>
      <div className="adm-side__brand">
        {/* اللوجو أيقونة بس (PNG شفاف) جوه مربع أبيض، والاسم نص حقيقي جنبه */}
        <span className="adm-side__icon"><img src="/images/logo-icon.png" alt="" /></span>
        <span className="adm-side__name">Bright Steps</span>
      </div>

      <nav className="adm-side__nav" aria-label="Admin">
        {/* Dashboard = رابط لصفحة Today's Insights (end: ينشط في /dashboard بالظبط مش في الفئات)، والسهم لفتح/قفل الفئات */}
        <div className="adm-side__row">
          <NavLink to="/dashboard" end onClick={onClose}
                   className={({ isActive }) => `adm-side__item adm-side__group ${isActive ? 'is-active' : ''}`}>
            <LayoutDashboard size={22} aria-hidden="true" /><span>Dashboard</span>
          </NavLink>
          <button type="button" className="adm-side__toggle" aria-expanded={expanded} aria-label="Show or hide dashboards" onClick={() => setExpanded(!expanded)}>
            <ChevronDown className={`adm-side__chev ${expanded ? 'is-up' : ''}`} size={18} aria-hidden="true" />
          </button>
        </div>

        {expanded && (
          <ul className="adm-side__sub">
            {AGE_GROUPS.map((g) => (
              <li key={g.key}>
                <NavLink to={`/dashboard/${g.key}`} className="adm-side__subitem" onClick={onClose}>{g.label}</NavLink>
              </li>
            ))}
          </ul>
        )}

        {TOOLS.map(({ label, Icon, to }) => to ? (
          <NavLink key={label} to={to} className={({ isActive }) => `adm-side__item ${isActive ? 'is-active' : ''}`} onClick={onClose}>
            <Icon size={22} aria-hidden="true" /><span>{label}</span>
          </NavLink>
        ) : (
          <button key={label} type="button" className="adm-side__item">
            <Icon size={22} aria-hidden="true" /><span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="adm-side__bottom">
        <button type="button" className="adm-side__item"><Settings size={22} aria-hidden="true" /><span>Settings</span></button>
        {/* الخروج بيفتح صفحة التأكيد */}
        <NavLink to="/admin/logout" onClick={onClose}
                 className={({ isActive }) => `adm-side__item is-logout ${isActive ? 'is-active' : ''}`}>
          <LogOut size={22} aria-hidden="true" /><span>Logout</span>
        </NavLink>
      </div>
    </aside>
  );
}
