import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCompact } from '../../utils/format.js';

const COLORS = { learners: '#0d4a9e', goal: '#2bb3c0', engagement: '#f5b800' };

// زر Export Data: بيحوّل السلسلة لملف CSV ويحمّله من المتصفح مباشرة (من غير سيرفر).
function exportCsv(series, groupKey) {
  const rows = [['Month', 'Total Learners', 'Monthly Goal', 'Active Engagement'],
    ...series.map((p) => [p.month, p.totalLearners, p.goal, p.engagement])];
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `learners-growth-${groupKey}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// المتوقع من الـ API: data.series = [{ month, totalLearners, goal, engagement }]
export default function GrowthChart({ data, groupKey }) {
  const series = data?.series ?? [];
  const range = series.length ? `${series[0].month} - ${series[series.length - 1].month} ${new Date().getFullYear()}` : '';
  const active = data?.activeLearners ?? data?.totalLearners;

  return (
    <section className="adm-chart">
      <header className="adm-chart__head">
        <div><h2>Total Learners Growth &amp; Engagement</h2><p>{range}</p></div>
        <div className="adm-chart__tools">
          <button type="button" className="is-active">Monthly</button>
          <button type="button" disabled title="Coming soon">Weekly</button>
          <button type="button" disabled={!series.length} onClick={() => exportCsv(series, groupKey)}>Export Data</button>
        </div>
      </header>

      {series.length === 0 ? (
        <p className="adm-chart__empty">Growth data will appear here once it is available.</p>
      ) : (
        <div className="adm-chart__body">
          <div className="adm-chart__plot">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  {/* تدرّج لون المساحة: أزرق غامق فوق يتلاشى لتركواز فاتح تحت (زي التصميم) */}
                  <linearGradient id="gLearners" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e5fb3" stopOpacity={0.85} />
                    <stop offset="100%" stopColor="#2bb3c0" stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e3e9f2" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={formatCompact} tickLine={false} axisLine={false} width={42} />
                <Tooltip formatter={(v) => Number(v).toLocaleString('en-US')} />
                <Area type="monotone" dataKey="totalLearners" name="Total Learners" stroke={COLORS.learners} strokeWidth={3}
                      fill="url(#gLearners)" dot={{ r: 5, fill: COLORS.goal, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 7 }} />
                <Line type="monotone" dataKey="goal" name="Monthly Goal" stroke={COLORS.goal} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="engagement" name="Active Engagement" stroke={COLORS.engagement} strokeWidth={3}
                      strokeDasharray="3 6" strokeLinecap="round" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <aside className="adm-chart__legend">
            <p className="adm-chart__now"><strong>{Number(active).toLocaleString('en-US')}</strong><span>Active Learners</span></p>
            <ul>
              <li><i style={{ background: COLORS.learners }} />Total Learners</li>
              <li><i style={{ background: COLORS.goal }} />Monthly Goal</li>
              <li><i style={{ background: COLORS.engagement }} />Active Engagement</li>
            </ul>
          </aside>
        </div>
      )}
    </section>
  );
}
