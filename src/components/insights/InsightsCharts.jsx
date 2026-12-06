import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const C = { blue: '#0d4a9e', teal: '#1aa8c4', yellow: '#f5b800' };
const MARGIN = { top: 8, right: 8, left: -14, bottom: 0 };
const AXIS = { tickLine: false, axisLine: false, fontSize: 12 };

// إطار مشترك للجرافات الأربعة: عنوان + (جراف أو رسالة "لا توجد بيانات") + دليل الألوان
function ChartCard({ title, className = '', empty, emptyText = 'No data yet.', legend, children }) {
  return (
    <section className={`ins-chart ${className}`}>
      <h3>{title}</h3>
      {empty ? <p className="ins-chart__empty">{emptyText}</p> : children}
      {!empty && (
        <ul className="ins-legend">
          {legend.map(([color, label]) => <li key={label}><i style={{ background: color }} />{label}</li>)}
        </ul>
      )}
    </section>
  );
}

// نشاط كل فئة عمرية على مدار السنة
export function AgeEngagementChart({ data }) {
  const rows = data ?? [];
  return (
    <ChartCard title="Age Group Engagement" className="ins__age" empty={!rows.length}
               legend={[[C.blue, 'Age 3-5'], [C.teal, 'Age 5-8'], [C.yellow, 'Age 8-12']]}>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={rows} margin={MARGIN}>
          <CartesianGrid vertical={false} stroke="#e8edf4" />
          <XAxis dataKey="month" {...AXIS} /><YAxis {...AXIS} /><Tooltip />
          <Area type="monotone" dataKey="a35" name="Age 3-5" stroke={C.blue} fill={C.blue} fillOpacity={0.12} strokeWidth={3} />
          <Area type="monotone" dataKey="a58" name="Age 5-8" stroke={C.teal} fill={C.teal} fillOpacity={0.12} strokeWidth={3} />
          <Area type="monotone" dataKey="a812" name="Age 8-12" stroke={C.yellow} fill={C.yellow} fillOpacity={0.15} strokeWidth={3} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// المواد المرفوعة (والتقارير لو متاحة) لكل يوم في الأسبوع
export function ActivityChart({ data }) {
  const rows = data ?? [];
  const hasReports = rows.some((r) => r.reports != null);
  return (
    <ChartCard title="Materials & Reports Activity" empty={!rows.length}
               legend={[[C.blue, 'Materials Uploaded'], ...(hasReports ? [[C.teal, 'Reports Filed']] : [])]}>
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={rows} margin={MARGIN} barGap={2}>
          <CartesianGrid vertical={false} stroke="#e8edf4" />
          <XAxis dataKey="day" {...AXIS} /><YAxis {...AXIS} /><Tooltip />
          <Bar dataKey="materials" name="Materials Uploaded" fill={C.blue} radius={[3, 3, 0, 0]} />
          {hasReports && <Bar dataKey="reports" name="Reports Filed" fill={C.teal} radius={[3, 3, 0, 0]} />}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// رضا أولياء الأمور (لسه مفيش مصدر بيانات له، فبيظهر "No data yet" في الوضع الحقيقي)
export function SatisfactionChart({ data }) {
  return (
    <ChartCard title="Care & Support Performance" empty={!data} emptyText="No satisfaction data yet."
               legend={[[C.teal, 'Patient/Parent Satisfaction']]}>
      <span className="ins-chart__big">{data?.percent}%</span>
      <ResponsiveContainer width="100%" height={230}>
        <AreaChart data={data?.series ?? []} margin={{ top: 30, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gSat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c9aa8" stopOpacity={0.55} /><stop offset="100%" stopColor="#1c9aa8" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <Tooltip />
          <Area type="monotone" dataKey="v" name="Satisfaction" stroke="#1c9aa8" strokeWidth={3} fill="url(#gSat)" />
          <Area type="monotone" dataKey="b" name="Baseline" stroke={C.yellow} strokeWidth={3} fill={C.yellow} fillOpacity={0.2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// الرفع الفعلي مقابل الهدف (الهدف مخفي لحد ما يتحدد مصدر له)
export function UploadsChart({ data }) {
  const rows = data ?? [];
  const hasTarget = rows.some((r) => r.target != null);
  return (
    <ChartCard title="Uploads Target vs Reality" empty={!rows.length}
               legend={[[C.blue, 'Published Uploads'], ...(hasTarget ? [[C.yellow, 'Targets']] : [])]}>
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={rows} margin={MARGIN} barGap={2}>
          <CartesianGrid vertical={false} stroke="#e8edf4" />
          <XAxis dataKey="day" {...AXIS} /><YAxis {...AXIS} /><Tooltip />
          <Bar dataKey="published" name="Published Uploads" fill={C.blue} radius={[3, 3, 0, 0]} />
          {hasTarget && <Bar dataKey="target" name="Targets" fill={C.yellow} radius={[3, 3, 0, 0]} />}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
