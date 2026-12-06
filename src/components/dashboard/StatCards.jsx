import { formatCompact } from '../../utils/format.js';

// الكارت الأول فيه نسبة النمو وأعمدة صغيرة، والتاني والتالت فيهم صورة.
// نسبة النمو والأعمدة بتظهر بس لو الـ API رجّعها (growthPercent و series)، وإلا بنخفيها بدل ما نعرض أرقام مختلقة.
export default function StatCards({ data, loading }) {
  const val = (key) => (data ? formatCompact(data[key]) : '—'); // "—" أثناء التحميل بدل رقم غلط
  const bars = (data?.series ?? []).slice(-6).map((p) => p.totalLearners);
  const max = Math.max(...bars, 1);

  return (
    <div className="adm-stats" aria-busy={loading}>
      <article className="adm-stat adm-stat--1">
        <div className="adm-stat__main"><strong>{val('totalLearners')}</strong><span>Total Learners</span></div>
        <div className="adm-stat__side">
          {data?.growthPercent != null && (
            <p className="adm-stat__delta">{data.growthPercent < 0 ? '▼' : '▲'} {Math.abs(data.growthPercent)}%{data.yoyPercent != null && ` (${data.yoyPercent < 0 ? '-' : '+'}${Math.abs(data.yoyPercent)}% YoY)`}</p>
          )}
          {bars.length > 0 && (
            <div className="adm-stat__bars" aria-hidden="true">
              {bars.map((v, i) => <i key={i} style={{ height: `${Math.max(12, (v / max) * 100)}%` }} />)}
            </div>
          )}
        </div>
      </article>

      <article className="adm-stat adm-stat--2">
        <div className="adm-stat__main"><strong>{val('newUsers')}</strong><span>New Users</span></div>
        <img className="adm-stat__img" src="/images/dash-users.png" alt="" />
      </article>

      <article className="adm-stat adm-stat--3">
        <div className="adm-stat__main"><strong>{val('completedTracks')}</strong><span>Completed Tracks</span></div>
        <img className="adm-stat__img" src="/images/dash-trophy.png" alt="" />
      </article>
    </div>
  );
}
