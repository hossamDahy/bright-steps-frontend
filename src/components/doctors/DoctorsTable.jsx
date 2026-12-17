import { CalendarClock, CalendarDays, Eye, Globe, Pencil, Star, Trash2 } from 'lucide-react';

// جدول الأطباء: الأعمدة من حقول DoctorResponseDto نفسها (مفيش clinicName ولا مواعيد في الـ API).
const hostOf = (url) => {
  try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; }
};
const initials = (name) => name.replace(/^dr\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export default function DoctorsTable({ items, loading, error, onPreview, onEdit, onDelete, onAppointments, onSlots }) {
  return (
    <section className="doc-lib">
      <h3>Doctors &amp; Their App Pages</h3>
      {error && <p role="alert" className="doc-msg doc-msg--err">{error}</p>}
      <div className="doc-lib__scroll">
        <table className="doc-table">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Specialty</th>
              <th>Governorate</th>
              <th>Rating</th>
              <th>Fee</th>
              <th>Website</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((d) => (
              <tr key={d.id}>
                <td>
                  <div className="doc-who">
                    <span className="doc-avatar" aria-hidden="true">
                      {d.photoUrl ? <img src={d.photoUrl} alt="" /> : initials(d.fullName || '?')}
                    </span>
                    <span>
                      <strong>{d.fullName}</strong>
                      {d.clinicAddress && <small className="doc-muted doc-muted--block">{d.clinicAddress}</small>}
                      {!d.isActive && <small className="doc-off">Hidden from app</small>}
                    </span>
                  </div>
                </td>
                <td><span className="doc-pill">{d.specialty || '—'}</span></td>
                <td>{d.governorate || '—'}</td>
                <td>
                  <span className="doc-rate"><Star size={14} aria-hidden="true" /> {Number(d.rating || 0).toFixed(1)}</span>
                  <small className="doc-muted">({d.reviewsCount || 0} reviews)</small>
                </td>
                <td>{d.consultationFee === '' || d.consultationFee === null ? '—' : d.consultationFee}</td>
                <td>
                  {d.website
                    ? <a className="doc-link" href={d.website} target="_blank" rel="noreferrer"><Globe size={14} aria-hidden="true" /> {hostOf(d.website)}</a>
                    : <span className="doc-muted">Not set</span>}
                </td>
                <td>
                  <div className="doc-actions">
                    <button type="button" className="doc-act doc-act--slots" onClick={() => onSlots(d)}><CalendarClock size={15} aria-hidden="true" /> Slots</button>
                    <button type="button" className="doc-act doc-act--appt" onClick={() => onAppointments(d)}><CalendarDays size={15} aria-hidden="true" /> Appointments</button>
                    <button type="button" className="doc-act doc-act--view" onClick={() => onPreview(d)}><Eye size={15} aria-hidden="true" /> View</button>
                    <button type="button" className="doc-act doc-act--edit" onClick={() => onEdit(d)}><Pencil size={15} aria-hidden="true" /> Edit</button>
                    <button type="button" className="doc-act doc-act--del" onClick={() => onDelete(d)}><Trash2 size={15} aria-hidden="true" /> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={7} className="doc-empty">
                  {loading ? 'Loading...' : 'No doctors match these filters. Add a doctor or clear the filters.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
