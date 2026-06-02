import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import PageHeader from '../../components/layout/PageHeader';
import TopTracker from '../../components/layout/TopTracker';
import ChartCard from '../../components/charts/ChartCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { fetchEmployeeTracker } from '../../features/dashboard/dashboardApi';
import { useAuth } from '../../hooks/useAuth';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#f43f5e', '#38bdf8', '#10b981'];

const EmployeeTrackerPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canViewTeam = user?.role !== 'Employee';
  const [days, setDays] = useState(14);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trackerItems, setTrackerItems] = useState([]);
  const [teamTrend, setTeamTrend] = useState([]);
  const [statusDistribution, setStatusDistribution] = useState([]);
  const [roleDistribution, setRoleDistribution] = useState([]);
  const [employees, setEmployees] = useState([]);

  const loadTracker = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchEmployeeTracker(days);
      setTrackerItems(data.trackerItems || []);
      setTeamTrend(data.teamTrend || []);
      setStatusDistribution(data.statusDistribution || []);
      setRoleDistribution(data.roleDistribution || []);
      setEmployees(data.employees || []);
    } catch (err) {
      setError('Unable to load employee tracker data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracker();
  }, [days]);

  const periodButtons = (
    <>
      {[7, 14, 30].map((d) => (
        <Button
          key={d}
          onClick={() => setDays(d)}
          className={days === d ? 'bg-indigo-500 hover:bg-indigo-400' : 'bg-slate-800 hover:bg-slate-700'}
        >
          {d} days
        </Button>
      ))}
      <Button onClick={loadTracker} className="bg-emerald-500 hover:bg-emerald-400">Refresh</Button>
    </>
  );

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <PageHeader
          eyebrow="Performance analytics"
          title={canViewTeam ? 'Employee tracker' : 'My performance tracker'}
          description="Graph-based attendance, leave, and productivity insights for every team member."
          actions={periodButtons}
        />

        {loading && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 px-4 py-3 text-sm text-slate-300">
            Loading tracker graphs...
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-900/30 px-4 py-3 text-sm text-rose-200">{error}</div>
        )}

        <TopTracker items={trackerItems} />

        <section className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <ChartCard title="Team attendance trend" description="Daily present, late, absent, and on-leave counts.">
            {teamTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={teamTrend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 10 }} width={28} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="present" name="Present" stroke="#6366f1" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="late" name="Late" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="absent" name="Absent" stroke="#f43f5e" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-slate-500">No trend data for this period.</p>
            )}
          </ChartCard>

          <ChartCard title="Attendance status mix" description="Distribution of attendance statuses.">
            {statusDistribution.some((s) => s.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="70%" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {statusDistribution.map((entry, index) => (
                      <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="flex h-full items-center justify-center text-sm text-slate-500">No status data yet.</p>
            )}
          </ChartCard>
        </section>

        {canViewTeam && roleDistribution.length > 0 && (
          <ChartCard title="Team by role" description="Headcount across roles.">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleDistribution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 10 }} width={28} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 12 }} />
                <Bar dataKey="value" name="Employees" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        <section>
          <h2 className="mb-4 text-lg font-semibold text-white sm:text-xl">
            {canViewTeam ? 'Individual employee graphs' : 'Your performance graph'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {employees.map((emp) => (
              <Card key={emp.id} className="border-slate-800 bg-slate-950/90">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-white">{emp.name}</h3>
                    <p className="text-xs text-slate-400 sm:text-sm">{emp.role}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold sm:text-xs ${
                      emp.performance === 'Excellent'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : emp.performance === 'Good'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {emp.performance}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs sm:text-sm">
                  <div className="rounded-xl bg-slate-900/80 p-2">
                    <p className="text-slate-400">Rate</p>
                    <p className="font-semibold text-white">{emp.attendanceRate}%</p>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 p-2">
                    <p className="text-slate-400">Present</p>
                    <p className="font-semibold text-emerald-300">{emp.presentDays}</p>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 p-2">
                    <p className="text-slate-400">Leaves</p>
                    <p className="font-semibold text-sky-300">{emp.leaveRequests}</p>
                  </div>
                </div>
                <div className="mt-4 h-28 min-w-0 sm:h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={emp.dailyTrend}>
                      <XAxis dataKey="date" hide />
                      <YAxis domain={[0, 100]} hide />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                        formatter={(value) => [`${value}%`, 'Score']}
                      />
                      <Line type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                {canViewTeam && (
                  <Button
                    onClick={() => navigate(`/dashboard/employees/${emp.id}`)}
                    className="mt-4 w-full bg-indigo-500/80 text-sm hover:bg-indigo-400"
                  >
                    View profile
                  </Button>
                )}
              </Card>
            ))}
          </div>
          {!loading && employees.length === 0 && (
            <p className="text-center text-sm text-slate-500">No employees to track. Add users and attendance records first.</p>
          )}
        </section>
      </PageShell>
    </DashboardLayout>
  );
};

export default EmployeeTrackerPage;
