import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { materialsService, conditionKeyFromText } from '../../api/materialsService.js';
import { childrenService } from '../../api/childrenService.js';
import '../materials/materials.css';

const LABEL = { Video: 'Video', Pdf: 'PDF', Text: 'Tip' };
const ACTION = { Video: 'Watch', Pdf: 'Open PDF', Text: 'Read' };

// الـ API ممكن يرجّع camelCase أو PascalCase (نفس اللي بروفايل الطفل بيعمله)
const pick = (o, ...keys) => {
  for (const k of keys) {
    if (o && o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k];
  }
  return undefined;
};

const toChild = (raw = {}) => ({
  childId: pick(raw, 'childId', 'ChildId', 'id', 'Id') ?? null,
  name: String(pick(raw, 'name', 'Name') ?? ''),
  conditionType: String(pick(raw, 'conditionType', 'ConditionType') ?? ''),
  birthDate: String(pick(raw, 'birthDate', 'BirthDate') ?? '').slice(0, 10),
});

// مفتاح حالة/فئة المادة من الرد (camelCase أو PascalCase)
const conditionOf = (m) => String(pick(m, 'condition', 'Condition') ?? '').toLowerCase();
const ageGroupOf = (m) => String(pick(m, 'ageGroup', 'AgeGroup') ?? '').toLowerCase();

// السن بالسنين من تاريخ الميلاد — نفس حساب بروفايل الطفل بالحرف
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

// السن → فئة المواد. برّه الفئات (أقل من 3 أو أكبر من 12) بترجع '' يعني مفيش فلتر فئة.
const BRACKETS = [['3-5', 3, 5], ['6-8', 6, 8], ['9-12', 9, 12]];
const ageBracket = (age) => {
  if (age === null) return '';
  const hit = BRACKETS.find(([, min, max]) => age >= min && age <= max);
  return hit ? hit[0] : '';
};

// قسم "Teaching Materials" في الصفحة الرئيسية لولي الأمر.
// كل حالة ليها موادها، وكل فئة عمرية ليها موادها: بنقرا حالة الطفل وتاريخ ميلاده من بروفايله،
// وبنعرض مواد (الحالة + الفئة) بتاعته بس. الفلترة بتتبعت للسيرفر كـ ?condition=&ageGroup=
// وبتتعمل على العميل كمان، عشان تفضل مظبوطة حتى لو السيرفر لسه بيرمي الـ query params.
// مادة من غير ageGroup بتظهر لكل الفئات.
export default function MaterialsSection() {
  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState(null);
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [profileError, setProfileError] = useState('');

  // 1) أطفال ولي الأمر — نفس اللي صفحة بروفايل الطفل بتقراه
  useEffect(() => {
    let ignore = false;
    childrenService.list()
      .then((rows) => {
        if (ignore) return;
        const list = (Array.isArray(rows) ? rows : []).map(toChild).filter((c) => c.childId !== null);
        setChildren(list);
        setChildId((cur) => (cur !== null && list.some((c) => Number(c.childId) === Number(cur)) ? cur : list[0]?.childId ?? null));
      })
      .catch((err) => { if (!ignore) setProfileError(err.message || 'Could not load the child profile.'); });
    return () => { ignore = true; };
  }, []);

  const child = useMemo(
    () => children.find((c) => Number(c.childId) === Number(childId)) ?? children[0] ?? null,
    [children, childId],
  );
  const condition = conditionKeyFromText(child?.conditionType);
  const age = ageFrom(child?.birthDate);
  const ageGroup = ageBracket(age);

  // 2) مواد (حالة الطفل + فئته العمرية) بس
  useEffect(() => {
    if (!child || !condition) {
      setState({ loading: false, error: '', items: [] });
      return undefined;
    }
    let ignore = false;
    setState({ loading: true, error: '', items: [] });
    materialsService.list({ condition, ageGroup })
      .then((items) => {
        if (ignore) return;
        const rows = Array.isArray(items) ? items : [];
        // الفلترة التانية على العميل: السيرفر لسه مش بيفلتر بالحالة ولا بالفئة،
        // والمادة اللي ملهاش ageGroup بتفضل ظاهرة لكل الفئات.
        const mine = rows.filter((m) => conditionOf(m) === condition && (!ageGroup || !ageGroupOf(m) || ageGroupOf(m) === ageGroup));
        setState({ loading: false, error: '', items: mine });
      })
      .catch((err) => { if (!ignore) setState({ loading: false, error: err.message, items: [] }); });
    return () => { ignore = true; };
  }, [child?.childId, condition, ageGroup]);

  const ageLabel = age !== null ? `${age} ${age === 1 ? 'year' : 'years'}` : '';
  const forLine = [child?.name, child?.conditionType, ageLabel].filter(Boolean).join(' · ');
  const bracketLabel = ageGroup ? ` (${ageGroup} years)` : '';

  return (
    <section className="mat-user" aria-labelledby="mat-user-title">
      <div className="mat-user__head">
        <div>
          <h2 id="mat-user-title">Teaching Materials</h2>
          {child && <p className="mat-user__for">For {forLine}</p>}
        </div>
        {children.length > 1 && (
          <label className="mat-user__child">
            <span>Child</span>
            <select value={childId ?? ''} onChange={(e) => setChildId(Number(e.target.value))}>
              {children.map((c) => (
                <option key={c.childId} value={c.childId}>{c.name}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {profileError && <p role="alert" className="mat-msg mat-msg--err">{profileError}</p>}
      {state.error && <p role="alert" className="mat-msg mat-msg--err">{state.error}</p>}

      {!state.loading && !state.error && !profileError && (
        <>
          {!child && (
            <p className="mat-user__empty">
              Add a child profile first. The materials follow the condition and the age written there.
            </p>
          )}
          {child && !condition && (
            <p className="mat-user__empty">
              {child.name} has no condition from the four the materials are grouped by (Autism, ADHD,
              Speech delay, Down syndrome). Set it in the child&apos;s profile to see the right materials here.
            </p>
          )}
          {child && condition && !state.items.length && (
            <p className="mat-user__empty">
              No materials for {child.conditionType}{bracketLabel} yet. New resources for this condition will appear here.
            </p>
          )}
        </>
      )}

      <div className="mat-user__grid">
        {state.items.map((m) => (
          <article key={m.id} className="mat-user__card">
            <span className={`mat-pill mat-pill--${m.type}`}>{LABEL[m.type] ?? m.type}</span>
            <h3>{m.title}</h3>
            {m.type !== 'Text' && m.description && <p>{m.description}</p>}
            <Link className="mat-btn" to={`/materials/${m.id}`}>{ACTION[m.type] ?? 'Open'}</Link>
          </article>
        ))}
      </div>
    </section>
  );
}
