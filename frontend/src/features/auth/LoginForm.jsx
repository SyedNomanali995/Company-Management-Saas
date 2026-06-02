import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { getDefaultDashboardPath } from '../../utils/permissions';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { loginRequest, sendOtpRequest, verifyOtpRequest } from './authApi';
import { setCredentials, setLoading, setError } from './authSlice';

const LoginForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formState, setFormState] = useState({ email: '', password: '' });
  const [otpMode, setOtpMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [message, setMessage] = useState(null);

  const handleChange = (field) => (event) => {
    setFormState({ ...formState, [field]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    dispatch(setLoading());
    try {
      const data = await loginRequest(formState);
      dispatch(setCredentials(data));
      navigate(getDefaultDashboardPath(data.user.role));
    } catch (error) {
      dispatch(setError(error.message || 'Login failed'));
      setMessage(error.message || 'Login failed');
    }
  };

  const handleSendOtp = async () => {
    if (!formState.email) {
      setMessage('Please enter your email first');
      return;
    }
    dispatch(setLoading());
    try {
      const res = await sendOtpRequest(formState.email);
      setOtpSent(true);
      setMessage(res.message || 'OTP sent to your email');
    } catch (err) {
      dispatch(setError(err.message || 'Failed to send OTP'));
      setMessage(err.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOtp = async () => {
    if (!formState.email || !otpCode) {
      setMessage('Provide email and OTP code');
      return;
    }
    dispatch(setLoading());
    try {
      const data = await verifyOtpRequest({ email: formState.email, code: otpCode });
      dispatch(setCredentials(data));
      navigate(getDefaultDashboardPath(data.user.role));
    } catch (err) {
      dispatch(setError(err.message || 'OTP verification failed'));
      setMessage(err.message || 'OTP verification failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-glass">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-white">Sign in</h1>
        <p className="text-sm text-slate-400">Access your company control center with secure login.</p>
      </div>
      {message && <div className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{message}</div>}
      <Input id="email" label="Email" type="email" value={formState.email} onChange={handleChange('email')} placeholder="admin@company.com" />
      {!otpMode && (
        <Input id="password" label="Password" type="password" value={formState.password} onChange={handleChange('password')} placeholder="Enter secure password" />
      )}
      {otpMode && (
        <div className="space-y-2">
          {!otpSent && (
            <Button type="button" onClick={handleSendOtp} className="w-full">Send OTP</Button>
          )}
          {otpSent && (
            <>
              <Input id="otp" label="OTP Code" type="text" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder="Enter 6-digit code" />
              <Button type="button" onClick={handleVerifyOtp} className="w-full">Verify OTP</Button>
            </>
          )}
        </div>
      )}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <Link to="/forgot-password" className="hover:text-indigo-300">Forgot password?</Link>
        <button type="button" className="ml-4 text-sm text-indigo-300 hover:underline" onClick={() => { setOtpMode(!otpMode); setOtpSent(false); setOtpCode(''); setMessage(null); }}>
          {otpMode ? 'Use password' : 'Use OTP'}
        </button>
      </div>
      {!otpMode && <Button type="submit" className="w-full">Sign In</Button>}
    </form>
  );
};

export default LoginForm;
