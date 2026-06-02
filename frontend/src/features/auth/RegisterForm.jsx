import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { registerRequest, sendOtpRequest, verifyOtpRequest } from './authApi';
import { setLoading, setError, setCredentials } from './authSlice';

const RegisterForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formState, setFormState] = useState({ fullName: '', email: '', password: '' });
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
      // Standard registration (password flow)
      await registerRequest(formState);
      setMessage('Registration successful! Please verify your email before signing in.');
      setTimeout(() => navigate('/login'), 2200);
    } catch (error) {
      dispatch(setError(error.message || 'Registration failed'));
      setMessage(error.message || 'Registration failed');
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
      // Verify OTP first, then register account
      await verifyOtpRequest({ email: formState.email, code: otpCode });
      const data = await registerRequest(formState);
      // If backend returned auth token, store credentials
      if (data && data.token && data.user) {
        dispatch(setCredentials(data));
      }
      setMessage('Registration complete. Redirecting...');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      dispatch(setError(err.message || 'OTP verification or registration failed'));
      setMessage(err.message || 'OTP verification or registration failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-glass">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-white">Create account</h1>
        <p className="text-sm text-slate-400">Start building teams, tracking attendance, and managing payroll.</p>
      </div>
      {message && <div className="rounded-3xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{message}</div>}
      <Input id="fullName" label="Full name" value={formState.fullName} onChange={handleChange('fullName')} placeholder="Jane Doe" />
      <Input id="email" label="Email" type="email" value={formState.email} onChange={handleChange('email')} placeholder="jane@company.com" />
      {!otpMode && (
        <Input id="password" label="Password" type="password" value={formState.password} onChange={handleChange('password')} placeholder="Create a strong password" />
      )}
      {otpMode && (
        <div className="space-y-2">
          {!otpSent && (
            <Button type="button" onClick={handleSendOtp} className="w-full">Send OTP</Button>
          )}
          {otpSent && (
            <>
              <Input id="otp" label="OTP Code" type="text" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder="Enter 6-digit code" />
              <Button type="button" onClick={handleVerifyOtp} className="w-full">Verify & Register</Button>
            </>
          )}
        </div>
      )}
      <div className="flex items-center justify-between text-sm text-slate-400">
        <button type="button" className="text-sm text-indigo-300 hover:underline" onClick={() => { setOtpMode(!otpMode); setOtpSent(false); setOtpCode(''); setMessage(null); }}>
          {otpMode ? 'Use password' : 'Verify with OTP'}
        </button>
      </div>
      {!otpMode && <Button type="submit" className="w-full">Register</Button>}
    </form>
  );
};

export default RegisterForm;
