import { CalendarDays, Globe, MapPin, Phone, Star, X } from 'lucide-react';

// معاينة صفحة الدكتور زي ما هي ظاهرة في التطبيق (نفس ترتيب التصميم):
// هيدر بالاسم والتخصص والتقييم، Specialties، About the Doctor، Location & Address،
// Contact، Available Appointments، ولينك الموقع.
// كل حقل هنا جاي من DoctorResponseDto — والمواعيد المتاحة مالهاش حقل في الـ API لسه.
const initials = (name) => name.replace(/^dr\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const mapLink = (d) => (d.latitude !== '' && d.latitude != null && d.longitude !== '' && d.longitude != null
  ? `https://maps.google.com/?q=${d.latitude},${d.longitude}`
  : '');

export default function DoctorPreview({ doctor, onClose, onEdit }) {
  const map = mapLink(doctor);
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
            <p>{doctor.clinicAddress || 'Address not set'}</p>
            {doctor.locationLink
              ? <a className="doc-link" href={doctor.locationLink} target="_blank" rel="noreferrer">Open location link</a>
              : map && <a className="doc-link" href={map} target="_blank" rel="noreferrer">View on Map</a>}
          </section>

          <section className="doc-phone__row">
            <div className="doc-phone__card">
              <h5><Phone size={16} aria-hidden="true" /> Contact</h5>
              {doctor.phone ? <a className="doc-link" href={`tel:${doctor.phone.replace(/\s+/g, '')}`}>Direct Call</a> : <p>Phone not set</p>}
            </div>
            <div className="doc-phone__card">
              <h5>Session</h5>
              <p>
                {doctor.consultationFee === '' || doctor.consultationFee == null ? 'Fee not set' : `Fee: ${doctor.consultationFee}`}
                <br />
                {doctor.yearsExperience === '' || doctor.yearsExperience == null ? 'Experience not set' : `${doctor.yearsExperience} years of experience`}
              </p>
            </div>
          </section>

          <section className="doc-phone__card">
            <h5><CalendarDays size={16} aria-hidden="true" /> Available Appointments</h5>
            <p className="doc-muted">
              No availability field in the API yet, so the app has nothing to show here. Booked consultations live in
              /api/Consultations, which is not a day/time schedule.
            </p>
          </section>

          <section className="doc-phone__card">
            <h5><Globe size={16} aria-hidden="true" /> Website</h5>
            {doctor.website
              ? <a className="doc-link" href={doctor.website} target="_blank" rel="noreferrer">{doctor.website}</a>
              : <p>No website link yet.</p>}
          </section>

          {!doctor.isActive && <p className="doc-msg doc-msg--warn">This doctor is hidden from the app right now.</p>}
        </div>
      </div>
    </div>
  );
}
