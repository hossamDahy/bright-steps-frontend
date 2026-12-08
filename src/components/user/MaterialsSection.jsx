import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { materialsService } from '../../api/materialsService.js';
import '../materials/materials.css';

const LABEL = { Video: 'Video', Pdf: 'PDF', Text: 'Tip' };
const ACTION = { Video: 'Watch', Pdf: 'Open PDF', Text: 'Read' };

// قسم "Teaching Materials" في الصفحة الرئيسية لولي الأمر.
// كل كارت بيفتح صفحة القراءة /materials/:id — وهي اللي فيها عرض المستند
// بعرض الصفحة + زرار التحميل + الفتح في تاب جديد (بدل ما الـ PDF يتفتح لوحده).
export default function MaterialsSection() {
  const [state, setState] = useState({ loading: true, error: '', items: [] });

  useEffect(() => {
    let ignore = false;
    materialsService.list()
      .then((items) => !ignore && setState({ loading: false, error: '', items }))
      .catch((err) => !ignore && setState({ loading: false, error: err.message, items: [] }));
    return () => { ignore = true; };
  }, []);

  return (
    <section className="mat-user" aria-labelledby="mat-user-title">
      <h2 id="mat-user-title">Teaching Materials</h2>
      {state.error && <p role="alert" className="mat-msg mat-msg--err">{state.error}</p>}
      {!state.loading && !state.error && !state.items.length && (
        <p className="mat-user__empty">No materials yet. New resources will appear here.</p>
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
