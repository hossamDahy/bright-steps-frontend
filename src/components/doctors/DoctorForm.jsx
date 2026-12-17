import { useState } from 'react';
import { Info, MapPin, X } from 'lucide-react';
import PhotoPicker from './PhotoPicker.jsx';
import DoctorLocationMap from './DoctorLocationMap.jsx';

// فورم إضافة/تعديل دكتور — الحقول دي هي اللي الـ API بيقبلها:
// CreateDoctorDto: fullName*, email*, password*, govId*, specialtyId*, phone, licenseNumber,
//                  clinicAddress, website, photoUrl, bio, yearsExperience, consultationFee,
//                  latitude, longitude, isActive
// UpdateDoctorDto: نفس الحقول من غير password.
// لينك اللوكيشن (mapUrl) وصورة الدكتور رجعوا هنا. الصورة بتترفع بالـ endpoint
// POST /api/Doctors/{id}/photo (multipart، حقل file) وبترجع photoUrl،
// ولينك اللوكيشن بيتبعت بالاسم اللي الـ API بيستخدمه (locationField).
const EMPTY = {
  fullName: '', email: '', password: '', specialtyId: '', govId: '',
  phone: '', licenseNumber: '', clinicAddress: '', website: '', photoUrl: '', locationLink: '',
  bio: '', yearsExperience: '', consultationFee: '', latitude: '', longitude: '',
  rating: '', reviewsCount: '',
  isActive: true,
};

const isUrl = (v) => /^https?:\/\/\S+\.\S+/i.test(v);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function DoctorForm({ doctor, governorates, specialties, locationField, warning, onClose, onSave }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(doctor ?? {}) }));
  const [photoFile, setPhotoFile] = useState(null);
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
    if (form.locationLink.trim() && !isUrl(form.locationLink.trim())) {
      return setError('Location link must be a full URL, like https://maps.google.com/?q=30.05,31.36');
    }
    if (form.rating !== '' && (Number.isNaN(Number(form.rating)) || Number(form.rating) < 0 || Number(form.rating) > 5)) {
      return setError('Rating must be a number from 0 to 5.');
    }
    if (form.reviewsCount !== '' && (Number.isNaN(Number(form.reviewsCount)) || Number(form.reviewsCount) < 0)) {
      return setError('Reviews count must be 0 or more.');
    }
    if (form.locationLink.trim() && !locationField) {
      return setError('The API does not return a location-link field yet, so this link cannot be saved. Clear it to save the rest, or add the column first (the map pin below still works).');
    }

    setBusy(true);
    try {
      await onSave({ ...form }, { file: photoFile });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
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
          {warning && (
            <p className="doc-msg doc-msg--warn doc-field--wide" role="alert">{warning}</p>
          )}

          {isEdit && (
            <section className="doc-readonly doc-field--wide" aria-label="Read-only values from the database">
              <span className="doc-readonly__title">Read-only: saved by the database, not edited here</span>
              <div className="doc-readonly__grid">
                <div><small>Doctor ID</small><strong>{doctor.id ?? '—'}</strong></div>
              </div>
              <small className="doc-field__hint">
                CreatedAt and UpdatedAt exist in dbo.Doctors but the API does not return them, so there is nothing to
                show for those two.
              </small>
            </section>
          )}

          <div className="doc-field doc-field--wide">
            <span>Doctor photo</span>
            <PhotoPicker
              value={form.photoUrl}
              onChange={(photoUrl) => set({ photoUrl })}
              onFileChange={setPhotoFile}
            />
          </div>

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

          <label className="doc-field doc-field--wide">
            <span><MapPin size={14} aria-hidden="true" /> Location link (map)</span>
            <input
              type="url"
              value={form.locationLink}
              onChange={(e) => set({ locationLink: e.target.value })}
              placeholder="https://maps.google.com/?q=31.2156,29.9553"
            />
            <small className="doc-field__hint">
              {locationField
                ? `Saved as "${locationField}" — the field name the API itself returns. The app opens it as the doctor's location.`
                : 'The API does not return a location-link field yet, so this link cannot be saved. The map pin below still works.'}
            </small>
          </label>

          <label className="doc-field">
            <span>Website link</span>
            <input type="url" value={form.website} onChange={(e) => set({ website: e.target.value })} placeholder="https://doctor-clinic.com" />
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
            <span>Rating (0 to 5)</span>
            <input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => set({ rating: e.target.value })} placeholder="4.8" />
            <small className="doc-field__hint">dbo.Doctors.Rating. Sent as rating on create and update.</small>
          </label>

          <label className="doc-field">
            <span>Reviews count</span>
            <input type="number" min="0" step="1" value={form.reviewsCount} onChange={(e) => set({ reviewsCount: e.target.value })} placeholder="96" />
            <small className="doc-field__hint">dbo.Doctors.ReviewsCount. Sent as reviewsCount on create and update.</small>
          </label>

          <label className="doc-field">
            <span>Latitude (map pin)</span>
            <input type="number" step="any" value={form.latitude} onChange={(e) => set({ latitude: e.target.value })} placeholder="31.2156" />
          </label>

          <label className="doc-field">
            <span>Longitude (map pin)</span>
            <input type="number" step="any" value={form.longitude} onChange={(e) => set({ longitude: e.target.value })} placeholder="29.9553" />
          </label>

          {/* خريطة اختيار الموقع: بتكتب في خانتين Latitude و Longitude اللي فوق */}
          <div className="doc-field doc-field--wide">
            <span>Clinic location on the map</span>
            <DoctorLocationMap
              latitude={form.latitude}
              longitude={form.longitude}
              onChange={({ latitude, longitude }) => set({ latitude, longitude })}
            />
          </div>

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
              Still not stored by the API, so they are not in this form: clinic name and available appointment days.
              Rating and Reviews count are editable above; if the server drops them on save, the form says so and
              they need adding to the doctor DTOs.
              The photo file is uploaded to POST /api/Doctors/{'{id}'}/photo (field "file", returns photoUrl); if that
              endpoint is missing you get the reason here and can paste an image link instead.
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
