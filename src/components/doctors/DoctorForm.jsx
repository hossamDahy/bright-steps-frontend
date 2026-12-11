import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import PhotoPicker from './PhotoPicker.jsx';

// فورم إضافة/تعديل دكتور. نفس الحقول اللي صفحة الدكتور في التطبيق بتحتاجها:
// الاسم، التخصص، المحافظة، العيادة وعنوانها، لينك الخريطة، التليفون، لينك الموقع،
// نبذة "About the Doctor"، التقييم، والمواعيد المتاحة.
const EMPTY = {
  fullName: '', photoUrl: '', specialtyId: '', governorateId: '',
  clinicName: '', clinicAddress: '', mapUrl: '', phone: '', websiteUrl: '',
  bio: '', rating: '', reviewsCount: '', isActive: true, slots: [],
};

const isUrl = (v) => /^https?:\/\/\S+\.\S+/i.test(v);

export default function DoctorForm({ doctor, governorates, specialties, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(doctor ?? {}),
    slots: (doctor?.slots ?? []).map((s) => ({ date: s.date, times: [...(s.times ?? [])] })),
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // ملف الصورة المختار من الجهاز: بيتحول لمعاينة (photoUrl) وبيتبعت للباك اند كملف
  const [photoFile, setPhotoFile] = useState(null);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const setSlot = (i, patch) => set({ slots: form.slots.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) });
  const addSlot = () => set({ slots: [...form.slots, { date: '', times: [] }] });
  const removeSlot = (i) => set({ slots: form.slots.filter((_, idx) => idx !== i) });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim()) return setError('Doctor name is required.');
    if (!form.specialtyId) return setError('Pick the specialty. It feeds the "Doctor Type" filter in the app.');
    if (!form.governorateId) return setError('Pick the governorate. It feeds the "Location" filter in the app.');
    if (form.websiteUrl.trim() && !isUrl(form.websiteUrl.trim())) return setError('Website link must start with http:// or https://');

    const payload = {
      ...form,
      fullName: form.fullName.trim(),
      websiteUrl: form.websiteUrl.trim(),
      specialtyId: Number(form.specialtyId),
      governorateId: Number(form.governorateId),
      rating: Number(form.rating) || 0,
      reviewsCount: Number(form.reviewsCount) || 0,
      slots: form.slots
        .filter((s) => s.date && s.times.length)
        .map((s) => ({ date: s.date, times: s.times })),
      photoFile, // بيتشال قبل ما البيانات تتبعت JSON، ومستخدم في رفع الصورة
    };

    setBusy(true);
    try { await onSave(payload); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="doc-modal" role="dialog" aria-modal="true" aria-label={doctor ? 'Edit doctor' : 'Add doctor'}>
      <button type="button" className="doc-modal__backdrop" aria-label="Close" onClick={onClose} />
      <form className="doc-modal__box" onSubmit={submit}>
        <header className="doc-modal__head">
          <h3>{doctor ? 'Edit doctor' : 'Add a doctor'}</h3>
          <button type="button" className="doc-modal__x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </header>

        <div className="doc-form">
          <label className="doc-field">
            <span>Doctor name *</span>
            <input type="text" value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} placeholder="Dr. Sarah Nabil" />
          </label>

          <div className="doc-field doc-field--wide">
            <span>Doctor photo</span>
            <PhotoPicker
              value={form.photoUrl}
              onChange={(photoUrl) => set({ photoUrl })}
              onFileChange={setPhotoFile}
            />
          </div>

          <label className="doc-field">
            <span>Specialty * (Doctor Type filter)</span>
            <select value={form.specialtyId} onChange={(e) => set({ specialtyId: e.target.value })}>
              <option value="">Select a specialty</option>
              {specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>

          <label className="doc-field">
            <span>Governorate * (Location filter)</span>
            <select value={form.governorateId} onChange={(e) => set({ governorateId: e.target.value })}>
              <option value="">Select a governorate</option>
              {governorates.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>

          <label className="doc-field">
            <span>Clinic name</span>
            <input type="text" value={form.clinicName} onChange={(e) => set({ clinicName: e.target.value })} placeholder="Dr. Sarah Nabil Clinic" />
          </label>

          <label className="doc-field">
            <span>Clinic address</span>
            <input type="text" value={form.clinicAddress} onChange={(e) => set({ clinicAddress: e.target.value })} placeholder="Smouha, Alexandria, Egypt" />
          </label>

          <label className="doc-field">
            <span>Map link ("View on Map")</span>
            <input type="url" value={form.mapUrl} onChange={(e) => set({ mapUrl: e.target.value })} placeholder="https://maps.google.com/?q=..." />
          </label>

          <label className="doc-field">
            <span>Phone ("Direct Call")</span>
            <input type="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+20 100 000 0000" />
          </label>

          <label className="doc-field">
            <span>Website link</span>
            <input type="url" value={form.websiteUrl} onChange={(e) => set({ websiteUrl: e.target.value })} placeholder="https://doctor-clinic.com" />
          </label>

          <label className="doc-field doc-field--row">
            <span>Rating</span>
            <div className="doc-inline">
              <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => set({ rating: e.target.value })} placeholder="4.9" />
              <input type="number" min="0" value={form.reviewsCount} onChange={(e) => set({ reviewsCount: e.target.value })} placeholder="120" />
              <small>rating / reviews</small>
            </div>
          </label>

          <label className="doc-field doc-field--wide">
            <span>About the Doctor</span>
            <textarea rows={3} value={form.bio} onChange={(e) => set({ bio: e.target.value })} placeholder="Short bio shown on the doctor page in the app." />
          </label>

          <div className="doc-field doc-field--wide">
            <span>Available appointments</span>
            {form.slots.map((slot, i) => (
              <div className="doc-slot" key={i}>
                <input type="date" value={slot.date} onChange={(e) => setSlot(i, { date: e.target.value })} aria-label="Slot date" />
                <input
                  type="text"
                  value={slot.times.join(', ')}
                  onChange={(e) => setSlot(i, { times: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                  placeholder="9:00 AM, 10:30 AM"
                  aria-label="Slot times"
                />
                <button type="button" className="doc-slot__del" onClick={() => removeSlot(i)} aria-label="Remove day"><Trash2 size={16} /></button>
              </div>
            ))}
            <button type="button" className="doc-slot__add" onClick={addSlot}><Plus size={16} aria-hidden="true" /> Add day</button>
          </div>

          <label className="doc-check doc-field--wide">
            <input type="checkbox" checked={form.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            <span>Visible in the app (unchecked hides the doctor from the list)</span>
          </label>
        </div>

        {error && <p role="alert" className="doc-msg doc-msg--err">{error}</p>}

        <footer className="doc-modal__foot">
          <button type="button" className="doc-btn doc-btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="doc-btn" disabled={busy}>{busy ? 'Saving...' : (doctor ? 'Save changes' : 'Add doctor')}</button>
        </footer>
      </form>
    </div>
  );
}
