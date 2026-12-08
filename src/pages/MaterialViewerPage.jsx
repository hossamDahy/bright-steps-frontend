import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { materialsService } from '../api/materialsService.js';
import RichText from '../components/materials/RichText.jsx';
import { formatLongDate } from '../utils/format.js';
import '../components/materials/viewer.css';

const LABEL = { Video: 'Video', Pdf: 'PDF', Text: 'Tip' };

// بنحوّل لينك يوتيوب/فيميو لصيغة الـ embed (لو اللينك مش من الاتنين بنرجّع null ونعرض زرار بس)
function videoEmbed(url) {
  const u = String(url ?? '');
  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{6,})/i);
  // rel=0 و modestbranding=1 بيقللوا الفيديوهات المقترحة والبراندنج جوه المشغّل
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0&modestbranding=1`;
  const vimeo = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}?byline=0&portrait=0`;
  return null;
}

// اسم الملف عند التحميل: عنوان المادة بدل رقم عشوائي
function pdfFileName(title) {
  const clean = String(title ?? '').replace(/[\\/:*?"<>|]+/g, ' ').trim();
  return `${clean || 'material'}.pdf`;
}

// صفحة قراءة المادة: بتفتح من كارت المادة في Teaching Materials (وكذلك من مكتبة الأدمن).
// الـ PDF بيتحمّل بالتوكن كـ Blob وبيتعرض جوه الصفحة fit-width، ومعاه تحميل وفتح في تاب جديد.
export default function MaterialViewerPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [opening, setOpening] = useState(false);
  const pdfUrlRef = useRef('');

  useEffect(() => {
    let ignore = false;
    materialsService.list()
      .then((items) => !ignore && setState({ loading: false, error: '', items }))
      .catch((err) => !ignore && setState({ loading: false, error: err.message, items: [] }));
    return () => { ignore = true; };
  }, []);

  const material = useMemo(
    () => state.items.find((m) => String(m.id) === String(id)) ?? null,
    [state.items, id],
  );

  // تحميل ملف الـ PDF مرة واحدة، وتنضيف الـ Blob URL عند الخروج من الصفحة
  useEffect(() => {
    if (material?.type !== 'Pdf') return undefined;
    let cancelled = false;
    setPdfError('');
    setPdfUrl('');
    materialsService.getPdfBlob(material.id)
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        pdfUrlRef.current = url;
        setPdfUrl(url);
      })
      .catch((err) => !cancelled && setPdfError(err.message));
    return () => {
      cancelled = true;
      if (pdfUrlRef.current) { URL.revokeObjectURL(pdfUrlRef.current); pdfUrlRef.current = ''; }
    };
  }, [material]);

  const openInNewTab = async () => {
    setOpening(true);
    try { await materialsService.openPdf(material); } catch (err) { setPdfError(err.message); } finally { setOpening(false); }
  };

  const embed = material?.type === 'Video' ? videoEmbed(material.url) : null;

  return (
    <div className="mv">
      <header className="mv__bar">
        <button type="button" className="mv__back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} aria-hidden="true" /> Back
        </button>
        <img className="mv__logo" src="/images/logo.png" alt="Bright Steps" />

        <div className="mv__actions">
          {material?.type === 'Pdf' && (
            <>
              <a
                className="mv__btn"
                href={pdfUrl || undefined}
                download={pdfFileName(material.title)}
                aria-disabled={!pdfUrl}
                onClick={(e) => { if (!pdfUrl) e.preventDefault(); }}
              >
                <Download size={17} aria-hidden="true" /> Download
              </a>
              <button type="button" className="mv__btn mv__btn--ghost" onClick={openInNewTab} disabled={opening || !pdfUrl}>
                <ExternalLink size={17} aria-hidden="true" /> Open in new tab
              </button>
            </>
          )}
        </div>
      </header>

      <main className="mv__main">
        {state.loading && <p className="mv__note">Loading...</p>}
        {state.error && <p className="mv__error" role="alert">{state.error}</p>}

        {!state.loading && !state.error && !material && (
          <p className="mv__error" role="alert">This material no longer exists.</p>
        )}

        {material && (
          <>
            <div className="mv__head">
              <span className={`mat-pill mat-pill--${material.type}`}>{LABEL[material.type] ?? material.type}</span>
              <h1 className="mv__title">{material.title}</h1>
              <p className="mv__meta">
                {material.description ? `${material.description} · ` : ''}
                Added {formatLongDate(new Date(material.createdAt))}
              </p>
            </div>

            {material.type === 'Pdf' && (
              <>
                {pdfError && <p className="mv__error" role="alert">{pdfError}</p>}
                <div className="mv__paper">
                  {pdfUrl
                    ? (
                      <iframe
                        className="mv__frame"
                        src={`${pdfUrl}#view=FitH&navpanes=0&toolbar=0`}
                        title={material.title}
                      />
                    )
                    : !pdfError && <p className="mv__note" style={{ padding: '1rem' }}>Loading document...</p>}
                </div>
                {pdfUrl && (
                  <p className="mv__hint">Scroll inside the document to read all pages, or use Download / Open in new tab.</p>
                )}
              </>
            )}

            {material.type === 'Text' && (
              <article className="mv__prose">
                <RichText text={material.body ?? ''} />
              </article>
            )}

            {material.type === 'Video' && (
              <>
                {embed
                  ? (
                    <div className="mv__video">
                      <iframe
                        src={embed}
                        title={material.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )
                  : <p className="mv__note">This link can't be played inside the site. Add the video as a YouTube or Vimeo link so it plays here.</p>}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
