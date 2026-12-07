import { useEffect, useRef, useState } from 'react';
import { CalendarClock, ChevronRight, ClipboardList, Eye } from 'lucide-react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import { reportsService } from '../api/reportsService.js';
import '../components/reports/reports.css';

// تاريخ التقرير تاريخ بس (من غير ساعة)، فبنعرضه بتوقيت UTC علشان اليوم ما يتغيرش حسب منطقة المستخدم
const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const fmtApptDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

// نافذة التفاصيل: عنصر <dialog> الأصلي (بيدعم Esc وإمكانية الوصول من غير مكتبات)
function DetailsDialog({ detail, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (detail && !el.open) el.showModal();
    if (!detail && el.open) el.close();
  }, [detail]);
  return (
    <dialog ref={ref} className="rep-dialog" onClose={onClose} aria-label={detail?.title}>
      {detail && (
        <>
          <h3>{detail.title}</h3>
          <dl>{detail.rows.map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <p>{detail.text}</p>
          <button type="button" className="rep-btn" onClick={onClose}>Close</button>
        </>
      )}
    </dialog>
  );
}

export default function AdminReportsPage() {
  const [state, setState] = useState({ loading: true, error: '', reports: [], next: null });
  const [filter, setFilter] = useState('All');
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    let ignore = false;
    Promise.all([reportsService.list(), reportsService.nextAppointment()])
      .then(([reports, next]) => !ignore && setState({ loading: false, error: '', reports, next }))
      .catch((err) => !ignore && setState({ loading: false, error: err.message, reports: [], next: null }));
    return () => { ignore = true; };
  }, []);

  const { reports, next } = state;
  const latest = reports[0]; // القائمة جاية الأحدث أولاً
  const types = [...new Set(reports.map((r) => r.type))];
  const rows = filter === 'All' ? reports : reports.filter((r) => r.type === filter);

  const showReport = (r) => setDetail({
    title: r.type, rows: [['Date', fmtDate(r.reportDate)], ['Doctor', r.doctorName]], text: r.summary || 'No summary provided.' });
  const showAppointment = (a) => setDetail({
    title: 'Follow-up Appointment', rows: [['Date', fmtApptDate(a.scheduledAt)], ['Time', fmtTime(a.scheduledAt)], ['Doctor', a.doctorName]], text: a.notes || 'No notes.' });

  return (
    <AdminLayout title="Reports & Follow-up" searchPlaceholder="Search reports, appointments, patients...">
      <div className="rep">
        <header className="rep__head">
          <h2>Reports &amp; Follow-up</h2>
          <p>Track your reports and stay updated with your child&apos;s progress.</p>
        </header>
        {state.error && <p role="alert" className="adm-error">{state.error}</p>}

        <div className="rep__cards">
          <section className="rep-card">
            <h3>Your Latest Report</h3>
            <div className="rep-card__body">
              <span className="rep-card__icon" aria-hidden="true"><ClipboardList size={52} /></span>
              {latest ? (
                <ul>
                  <li><b>Date:</b> {fmtDate(latest.reportDate)}</li>
                  <li><b>Doctor:</b> {latest.doctorName}</li>
                  <li><b>Report Type:</b> {latest.type}</li>
                </ul>
              ) : <p className="rep-card__empty">{state.loading ? 'Loading...' : 'No reports yet.'}</p>}
            </div>
            <div className="rep-card__foot"><button type="button" className="rep-btn" disabled={!latest} onClick={() => showReport(latest)}>View Report</button></div>
          </section>

          <section className="rep-card rep-card--next">
            <h3>Next Follow-up Appointment</h3>
            <div className="rep-card__body">
              <span className="rep-card__icon" aria-hidden="true"><CalendarClock size={52} /></span>
              {next ? (
                <ul>
                  <li><b>Date:</b> {fmtApptDate(next.scheduledAt)}</li>
                  <li><b>Time:</b> {fmtTime(next.scheduledAt)}</li>
                </ul>
              ) : <p className="rep-card__empty">{state.loading ? 'Loading...' : 'No upcoming appointment.'}</p>}
            </div>
            <div className="rep-card__foot">
              <button type="button" className="rep-btn" disabled={!next} onClick={() => showAppointment(next)}>View Details <ChevronRight size={16} aria-hidden="true" /></button>
            </div>
          </section>
        </div>

        <section className="rep-hist">
          <div className="rep-hist__bar">
            <h3>Report History</h3>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter reports by type">
              <option value="All">All Reports</option>
              {types.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="rep-hist__scroll">
            <table className="rep-table">
              <thead><tr><th>Date</th><th>Doctor</th><th>Report Type</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{fmtDate(r.reportDate)}</td><td>{r.doctorName}</td><td>{r.type}</td>
                    <td><button type="button" className="rep-view" onClick={() => showReport(r)}><Eye size={15} aria-hidden="true" /> View</button></td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={4} className="rep-card__empty" style={{ textAlign: 'center', padding: '1.5rem' }}>{state.loading ? 'Loading...' : 'No reports found.'}</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <DetailsDialog detail={detail} onClose={() => setDetail(null)} />
    </AdminLayout>
  );
}
