import { CalendarDays, Globe, MapPin, Phone, Star, X } from 'lucide-react';

// معاينة صفحة الدكتور زي ما هي ظاهرة في التطبيق (نفس ترتيب التصميم):
// هيدر بالاسم والتخصص والتقييم، Specialties، About the Doctor،
// Location & Address مع View on Map، Contact، Available Appointments، ولينك الموقع.
const initials = (name) => name.replace(/^dr\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const dayLabel = (iso) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
};

export default function DoctorPreview({ doctor, onClose, onEdit }) {
  const slots = doctor.slots ?? [];
  return (
    <div className="doc-modal" role="dialog" aria-modal="true" aria-label="Doctor page preview">
      <button type="button" className="doc-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="doc-preview">
        <header className="doc-preview__bar">
          <strong>This is what the app shows</strong>
          <div>
            <button type="button" className="doc-btn doc-btn--ghost" onClick={() => onEdit(doctor)}>Edit</button>
            <button type="button" className="doc-modal__x" onClick={onClose} aria-label="Close"><X size={20} /></button>
          </div>
        </header>

        <div className="doc-phone">
          <div className="doc-phone__hero">
            <span className="doc-phone__photo" aria-hidden="true">
              {doctor.photoUrl ? <img src={doctor.photoUrl} alt="" /> : initials(doctor.fullName || '?')}
            </span>
            <h4>{doctor.fullName}</h4>
            {doctor.specialty && <p>{doctor.specialty}</p>}
            <span className="doc-phone__rate"><Star size={14} aria-hidden="true" /> {Number(doctor.rating || 0).toFixed(1)}
              <small>({doctor.reviewsCount || 0} reviews)</small>
            </span>
          </div>

          <section className="doc-phone__card">
            <h5>Specialties</h5>
            {doctor.specialty ? (
              <span className="doc-pill">{doctor.specialty}</span>
            ) : (
              <span className="doc-muted">Add a specialty to show it here</span>
            )}
          </section>

          <section className="doc-phone__card">
            <h5>About the Doctor</h5>
            <p>{doctor.bio || 'No bio yet. The app shows an empty section until you add one.'}</p>
          </section>

          <section className="doc-phone__card">
            <h5><MapPin size={16} aria-hidden="true" /> Location &amp; Address</h5>
            <p><strong>{doctor.clinicName || 'Clinic name not set'}</strong><br />{doctor.clinicAddress || 'Address not set'}</p>
            {doctor.mapUrl && <a className="doc-link" href={doctor.mapUrl} target="_blank" rel="noreferrer">View on Map</a>}
          </section>

          <section className="doc-phone__row">
            <div className="doc-phone__card">
              <h5><Phone size={16} aria-hidden="true" /> Contact</h5>
              {doctor.phone ? <a className="doc-link" href={`tel:${doctor.phone.replace(/\s+/g, '')}`}>Direct Call</a> : <p>Phone not set</p>}
            </div>
            <div className="doc-phone__card">
              <h5><CalendarDays size={16} aria-hidden="true" /> Available Appointments</h5>
              {slots.length ? (
                <ul className="doc-phone__slots">
                  {slots.map((s) => (
                    <li key={s.date}><strong>{dayLabel(s.date)}</strong><span>{s.times.join(' • ')}</span></li>
                  ))}
                </ul>
              ) : <p>No slots added yet.</p>}
            </div>
          </section>

          <section className="doc-phone__card">
            <h5><Globe size={16} aria-hidden="true" /> Website</h5>
            {doctor.websiteUrl
              ? <a className="doc-link" href={doctor.websiteUrl} target="_blank" rel="noreferrer">{doctor.websiteUrl}</a>
              : <p>No website link yet. Add it in the form and it shows here.</p>}
          </section>

          {!doctor.isActive && <p className="doc-msg doc-msg--warn">This doctor is hidden from the app right now.</p>}
        </div>
      </div>
    </div>
  );
}
