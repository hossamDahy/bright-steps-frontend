import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import { materialsService } from '../api/materialsService.js';
import { CONDITION_BANNER_LINE, MATERIAL_AGE_GROUPS, findCondition } from '../data/materialsContent.js';
import '../components/materials/materials-hub.css';

// شاشة الحالة: اسمها فوق، وتحتها الفئات العمرية 3-5 / 6-8 / 9-12 كصفوف قصيرة.
// الضغط على فئة بيفتح شاشة رفع المواد الخاصة بيها لوحدها.
const countLabel = (n) => (n === null ? '—' : `${n} material${n === 1 ? '' : 's'}`);

export default function AdminMaterialsConditionPage() {
  const { condition } = useParams();
  const c = findCondition(condition);
  const [items, setItems] = useState(null);

  useEffect(() => {
    let ignore = false;
    materialsService
      .list({ condition })
      .then((list) => !ignore && setItems(list))
      .catch(() => !ignore && setItems([]));
    return () => { ignore = true; };
  }, [condition]);

  if (!c) {
    return (
      <AdminLayout title="Upload & Manage Materials">
        <div className="mhub">
          <p className="mhub-note">This condition does not exist. Go back to <Link to="/admin/materials">Teaching Materials</Link>.</p>
        </div>
      </AdminLayout>
    );
  }

  const countFor = (key) => (items ? items.filter((m) => m.condition === c.key && m.ageGroup === key).length : null);

  return (
    <AdminLayout title={`${c.label} Materials`} searchPlaceholder="Search materials, PDFs, videos...">
      <div className="mhub">
        <nav className="mhub-crumbs" aria-label="Breadcrumb">
          <span className="mhub-crumbs__item"><Link to="/admin/materials">Teaching Materials</Link></span>
          <span className="mhub-crumbs__item"><ChevronRight size={15} className="mhub-crumbs__sep" aria-hidden="true" /><strong>{c.label}</strong></span>
        </nav>

        <header className="mhub-hero mhub-hero--cond" style={{ background: c.color }}>
          <img className="mhub-hero__art mhub-hero__art--sm" src={c.img} alt="" aria-hidden="true" />
          <div className="mhub-hero__text">
            <h2 className="mhub-hero__title">{c.label}</h2>
            <p className="mhub-hero__sub">{CONDITION_BANNER_LINE}</p>
          </div>
          <img className="mhub-hero__icon" src="/images/materials/heart.png" alt="" aria-hidden="true" />
        </header>

        <div className="mhub-ages">
          {MATERIAL_AGE_GROUPS.map((a, i) => (
            <Link
              key={a.key}
              className={`mhub-age${i % 2 ? ' mhub-age--tint' : ''}`}
              to={`/admin/materials/${c.key}/${a.key}`}
            >
              <img className="mhub-age__art" src={a.img} alt="" aria-hidden="true" />
              <div className="mhub-age__text">
                <h3>{a.label}</h3>
                <p>{a.line}</p>
              </div>
              <div className="mhub-age__side">
                <span className="mhub-age__count">{countLabel(countFor(a.key))}</span>
                <span className="mhub-btn mhub-btn--sm">
                  Upload Material
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <footer className="mhub-foot">
          <h3>Each age group keeps its own materials.</h3>
          <p>What you add to {c.label} 6-8 does not show under 3-5 or 9-12, and does not show under any other condition.</p>
        </footer>
      </div>
    </AdminLayout>
  );
}
