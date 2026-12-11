import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Camera, HeartPulse, User, Users } from 'lucide-react';
import { childrenService } from '../api/childrenService.js';
import AvatarPicker from '../components/child/AvatarPicker.jsx';
import { avatarSrc } from '../components/child/avatars.js';
import '../components/child/child-profile.css';

// صفحة ملف الطفل — نسخة الويب من فريم "Kids Profile" في التطبيق، بنفس الترتيب واللغة البصرية.
// البيانات: Children (ChildId, Name, Gender, BirthDate, ConditionType, AvatarId, ParentId)
// + Parents.FullName لاسم ولي الأمر. القراءة من الـ API مباشرة (GET /Children، GET /Children/{id}).
const CONDITIONS = ['Autism', 'Down syndrome', 'Speech delay', 'ADHD', 'Learning difficulties', 'Other'];

// الـ API ممكن يرجّع camelCase أو PascalCase، فبنقبل الاتنين
const pick = (o, ...keys) => {
  for (const k of keys) {
    if (o && o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k];
  }
  return undefined;
};

const mapChild = (raw = {}) => ({
  childId: pick(raw, 'childId', 'ChildId', 'id', 'Id') ?? null,
  name: String(pick(raw, 'name', 'Name') ?? ''),
  gender: String(pick(raw, 'gender', 'Gender') ?? ''),
  birthDate: String(pick(raw, 'birthDate', 'BirthDate') ?? '').slice(0, 10),
  conditionType: String(pick(raw, 'conditionType', 'ConditionType') ?? ''),
  avatarId: Number(pick(raw, 'avatarId', 'AvatarId') ?? 3) || 3,
  parentId: pick(raw, 'parentId', 'ParentId') ?? null,
  parentName: String(pick(raw, 'parentName', 'ParentName') ?? ''),
});

// السن بالسنين من تاريخ الميلاد (زي خانة Age في التصميم، لكن الأصل في الجدول BirthDate)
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

export default function ChildProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [state, setState] = useState({ loading: true, error: '', child: null, parent: null });
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState({ text: '', error: false });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    setNote({ text: '', error: false });
    try {
      let raw;
      if (id) {
        raw = await childrenService.get(id);
      } else {
        const list = await childrenService.list();
        raw = Array.isArray(list) ? list[0] : list;
        if (!raw) throw new Error('No children found. Add a child first, then open this page again.');
      }

      const child = mapChild(raw);
      let parent = null;
      if (child.parentName) parent = { fullName: child.parentName };
      else if (child.parentId) {
        try { parent = await childrenService.parent(child.parentId); } catch { parent = null; }
      }

      setState({ loading: false, error: '', child, parent });
      setForm({
        name: child.name,
        gender: child.gender,
        birthDate: child.birthDate,
        conditionType: child.conditionType,
        avatarId: child.avatarId,
      });
    } catch (err) {
      setState({ loading: false, error: err.message, child: null, parent: null });
      setForm(null);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const age = useMemo(() => ageFrom(form?.birthDate), [form?.birthDate]);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const save = async () => {
    if (!form) return;
    setNote({ text: '', error: false });
    if (!form.name.trim()) { setNote({ text: 'Child name is required.', error: true }); return; }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        gender: form.gender,
        birthDate: form.birthDate || null,
        conditionType: form.conditionType.trim(),
        avatarId: Number(form.avatarId),
        parentId: state.child?.parentId ?? null,
      };
      await childrenService.update(state.child.childId, payload);
      setState((s) => ({ ...s, child: { ...s.child, ...payload } }));
      setNote({ text: 'Saved. The app will show this profile.', error: false });
    } catch (err) {
      setNote({ text: err.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cp">
      <header className="cp__bar">
        <button type="button" className="cp__back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} aria-hidden="true" /> Back
        </button>
        <h1 className="cp__title">Kids Profile</h1>
        <span />
      </header>

      <main className="cp__main">
        {state.loading && <p className="cp__state">Loading the child profile...</p>}

        {!state.loading && state.error && !form && (
          <div className="cp__state cp__state--error" role="alert">
            <strong>Couldn&apos;t load the child profile.</strong>
            <span>{state.error}</span>
            <button type="button" className="cp__retry" onClick={load}>Try again</button>
          </div>
        )}

        {form && (
          <>
            <section className="cp__card" aria-label="Child details">
              <div className="cp__identity">
                <div className="cp__avatar">
                  <img src={avatarSrc(form.avatarId)} alt={`${form.name || 'Child'} picture`} />
                  <button
                    type="button"
                    className="cp__camera"
                    aria-label="Change the account picture"
                    onClick={() => document.getElementById('cp-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  >
                    <Camera size={18} aria-hidden="true" />
                  </button>
                </div>
                <div>
                  <h2 className="cp__name">{form.name || 'Child'}</h2>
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
                    {form.gender && !['Male', 'Female'].includes(form.gender) && (
                      <option value={form.gender}>{form.gender}</option>
                    )}
                  </select>
                </label>

                <label className="cp-field">
                  <span className="cp-field__icon cp-field__icon--condition" aria-hidden="true"><HeartPulse size={20} /></span>
                  <span className="cp-field__label">Condition</span>
                  <input
                    className="cp-field__control"
                    list="cp-conditions"
                    value={form.conditionType}
                    onChange={(e) => set({ conditionType: e.target.value })}
                    placeholder="Autism, Down syndrome, Speech delay..."
                  />
                  <datalist id="cp-conditions">
                    {CONDITIONS.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </label>

                <label className="cp-field">
                  <span className="cp-field__icon cp-field__icon--parent" aria-hidden="true"><Users size={20} /></span>
                  <span className="cp-field__label">Parent</span>
                  <input
                    className="cp-field__control"
                    value={state.parent?.fullName ?? (state.child?.parentId ? `Parent #${state.child.parentId}` : '—')}
                    readOnly
                    aria-label="Parent name"
                  />
                </label>
              </div>
            </section>

            <section className="cp__card cp__card--picker" id="cp-picker" aria-label="Account picture">
              <div className="cp-picker__head">
                <h2 className="cp-picker__title">Choose Your account picture</h2>
              </div>
              <AvatarPicker value={form.avatarId} onChange={(avatarId) => set({ avatarId })} />
              <p className="cp-picker__hint">The selected picture is saved as AvatarId #{form.avatarId} and shows in the app.</p>
            </section>
          </>
        )}
      </main>

      {form && (
        <div className="cp__foot">
          <button type="button" className="cp__continue" onClick={save} disabled={saving}>
            {saving ? 'Saving...' : 'Continue'} <ArrowRight size={20} aria-hidden="true" />
          </button>
          {note.text && <p className={`cp__note${note.error ? ' cp__note--err' : ''}`} role="status">{note.text}</p>}
        </div>
      )}
    </div>
  );
}
