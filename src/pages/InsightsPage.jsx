import { useEffect, useState } from 'react';
import AdminLayout from '../components/dashboard/AdminLayout.jsx';
import InsightsCards from '../components/insights/InsightsCards.jsx';
import { ActivityChart, AgeEngagementChart, SatisfactionChart, UploadsChart } from '../components/insights/InsightsCharts.jsx';
import { insightsService } from '../api/insightsService.js';
import '../components/insights/insights.css';

// الصفحة الرئيسية للداشبورد (/dashboard): نظرة عامة على المنصة كلها. الأدمن بس.
export default function InsightsPage() {
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false; // لو الصفحة اتقفلت قبل الرد، نتجاهله
    setState({ loading: true, error: '', data: null });
    insightsService.get()
      .then((data) => !ignore && setState({ loading: false, error: '', data }))
      .catch((err) => !ignore && setState({ loading: false, error: err.message, data: null }));
    return () => { ignore = true; };
  }, [attempt]);

  const d = state.data;
  return (
    <AdminLayout title="Bright Steps Dashboard" eyebrow={false} searchPlaceholder="Search parents, reports, materials...">
      {state.error && (
        <p role="alert" className="adm-error">
          {state.error} <button type="button" onClick={() => setAttempt(attempt + 1)}>Retry</button>
        </p>
      )}
      <div className="ins" aria-busy={state.loading}>
        <section className="ins__lead">
          <h2>Today&apos;s Insights</h2>
          <p>Overview of platform activities</p>
          <InsightsCards cards={d?.cards} />
        </section>
        <AgeEngagementChart data={d?.ageEngagement} />
        <div className="ins__row">
          <ActivityChart data={d?.activity} />
          <SatisfactionChart data={d?.satisfaction} />
          <UploadsChart data={d?.uploadsVsTarget} />
        </div>
      </div>
    </AdminLayout>
  );
}
