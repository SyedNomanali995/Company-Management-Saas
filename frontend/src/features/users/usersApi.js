import api from '../../services/api';

export const fetchUsers = async (query = {}) => {
    const params = new URLSearchParams(query).toString();
    const response = await api.get(`/users?${params}`);
    return response.data;
};

export const fetchUserStats = async () => {
    const response = await api.get('/users/stats');
    return response.data;
};

export const fetchUserById = async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
};

export const updateUser = async (id, data) => {
    const response = await api.put(`/users/${id}`, data);
    return response.data;
};

export const inviteUser = async (data) => {
    const response = await api.post('/users/invite', data);
    return response.data;
};

export const sendUserMessage = async (id, message) => {
    const response = await api.post(`/users/${id}/message`, { message });
    return response.data;
};
