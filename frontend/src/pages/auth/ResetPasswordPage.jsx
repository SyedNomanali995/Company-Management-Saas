import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { resetPasswordRequest } from '../../features/auth/authApi';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await resetPasswordRequest({ token, email, password });
      setMessage(data.message || 'Password reset successfully.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-glass">
        <h1 className="text-3xl font-semibold text-white">Reset password</h1>
        {message && <div className="rounded-3xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}
        {error && <div className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>}
        <Input id="password" label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter new password" />
        <Button type="submit" className="w-full">Reset password</Button>
        <Link to="/login" className="block text-center text-sm text-indigo-300 hover:text-indigo-200">Back to login</Link>
      </form>
    </div>
  );
};

export default ResetPasswordPage;
