import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import TopTracker from '../../components/layout/TopTracker';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PageShell from '../../components/layout/PageShell';
import { fetchNotifications, clearNotifications, markNotificationsRead } from '../../features/dashboard/dashboardApi';

const NotificationsPage = () => {
  const [message, setMessage] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchNotifications();
      setNotifications(data);
    } catch (err) {
      setError('Unable to load notifications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async () => {
    try {
      await markNotificationsRead();
      setMessage('All notifications marked as read.');
      await loadNotifications();
    } catch (err) {
      setMessage('Failed to mark notifications as read.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const handleClear = async () => {
    try {
      await clearNotifications();
      setNotifications([]);
      setMessage('All notifications cleared.');
    } catch (err) {
      setMessage('Failed to clear notifications.');
    }
    setTimeout(() => setMessage(''), 5000);
  };

  const trackerItems = [
    { label: 'Unread alerts', value: unreadCount.toString(), description: 'Important notifications waiting for review.' },
    { label: 'Total notifications', value: notifications.length.toString(), description: 'All notifications in your feed.' },
    { label: 'Action items', value: unreadCount.toString(), description: 'Tasks requiring your response.' },
    { label: 'Resolution rate', value: notifications.length > 0 ? `${Math.round(((notifications.length - unreadCount) / notifications.length) * 100)}%` : '100%', description: 'Notification acknowledgment performance.' },
  ];

  return (
    <DashboardLayout>
      <PageShell className="animate-fade-in">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <span className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Notifications</span>
          <h1 className="mt-3 text-4xl font-semibold text-white">Recent system updates</h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={handleMarkRead}>Mark all read</Button>
            <Button onClick={handleClear}>Clear notifications</Button>
          </div>
        </div>
        <TopTracker items={trackerItems} />
        {loading && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-300 shadow-glass">Loading notifications...</div>}
        {error && <div className="mb-6 rounded-3xl bg-red-900/50 px-5 py-4 text-sm text-red-200 shadow-glass">{error}</div>}
        {message && <div className="mb-6 rounded-3xl bg-slate-900/90 px-5 py-4 text-sm text-slate-200 shadow-glass">{message}</div>}

        <div className="grid gap-6 lg:grid-cols-2">
          {notifications.length > 0 ? notifications.map((item) => (
            <Card key={item.id} className={`border-slate-800 bg-slate-950/90 ${!item.read ? 'ring-1 ring-indigo-500/30' : ''}`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">{item.title}</h2>
                  <p className="mt-2 text-slate-400">{item.description}</p>
                </div>
                <span className="text-sm text-slate-500">{item.time}</span>
              </div>
            </Card>
          )) : (
            <Card className="border-slate-800 bg-slate-950/90 lg:col-span-2">
              <p className="text-slate-500">No notifications yet. Run npm run seed:dashboard in the backend.</p>
            </Card>
          )}
        </div>
      </PageShell>
    </DashboardLayout>
  );
};

export default NotificationsPage;
