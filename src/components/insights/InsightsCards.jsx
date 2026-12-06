const fmt = (v) => (v == null ? '—' : v.toLocaleString('en-US')); // "—" لو الرقم لسه مش متاح
const delta = (v) => (v == null ? null : `${v >= 0 ? '+' : '-'}${Math.abs(v)}%`);

export default function InsightsCards({ cards }) {
  const items = [
    { key: 'a', value: cards?.uploadedMaterials, title: 'Uploaded Materials', sub: 'Videos, PDFs, Texts', delta: cards?.uploadedDelta, note: ' from last week' },
    { key: 'b', value: cards?.totalReports, title: 'Total Reports', sub: 'Development & Skills Progress', delta: cards?.reportsDelta },
    { key: 'c', value: cards?.nextAppointments, title: 'Next Appointments', sub: 'Follow-ups scheduled today', delta: cards?.appointmentsDelta },
    { key: 'd', value: cards?.activeChildren, title: 'Active Children', sub: 'Age groups tracking' },
  ];
  return (
    <div className="ins-cards">
      {items.map((i) => (
        <article key={i.key} className={`ins-card ins-card--${i.key}`}>
          <strong>{fmt(i.value)}</strong>
          <h3>{i.title}</h3>
          <p>{i.sub}</p>
          {delta(i.delta) && <span className="ins-card__delta">{delta(i.delta)}{i.note}</span>}
        </article>
      ))}
    </div>
  );
}
