import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchProfile, logoutRequest } from './authApi';

const parseStoredUser = () => {
    try {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
        return null;
    }
};

const saveAuthToStorage = (user, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
};

const clearAuthStorage = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
    try {
        await logoutRequest();
    } catch (error) {
        // Clear local session even if server logout fails
    }
});

export const loadCurrentUser = createAsyncThunk(
    'auth/loadCurrentUser',
    async (_, { rejectWithValue }) => {
        try {
            const response = await fetchProfile();
            return response.user;
        } catch (error) {
            return rejectWithValue(error.message || 'Unable to load current user');
        }
    }
);

const initialState = {
    user: parseStoredUser(),
    token: localStorage.getItem('token') || null,
    status: localStorage.getItem('token') ? 'loading' : 'idle',
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials(state, action) {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.status = 'succeeded';
            state.error = null;
            saveAuthToStorage(action.payload.user, action.payload.token);
        },
        logout(state) {
            state.user = null;
            state.token = null;
            state.status = 'idle';
            state.error = null;
            clearAuthStorage();
        },
        setLoading(state) {
            state.status = 'loading';
            state.error = null;
        },
        setError(state, action) {
            state.status = 'failed';
            state.error = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadCurrentUser.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(loadCurrentUser.fulfilled, (state, action) => {
                state.user = action.payload;
                state.status = 'succeeded';
                state.error = null;
            })
            .addCase(loadCurrentUser.rejected, (state, action) => {
                state.user = null;
                state.token = null;
                state.status = 'idle';
                state.error = action.payload || 'Could not load current user';
                clearAuthStorage();
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.token = null;
                state.status = 'idle';
                state.error = null;
                clearAuthStorage();
            });
    },
});

export const { setCredentials, logout, setLoading, setError } = authSlice.actions;
export default authSlice.reducer;
