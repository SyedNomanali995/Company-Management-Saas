import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import TopTracker from '../../components/layout/TopTracker';
import { fetchUserById, sendUserMessage, updateUser } from '../../features/users/usersApi';
import { useAuth } from '../../hooks/useAuth';

const EmployeeProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [profileStats, setProfileStats] = useState(null);
  const [message, setMessage] = useState('');
  const [messageText, setMessageText] = useState('');
  const canManage = ['Super Admin', 'Admin', 'HR'].includes(currentUser?.role);

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        const data = await fetchUserById(id);
        setEmployee(data.user);
        setProfileStats(data.stats);
      } catch (error) {
        setMessage(error.message || 'Unable to load employee details');
      }
    };
    loadEmployee();
  }, [id]);

  const trackerItems = [
    { label: 'Current status', value: profileStats?.status || 'Loading...', description: 'Account status.' },
    { label: 'Verified', value: employee?.emailVerified ? 'Yes' : 'No', description: 'Email verification status.' },
    { label: 'Leave requests', value: profileStats?.leaveRequests?.toString() || '0', description: 'Total leave requests submitted.' },
    { label: 'Activity score', value: `${profileStats?.activityScore || 0}%`, description: 'Profile engagement score.' },
  ];

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    try {
      await sendUserMessage(id, messageText);
      setMessage('Message sent successfully.');
      setMessageText('');
    } catch (error) {
      setMessage(error.message || 'Failed to send message');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleVerify = async () => {
    try {
      const data = await updateUser(id, { emailVerified: true });
      setEmployee(data.user);
      setMessage('Employee marked as verified.');
    } catch (error) {
      setMessage(error.message || 'Failed to update employee');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Employee profile</span>
            <h1 className="mt-3 text-4xl font-semibold text-white">{employee ? employee.fullName : 'Loading...'}</h1>
          </div>
          <Button onClick={() => navigate('/dashboard/employees')}>Back to employees</Button>
        </div>

        <TopTracker items={trackerItems} />
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}

        {employee && (
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <Card title="Profile details">
              <div className="space-y-4 text-slate-300">
                <p><span className="font-semibold text-white">Email:</span> {employee.email}</p>
                <p><span className="font-semibold text-white">Role:</span> {employee.role}</p>
                <p><span className="font-semibold text-white">Verified:</span> {employee.emailVerified ? 'Yes' : 'No'}</p>
                <p><span className="font-semibold text-white">Joined:</span> {new Date(employee.createdAt).toLocaleDateString()}</p>
                <p><span className="font-semibold text-white">Status:</span> {profileStats?.status}</p>
                {canManage && !employee.emailVerified && (
                  <Button onClick={handleVerify} className="bg-emerald-500 hover:bg-emerald-400">Mark as verified</Button>
                )}
              </div>
            </Card>
            <Card title="Send message">
              <div className="space-y-4">
                <Input id="message" label="Message" value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Write a message..." />
                <Button onClick={handleSendMessage} className="w-full bg-emerald-500 hover:bg-emerald-400">Send message</Button>
              </div>
            </Card>
          </div>
        )}
      </PageShell>
    </DashboardLayout>
  );
};

export default EmployeeProfilePage;
