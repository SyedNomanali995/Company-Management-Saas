import api from '../../services/api';

export const fetchDashboardStats = async () => {
  const response = await api.get('/dashboard/overview');
  return response.data;
};

export const fetchAttendanceTrend = async (days = 7) => {
  const response = await api.get('/dashboard/attendance-trend', { params: { days } });
  return response.data.trend || [];
};

export const fetchEmployeeTracker = async (days = 14) => {
  const response = await api.get('/dashboard/employee-tracker', { params: { days } });
  return response.data;
};

export const downloadPerformanceReport = async () => {
  const response = await api.get('/dashboard/report', { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'performance-report.pdf');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const fetchActivities = async () => {
  const response = await api.get('/dashboard/activities');
  return response.data || [];
};

export const fetchActivityMetrics = async () => {
  const response = await api.get('/dashboard/activities/metrics');
  return response.data;
};

export const markActivitiesRead = async () => {
  const response = await api.put('/dashboard/activities/read');
  return response.data;
};

export const fetchNotifications = async () => {
  const response = await api.get('/dashboard/notifications');
  return response.data || [];
};

export const markNotificationsRead = async () => {
  const response = await api.put('/dashboard/notifications/read');
  return response.data;
};

export const clearNotifications = async () => {
  const response = await api.delete('/dashboard/notifications');
  return response.data;
};

export const fetchLeaveRequests = async () => {
  const response = await api.get('/attendance/leaves');
  return response.data || [];
};

export const createLeaveRequest = async (data) => {
  const response = await api.post('/attendance/leaves', data);
  return response.data;
};

export const approveLeaveRequest = async (leaveId) => {
  const response = await api.put(`/attendance/leaves/${leaveId}`, { status: 'approved' });
  return response.data;
};

export const rejectLeaveRequest = async (leaveId) => {
  const response = await api.put(`/attendance/leaves/${leaveId}`, { status: 'rejected' });
  return response.data;
};

export const fetchProjects = async () => {
  const response = await api.get('/dashboard/projects');
  return response.data || [];
};

export const createProject = async (data) => {
  const response = await api.post('/dashboard/projects', data);
  return response.data;
};

export const updateProject = async (id, data) => {
  const response = await api.put(`/dashboard/projects/${id}`, data);
  return response.data;
};

export const deleteProject = async (id) => {
  const response = await api.delete(`/dashboard/projects/${id}`);
  return response.data;
};

export const fetchProjectById = async (id) => {
  const response = await api.get(`/dashboard/projects/${id}`);
  return response.data;
};

export const fetchCalendarEvents = async () => {
  const response = await api.get('/dashboard/calendar/events');
  return response.data || [];
};

export const createCalendarEvent = async (eventData) => {
  const response = await api.post('/dashboard/calendar/events', eventData);
  return response.data;
};

export const updateCalendarEvent = async (id, data) => {
  const response = await api.put(`/dashboard/calendar/events/${id}`, data);
  return response.data;
};

export const deleteCalendarEvent = async (id) => {
  const response = await api.delete(`/dashboard/calendar/events/${id}`);
  return response.data;
};
