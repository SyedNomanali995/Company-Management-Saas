import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import PageHeader from '../../components/layout/PageHeader';
import TopTracker from '../../components/layout/TopTracker';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { fetchDashboardStats, fetchAttendanceTrend, downloadPerformanceReport } from '../../features/dashboard/dashboardApi';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState([]);
  const [trackerItems, setTrackerItems] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [attendanceTrend, setAttendanceTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const [data, trend] = await Promise.all([
        fetchDashboardStats(),
        fetchAttendanceTrend(7),
      ]);
      setStats(data.stats || []);
      setTrackerItems(data.trackerItems || []);
      setRecentActivities(data.recentActivities || []);
      setDepartments(data.departments || []);
      setAttendanceTrend(trend);
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
      setError('Unable to load dashboard statistics. Please try again.');
      setStats([
        { title: 'Total Employees', value: '0', change: '+0%' },
        { title: 'Present Today', value: '0', change: '+0%' },
        { title: 'Attendance Rate', value: '0%', change: '0%' },
        { title: 'Pending Approvals', value: '0', change: '0%' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    await loadDashboardData();
    setMessage('Dashboard refreshed. Real-time metrics updated.');
    setTimeout(() => setMessage(''), 5000);
  };

  const handleGenerate = async () => {
    try {
      await downloadPerformanceReport();
      setMessage('Performance report downloaded successfully.');
    } catch (err) {
      setMessage('Failed to generate report.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <PageHeader
          eyebrow="Overview"
          title="Admin dashboard"
          description="Live company metrics, attendance analytics, and quick actions."
          actions={(
            <>
              <Button onClick={handleRefresh}>Refresh stats</Button>
              <Button onClick={() => navigate('/dashboard/tracker')} className="bg-indigo-600 hover:bg-indigo-500">Employee tracker</Button>
              <Button onClick={handleGenerate} className="bg-emerald-500 hover:bg-emerald-400">Generate report</Button>
            </>
          )}
        />
        {loading && (
          <div className="rounded-2xl bg-slate-900/90 px-4 py-3 text-sm text-slate-300">Loading dashboard data...</div>
        )}
        {error && (
          <div className="rounded-2xl bg-red-900/50 px-4 py-3 text-sm text-red-200">{error}</div>
        )}
        <TopTracker items={trackerItems} />
        {message && <div className="rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((item) => (
            <Card key={item.title} className="border-transparent bg-slate-900/95">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{item.title}</p>
              <p className="mt-4 text-3xl font-semibold text-white">{item.value}</p>
              <p className="mt-2 text-sm text-emerald-400">{item.change} since last month</p>
            </Card>
          ))}
        </section>
        <section className="grid gap-4 lg:grid-cols-[2fr_1fr] lg:gap-6">
          <Card title="Attendance Analytics">
            <p className="text-sm text-slate-400">Interactive attendance overview for HR and operations teams.</p>
            <div className="chart-container mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-2 sm:mt-6 sm:rounded-[2rem] sm:p-4">
              {attendanceTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceTrend} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                      labelStyle={{ color: '#e2e8f0' }}
                    />
                    <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
                    <Bar dataKey="present" name="Present" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="late" name="Late" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="absent" name="Absent" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="onLeave" name="On Leave" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="flex h-full items-center justify-center text-slate-500">No attendance data yet. Run the dashboard seed or log attendance records.</p>
              )}
            </div>
          </Card>
          <div className="grid gap-6">
            <Card title="Recent Activity">
              <ul className="space-y-4 text-sm text-slate-300">
                {recentActivities.length > 0 ? recentActivities.map((item) => (
                  <li key={item.id} className="rounded-3xl bg-slate-950/80 p-4">
                    <p className="font-medium text-white">{item.title}</p>
                    <p className="mt-1 text-slate-400">{item.description}</p>
                  </li>
                )) : (
                  <li className="rounded-3xl bg-slate-950/80 p-4 text-slate-500">No recent activity yet.</li>
                )}
              </ul>
            </Card>
            <Card title="Role Overview">
              <div className="grid gap-3 text-sm text-slate-300">
                {departments.length > 0 ? departments.map((dept) => (
                  <div key={dept.name} className="flex items-center justify-between rounded-3xl bg-slate-950/80 p-4">
                    <span>{dept.name}</span>
                    <span>{dept.count} users</span>
                  </div>
                )) : (
                  <div className="rounded-3xl bg-slate-950/80 p-4 text-slate-500">No user data available.</div>
                )}
              </div>
            </Card>
          </div>
        </section>
      </PageShell>
    </DashboardLayout>
  );
};

export default AdminDashboard;
