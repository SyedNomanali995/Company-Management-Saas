import { useSelector } from 'react-redux';

export const useAuth = () => {
    const auth = useSelector((state) => state.auth);
    return {
        user: auth.user,
        token: auth.token,
        status: auth.status,
        error: auth.error,
        isAuthenticated: Boolean(auth.user),
    };
};
