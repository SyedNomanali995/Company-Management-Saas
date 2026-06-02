import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import TopTracker from '../../components/layout/TopTracker';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import { useAuth } from '../../hooks/useAuth';
import {
  fetchCalendarEvents,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
} from '../../features/dashboard/dashboardApi';

const CalendarPage = () => {
  const { user } = useAuth();
  const canManage = ['Super Admin', 'Admin', 'HR', 'Manager'].includes(user?.role);
  const [message, setMessage] = useState('');
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', date: '', time: '09:00 AM', type: 'Meeting', description: '' });

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchCalendarEvents();
      setCalendarEvents(data);
    } catch (err) {
      setError('Unable to load calendar events. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCalendarEvent(editingId, form);
        setMessage('Event updated successfully.');
      } else {
        await createCalendarEvent({ ...form, date: new Date(form.date).toISOString() });
        setMessage('New event added to the schedule.');
      }
      setShowForm(false);
      setEditingId(null);
      setForm({ title: '', date: '', time: '09:00 AM', type: 'Meeting', description: '' });
      await loadEvents();
    } catch (err) {
      setMessage('Failed to save event.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleSync = async () => {
    await loadEvents();
    setMessage('Calendar synced with team events.');
    setTimeout(() => setMessage(''), 5000);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await deleteCalendarEvent(id);
      setMessage('Event deleted.');
      await loadEvents();
    } catch (err) {
      setMessage('Failed to delete event.');
    }
  };

  const trackerItems = [
    { label: 'Events scheduled', value: calendarEvents.length.toString(), description: 'Meetings and milestones on the calendar.' },
    { label: 'Meetings', value: calendarEvents.filter((e) => e.type === 'Meeting').length.toString(), description: 'Scheduled team meetings.' },
    { label: 'Sync status', value: 'Up to date', description: 'Calendar sync completed successfully.' },
    { label: 'Training sessions', value: calendarEvents.filter((e) => e.type === 'Training').length.toString(), description: 'Upcoming training events.' },
  ];

  const upcomingEvents = calendarEvents.slice(0, 3);

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Team calendar</span>
          <h1 className="mt-3 text-4xl font-semibold text-white">Upcoming events and schedule</h1>
          <div className="mt-6 flex flex-wrap gap-3">
            {canManage && <Button onClick={() => setShowForm(!showForm)}>Add event</Button>}
            <Button onClick={handleSync} className="bg-emerald-500 hover:bg-emerald-400">Sync calendar</Button>
          </div>
        </div>

        {showForm && canManage && (
          <form onSubmit={handleSubmit} className="mb-6 space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
            <Input id="title" label="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <div className="grid gap-4 md:grid-cols-2">
              <Input id="date" label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              <Input id="time" label="Time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </div>
            <label className="block text-sm text-slate-200">Type
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
                <option>Meeting</option><option>Training</option><option>Finance</option><option>Workshop</option><option>Holiday</option><option>Other</option>
              </select>
            </label>
            <Button type="submit">{editingId ? 'Update event' : 'Create event'}</Button>
          </form>
        )}

        <TopTracker items={trackerItems} />
        {loading && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-300">Loading calendar...</div>}
        {error && <div className="mb-6 rounded-3xl bg-red-900/50 px-5 py-4 text-sm text-red-200">{error}</div>}
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200">{message}</div>}

        <section className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
          <Card title="Upcoming events">
            <div className="space-y-4">
              {calendarEvents.length > 0 ? calendarEvents.map((event) => (
                <div key={event.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-400">{event.date}</p>
                      <h3 className="mt-2 text-xl font-semibold text-white">{event.title}</h3>
                    </div>
                    <span className="rounded-3xl bg-slate-800 px-3 py-2 text-sm text-slate-300">{event.time}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-400">{event.type}</p>
                  {canManage && (
                    <div className="mt-4 flex gap-2">
                      <Button onClick={() => { setEditingId(event.id); setForm({ title: event.title, date: '', time: event.time, type: event.type, description: event.description || '' }); setShowForm(true); }} className="px-3 py-1 text-xs">Edit</Button>
                      <Button onClick={() => handleDelete(event.id)} className="bg-rose-500 px-3 py-1 text-xs hover:bg-rose-400">Delete</Button>
                    </div>
                  )}
                </div>
              )) : (
                <p className="text-slate-500">No events scheduled.</p>
              )}
            </div>
          </Card>
          <Card title="Work schedule">
            <div className="grid gap-4">
              {upcomingEvents.length > 0 ? upcomingEvents.map((event) => (
                <div key={event.id} className="rounded-3xl bg-slate-950/80 p-5">
                  <p className="text-sm text-slate-400">{event.title}</p>
                  <p className="mt-2 text-white">{event.date} · {event.time}</p>
                </div>
              )) : (
                <div className="rounded-3xl bg-slate-950/80 p-5 text-slate-500">No upcoming events.</div>
              )}
            </div>
          </Card>
        </section>
      </PageShell>
    </DashboardLayout>
  );
};

export default CalendarPage;
