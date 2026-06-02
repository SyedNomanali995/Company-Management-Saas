import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import TopTracker from '../../components/layout/TopTracker';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import PageHeader from '../../components/layout/PageHeader';
import EmployeeTable from '../../components/hr/EmployeeTable';
import { fetchUsers, fetchUserStats, inviteUser } from '../../features/users/usersApi';

const EmployeesDashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({ verifiedPercent: 0, pendingInvites: 0, roleCount: 0 });
  const [message, setMessage] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', fullName: '', role: 'Employee' });

  const loadData = async () => {
    try {
      const [usersData, statsData] = await Promise.all([fetchUsers(), fetchUserStats()]);
      setEmployees(usersData.users || []);
      setStats(statsData);
    } catch (error) {
      setMessage(error.message || 'Unable to load employees');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = async () => {
    await loadData();
    setMessage('Employee list refreshed with the latest roster.');
    setTimeout(() => setMessage(''), 5000);
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const data = await inviteUser(inviteForm);
      setMessage(data.message || 'Invite sent successfully.');
      setShowInvite(false);
      setInviteForm({ email: '', fullName: '', role: 'Employee' });
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Unable to send invite');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const trackerItems = [
    { label: 'Total staff', value: `${employees.length}`, description: 'Employees currently in the directory.' },
    { label: 'Verified accounts', value: `${stats.verifiedPercent}%`, description: 'Email verified employee ratio.' },
    { label: 'Role types', value: `${stats.roleCount}`, description: 'Distinct roles in the organization.' },
    { label: 'Directory health', value: employees.length > 0 ? 'Good' : 'Empty', description: 'Overall roster status.' },
  ];

  const roleCounts = employees.reduce(
    (acc, employee) => {
      acc[employee.role] = (acc[employee.role] || 0) + 1;
      return acc;
    },
    { 'Super Admin': 0, Admin: 0, HR: 0, Manager: 0, Employee: 0 },
  );

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <PageHeader
          eyebrow="Employee Directory"
          title="Team members and account overview"
          description="View all registered users, roles, verification status, and join dates in one place."
          actions={(
            <>
              <Button onClick={handleRefresh}>Refresh employees</Button>
              <Button onClick={() => setShowInvite(!showInvite)} className="bg-emerald-500 hover:bg-emerald-400">Invite employee</Button>
            </>
          )}
        />

        {showInvite && (
          <form onSubmit={handleInvite} className="mb-6 space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
            <Input id="invite-email" label="Email" type="email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} placeholder="newhire@company.com" />
            <Input id="invite-name" label="Full name" value={inviteForm.fullName} onChange={(e) => setInviteForm({ ...inviteForm, fullName: e.target.value })} placeholder="Jane Doe" />
            <label className="block text-sm font-medium text-slate-200">
              Role
              <select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
                <option>Employee</option>
                <option>Manager</option>
                <option>HR</option>
                <option>Admin</option>
              </select>
            </label>
            <Button type="submit">Send invite email</Button>
          </form>
        )}

        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}

        <TopTracker items={trackerItems} />

        <section className="grid gap-4 lg:grid-cols-[1.3fr_0.9fr] lg:gap-6">
          <div className="space-y-6">
            <Card title="Employee breakdown">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(roleCounts).map(([role, count]) => (
                  <div key={role} className="rounded-3xl bg-slate-950/80 p-5">
                    <p className="text-sm text-slate-400">{role}</p>
                    <p className="mt-3 text-3xl font-semibold text-white">{count}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="All employees">
              <EmployeeTable employees={employees} />
            </Card>
          </div>
          <Card title="Quick actions">
            <div className="space-y-4 text-sm text-slate-300">
              <div className="rounded-3xl bg-slate-950/80 p-5">
                <p className="font-semibold text-white">Invite new hires</p>
                <p className="mt-2">Send registration invites directly from the invite form above.</p>
              </div>
              <div className="rounded-3xl bg-slate-950/80 p-5">
                <p className="font-semibold text-white">Role visibility</p>
                <p className="mt-2">Click any employee row to view their full profile.</p>
              </div>
            </div>
          </Card>
        </section>
      </PageShell>
    </DashboardLayout>
  );
};

export default EmployeesDashboard;
