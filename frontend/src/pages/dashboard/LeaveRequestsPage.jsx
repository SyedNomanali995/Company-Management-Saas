import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import TopTracker from '../../components/layout/TopTracker';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import LeaveRequestForm from '../../features/dashboard/LeaveRequestForm';
import { useAuth } from '../../hooks/useAuth';
import {
  fetchLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest,
  createLeaveRequest,
} from '../../features/dashboard/dashboardApi';

const LeaveRequestsPage = () => {
  const { user } = useAuth();
  const canApprove = ['Super Admin', 'Admin', 'HR', 'Manager'].includes(user?.role);
  const [message, setMessage] = useState('');
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const loadLeaveRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchLeaveRequests();
      setLeaveRequests(data);
      setSelectedIds([]);
    } catch (err) {
      setError('Unable to load leave requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaveRequests();
  }, []);

  const pendingRequests = leaveRequests.filter((r) => r.status === 'Pending' || r.status === 'Review');
  const approvedToday = leaveRequests.filter((r) => r.status === 'Approved').length;

  const trackerItems = [
    { label: 'Pending requests', value: pendingRequests.length.toString(), description: 'Requests waiting review from HR.' },
    { label: 'Approved', value: approvedToday.toString(), description: 'Approved leave requests.' },
    { label: 'Under review', value: leaveRequests.filter((r) => r.status === 'Review').length.toString(), description: 'Requests needing additional details.' },
    { label: 'Total requests', value: leaveRequests.length.toString(), description: 'All leave requests in the system.' },
  ];

  const toggleSelection = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleApprove = async () => {
    if (selectedIds.length === 0) {
      setMessage('Select at least one leave request to approve.');
      return;
    }
    try {
      await Promise.all(selectedIds.map((id) => approveLeaveRequest(id)));
      setMessage('Selected leave requests approved.');
      await loadLeaveRequests();
    } catch (err) {
      setMessage('Failed to approve leave requests.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleReject = async () => {
    if (selectedIds.length === 0) {
      setMessage('Select at least one leave request to reject.');
      return;
    }
    try {
      await Promise.all(selectedIds.map((id) => rejectLeaveRequest(id)));
      setMessage('Selected leave requests rejected.');
      await loadLeaveRequests();
    } catch (err) {
      setMessage('Failed to reject leave requests.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleSubmitLeave = async (form) => {
    try {
      await createLeaveRequest(form);
      setMessage('Leave request submitted successfully.');
      setShowForm(false);
      await loadLeaveRequests();
    } catch (err) {
      setMessage('Failed to submit leave request.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Leave management</span>
          <h1 className="mt-3 text-4xl font-semibold text-white">Leave requests and approval workflow</h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => setShowForm(!showForm)}>Request leave</Button>
            {canApprove && (
              <>
                <Button onClick={handleApprove}>Approve selected</Button>
                <Button onClick={handleReject} className="bg-rose-500 hover:bg-rose-400">Reject selected</Button>
              </>
            )}
          </div>
        </div>

        {showForm && (
          <div className="mb-6">
            <LeaveRequestForm onSubmit={handleSubmitLeave} />
          </div>
        )}

        <TopTracker items={trackerItems} />
        {loading && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-300">Loading leave requests...</div>}
        {error && <div className="mb-6 rounded-3xl bg-red-900/50 px-5 py-4 text-sm text-red-200">{error}</div>}
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200">{message}</div>}

        <section className="grid gap-6 xl:grid-cols-[1.6fr_0.8fr]">
          <Card title="Leave requests">
            <div className="overflow-x-auto rounded-[2rem] border border-slate-800 bg-slate-950/90 shadow-glass">
              <table className="min-w-[700px] w-full divide-y divide-slate-800 text-left text-sm text-slate-300">
                <thead className="bg-slate-900/80 text-slate-400">
                  <tr>
                    {canApprove && <th className="px-6 py-4">Select</th>}
                    <th className="px-6 py-4">Employee</th>
                    <th className="px-6 py-4">Leave type</th>
                    <th className="px-6 py-4">Dates</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {leaveRequests.length > 0 ? leaveRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-slate-900/80">
                      {canApprove && (
                        <td className="px-6 py-4">
                          <input type="checkbox" checked={selectedIds.includes(request.id)} onChange={() => toggleSelection(request.id)} className="rounded border-slate-600 bg-slate-900" />
                        </td>
                      )}
                      <td className="px-6 py-4 font-medium text-white break-words whitespace-normal max-w-[180px]">{request.employee}</td>
                      <td className="px-6 py-4 break-words whitespace-normal max-w-[140px]">{request.type}</td>
                      <td className="px-6 py-4 break-words whitespace-normal max-w-[220px]">{request.dates}</td>
                      <td className={`px-6 py-4 font-semibold ${request.status === 'Approved' ? 'text-emerald-300' : request.status === 'Pending' ? 'text-amber-300' : request.status === 'Rejected' ? 'text-rose-300' : 'text-sky-300'}`}>{request.status}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={canApprove ? 5 : 4} className="px-6 py-8 text-center text-slate-500">No leave requests found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
          <Card title="Leave policy">
            <div className="space-y-4 text-sm text-slate-300">
              <p>Use the Request leave button to submit annual leave, sick leave, or work-from-home requests.</p>
              <p>HR and managers can approve or reject pending requests from the table.</p>
            </div>
          </Card>
        </section>
      </PageShell>
    </DashboardLayout>
  );
};

export default LeaveRequestsPage;
