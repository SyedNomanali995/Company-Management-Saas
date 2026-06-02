import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmailRequest } from '../../features/auth/authApi';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState('Verifying your email...');
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const data = await verifyEmailRequest({
          token: searchParams.get('token'),
          email: searchParams.get('email'),
        });
        setMessage(data.message || 'Email verified successfully.');
      } catch (err) {
        setError(err.message || 'Verification failed.');
        setMessage('');
      }
    };
    verify();
  }, [searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 text-center shadow-glass">
        <h1 className="text-3xl font-semibold text-white">Email verification</h1>
        {message && <p className="text-emerald-300">{message}</p>}
        {error && <p className="text-rose-300">{error}</p>}
        <Link to="/login" className="inline-block text-sm text-indigo-300 hover:text-indigo-200">Go to login</Link>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
