import { useEffect, useState } from 'react';
import { CalendarDays, RefreshCw, X } from 'lucide-react';
import { consultationsService } from '../../api/consultationsService.js';

// مواعيد الدكتور: بتفتح من صف الدكتور في نفس الشاشة، ومش صفحة ولا route جديد.
// المصدر GET /api/Consultations (الاستشارات المحجوزة)، والفلترة بالـ doctorId على العميل.
// قراءة فقط في المرحلة دي.

const fmtDateTime = (value) => {
  if (!value) return 'No date set';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
};

const statusKind = (status) => {
  const s = String(status || '').toLowerCase();
  if (s.includes('cancel')) return 'cancel';
  if (s.includes('complete') || s.includes('done')) return 'done';
  if (s.includes('confirm')) return 'ok';
  if (s.includes('pending') || s.includes('wait')) return 'wait';
  return 'plain';
};

export default function DoctorAppointments({ doctor, onClose }) {
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [names, setNames] = useState({});
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState({ loading: true, error: '', items: [] });
    (async () => {
      try {
        const items = await consultationsService.listByDoctor(doctor.id);
        if (!alive) return;
        setState({ loading: false, error: '', items });
        const ids = [...new Set(items.map((c) => c.parentId).filter(Boolean))];
        const pairs = await Promise.all(ids.map(async (id) => [id, await consultationsService.parentName(id)]));
        if (!alive) return;
        setNames(Object.fromEntries(pairs));
      } catch (err) {
        if (!alive) return;
        setState({ loading: false, error: err.message || 'Could not load the appointments.', items: [] });
      }
    })();
    return () => { alive = false; };
  }, [doctor.id, tick]);

  const parentLabel = (parentId) => {
    if (!parentId) return 'Not set';
    const name = names[parentId];
    return name ? name : `Parent #${parentId}`;
  };

  return (
    <div className="doc-modal" role="dialog" aria-modal="true" aria-label={`Appointments for ${doctor.fullName || 'this doctor'}`}>
      <button type="button" className="doc-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="doc-appt">
        <header className="doc-appt__head">
          <div>
            <h3><CalendarDays size={18} aria-hidden="true" /> Appointments</h3>
            <p>
              {doctor.fullName || 'Doctor'}
              {doctor.specialty ? ` · ${doctor.specialty}` : ''}
              {!state.loading && !state.error ? ` · ${state.items.length} booked` : ''}
            </p>
          </div>
          <button type="button" className="doc-modal__x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </header>

        {state.loading && <p className="doc-appt__state">Loading appointments...</p>}

        {!state.loading && state.error && (
          <div className="doc-appt__state doc-appt__state--err">
            <p>{state.error}</p>
            <button type="button" className="doc-appt__retry" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw size={14} aria-hidden="true" /> Try again
            </button>
          </div>
        )}

        {!state.loading && !state.error && !state.items.length && (
          <p className="doc-appt__state">No appointments booked for this doctor yet. Bookings made in the app will show up here.</p>
        )}

        {!state.loading && !state.error && state.items.length > 0 && (
          <table className="doc-appt__table">
            <thead>
              <tr>
                <th>Date &amp; time</th>
                <th>Status</th>
                <th>Parent</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {state.items.map((c) => (
                <tr key={c.id ?? `${c.parentId}-${c.date}`}>
                  <td>{fmtDateTime(c.date)}</td>
                  <td>
                    <span className={`doc-appt__pill doc-appt__pill--${statusKind(c.status)}`}>
                      {c.status || 'No status'}
                    </span>
                  </td>
                  <td>{parentLabel(c.parentId)}</td>
                  <td className="doc-appt__notes">{c.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <p className="doc-appt__foot">
          Read-only. Bookings come from GET /api/Consultations, filtered by this doctor on the screen because the
          endpoint has no doctor filter. Availability (working hours) is not in the API yet.
        </p>
      </div>
    </div>
  );
}
