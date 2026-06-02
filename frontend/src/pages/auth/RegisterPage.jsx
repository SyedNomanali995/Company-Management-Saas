import { Link } from 'react-router-dom';
import RegisterForm from '../../features/auth/RegisterForm';

const RegisterPage = () => {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-8 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
          <div className="space-y-4 text-center">
            <p className="text-sm uppercase tracking-[0.35em] text-indigo-300/80">New to the platform</p>
            <h1 className="text-4xl font-semibold text-white">Create your company account</h1>
            <p className="mx-auto max-w-2xl text-slate-400">Build an enterprise-ready system with user and role management, dashboards, and secure access control.</p>
          </div>
        </div>
        <RegisterForm />
        <div className="mt-4 text-center text-sm text-slate-400">
          <Link to="/">Back to home</Link>
        </div>
      </div>
    </main>
  );
};

export default RegisterPage;
