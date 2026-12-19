import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, HeartPulse, User } from 'lucide-react';
import AvatarPicker from './AvatarPicker.jsx';
import { avatarSrc } from './avatars.js';
import { MATERIAL_CONDITIONS } from '../../data/materialsContent.js';

// شاشة "إضافة طفل" — بنفس حقول جدول Children وبنفس شكل شاشة ملف الطفل:
// الاسم، تاريخ الميلاد، النوع، الحالة، وصورة الحساب. الـ ParentId مش هنا (بيتحدد من الحساب).
const CONDITION_LABELS = MATERIAL_CONDITIONS.map((c) => c.label);

// السن بالسنين من تاريخ الميلاد (نفس حساب صفحة الملف)
function ageFrom(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
  return age >= 0 ? age : null;
}

export default function AddChildForm({ saving, error, onCancel, onSubmit }) {
  const [form, setForm] = useState({ name: '', gender: '', birthDate: '', conditionType: '', avatarId: 3 });
  const [touched, setTouched] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const age = useMemo(() => ageFrom(form.birthDate), [form.birthDate]);

  const missing = [];
  if (!form.name.trim()) missing.push('the child name');
  if (!form.birthDate) missing.push('the birth date');
  if (!form.conditionType) missing.push('the condition');

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (missing.length || saving) return;
    onSubmit({
      name: form.name.trim(),
      gender: form.gender,
      birthDate: form.birthDate,
      conditionType: form.conditionType,
      avatarId: String(form.avatarId),
    });
  };

  return (
    <form className="cp__addform" onSubmit={submit} noValidate>
      <div className="cp__formhead">
        <h2 className="cp__formtitle">Add your child</h2>
        <p className="cp__formsub">
          The name, birth date and condition are what the home page uses to show your child's materials.
        </p>
      </div>

      <section className="cp__card" aria-label="New child details">
        <div className="cp__identity">
          <div className="cp__avatar">
            <img src={avatarSrc(form.avatarId)} alt="Selected account picture" />
          </div>
          <div>
            <h3 className="cp__name">{form.name.trim() || 'New child'}</h3>
            <p className="cp__meta">
              {age !== null ? `${age} years old` : 'Birth date not set'}
              {form.gender ? ` · ${form.gender}` : ''}
            </p>
          </div>
        </div>

        <div className="cp__fields">
          <label className="cp-field">
            <span className="cp-field__icon cp-field__icon--name" aria-hidden="true"><User size={20} /></span>
            <span className="cp-field__label">Full name</span>
            <input
              className="cp-field__control"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Child full name"
              autoComplete="off"
            />
          </label>

          <label className="cp-field">
            <span className="cp-field__icon cp-field__icon--date" aria-hidden="true"><Calendar size={20} /></span>
            <span className="cp-field__label">Birth date</span>
            <div className="cp-field__control cp-field__datebox">
              <input
                type="date"
                value={form.birthDate}
                onChange={(e) => set({ birthDate: e.target.value })}
                aria-label="Birth date"
              />
              <span className="cp-field__age">{age !== null ? `${age} years old` : 'Age is calculated from the birth date'}</span>
            </div>
          </label>

          <label className="cp-field">
            <span className="cp-field__icon cp-field__icon--gender" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="9" cy="15" r="5" />
                <path d="M13 11l6-6M14 5h5v5" />
              </svg>
            </span>
            <span className="cp-field__label">Gender</span>
            <select
              className="cp-field__control"
              value={form.gender}
              onChange={(e) => set({ gender: e.target.value })}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </label>

          <label className="cp-field">
            <span className="cp-field__icon cp-field__icon--condition" aria-hidden="true"><HeartPulse size={20} /></span>
            <span className="cp-field__label">Condition</span>
            <select
              className="cp-field__control"
              value={form.conditionType}
              onChange={(e) => set({ conditionType: e.target.value })}
            >
              <option value="">Select a condition</option>
              {CONDITION_LABELS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="cp__card cp__card--picker" aria-label="Account picture">
        <div className="cp-picker__head">
          <h3 className="cp-picker__title">Choose Your account picture</h3>
        </div>
        <AvatarPicker value={form.avatarId} onChange={(avatarId) => set({ avatarId })} />
        <p className="cp-picker__hint">The selected picture is saved as AvatarId #{form.avatarId} and shows in the app.</p>
      </section>

      <div className="cp__addfoot">
        <button type="submit" className="cp__continue" disabled={saving}>
          {saving ? 'Adding...' : 'Add child'} <ArrowRight size={20} aria-hidden="true" />
        </button>
        <button type="button" className="cp__cancel" onClick={onCancel} disabled={saving}>Cancel</button>
        {touched && missing.length > 0 && (
          <p className="cp__note cp__note--err" role="alert">Please fill in {missing.join(', ')}.</p>
        )}
        {error && <p className="cp__note cp__note--err" role="alert">{error}</p>}
      </div>
    </form>
  );
}
