import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { forgotPasswordRequest } from '../../features/auth/authApi';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await forgotPasswordRequest(email);
      setMessage(data.message || 'Reset link sent to your email.');
    } catch (err) {
      setError(err.message || 'Unable to send reset link.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-glass">
        <h1 className="text-3xl font-semibold text-white">Forgot password</h1>
        <p className="text-sm text-slate-400">Enter your email and we will send a reset link.</p>
        {message && <div className="rounded-3xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}
        {error && <div className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>}
        <Input id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
        <Button type="submit" className="w-full">Send reset link</Button>
        <Link to="/login" className="block text-center text-sm text-indigo-300 hover:text-indigo-200">Back to login</Link>
      </form>
    </div>
  );
};

export default ForgotPasswordPage;
