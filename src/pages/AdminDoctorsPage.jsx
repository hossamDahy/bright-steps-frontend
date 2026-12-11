import { useCallback, useEffect, useMemo, useState } from 'react';
import { MapPin, Star, Stethoscope, Users } from 'lucide-react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import DoctorsFilters from '../components/doctors/DoctorsFilters.jsx';
import DoctorsTable from '../components/doctors/DoctorsTable.jsx';
import DoctorForm from '../components/doctors/DoctorForm.jsx';
import DoctorPreview from '../components/doctors/DoctorPreview.jsx';
import { doctorsService } from '../api/doctorsService.js';
import '../components/doctors/doctors.css';

// شاشة "Doctors & Appointments" (للأدمن فقط).
// الهدف: كل اللي بيتحفظ هنا هو بالظبط اللي صفحة الدكتور في التطبيق بتعرضه،
// والمحافظة والتخصص هما نفس اللي فلاتر التطبيق (Doctor Type / Location) بتقرا منهم.
export default function AdminDoctorsPage() {
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [lookups, setLookups] = useState({ governorates: [], specialties: [] });
  const [filters, setFilters] = useState({ search: '', governorateId: '', specialtyId: '' });
  const [editing, setEditing] = useState(null); // { doctor } للتعديل، أو { doctor: null } للإضافة
  const [preview, setPreview] = useState(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const items = await doctorsService.list();
      setState({ loading: false, error: '', items });
    } catch (err) {
      setState({ loading: false, error: err.message, items: [] });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    let alive = true;
    doctorsService.lookups()
      .then((res) => { if (alive) setLookups(res); })
      .catch(() => { /* الفلاتر تفضل فاضية لو اللستات ما جاتش */ });
    return () => { alive = false; };
  }, []);

  // بعض الـ API بيرجّع specialtyId/governorateId من غير الاسم، فبنكمّل الاسم من لستات الفلاتر
  const named = useMemo(() => state.items.map((d) => ({
    ...d,
    specialty: d.specialty || lookups.specialties.find((s) => Number(s.id) === Number(d.specialtyId))?.name || '',
    governorate: d.governorate || lookups.governorates.find((g) => Number(g.id) === Number(d.governorateId))?.name || '',
  })), [state.items, lookups]);

  // الفلترة على العميل: عشان الإحصائيات فوق تفضل على كل الأطباء مش على نتيجة الفلتر بس
  const items = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return named.filter((d) => {
      const haystack = `${d.fullName ?? ''} ${d.clinicName ?? ''}`.toLowerCase();
      const sameGov = !filters.governorateId || Number(d.governorateId) === Number(filters.governorateId);
      const sameSpec = !filters.specialtyId || Number(d.specialtyId) === Number(filters.specialtyId);
      return (!q || haystack.includes(q)) && sameGov && sameSpec;
    });
  }, [named, filters]);

  const stats = useMemo(() => {
    const all = named;
    const ratings = all.map((d) => Number(d.rating) || 0).filter((r) => r > 0);
    return {
      total: all.length,
      active: all.filter((d) => d.isActive).length,
      governorates: new Set(all.map((d) => d.governorateId).filter(Boolean)).size,
      avg: ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '0.0',
    };
  }, [named]);

  const save = async (payload) => {
    setMsg('');
    const isEdit = Boolean(editing?.doctor);
    const { photoFile, ...data } = payload; // الملف بيمشي لوحده multipart، مش جوه الـ JSON
    if (isEdit) await doctorsService.update(editing.doctor.id, data, photoFile);
    else await doctorsService.create(data, photoFile);
    setEditing(null);
    await load();
    setMsg(isEdit ? 'Doctor updated.' : 'Doctor added. It now shows in the app list and in both filters.');
  };

  const remove = async (doctor) => {
    if (!window.confirm(`Delete "${doctor.fullName}"? The app will stop showing this doctor.`)) return;
    setMsg('');
    try {
      await doctorsService.remove(doctor.id);
      await load();
      setMsg('Doctor deleted.');
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <AdminLayout title="Doctors & Appointments" searchPlaceholder="Search doctors, clinics, specialties...">
      <div className="doc">
        <header className="doc__head">
          <h2>Manage Doctors</h2>
          <p>Add doctors, their clinic, website link and available appointments. Everything here is what the app shows on the doctor page.</p>
        </header>

        <div className="doc-stats">
          <article className="doc-stat">
            <span className="doc-stat__icon doc-stat__icon--navy"><Stethoscope size={22} aria-hidden="true" /></span>
            <div><strong>{stats.total}</strong><span>Doctors</span></div>
          </article>
          <article className="doc-stat">
            <span className="doc-stat__icon doc-stat__icon--teal"><Users size={22} aria-hidden="true" /></span>
            <div><strong>{stats.active}</strong><span>Visible in app</span></div>
          </article>
          <article className="doc-stat">
            <span className="doc-stat__icon doc-stat__icon--yellow"><MapPin size={22} aria-hidden="true" /></span>
            <div><strong>{stats.governorates}</strong><span>Governorates</span></div>
          </article>
          <article className="doc-stat">
            <span className="doc-stat__icon doc-stat__icon--rating"><Star size={22} aria-hidden="true" /></span>
            <div><strong>{stats.avg}</strong><span>Average rating</span></div>
          </article>
        </div>

        <DoctorsFilters
          value={filters}
          onChange={setFilters}
          governorates={lookups.governorates}
          specialties={lookups.specialties}
          total={state.items.length}
          shown={items.length}
          onAdd={() => setEditing({ doctor: null })}
        />

        {msg && <p className="doc-msg doc-msg--ok">{msg}</p>}

        <DoctorsTable
          items={items}
          loading={state.loading}
          error={state.error}
          onPreview={setPreview}
          onEdit={(doctor) => setEditing({ doctor })}
          onDelete={remove}
        />
      </div>

      {editing && (
        <DoctorForm
          doctor={editing.doctor}
          governorates={lookups.governorates}
          specialties={lookups.specialties}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}

      {preview && (
        <DoctorPreview
          doctor={preview}
          onClose={() => setPreview(null)}
          onEdit={(doctor) => { setPreview(null); setEditing({ doctor }); }}
        />
      )}
    </AdminLayout>
  );
}
