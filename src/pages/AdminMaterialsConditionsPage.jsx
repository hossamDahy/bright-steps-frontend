import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import { materialsService } from '../api/materialsService.js';
import { MATERIAL_CONDITIONS } from '../data/materialsContent.js';
import '../components/materials/materials-hub.css';

// أول شاشة في المواد: الحالات الأربعة. الضغط على حالة بيفتح فئاتها العمرية.
// الأعداد بتتحسب من قائمة المواد نفسها، ولو الـ API لسه مش بيرجّع condition بتظهر شرطة بدل الرقم.
const countLabel = (n) => (n === null ? '—' : `${n} material${n === 1 ? '' : 's'}`);

export default function AdminMaterialsConditionsPage() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let ignore = false;
    materialsService
      .list()
      .then((list) => !ignore && setItems(list))
      .catch(() => !ignore && setItems([]));
    return () => { ignore = true; };
  }, []);

  const countFor = (key) => (items ? items.filter((m) => m.condition === key).length : null);

  return (
    <AdminLayout title="Upload & Manage Materials" searchPlaceholder="Search conditions, materials, PDFs...">
      <div className="mhub">
        <header className="mhub-hero">
          <img className="mhub-hero__art" src="/images/materials/mother.png" alt="" aria-hidden="true" />
          <div className="mhub-hero__text">
            <h2 className="mhub-hero__title">Teaching Materials</h2>
            <p className="mhub-hero__sub">Materials for every condition and every age group.</p>
            <p className="mhub-hero__sub mhub-hero__sub--2">Choose a condition, then the age group, then upload.</p>
          </div>
          <img className="mhub-hero__icon" src="/images/materials/heart.png" alt="" aria-hidden="true" />
        </header>

        <div className="mhub-cards">
          {MATERIAL_CONDITIONS.map((c) => (
            <Link key={c.key} className="mhub-card" style={{ background: c.color }} to={`/admin/materials/${c.key}`}>
              <img className="mhub-card__art" src={c.img} alt="" aria-hidden="true" />
              <h3 className="mhub-card__title">{c.label}</h3>
              <p className="mhub-card__desc">{c.line}</p>
              <span className="mhub-btn">
                Upload Material
                <ArrowRight size={17} aria-hidden="true" />
              </span>
              <span className="mhub-card__count">{countLabel(countFor(c.key))}</span>
            </Link>
          ))}
        </div>

        <footer className="mhub-foot">
          <h3>Right material, right age.</h3>
          <p>A material uploaded for one condition and one age group never shows under another.</p>
        </footer>
      </div>
    </AdminLayout>
  );
}
