import { useEffect, useState } from 'react';
import { materialsService } from '../../api/materialsService.js';
import RichText from '../materials/RichText.jsx';
import '../materials/materials.css';

const LABEL = { Video: 'Video', Pdf: 'PDF', Text: 'Tip' };
const isHttp = (u) => /^https?:\/\//i.test(u ?? '');

// قسم "Teaching Materials" في الصفحة الرئيسية لولي الأمر: بيعرض كل اللي الأدمن رفعه (فيديو / PDF / نص).
export default function MaterialsSection() {
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let ignore = false;
    materialsService.list()
      .then((items) => !ignore && setState({ loading: false, error: '', items }))
      .catch((err) => !ignore && setState({ loading: false, error: err.message, items: [] }));
    return () => { ignore = true; };
  }, []);

  const openPdf = (m) => { setMsg(''); materialsService.openPdf(m).catch((err) => setMsg(err.message)); };

  return (
    <section className="mat-user" aria-labelledby="mat-user-title">
      <h2 id="mat-user-title">Teaching Materials</h2>
      {(state.error || msg) && <p role="alert" className="mat-msg mat-msg--err">{state.error || msg}</p>}
      {!state.loading && !state.error && !state.items.length && <p className="mat-user__empty">No materials yet. New resources will appear here.</p>}
      <div className="mat-user__grid">
        {state.items.map((m) => (
          <article key={m.id} className="mat-user__card">
            <span className={`mat-pill mat-pill--${m.type}`}>{LABEL[m.type] ?? m.type}</span>
            <h3>{m.title}</h3>
            {m.type !== 'Text' && <p>{m.description}</p>}
            {m.type === 'Video' && isHttp(m.url) && <a className="mat-btn" href={m.url} target="_blank" rel="noopener noreferrer">Watch video</a>}
            {m.type === 'Pdf' && <button type="button" className="mat-btn" onClick={() => openPdf(m)}>Open PDF</button>}
            {m.type === 'Text' && <details><summary>Read</summary><RichText text={m.body ?? ''} /></details>}
          </article>
        ))}
      </div>
    </section>
  );
}
