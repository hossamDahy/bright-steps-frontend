import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Camera, HeartPulse, Plus, User, Users } from 'lucide-react';
import { childrenService } from '../api/childrenService.js';
import AddChildForm from '../components/child/AddChildForm.jsx';
import AvatarPicker from '../components/child/AvatarPicker.jsx';
import { avatarSrc } from '../components/child/avatars.js';
import { MATERIAL_CONDITIONS } from '../data/materialsContent.js';
import '../components/child/child-profile.css';

// صفحة ملف الطفل — نسخة الويب من فريم "Kids Profile" في التطبيق، بنفس الترتيب واللغة البصرية.
// البيانات: Children (ChildId, Name, Gender, BirthDate, ConditionType, AvatarId, ParentId)
// + Parents.FullName لاسم ولي الأمر. القراءة من الـ API مباشرة (GET /Children، GET /Children/{id}).
// حالات الطفل هي نفس الأربعة اللي الداشبورد والمواد شغالين بيها (مصدر واحد: MATERIAL_CONDITIONS).
// القيمة اللي بتتحفظ هي الاسم زي ما هو مكتوب ("Speech Delay")، والفلترة بتفهمه عن طريق
// conditionKeyFromText اللي بتحوّله لمفتاح المادة، فالأطفال القدامى ("Speech delay") ما بيتكسروش.
const CONDITION_LABELS = MATERIAL_CONDITIONS.map((c) => c.label);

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

// عناوين حالات الخطأ: كل نوع ليه عنوان بيقول للمستخدم إيه اللي حصل بالظبط
const ERROR_TITLES = {
  auth: 'You are signed out.',
  empty: 'No child profile yet.',
  network: 'The server did not answer.',
  server: 'The server had a problem.',
  other: 'Couldn\'t load the child profile.',
};

// هيكل تحميل (skeleton) بنفس شكل الكارت بدل سطر "Loading" عريان:
// صورة + سطرين + 4 صفوف حقول في الكارت الأول، وسطر + شبكة صور في الكارت التاني.
function CpSkeleton() {
  return (
    <div className="cp__skeleton">
      <span className="cp__sr" role="status">Loading the child profile...</span>
      <section className="cp__card cp__card--skeleton" aria-hidden="true">
        <div className="cp-skel__identity">
          <span className="cp-skel cp-skel--avatar" />
          <span className="cp-skel__lines">
            <span className="cp-skel cp-skel--line cp-skel--w60" />
            <span className="cp-skel cp-skel--line cp-skel--w40" />
          </span>
        </div>
        <div className="cp-skel__rows">
          {[0, 1, 2, 3].map((i) => <span key={i} className="cp-skel cp-skel--row" />)}
        </div>
      </section>
      <section className="cp__card cp__card--skeleton" aria-hidden="true">
        <span className="cp-skel cp-skel--line cp-skel--w50" />
        <div className="cp-skel__grid">
          {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="cp-skel cp-skel--tile" />)}
        </div>
      </section>
    </div>
  );
}

export default function ChildProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [state, setState] = useState({ loading: true, error: '', errorKind: '', child: null, parent: null });
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState({ text: '', error: false });
  // 'view' = الملف، 'add' = شاشة إضافة طفل جديدة
  const [mode, setMode] = useState('view');

  // بعد ما الطفل يتحمّل (أو يترجع من الإضافة): الحالة والفورم في مكان واحد
  const applyChild = (child, parent) => {
    setState({ loading: false, error: '', errorKind: '', child, parent });
    setForm({
      name: child.name,
      gender: child.gender,
      birthDate: child.birthDate,
      conditionType: child.conditionType,
      avatarId: child.avatarId,
    });
  };

  const load = useCallback(async (preferId = null) => {
    setState({ loading: true, error: '', errorKind: '', child: null, parent: null });
    setNote({ text: '', error: false });
    try {
      let raw;
      if (id) {
        raw = await childrenService.get(id);
      } else {
        const list = await childrenService.list();
        const rows = Array.isArray(list) ? list : [];
        // بعد الإضافة بندوّر على الطفل الجديد بالـ id، وإلا أول طفل في الحساب
        raw = (preferId !== null ? rows.find((c) => Number(mapChild(c).childId) === Number(preferId)) : null) ?? rows[0];
        if (!raw) {
          // مش خطأ سيرفر: الحساب مفيهوش طفل لسه — ليها حالة منفصلة ورسالة مختلفة
          const empty = new Error('No child is linked to this account yet.');
          empty.kind = 'empty';
          throw empty;
        }
      }

      const child = mapChild(raw);
      let parent = null;
      if (child.parentName) parent = { fullName: child.parentName };
      else if (child.parentId) {
        try { parent = await childrenService.parent(child.parentId); } catch { parent = null; }
      }

      applyChild(child, parent);
    } catch (err) {
      const status = Number(err?.status) || 0;
      // 401/403 = الجلسة خلصت أو الحساب مالوش وصول: نحوّله لصفحة الدخول بدل ما يفضل على الشاشة
      if (status === 401 || status === 403) {
        setState({ loading: false, error: 'Your session ended. Taking you to the login page...', errorKind: 'auth', child: null, parent: null });
        setForm(null);
        navigate('/login', { replace: true });
        return;
      }
      const kind = err?.kind === 'empty'
        ? 'empty'
        : status >= 500 ? 'server' : status === 0 ? 'network' : 'other';
      setState({ loading: false, error: err?.message || 'Something went wrong.', errorKind: kind, child: null, parent: null });
      setForm(null);
    }
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);

  const age = useMemo(() => ageFrom(form?.birthDate), [form?.birthDate]);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  // إضافة طفل: POST /Children (أو الموك في وضع التطوير)
  const create = async (payload) => {
    setSaving(true);
    setNote({ text: '', error: false });
    try {
      const created = await childrenService.create(payload);
      const mapped = created && typeof created === 'object' ? mapChild(created) : null;
      setMode('view');
      if (mapped && mapped.childId) {
        let parent = null;
        if (mapped.parentId) {
          try { parent = await childrenService.parent(mapped.parentId); } catch { parent = null; }
        }
        applyChild(mapped, parent);
      } else {
        await load();
      }
      setNote({ text: 'Child added. Their materials now show on the home page.', error: false });
    } catch (err) {
      const status = Number(err?.status) || 0;
      setNote({
        text: status === 404 || status === 405
          ? 'Adding a child from the web is not available on the server yet.'
          : err.message,
        error: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    if (!form) return;
    setNote({ text: '', error: false });
    if (!form.name.trim()) { setNote({ text: 'Child name is required.', error: true }); return; }
    setSaving(true);
    try {
      // UpdateChildDto في الـ API: { name, gender, birthDate, conditionType, avatarId }
      // و AvatarId عندهم string مش رقم، فبنبعته نص. parentId مش جزء من الـ DTO (بيتحدد من التوكن).
      const payload = {
        name: form.name.trim(),
        gender: form.gender,
        birthDate: form.birthDate || null,
        conditionType: form.conditionType.trim(),
        avatarId: String(form.avatarId),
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
        {mode === 'view' && form ? (
          <button
            type="button"
            className="cp__bar-add"
            onClick={() => { setNote({ text: '', error: false }); setMode('add'); }}
          >
            <Plus size={16} aria-hidden="true" /> Add child
          </button>
        ) : (
          <span />
        )}
      </header>

      <main className="cp__main">
        {state.loading && <CpSkeleton />}

        {!state.loading && mode === 'add' && (
          <AddChildForm
            saving={saving}
            error={note.error ? note.text : ''}
            onCancel={() => { setNote({ text: '', error: false }); setMode('view'); }}
            onSubmit={create}
          />
        )}

        {!state.loading && mode === 'view' && state.error && !form && (
          <div className={`cp__state${state.errorKind === 'empty' ? ' cp__state--info' : ' cp__state--error'}`} role="alert">
            <strong>{ERROR_TITLES[state.errorKind] || ERROR_TITLES.other}</strong>
            {state.errorKind !== 'empty' && <span>{state.error}</span>}
            {state.errorKind === 'auth' && (
              <button type="button" className="cp__retry" onClick={() => navigate('/login', { replace: true })}>
                Go to the login page
              </button>
            )}
            {state.errorKind === 'empty' && (
              <>
                <span className="cp__state-hint">
                  No child profile is linked to this account yet. Add your child and their profile, condition and materials show right away.
                </span>
                <button type="button" className="cp__add" onClick={() => setMode('add')}>
                  <Plus size={18} aria-hidden="true" /> Add your child
                </button>
              </>
            )}
            {state.errorKind !== 'auth' && state.errorKind !== 'empty' && (
              <button type="button" className="cp__retry" onClick={load}>Try again</button>
            )}
          </div>
        )}

        {mode === 'view' && form && (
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
                  <select
                    className="cp-field__control"
                    value={form.conditionType}
                    onChange={(e) => set({ conditionType: e.target.value })}
                  >
                    {!CONDITION_LABELS.includes(form.conditionType) && (
                      <option value={form.conditionType}>{form.conditionType || 'Select a condition'}</option>
                    )}
                    {CONDITION_LABELS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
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

      {mode === 'view' && form && (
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
