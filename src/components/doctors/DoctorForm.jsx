import { useState } from 'react';
import { Info, X } from 'lucide-react';

// فورم إضافة/تعديل دكتور — الحقول دي هي بالظبط اللي الـ API بيقبلها:
// CreateDoctorDto: fullName*, email*, password*, govId*, specialtyId*, phone, licenseNumber,
//                  clinicAddress, website, photoUrl, bio, yearsExperience, consultationFee,
//                  latitude, longitude, isActive
// UpdateDoctorDto: نفس الحقول من غير password.
// الـ API مفيهوش clinicName ولا mapUrl ولا مواعيد متاحة ولا endpoint لرفع صورة،
// فالحقول دي اتشالت من الفورم بدل ما تتبعت وتضيع من غير ما حد يعرف.
const EMPTY = {
  fullName: '', email: '', password: '', specialtyId: '', govId: '',
  phone: '', licenseNumber: '', clinicAddress: '', website: '', photoUrl: '',
  bio: '', yearsExperience: '', consultationFee: '', latitude: '', longitude: '',
  isActive: true,
};

const isUrl = (v) => /^https?:\/\/\S+\.\S+/i.test(v);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function DoctorForm({ doctor, governorates, specialties, onClose, onSave }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(doctor ?? {}) }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const isEdit = Boolean(doctor);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim()) return setError('Doctor name is required.');
    if (!isEmail(form.email.trim())) return setError("Email is required by the API (it is also the doctor's login).");
    if (!isEdit && !form.password.trim()) return setError('Password is required when adding a doctor — the API creates a login for them.');
    if (!form.specialtyId) return setError('Pick the specialty. It feeds the "Doctor Type" filter in the app.');
    if (!form.govId) return setError('Pick the governorate. It feeds the "Location" filter in the app.');
    if (form.website.trim() && !isUrl(form.website.trim())) return setError('Website link must start with http:// or https://');
    if (form.photoUrl.trim() && !isUrl(form.photoUrl.trim())) return setError('Photo link must be a full URL (http://...).');

    setBusy(true);
    try { await onSave({ ...form }); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="doc-modal" role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit doctor' : 'Add doctor'}>
      <button type="button" className="doc-modal__backdrop" aria-label="Close" onClick={onClose} />
      <form className="doc-modal__box" onSubmit={submit}>
        <header className="doc-modal__head">
          <h3>{isEdit ? 'Edit doctor' : 'Add a doctor'}</h3>
          <button type="button" className="doc-modal__x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </header>

        <div className="doc-form">
          <label className="doc-field">
            <span>Doctor name *</span>
            <input type="text" value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} placeholder="Dr. Sarah Nabil" />
          </label>

          <label className="doc-field">
            <span>Email * (their login)</span>
            <input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="doctor@clinic.com" autoComplete="off" />
          </label>

          {!isEdit && (
            <label className="doc-field">
              <span>Password * (their login)</span>
              <input type="text" value={form.password} onChange={(e) => set({ password: e.target.value })} placeholder="A starting password" autoComplete="new-password" />
            </label>
          )}

          <label className="doc-field">
            <span>Specialty * (Doctor Type filter)</span>
            <select value={form.specialtyId} onChange={(e) => set({ specialtyId: e.target.value })}>
              <option value="">Select a specialty</option>
              {specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>

          <label className="doc-field">
            <span>Governorate * (Location filter)</span>
            <select value={form.govId} onChange={(e) => set({ govId: e.target.value })}>
              <option value="">Select a governorate</option>
              {governorates.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>

          <label className="doc-field">
            <span>Phone ("Direct Call")</span>
            <input type="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+20 100 000 0000" />
          </label>

          <label className="doc-field">
            <span>License number</span>
            <input type="text" value={form.licenseNumber} onChange={(e) => set({ licenseNumber: e.target.value })} placeholder="EG-SLP-2210" />
          </label>

          <label className="doc-field doc-field--wide">
            <span>Clinic address</span>
            <input type="text" value={form.clinicAddress} onChange={(e) => set({ clinicAddress: e.target.value })} placeholder="Smouha, Alexandria, Egypt" />
          </label>

          <label className="doc-field">
            <span>Website link</span>
            <input type="url" value={form.website} onChange={(e) => set({ website: e.target.value })} placeholder="https://doctor-clinic.com" />
          </label>

          <label className="doc-field">
            <span>Photo link</span>
            <input type="url" value={form.photoUrl} onChange={(e) => set({ photoUrl: e.target.value })} placeholder="https://.../doctor.jpg" />
          </label>

          <label className="doc-field">
            <span>Years of experience</span>
            <input type="number" min="0" value={form.yearsExperience} onChange={(e) => set({ yearsExperience: e.target.value })} placeholder="8" />
          </label>

          <label className="doc-field">
            <span>Consultation fee</span>
            <input type="number" min="0" step="1" value={form.consultationFee} onChange={(e) => set({ consultationFee: e.target.value })} placeholder="250" />
          </label>

          <label className="doc-field">
            <span>Latitude (map pin)</span>
            <input type="number" step="any" value={form.latitude} onChange={(e) => set({ latitude: e.target.value })} placeholder="31.2156" />
          </label>

          <label className="doc-field">
            <span>Longitude (map pin)</span>
            <input type="number" step="any" value={form.longitude} onChange={(e) => set({ longitude: e.target.value })} placeholder="29.9553" />
          </label>

          <label className="doc-field doc-field--wide">
            <span>About the Doctor</span>
            <textarea rows={3} value={form.bio} onChange={(e) => set({ bio: e.target.value })} placeholder="Short bio shown on the doctor page in the app." />
          </label>

          <label className="doc-check doc-field--wide">
            <input type="checkbox" checked={form.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            <span>Visible in the app (unchecked hides the doctor from the list)</span>
          </label>

          <p className="doc-note doc-field--wide">
            <Info size={16} aria-hidden="true" />
            <span>
              Not stored by the API yet, so they are not in this form: clinic name, a separate map link (the pin is
              built from latitude/longitude), available appointment days, and doctor photo upload (only a photo link
              is accepted).
            </span>
          </p>
        </div>

        {error && <p role="alert" className="doc-msg doc-msg--err">{error}</p>}

        <footer className="doc-modal__foot">
          <button type="button" className="doc-btn doc-btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="doc-btn" disabled={busy}>{busy ? 'Saving...' : (isEdit ? 'Save changes' : 'Add doctor')}</button>
        </footer>
      </form>
    </div>
  );
}
