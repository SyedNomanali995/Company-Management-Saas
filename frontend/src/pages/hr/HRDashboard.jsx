import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import CandidateTable from '../../components/hr/CandidateTable';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import NewCandidateForm from '../../features/hr/NewCandidateForm';
import {
  fetchCandidates,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  fetchInterviews,
  scheduleInterview,
  syncPipeline,
  exportCandidates,
} from '../../features/hr/hrApi';
import { fetchUsers } from '../../features/users/usersApi';

const HRDashboard = () => {
  const [candidates, setCandidates] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [openRoles, setOpenRoles] = useState(0);
  const [message, setMessage] = useState('');
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [showInterviewForm, setShowInterviewForm] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    candidateId: '',
    interviewer: '',
    scheduledAt: '',
    interviewType: 'Video',
    location: '',
    notes: '',
  });

  const loadData = async () => {
    const [candidatesData, interviewsData, usersData] = await Promise.all([
      fetchCandidates({ limit: 50 }),
      fetchInterviews(),
      fetchUsers().catch(() => ({ users: [] })),
    ]);
    setCandidates(candidatesData.candidates);
    setInterviews(interviewsData.interviews || []);
    setEmployees(usersData.users || []);
    const positions = new Set(candidatesData.candidates.map((c) => c.position));
    setOpenRoles(positions.size);
  };

  useEffect(() => {
    loadData().catch((error) => setMessage(error.message || 'Unable to load HR data'));
  }, []);

  const handleSync = async () => {
    try {
      const data = await syncPipeline();
      await loadData();
      setMessage(data.message || 'Pipeline synced.');
    } catch (error) {
      setMessage(error.message || 'Sync failed');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleExport = async () => {
    try {
      await exportCandidates();
      setMessage('Candidate pipeline exported successfully.');
    } catch (error) {
      setMessage(error.message || 'Export failed');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleCreateCandidate = async (candidateData) => {
    try {
      if (editingCandidate) {
        await updateCandidate(editingCandidate._id, candidateData);
        setMessage('Candidate updated successfully');
        setEditingCandidate(null);
      } else {
        await createCandidate(candidateData);
        setMessage('Candidate added successfully');
      }
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Candidate operation failed');
    }
  };

  const handleDeleteCandidate = async (id) => {
    if (!window.confirm('Delete this candidate?')) return;
    try {
      await deleteCandidate(id);
      setMessage('Candidate removed.');
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Delete failed');
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    try {
      await scheduleInterview(interviewForm);
      setMessage('Interview scheduled successfully.');
      setShowInterviewForm(false);
      setInterviewForm({ candidateId: '', interviewer: '', scheduledAt: '', interviewType: 'Video', location: '', notes: '' });
      await loadData();
    } catch (error) {
      setMessage(error.message || 'Failed to schedule interview');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">HR Workspace</span>
          <h1 className="mt-3 text-4xl font-semibold text-white">Recruitment and Candidate Tracking</h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={handleSync}>Sync pipeline</Button>
            <Button onClick={handleExport} className="bg-emerald-500 hover:bg-emerald-400">Export candidates</Button>
            <Button onClick={() => setShowInterviewForm(!showInterviewForm)} className="bg-indigo-500 hover:bg-indigo-400">Schedule interview</Button>
          </div>
        </div>
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}

        {showInterviewForm && (
          <form onSubmit={handleScheduleInterview} className="mb-6 space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
            <label className="block text-sm text-slate-200">Candidate
              <select value={interviewForm.candidateId} onChange={(e) => setInterviewForm({ ...interviewForm, candidateId: e.target.value })} required className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
                <option value="">Select candidate</option>
                {candidates.map((c) => <option key={c._id} value={c._id}>{c.fullName} - {c.position}</option>)}
              </select>
            </label>
            <label className="block text-sm text-slate-200">Interviewer
              <select value={interviewForm.interviewer} onChange={(e) => setInterviewForm({ ...interviewForm, interviewer: e.target.value })} required className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
                <option value="">Select interviewer</option>
                {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
              </select>
            </label>
            <Input id="scheduledAt" label="Scheduled at" type="datetime-local" value={interviewForm.scheduledAt} onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })} />
            <Input id="location" label="Location" value={interviewForm.location} onChange={(e) => setInterviewForm({ ...interviewForm, location: e.target.value })} />
            <Button type="submit">Confirm interview</Button>
          </form>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
          <div className="space-y-6">
            <Card title="Candidate pipeline overview">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Active candidates</p><p className="mt-3 text-3xl font-semibold">{candidates.length}</p></div>
                <div className="rounded-3xl bg-slate-950/80 p-5"><p className="text-sm text-slate-400">Open roles</p><p className="mt-3 text-3xl font-semibold">{openRoles}</p></div>
              </div>
            </Card>
            <Card title="Latest candidates">
              <CandidateTable candidates={candidates} onEdit={setEditingCandidate} onDelete={handleDeleteCandidate} />
            </Card>
            <Card title="Scheduled interviews">
              <ul className="space-y-3 text-sm text-slate-300">
                {interviews.length > 0 ? interviews.map((i) => (
                  <li key={i._id} className="rounded-3xl bg-slate-950/80 p-4">
                    <p className="font-medium text-white">{i.candidate?.fullName} — {i.interviewType}</p>
                    <p className="text-slate-400">{new Date(i.scheduledAt).toLocaleString()} · {i.location || 'TBD'}</p>
                  </li>
                )) : <li className="text-slate-500">No interviews scheduled yet.</li>}
              </ul>
            </Card>
          </div>
          <Card title={editingCandidate ? 'Edit candidate' : 'New candidate'}>
            <NewCandidateForm onSubmit={handleCreateCandidate} initialData={editingCandidate} />
            {editingCandidate && <Button onClick={() => setEditingCandidate(null)} className="mt-4 w-full bg-slate-700">Cancel edit</Button>}
          </Card>
        </div>
      </PageShell>
    </DashboardLayout>
  );
};

export default HRDashboard;
