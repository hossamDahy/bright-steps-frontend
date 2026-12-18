import { useRef, useState } from 'react';
import { FileText, PlayCircle, Pencil } from 'lucide-react';
import { materialsService } from '../../api/materialsService.js';

const MAX_PDF = 10 * 1024 * 1024;
const VIDEO_URL = /^https?:\/\/(www\.|m\.|player\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i; // نفس قاعدة الباك اند (والباك اند هو اللي بيحسم)

// حالة كل كارت (جاري الحفظ / نجاح / خطأ) في hook صغير مشترك بدل تكرارها 3 مرات
function useAction() {
  const [state, setState] = useState({ busy: false, ok: '', error: '' });
  const run = async (fn, okMessage) => {
    setState({ busy: true, ok: '', error: '' });
    try { await fn(); setState({ busy: false, ok: okMessage, error: '' }); return true; }
    catch (err) { setState({ busy: false, ok: '', error: err.message }); return false; }
  };
  return [state, run];
}

function Message({ state }) {
  if (state.error) return <p role="alert" className="mat-msg mat-msg--err">{state.error}</p>;
  if (state.ok) return <p role="status" className="mat-msg mat-msg--ok">{state.ok}</p>;
  return null;
}

function AddVideoCard({ onAdded, condition, ageGroup }) {
  const [form, setForm] = useState({ title: '', url: '' });
  const [state, run] = useAction();
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(async () => {
      if (!VIDEO_URL.test(form.url.trim())) throw new Error('Enter a valid YouTube or Vimeo link.');
      await materialsService.addVideo({ title: form.title, url: form.url.trim(), condition, ageGroup });
    }, 'Video link saved.');
    if (ok) { setForm({ title: '', url: '' }); onAdded(); }
  };

  return (
    <form className="mat-card mat-card--video" onSubmit={submit}>
      <h3 className="mat-card__title">Add Video Link <PlayCircle size={30} aria-hidden="true" /></h3>
      <input name="title" type="text" placeholder="Title" aria-label="Video title" maxLength={200} required value={form.title} onChange={set} />
      <input name="url" type="url" placeholder="Paste Video Link (YouTube, Vimeo...)" aria-label="Video link" required value={form.url} onChange={set} />
      <Message state={state} />
      <button type="submit" className="mat-btn" disabled={state.busy}>{state.busy ? 'Saving...' : 'Save Link'}</button>
    </form>
  );
}

function WriteTextCard({ onAdded, condition, ageGroup }) {
  const [form, setForm] = useState({ title: '', body: '' });
  const [state, run] = useAction();
  const area = useRef(null);

  // B / I / U: بنلف النص المحدد بعلامات (** للبولد، * للمائل، __ للتسطير) واللي RichText بيحوّلها لتنسيق آمن
  const wrap = (mark) => {
    const el = area.current;
    const { selectionStart: s, selectionEnd: e, value } = el;
    setForm((f) => ({ ...f, body: value.slice(0, s) + mark + value.slice(s, e) + mark + value.slice(e) }));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + mark.length, e + mark.length); });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => materialsService.addText({ ...form, condition, ageGroup }), 'Text published.')) { setForm({ title: '', body: '' }); onAdded(); }
  };

  return (
    <form className="mat-card mat-card--text" onSubmit={submit}>
      <h3 className="mat-card__title">Write Text Message <Pencil size={28} aria-hidden="true" /></h3>
      <input type="text" placeholder="Title" aria-label="Message title" maxLength={200} required value={form.title}
             onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <div className="mat-editor">
        <div className="mat-toolbar" role="toolbar" aria-label="Formatting">
          <button type="button" onClick={() => wrap('**')} aria-label="Bold"><b>B</b></button>
          <button type="button" onClick={() => wrap('*')} aria-label="Italic"><i>I</i></button>
          <button type="button" onClick={() => wrap('__')} aria-label="Underline"><u>U</u></button>
        </div>
        <textarea ref={area} placeholder="Type custom messages, guidelines or tips for parents..." aria-label="Message" maxLength={5000}
                  required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      </div>
      <Message state={state} />
      <button type="submit" className="mat-btn" disabled={state.busy}>{state.busy ? 'Publishing...' : 'Publish Text'}</button>
    </form>
  );
}

function UploadPdfCard({ onAdded, condition, ageGroup }) {
  const [file, setFile] = useState(null);
  const [over, setOver] = useState(false);
  const [state, run] = useAction();
  const input = useRef(null);

  const pick = (f) => {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith('.pdf')) return run(async () => { throw new Error('Only PDF files are allowed.'); });
    if (f.size > MAX_PDF) return run(async () => { throw new Error('PDF must be 10 MB or smaller.'); });
    setFile(f);
  };

  const upload = async () => {
    if (await run(() => materialsService.uploadPdf({ file, condition, ageGroup }), 'PDF uploaded.')) {
      setFile(null);
      if (input.current) input.current.value = '';
      onAdded();
    }
  };

  return (
    <div className="mat-card mat-card--pdf">
      <h3 className="mat-card__title">Upload PDF <FileText size={30} aria-hidden="true" /></h3>
      <div className={`mat-drop ${over ? 'is-over' : ''}`}
           onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
           onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}>
        <FileText size={44} aria-hidden="true" />
        <p>{file ? file.name : 'Drag & drop PDF files here, or browse files'}</p>
        <input ref={input} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => pick(e.target.files[0])} />
        <button type="button" className="mat-btn" disabled={state.busy} onClick={() => (file ? upload() : input.current.click())}>
          {state.busy ? 'Uploading...' : file ? 'Upload PDF' : 'Choose PDF'}
        </button>
      </div>
      <Message state={state} />
    </div>
  );
}

export default function UploadCards({ onAdded, condition, ageGroup }) {
  return (
    <div className="mat__cards">
      <AddVideoCard onAdded={onAdded} condition={condition} ageGroup={ageGroup} />
      <WriteTextCard onAdded={onAdded} condition={condition} ageGroup={ageGroup} />
      <UploadPdfCard onAdded={onAdded} condition={condition} ageGroup={ageGroup} />
    </div>
  );
}
