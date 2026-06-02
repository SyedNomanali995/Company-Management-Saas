import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import TopTracker from '../../components/layout/TopTracker';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import { fetchActivities, fetchActivityMetrics, markActivitiesRead } from '../../features/dashboard/dashboardApi';

const ActivitiesPage = () => {
  const [message, setMessage] = useState('');
  const [activities, setActivities] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [activityData, metricsData] = await Promise.all([fetchActivities(), fetchActivityMetrics()]);
      setActivities(activityData);
      setMetrics(metricsData);
    } catch (err) {
      setError('Unable to load activities. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkRead = async () => {
    try {
      await markActivitiesRead();
      setMessage('All activity updates marked as read.');
      await loadData();
    } catch (err) {
      setMessage('Failed to mark activities as read.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const trackerItems = [
    { label: 'Updates today', value: metrics.updatesToday?.toString() || '0', description: 'New activity records in the feed.' },
    { label: 'Pending tasks', value: metrics.pendingTasks?.toString() || '0', description: 'Tasks still waiting to be completed.' },
    { label: 'Alerts', value: metrics.alerts?.toString() || '0', description: 'Unread activity alerts.' },
    { label: 'Team actions', value: metrics.teamActions?.toString() || '0', description: 'Actions taken by your teams today.' },
  ];

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Activity feed</span>
          <h1 className="mt-3 text-4xl font-semibold text-white">Recent operational updates</h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={handleMarkRead}>Mark all read</Button>
            <Button onClick={loadData} className="bg-emerald-500 hover:bg-emerald-400">Refresh feed</Button>
          </div>
        </div>
        <TopTracker items={trackerItems} />
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}

        <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
          <Card title="Latest updates">
            <ul className="space-y-4">
              {loading && <li className="rounded-3xl bg-slate-950/80 p-5 text-slate-500">Loading activities...</li>}
              {error && <li className="rounded-3xl bg-red-900/50 p-5 text-red-200">{error}</li>}
              {!loading && activities.length === 0 && (
                <li className="rounded-3xl bg-slate-950/80 p-5 text-slate-500">No activities yet. Run npm run seed:dashboard in the backend.</li>
              )}
              {activities.map((item) => (
                <li key={item.id || item.time} className={`rounded-3xl p-5 ${item.read ? 'bg-slate-950/60' : 'bg-slate-950/80 border border-indigo-500/20'}`}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-1 text-sm text-slate-400">{item.description}</p>
                    </div>
                    <span className="text-sm text-slate-500">{item.time}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Key metrics">
            <div className="grid gap-4">
              <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Open tasks</p><p className="mt-3 text-3xl font-semibold text-white">{metrics.openTasks || 0}</p></div>
              <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Pending approvals</p><p className="mt-3 text-3xl font-semibold text-emerald-300">{metrics.pendingApprovals || 0}</p></div>
              <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">HR actions today</p><p className="mt-3 text-3xl font-semibold text-sky-300">{metrics.hrActions || 0}</p></div>
            </div>
          </Card>
        </section>
      </PageShell>
    </DashboardLayout>
  );
};

export default ActivitiesPage;
