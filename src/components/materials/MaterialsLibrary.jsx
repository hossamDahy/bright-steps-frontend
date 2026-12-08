import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { materialsService } from '../../api/materialsService.js';
import RichText from './RichText.jsx';

const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const LABEL = { Video: 'Video', Pdf: 'PDF', Text: 'Text' };

export default function MaterialsLibrary({ items, loading, error, onChanged }) {
  const navigate = useNavigate();
  const [openId, setOpenId] = useState(null); // صف النص المفتوح
  const [msg, setMsg] = useState('');

  // أي خطأ في View/Edit/Delete بيظهر كرسالة فوق الجدول بدل ما يوقف الصفحة
  const guard = async (fn) => { setMsg(''); try { await fn(); } catch (err) { setMsg(err.message); } };

  // الفتح بقى على صفحة القراءة الموحّدة (نفس تجربة ولي الأمر) بدل تاب الـ PDF الخام
  const view = (m) => guard(async () => {
    if (m.type === 'Text') setOpenId(openId === m.id ? null : m.id);
    else navigate(`/materials/${m.id}`);
  });
  const rename = (m) => guard(async () => {
    const title = window.prompt('New title', m.title)?.trim();
    if (title && title !== m.title) { await materialsService.rename(m.id, title); onChanged(); }
  });
  const remove = (m) => guard(async () => {
    if (window.confirm(`Delete "${m.title}"?`)) { await materialsService.remove(m.id); onChanged(); }
  });

  return (
    <section className="mat-lib">
      <h3>Uploaded Materials Library</h3>
      {(error || msg) && <p role="alert" className="mat-msg mat-msg--err mat-lib__msg">{error || msg}</p>}
      <div className="mat-lib__scroll">
        <table className="mat-table">
          <thead><tr><th>Type</th><th>Title</th><th>Description</th><th>Date Added</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map((m) => (
              <Fragment key={m.id}>
                <tr>
                  <td><span className={`mat-pill mat-pill--${m.type}`}>{LABEL[m.type] ?? m.type}</span></td>
                  <td>{m.title}</td>
                  <td>{m.description}</td>
                  <td>{fmtDate(m.createdAt)}</td>
                  <td>
                    <div className="mat-actions">
                      <button type="button" className="mat-act mat-act--view" onClick={() => view(m)}><Eye size={15} aria-hidden="true" /> View</button>
                      <button type="button" className="mat-act mat-act--edit" onClick={() => rename(m)}><Pencil size={15} aria-hidden="true" /> Edit</button>
                      <button type="button" className="mat-act mat-act--del" onClick={() => remove(m)}><Trash2 size={15} aria-hidden="true" /> Delete</button>
                    </div>
                  </td>
                </tr>
                {openId === m.id && m.type === 'Text' && (
                  <tr><td colSpan={5} className="mat-body"><RichText text={m.body ?? ''} /></td></tr>
                )}
              </Fragment>
            ))}
            {!items.length && <tr><td colSpan={5} className="mat-empty">{loading ? 'Loading...' : 'No materials yet. Add the first one above.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
