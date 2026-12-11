import { useRef, useState } from 'react';
import { ImagePlus, Link2, Trash2, Upload } from 'lucide-react';
import { fileToDataUrl } from '../../utils/imageFile.js';

// صورة الدكتور: اختيار ملف من الجهاز (الأساسي) + معاينة + استبدال/مسح،
// ولينك صورة كخيار ثانوي. onChange(photoUrl) بيحدّث القيمة،
// وonFileChange(file) بيمرّر الملف الأصلي علشان يترفع multipart للباك اند الحقيقي.
export default function PhotoPicker({ value, onChange, onFileChange }) {
  const inputRef = useRef(null);
  const [showLink, setShowLink] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // علشان اختيار نفس الملف تاني يشتغل
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) { setError('Pick an image file (JPG, PNG or WebP).'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Image is bigger than 5 MB. Pick a smaller one.'); return; }
    setBusy(true);
    try {
      const preview = await fileToDataUrl(file);
      onChange(preview);   // المعاينة، وهي نفس القيمة اللي الموك بيحفظها
      onFileChange(file);  // الملف الأصلي للرفع الحقيقي
    } catch {
      setError("Couldn't read that image. Try another file.");
    } finally {
      setBusy(false);
    }
  };

  const clear = () => { onChange(''); onFileChange(null); setError(''); };
  const isLink = Boolean(value) && !String(value).startsWith('data:');

  return (
    <div className="doc-photo">
      <div className={`doc-photo__box${value ? ' is-filled' : ''}`}>
        {value ? <img src={value} alt="Doctor photo preview" /> : <ImagePlus size={26} aria-hidden="true" />}
      </div>

      <div className="doc-photo__side">
        <div className="doc-photo__actions">
          <input ref={inputRef} type="file" accept="image/*" className="doc-photo__file" onChange={pick} />
          <button type="button" className="doc-photo__btn" onClick={() => inputRef.current?.click()} disabled={busy}>
            <Upload size={15} aria-hidden="true" /> {busy ? 'Reading...' : value ? 'Replace photo' : 'Upload photo'}
          </button>
          {value && (
            <button type="button" className="doc-photo__btn doc-photo__btn--ghost" onClick={clear}>
              <Trash2 size={15} aria-hidden="true" /> Remove
            </button>
          )}
          <button type="button" className="doc-photo__toggle" onClick={() => setShowLink((v) => !v)}>
            <Link2 size={14} aria-hidden="true" /> {showLink ? 'Hide link option' : 'Use an image link instead'}
          </button>
        </div>

        {showLink && (
          <input
            type="url"
            className="doc-photo__url"
            value={isLink ? value : ''}
            onChange={(e) => { onChange(e.target.value); onFileChange(null); }}
            placeholder="https://.../doctor.png"
            aria-label="Doctor photo link"
          />
        )}

        <p className="doc-photo__hint">JPG, PNG or WebP up to 5 MB. This photo shows on the doctor page in the app.</p>
        {error && <p className="doc-photo__error" role="alert">{error}</p>}
      </div>
    </div>
  );
}
