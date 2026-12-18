import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import UploadCards from '../components/materials/UploadCards.jsx';
import MaterialsLibrary from '../components/materials/MaterialsLibrary.jsx';
import { materialsService } from '../api/materialsService.js';
import { findAgeGroup, findCondition } from '../data/materialsContent.js';
import '../components/materials/materials.css';
import '../components/materials/materials-hub.css';

// شاشة رفع المواد لحالة واحدة وفئة عمرية واحدة (/admin/materials/:condition/:bracket).
// نفس الشاشة اللي كانت موجودة، والفرق إن القائمة بقت مقصورة على الحالة والفئة اللي في الرابط.
export default function AdminMaterialsPage() {
  const { condition, bracket } = useParams();
  const c = findCondition(condition);
  const a = findAgeGroup(bracket);
  const [state, setState] = useState({ loading: true, error: '', items: [] });

  const load = useCallback(async () => {
    try {
      const items = await materialsService.list({ condition, ageGroup: bracket });
      setState({ loading: false, error: '', items });
    } catch (err) {
      setState({ loading: false, error: err.message, items: [] });
    }
  }, [condition, bracket]);

  useEffect(() => { load(); }, [load]);

  // لو الـ API لسه مش بيرجّع condition/ageGroup بنعرض اللي رجع زي ما هو بدل ما الشاشة تفضل فاضية
  const scoped = useMemo(() => {
    const tagged = state.items.filter((m) => m.condition || m.ageGroup);
    if (!tagged.length) return state.items;
    return tagged.filter((m) => m.condition === condition && m.ageGroup === bracket);
  }, [state.items, condition, bracket]);

  if (!c || !a) {
    return (
      <AdminLayout title="Upload & Manage Materials">
        <div className="mhub">
          <p className="mhub-note">This page does not exist. Go back to <Link to="/admin/materials">Teaching Materials</Link>.</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Upload & Manage Materials" searchPlaceholder="Search materials, PDFs, videos...">
      <div className="mhub" style={{ marginBottom: '1.1rem' }}>
        <nav className="mhub-crumbs" aria-label="Breadcrumb">
          <span className="mhub-crumbs__item"><Link to="/admin/materials">Teaching Materials</Link></span>
          <span className="mhub-crumbs__item"><ChevronRight size={15} className="mhub-crumbs__sep" aria-hidden="true" /><Link to={`/admin/materials/${c.key}`}>{c.label}</Link></span>
          <span className="mhub-crumbs__item"><ChevronRight size={15} className="mhub-crumbs__sep" aria-hidden="true" /><strong>{a.label}</strong></span>
        </nav>
      </div>

      <div className="mat">
        <header className="mat__head">
          <h2>Upload &amp; Manage Teaching Materials</h2>
          <p>Add, edit, and organize the materials for {c.label}, {a.label.toLowerCase()}.</p>
        </header>
        <UploadCards onAdded={load} condition={c.key} ageGroup={a.key} />
        <MaterialsLibrary items={scoped} loading={state.loading} error={state.error} onChanged={load} />
      </div>
    </AdminLayout>
  );
}
