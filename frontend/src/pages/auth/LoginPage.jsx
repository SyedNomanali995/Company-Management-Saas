import { Link } from 'react-router-dom';
import LoginForm from '../../features/auth/LoginForm';

const LoginPage = () => {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <div className="space-y-4 text-center">
            <p className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">Welcome back</p>
            <h1 className="text-4xl font-semibold text-white">Company Management Login</h1>
            <p className="mx-auto max-w-2xl text-slate-400">Securely manage employee workflows, attendance, payroll, and reporting from one central dashboard.</p>
          </div>
        </div>
        <LoginForm />
        <div className="mt-4 text-center text-sm text-slate-400">
          <Link to="/">Back to home</Link>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
