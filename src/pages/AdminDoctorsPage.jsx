import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Star, Stethoscope, Users } from 'lucide-react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import DoctorsFilters from '../components/doctors/DoctorsFilters.jsx';
import DoctorsTable from '../components/doctors/DoctorsTable.jsx';
import DoctorForm from '../components/doctors/DoctorForm.jsx';
import DoctorPreview from '../components/doctors/DoctorPreview.jsx';
import DoctorAppointments from '../components/doctors/DoctorAppointments.jsx';
import DoctorSlots from '../components/doctors/DoctorSlots.jsx';
import { doctorsService, getLocationField } from '../api/doctorsService.js';
import { ApiError } from '../api/client.js';
import '../components/doctors/doctors.css';

// شاشة "Doctors & Appointments" (للأدمن فقط).
// الهدف: كل اللي بيتحفظ هنا هو بالظبط اللي صفحة الدكتور في التطبيق بتعرضه،
// والمحافظة والتخصص هما نفس اللي فلاتر التطبيق (Doctor Type / Location) بتقرا منهم.
export default function AdminDoctorsPage() {
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [lookups, setLookups] = useState({ governorates: [], specialties: [] });
  const [filters, setFilters] = useState({ search: '', govId: '', specialtyId: '' });
  const [editing, setEditing] = useState(null); // { doctor } للتعديل، أو { doctor: null } للإضافة
  const [preview, setPreview] = useState(null);
  const [appointments, setAppointments] = useState(null); // الدكتور اللي مواعيده مفتوحة
  const [slotsFor, setSlotsFor] = useState(null); // الدكتور اللي مواعيده المتاحة مفتوحة
  const [msg, setMsg] = useState({ text: '', kind: 'ok' });
  const [locationField, setLocationField] = useState(getLocationField());
  // الريكورد الكامل من GET /api/Doctors/{id}، وصف الجدول اللي النافذة اتفتحت بيه.
  // بنحتاج الاتنين لأن الـ PUT كامل: أي حقل مش في صف الجدول لازم ييجي من الريكورد.
  const detail = useRef({ id: null, promise: null, data: null });
  const rowDoctor = useRef(null);

  const load = useCallback(async () => {
    try {
      const items = await doctorsService.list();
      setState({ loading: false, error: '', items });
      setLocationField(getLocationField()); // الاسم بيظهر بعد أول رد من الـ API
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

  // الـ API بيرجّع specialtyId/govId بس (من غير اسم)، فبنكمّل الاسم من لستات الفلاتر
  const named = useMemo(() => state.items.map((d) => ({
    ...d,
    specialty: lookups.specialties.find((s) => Number(s.id) === Number(d.specialtyId))?.name || '',
    governorate: lookups.governorates.find((g) => Number(g.id) === Number(d.govId))?.name || '',
  })), [state.items, lookups]);

  // الفلترة على العميل: عشان الإحصائيات فوق تفضل على كل الأطباء مش على نتيجة الفلتر بس
  const items = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return named.filter((d) => {
      const haystack = `${d.fullName ?? ''} ${d.clinicAddress ?? ''}`.toLowerCase();
      const sameGov = !filters.govId || Number(d.govId) === Number(filters.govId);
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
      governorates: new Set(all.map((d) => d.govId).filter(Boolean)).size,
      avg: ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '0.0',
    };
  }, [named]);

  // الحفظ: البيانات الأول، وبعدها الصورة (لأنها محتاجة الـ id)، وبعدها نتأكد من اللي اتحفظ فعلاً.
  const save = async (payload, { file } = {}) => {
    setMsg({ text: '', kind: 'ok' });
    const isEdit = Boolean(editing?.doctor);
    const notes = [];
    let photoFailed = '';

    // الـ PUT كامل، فأي حقل نبعته فاضي بيمسح اللي متخزن. الحقول اللي مش في صف الجدول
    // بتتجيب من الريكورد الكامل قبل الإرسال؛ ولو مش قادرين نجيبه بنوقف بدل ما نمسح.
    if (isEdit) payload = fillFromRecord(payload, await fullRecord(editing.doctor.id));

    const saved = isEdit
      ? await doctorsService.update(editing.doctor.id, payload)
      : await doctorsService.create(payload);

    let doctor = saved;
    let finalPhotoUrl = payload.photoUrl;
    if (file && saved?.id) {
      try {
        const photoUrl = await doctorsService.uploadPhoto(saved.id, file);
        // نخزّن اللينك الراجع في صف الدكتور كمان، مش بس في ملف الصورة
        finalPhotoUrl = photoUrl;
        doctor = await doctorsService.update(saved.id, { ...payload, photoUrl });
      } catch (err) {
        photoFailed = err.message;
      }
    } else if (file && !saved?.id) {
      photoFailed = 'The API did not return the new doctor id, so the photo could not be attached. Add the photo from Edit.';
    }

    setEditing(null);
    await load();

    // تحقق من اللي رجع من السيرفر: الحقل اللي اتبعت مايضيعش بالسكوت
    let check = null;
    if (doctor?.id) {
      try {
        check = await doctorsService.verify(doctor.id, {
          locationLink: payload.locationLink,
          photoUrl: finalPhotoUrl,
        });
        if (check.locationLink === 'saved') notes.push('location link saved');
        if (check.locationLink === 'lost') notes.push('LOCATION LINK NOT SAVED (the API dropped it)');
        if (check.locationLink === 'unsupported') notes.push('no location-link field in the API, so no link was sent');
        if (check.photoUrl === 'saved') notes.push('photo saved');
        if (check.photoUrl === 'lost') notes.push('PHOTO NOT SAVED (the API returned no photoUrl)');
      } catch {
        notes.push('could not re-read the doctor to confirm (check the API connection)');
      }
    }

    const head = isEdit ? 'Doctor updated.' : 'Doctor added. It now shows in the app list and in both filters.';
    const tail = notes.length ? ` ${notes.join(' · ')}.` : '';
    setMsg({
      text: photoFailed ? `${head} Photo not uploaded: ${photoFailed}${tail}` : `${head}${tail}`,
      kind: photoFailed || notes.some((n) => n.includes('NOT ')) ? 'warn' : 'ok',
    });
  };

  // التعديل بيقرا الدكتور من GET /api/Doctors/{id} علشان الصورة واللينكات تيجي من رد الـ API نفسه.
  // النافذة بتفتح فورًا ببيانات الصف اللي في الجدول، والقراءة بتحصل بعد كده في الخلفية
  // وتحدّث اللي في النافذة لو رجعت. قبل كده كانت بتستنى الرد الأول، فلو السيرفر مش بيرد
  // النافذة كانت تقعد مستنية لحد ما الطلب يفشل (20 ثانية) وتبان كأنها معلّقة.
  const loadFull = (id) => {
    const promise = doctorsService.get(id).then((full) => {
      setLocationField(getLocationField());
      if (detail.current.id === id) detail.current.data = full;
      setEditing((cur) => (cur && cur.doctor && cur.doctor.id === id ? { ...cur, doctor: { ...cur.doctor, ...full } } : cur));
      return full;
    });
    promise.catch(() => {
      // النافذة فاتحة ببيانات الصف؛ بنسجّل إن المحاولة فشلت علشان الحفظ يعيد المحاولة
      // بدل ما يستنى محاولة فاشلة تانية.
      if (detail.current.id === id) detail.current.failed = true;
    });
    detail.current = { id, promise, data: null, failed: false };
    return promise;
  };

  const openEdit = (doctor) => {
    rowDoctor.current = doctor;
    setLocationField(getLocationField());
    setEditing({ doctor });
    loadFull(doctor.id);
  };

  // الريكورد الكامل: لو وصل بنرجّعه، لو لسه في السكة بنستناه، ولو المحاولة اللي فاتت فشلت
  // بنعمل محاولة جديدة (كل ضغطة حفظ = محاولة واحدة، مش اتنين ورا بعض).
  const fullRecord = async (id) => {
    const d = detail.current;
    if (d.id === id && d.data) return d.data;
    const attempt = d.id === id && d.promise && !d.failed ? d.promise : loadFull(id);
    try {
      return await attempt;
    } catch {
      throw new ApiError(
        "Could not load this doctor's saved record from the server, so saving now could erase fields the list does not show (photo, bio, map coordinates). Nothing was saved — check the connection and press Save again.",
        0,
      );
    }
  };

  // بنكمّل بس الحقول اللي صف الجدول ما كانش فيهاش والمستخدم سابها فاضية،
  // فمش بنلمس أي حاجة المستخدم كتبها ولا حاجة كان الصف جايبها.
  const fillFromRecord = (values, full) => {
    const row = rowDoctor.current ?? {};
    const out = { ...values };
    Object.keys(full ?? {}).forEach((k) => {
      const rowHad = row[k] !== undefined && row[k] !== null && row[k] !== '';
      const blank = out[k] === undefined || out[k] === null || out[k] === '';
      if (!rowHad && blank) out[k] = full[k];
    });
    return out;
  };

  const remove = async (doctor) => {
    if (!window.confirm(`Delete "${doctor.fullName}"? The app will stop showing this doctor.`)) return;
    setMsg({ text: '', kind: 'ok' });
    try {
      await doctorsService.remove(doctor.id);
      await load();
      setMsg({ text: 'Doctor deleted.', kind: 'ok' });
    } catch (err) {
      setMsg({ text: err.message, kind: 'err' });
    }
  };

  return (
    <AdminLayout title="Doctors & Appointments" searchPlaceholder="Search doctors, clinics, specialties...">
      <div className="doc">
        <header className="doc__head">
          <h2>Manage Doctors</h2>
          <p>Add doctors with the fields the API stores: name, login email, photo, specialty, governorate, phone, clinic address, location link, website, bio, experience, fee and map pin.</p>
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

        {msg.text && <p className={`doc-msg doc-msg--${msg.kind}`}>{msg.text}</p>}

        <DoctorsTable
          items={items}
          loading={state.loading}
          error={state.error}
          onPreview={setPreview}
          onEdit={openEdit}
          onDelete={remove}
          onAppointments={setAppointments}
          onSlots={setSlotsFor}
        />
      </div>

      {editing && (
        <DoctorForm
          doctor={editing.doctor}
          governorates={lookups.governorates}
          specialties={lookups.specialties}
          locationField={locationField}
          warning={editing.warning}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}

      {slotsFor && (
        <DoctorSlots
          doctor={slotsFor}
          onClose={() => setSlotsFor(null)}
        />
      )}

      {appointments && (
        <DoctorAppointments
          doctor={appointments}
          onClose={() => setAppointments(null)}
        />
      )}

      {preview && (
        <DoctorPreview
          doctor={preview}
          onClose={() => setPreview(null)}
          onEdit={(doctor) => { setPreview(null); openEdit(doctor); }}
        />
      )}
    </AdminLayout>
  );
}
