import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import UploadCards from '../components/materials/UploadCards.jsx';
import MaterialsLibrary from '../components/materials/MaterialsLibrary.jsx';
import { materialsService } from '../api/materialsService.js';
import '../components/materials/materials.css';

// شاشة "Upload & Manage Materials" (للأدمن فقط): الكروت التلاتة فوق للإضافة، والمكتبة تحتها للعرض والتعديل والحذف.
// بعد أي إضافة/تعديل/حذف بنعيد تحميل القائمة من السيرفر، فاللي بيظهر هو اللي فعلاً في الداتا بيز.
export default function AdminMaterialsPage() {
  const [state, setState] = useState({ loading: true, error: '', items: [] });

  const load = useCallback(async () => {
    try {
      const items = await materialsService.list();
      setState({ loading: false, error: '', items });
    } catch (err) {
      setState({ loading: false, error: err.message, items: [] });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <AdminLayout title="Upload & Manage Materials" searchPlaceholder="Search materials, PDFs, videos...">
      <div className="mat">
        <header className="mat__head">
          <h2>Upload &amp; Manage Teaching Materials</h2>
          <p>Add, edit, and organize educational resources for parents and educators</p>
        </header>
        <UploadCards onAdded={load} />
        <MaterialsLibrary items={state.items} loading={state.loading} error={state.error} onChanged={load} />
      </div>
    </AdminLayout>
  );
}
