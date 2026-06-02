import api from '../../services/api';

export const loginRequest = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
};

export const registerRequest = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const logoutRequest = async () => {
    const response = await api.post('/auth/logout');
    return response.data;
};

export const forgotPasswordRequest = async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
};

export const resetPasswordRequest = async ({ token, email, password }) => {
    const response = await api.post(`/auth/reset-password?token=${token}&email=${encodeURIComponent(email)}`, { password });
    return response.data;
};

export const verifyEmailRequest = async ({ token, email }) => {
    const response = await api.get(`/auth/verify-email?token=${token}&email=${encodeURIComponent(email)}`);
    return response.data;
};

export const sendOtpRequest = async (email) => {
    const response = await api.post('/auth/send-otp', { email });
    return response.data;
};

export const verifyOtpRequest = async ({ email, code }) => {
    const response = await api.post('/auth/verify-otp', { email, code });
    return response.data;
};

export const fetchProfile = async () => {
    const response = await api.get('/users/me');
    return response.data;
};
