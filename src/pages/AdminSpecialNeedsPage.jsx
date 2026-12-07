import { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Brain, Briefcase, Heart, HeartHandshake, Info, MessageCircle, Plus, Puzzle, Stethoscope } from 'lucide-react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import { specialNeedsService } from '../api/specialNeedsService.js';
import '../components/specialneeds/specialneeds.css';

// key = القيمة اللي بتروح للـ API (والباك اند بيقبل القوائم دي بس)
const CONDITIONS = [
  { key: 'autism', label: 'Autism', Icon: Puzzle },
  { key: 'down-syndrome', label: 'Down Syndrome', Icon: HeartHandshake },
  { key: 'adhd', label: 'ADHD', Icon: Brain },
  { key: 'speech-delay', label: 'Speech Delay', Icon: MessageCircle },
];
const SECTIONS = [
  { key: 'about', menu: 'About the Condition', Icon: Info },
  { key: 'signs', menu: 'Signs & Symptoms', title: 'Key Signs & Symptoms', Icon: Stethoscope },
  { key: 'challenges', menu: 'Challenges', title: 'Possible Challenges', Icon: AlertTriangle },
  { key: 'tips', menu: 'Tips for Parents', title: 'Helpful Tips for Parents', Icon: Heart },
  { key: 'activities', menu: 'Helpful Activities', title: 'Helpful Activities', Icon: Puzzle },
  { key: 'seek-help', menu: 'When to Seek Help', title: 'When to Seek Help', Icon: Briefcase },
  { key: 'resources', menu: 'Reliable Resources', title: 'Reliable Resources', Icon: BookOpen },
];

// النص بيتعرض كفقرات ونقاط (السطر اللي بيبدأ بـ "- " = نقطة). مفيش HTML خالص، فمفيش خطر XSS.
function Body({ text }) {
  const lines = text.split('\n').filter((l) => l.trim());
  const bullets = lines.filter((l) => l.startsWith('- '));
  return (
    <>
      {lines.filter((l) => !l.startsWith('- ')).map((l, i) => <p key={i}>{l}</p>)}
      {bullets.length > 0 && <ul>{bullets.map((b, i) => <li key={i}>{b.slice(2)}</li>)}</ul>}
    </>
  );
}

export default function AdminSpecialNeedsPage() {
  const [cond, setCond] = useState('autism');
  const [content, setContent] = useState({});         // القسم → النص
  const [state, setState] = useState({ loading: true, error: '' });
  const [version, setVersion] = useState(0);          // بنزوّده بعد الحفظ لإعادة التحميل من السيرفر
  const [active, setActive] = useState('about');
  const [form, setForm] = useState(null);             // null = مقفول | { section, body, busy, error }
  const current = CONDITIONS.find((c) => c.key === cond);

  useEffect(() => {
    let ignore = false; // لو غيّرت التبويب بسرعة نتجاهل الرد القديم
    setState({ loading: true, error: '' });
    specialNeedsService.get(cond)
      .then((items) => { if (!ignore) { setContent(Object.fromEntries(items.map((i) => [i.section, i.body]))); setState({ loading: false, error: '' }); } })
      .catch((err) => !ignore && setState({ loading: false, error: err.message }));
    return () => { ignore = true; };
  }, [cond, version]);

  const goTo = (key) => { setActive(key); document.getElementById(`sn-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const openForm = () => setForm({ section: active, body: content[active] ?? '', busy: false, error: '' });
  const pickSection = (section) => setForm((f) => ({ ...f, section, body: content[section] ?? '' })); // لو القسم عنده محتوى بيتحمّل للتعديل

  const submit = async (e) => {
    e.preventDefault();
    setForm((f) => ({ ...f, busy: true, error: '' }));
    try {
      await specialNeedsService.save(cond, form.section, form.body.trim());
      setForm(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setForm((f) => ({ ...f, busy: false, error: err.message }));
    }
  };

  return (
    <AdminLayout title="Special Needs Information" searchPlaceholder="Search conditions, resources, guidelines...">
      <div className="sn">
        <header className="sn__head">
          <h2>Special Needs Information</h2>
          <p>Learn about different conditions and find helpful guidance.</p>
        </header>

        <div className="sn__tabs" role="tablist" aria-label="Conditions">
          {CONDITIONS.map(({ key, label, Icon }) => (
            <button key={key} type="button" role="tab" data-c={key} className="sn-tab" aria-selected={cond === key}
                    onClick={() => { setCond(key); setForm(null); }}>
              <Icon size={24} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        {state.error && <p role="alert" className="adm-error">{state.error}</p>}

        <div className="sn__main">
          <nav className="sn-menu" aria-label="Sections">
            {SECTIONS.map(({ key, menu, Icon }) => (
              <button key={key} type="button" className={active === key ? 'is-active' : ''} onClick={() => goTo(key)}>
                <Icon size={18} aria-hidden="true" /> {menu}
              </button>
            ))}
          </nav>

          <div className="sn__col" aria-busy={state.loading}>
            <div className="sn-grid">
              {SECTIONS.map(({ key, title, Icon }) => (
                <article key={key} id={`sn-${key}`} className={`sn-card sn-card--${key} ${active === key ? 'is-active' : ''}`}>
                  <h3><Icon size={22} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> {title ?? `About ${current.label}`}</h3>
                  {content[key] ? <Body text={content[key]} /> : <p className="sn-empty">{state.loading ? 'Loading...' : 'No content yet.'}</p>}
                </article>
              ))}
            </div>

            {form ? (
              <form className="sn-form" onSubmit={submit}>
                <label htmlFor="sn-section"><b>Section</b></label>
                <select id="sn-section" value={form.section} onChange={(e) => pickSection(e.target.value)}>
                  {SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.menu}</option>)}
                </select>
                <label htmlFor="sn-body"><b>Content for {current.label}</b></label>
                <textarea id="sn-body" required maxLength={4000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
                <small>Start a line with &quot;- &quot; to make it a bullet point. Saving replaces the current text of this section.</small>
                {form.error && <p role="alert" className="adm-error">{form.error}</p>}
                <div className="sn-form__row">
                  <button type="submit" className="sn-btn" disabled={form.busy}>{form.busy ? 'Saving...' : 'Save'}</button>
                  <button type="button" className="sn-btn sn-btn--ghost" onClick={() => setForm(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <button type="button" className="sn-add" onClick={openForm}><Plus size={20} aria-hidden="true" /> Add New Content</button>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
