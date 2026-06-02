import api from '../../services/api';

export const fetchCandidates = async (query = {}) => {
    const params = new URLSearchParams(query).toString();
    const response = await api.get(`/hr/candidates?${params}`);
    return response.data;
};

export const createCandidate = async (candidateData) => {
    const formData = new FormData();
    Object.entries(candidateData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });
    const response = await api.post('/hr/candidates', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const updateCandidate = async (id, candidateData) => {
    const formData = new FormData();
    Object.entries(candidateData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });
    const response = await api.put(`/hr/candidates/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const deleteCandidate = async (id) => {
    const response = await api.delete(`/hr/candidates/${id}`);
    return response.data;
};

export const fetchInterviews = async () => {
    const response = await api.get('/hr/interviews');
    return response.data;
};

export const scheduleInterview = async (data) => {
    const response = await api.post('/hr/interviews', data);
    return response.data;
};

export const syncPipeline = async () => {
    const response = await api.get('/hr/candidates/sync');
    return response.data;
};

export const exportCandidates = async () => {
    const response = await api.get('/hr/candidates/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'candidates.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
};
