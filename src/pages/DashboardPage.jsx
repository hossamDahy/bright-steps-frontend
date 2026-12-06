import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import StatCards from '../components/dashboard/StatCards.jsx';
import GrowthChart from '../components/dashboard/GrowthChart.jsx';
import { AGE_GROUPS } from '../data/dashboardContent.js';
import { dashboardService } from '../api/dashboardService.js';
import { formatLongDate } from '../utils/format.js';

// صفحة واحدة بتخدم كل الفئات: الفئة بتيجي من الرابط (/dashboard/:ageGroup)
// والألوان بتتغير بـ data-theme، فبدل 4 نسخ مكررة عندنا مكوّن واحد.
export default function DashboardPage() {
  const { ageGroup } = useParams();
  const group = AGE_GROUPS.find((g) => g.key === ageGroup);
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const [attempt, setAttempt] = useState(0); // بنزوّده لإعادة المحاولة

  useEffect(() => {
    if (!group) return;
    // ignore: لو الأدمن غيّر الفئة قبل ما الرد يوصل، نتجاهل الرد القديم (race condition).
    let ignore = false;
    const controller = new AbortController();
    setState({ loading: true, error: '', data: null });

    dashboardService
      .getOverview(ageGroup, controller.signal)
      .then((data) => !ignore && setState({ loading: false, error: '', data }))
      .catch((err) => !ignore && setState({ loading: false, error: err.message, data: null }));

    return () => { ignore = true; controller.abort(); };
  }, [ageGroup, group, attempt]);

  if (!group) return <Navigate to="/dashboard/3-5" replace />;

  return (
    <AdminLayout title={group.pageTitle}>
      <div className="adm-page" data-theme={group.theme}>
        <section className="adm-hero">
          <div>
            <time>{formatLongDate()}</time>
            <h2>{group.welcome}</h2>
            <p>{group.tagline}</p>
          </div>
          <img src={group.hero} alt="" />
        </section>

        <h2 className="adm-overview">Overview {group.title}</h2>

        {state.error && (
          <p role="alert" className="adm-error">
            {state.error} <button type="button" onClick={() => setAttempt(attempt + 1)}>Retry</button>
          </p>
        )}

        <StatCards data={state.data} loading={state.loading} />
        <GrowthChart data={state.data} groupKey={group.key} />
      </div>
    </AdminLayout>
  );
}
