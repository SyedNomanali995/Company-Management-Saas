import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import AttendanceTable from '../../components/attendance/AttendanceTable';
import AttendanceForm from '../../features/attendance/AttendanceForm';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import { useAuth } from '../../hooks/useAuth';
import { fetchUsers } from '../../features/users/usersApi';
import {
  fetchAttendanceLogs,
  fetchAttendanceSummary,
  submitAttendance,
  updateAttendance,
  deleteAttendance,
  sendAttendanceSummary,
} from '../../features/attendance/attendanceApi';

const AttendanceDashboard = () => {
  const { user } = useAuth();
  const canManage = ['Super Admin', 'Admin', 'HR', 'Manager'].includes(user?.role);
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState({ Present: 0, Absent: 0, Late: 0, 'On Leave': 0, totalOvertime: 0 });
  const [message, setMessage] = useState('');
  const [editingRecord, setEditingRecord] = useState(null);

  const loadData = async () => {
    try {
      const [logsData, summaryData] = await Promise.all([
        fetchAttendanceLogs({ limit: 20 }),
        fetchAttendanceSummary({}),
      ]);
      setAttendance(logsData.attendance);
      setSummary(summaryData.summary);
    } catch (error) {
      setMessage(error.message || 'Unable to load attendance data');
    }
  };

  useEffect(() => {
    loadData();
    if (canManage) {
      fetchUsers().then((data) => setEmployees(data.users || [])).catch(() => {});
    }
  }, [canManage]);

  const handleRefresh = async () => {
    await loadData();
    setMessage('Attendance overview refreshed with the latest records.');
    setTimeout(() => setMessage(''), 5000);
  };

  const handleSendSummary = async () => {
    try {
      const data = await sendAttendanceSummary();
      setMessage(data.message || 'Attendance summary sent.');
    } catch (error) {
      setMessage(error.message || 'Failed to send summary');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleSubmit = async (formData, recordId) => {
    try {
      if (recordId) {
        await updateAttendance(recordId, formData);
        setMessage('Attendance record updated successfully');
      } else {
        await submitAttendance(formData);
        setMessage('Attendance record saved successfully');
      }
      setEditingRecord(null);
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Unable to save attendance');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this attendance record?')) return;
    try {
      await deleteAttendance(id);
      setMessage('Attendance record deleted.');
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Unable to delete record');
    }
  };

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Attendance System</span>
          <h1 className="mt-3 text-4xl font-semibold text-white">Daily attendance tracking</h1>
          <p className="mt-3 max-w-2xl text-slate-400">Capture attendance, monitor check-in/out, and review attendance analytics for your team.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={handleRefresh}>Refresh attendance</Button>
            <Button onClick={handleSendSummary} className="bg-emerald-500 hover:bg-emerald-400">Send summary</Button>
          </div>
        </div>
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}
        <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr] lg:gap-6">
          <div className="space-y-6">
            <Card title="Attendance summary">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Present</p><p className="mt-3 text-3xl font-semibold text-emerald-300">{summary.Present}</p></div>
                <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Absent</p><p className="mt-3 text-3xl font-semibold text-rose-300">{summary.Absent}</p></div>
                <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Late</p><p className="mt-3 text-3xl font-semibold text-amber-300">{summary.Late}</p></div>
                <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">On leave</p><p className="mt-3 text-3xl font-semibold text-sky-300">{summary['On Leave']}</p></div>
                <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Overtime hours</p><p className="mt-3 text-3xl font-semibold text-indigo-300">{summary.totalOvertime}</p></div>
              </div>
            </Card>
            <Card title="Recent attendance logs">
              <AttendanceTable records={attendance} canManage={canManage} onEdit={setEditingRecord} onDelete={handleDelete} />
            </Card>
          </div>
          <Card title={editingRecord ? 'Edit attendance' : 'Record attendance'}>
            <AttendanceForm
              key={editingRecord?._id || 'new'}
              onSubmit={handleSubmit}
              employees={employees}
              showEmployeeSelect={canManage}
              initialData={editingRecord}
            />
            {editingRecord && (
              <Button onClick={() => setEditingRecord(null)} className="mt-4 w-full bg-slate-700 hover:bg-slate-600">Cancel edit</Button>
            )}
          </Card>
        </section>
      </PageShell>
    </DashboardLayout>
  );
};

export default AttendanceDashboard;
