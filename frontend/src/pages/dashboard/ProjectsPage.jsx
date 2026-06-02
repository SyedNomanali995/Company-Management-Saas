import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import TopTracker from '../../components/layout/TopTracker';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import { useAuth } from '../../hooks/useAuth';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  fetchProjectById,
} from '../../features/dashboard/dashboardApi';

const ProjectsPage = () => {
  const { user } = useAuth();
  const canManage = ['Super Admin', 'Admin', 'HR', 'Manager'].includes(user?.role);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [form, setForm] = useState({ name: '', status: 'Planning', dueDate: '', progress: 0, description: '' });

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchProjects();
      setProjects(data);
    } catch (err) {
      setError('Unable to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const inProgress = projects.filter((p) => p.status === 'In Progress').length;
  const avgProgress = projects.length > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length) : 0;

  const trackerItems = [
    { label: 'Active initiatives', value: projects.length.toString(), description: 'Projects currently in motion.' },
    { label: 'In progress', value: inProgress.toString(), description: 'Projects actively being worked on.' },
    { label: 'Avg progress', value: `${avgProgress}%`, description: 'Average completion across projects.' },
    { label: 'On schedule', value: `${avgProgress}%`, description: 'Overall delivery progress.' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedProject) {
        await updateProject(selectedProject.id, form);
        setMessage('Project updated successfully.');
      } else {
        await createProject(form);
        setMessage('Project created successfully.');
      }
      setShowForm(false);
      setSelectedProject(null);
      setForm({ name: '', status: 'Planning', dueDate: '', progress: 0, description: '' });
      await loadProjects();
    } catch (err) {
      setMessage('Failed to save project.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleViewDetails = async (id) => {
    try {
      const project = await fetchProjectById(id);
      setSelectedProject(project);
      setForm({
        name: project.name,
        status: project.status,
        dueDate: '',
        progress: project.progress,
        description: project.description || '',
      });
      setShowForm(true);
    } catch (err) {
      setMessage('Failed to load project details.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await deleteProject(id);
      setMessage('Project deleted.');
      await loadProjects();
    } catch (err) {
      setMessage('Failed to delete project.');
    }
  };

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Projects</span>
          <h1 className="mt-3 text-4xl font-semibold text-white">Active initiatives</h1>
          {canManage && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => { setShowForm(!showForm); setSelectedProject(null); setForm({ name: '', status: 'Planning', dueDate: '', progress: 0, description: '' }); }}>New project</Button>
              <Button onClick={loadProjects} className="bg-emerald-500 hover:bg-emerald-400">Refresh roadmap</Button>
            </div>
          )}
        </div>

        {showForm && canManage && (
          <form onSubmit={handleSubmit} className="mb-6 space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
            <Input id="name" label="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-200">Status
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
                  <option>Planning</option><option>In Progress</option><option>Review</option><option>Completed</option><option>On Hold</option>
                </select>
              </label>
              <Input id="dueDate" label="Due date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />
            </div>
            <Input id="progress" label="Progress %" type="number" value={form.progress} onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })} />
            <label className="block text-sm text-slate-200">Description
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100" rows={3} />
            </label>
            <Button type="submit">{selectedProject ? 'Update project' : 'Create project'}</Button>
          </form>
        )}

        <TopTracker items={trackerItems} />
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}
        {loading && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-300">Loading projects...</div>}
        {error && <div className="mb-6 rounded-3xl bg-red-900/50 px-5 py-4 text-sm text-red-200">{error}</div>}

        <div className="grid gap-6 lg:grid-cols-3">
          {projects.length > 0 ? projects.map((project) => (
            <Card key={project.id} title={project.name} className="border-slate-800 bg-slate-950/90">
              <p className="text-sm text-slate-400">Status</p>
              <p className="mt-2 text-xl font-semibold text-white">{project.status}</p>
              <p className="mt-4 text-sm text-slate-400">Due date</p>
              <p className="mt-2 text-white">{project.dueDate}</p>
              <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-900">
                <div className="h-full rounded-full bg-indigo-500" style={{ width: `${project.progress}%` }} />
              </div>
              <p className="mt-3 text-sm text-slate-400">Progress: {project.progress}%</p>
              <div className="mt-5 flex gap-2">
                <Button onClick={() => handleViewDetails(project.id)} className="flex-1 bg-indigo-500 hover:bg-indigo-400">View details</Button>
                {canManage && <Button onClick={() => handleDelete(project.id)} className="bg-rose-500 hover:bg-rose-400">Delete</Button>}
              </div>
            </Card>
          )) : (
            <Card className="border-slate-800 bg-slate-950/90 lg:col-span-3">
              <p className="text-slate-500">No projects yet. Create one or run npm run seed:dashboard.</p>
            </Card>
          )}
        </div>
      </PageShell>
    </DashboardLayout>
  );
};

export default ProjectsPage;
