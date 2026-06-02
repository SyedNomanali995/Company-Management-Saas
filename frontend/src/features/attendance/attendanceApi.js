import api from '../../services/api';

export const fetchAttendanceLogs = async (query = {}) => {
    const params = new URLSearchParams(query).toString();
    const response = await api.get(`/attendance/logs?${params}`);
    return response.data;
};

export const fetchAttendanceSummary = async (query = {}) => {
    const params = new URLSearchParams(query).toString();
    const response = await api.get(`/attendance/summary?${params}`);
    return response.data;
};

export const submitAttendance = async (attendanceData) => {
    const response = await api.post('/attendance', attendanceData);
    return response.data;
};

export const updateAttendance = async (id, data) => {
    const response = await api.put(`/attendance/${id}`, data);
    return response.data;
};

export const deleteAttendance = async (id) => {
    const response = await api.delete(`/attendance/${id}`);
    return response.data;
};

export const sendAttendanceSummary = async () => {
    const response = await api.post('/attendance/summary/send');
    return response.data;
};

export const createLeaveRequest = async (data) => {
    const response = await api.post('/attendance/leaves', data);
    return response.data;
};
