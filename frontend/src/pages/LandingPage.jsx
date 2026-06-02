import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Footer from '../components/layout/Footer';

const features = [
  {
    title: 'Unified workforce dashboard',
    description: 'Manage employees, attendance, payroll and HR operations from a single secure platform.',
  },
  {
    title: 'Role-based access',
    description: 'Assign permissions for Admin, HR, Manager, and Employee roles to protect your data.',
  },
  {
    title: 'Live analytics',
    description: 'Track real-time attendance, leave workflows, and team activity with polished dashboards.',
  },
  {
    title: 'Modern SaaS workflow',
    description: 'Build a reliable company management experience with login, registration, and secure API integration.',
  },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.16),transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(37,99,235,0.16),transparent_30%)] text-slate-100">
      <main className="mx-auto max-w-7xl px-6 py-16">
        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex rounded-full bg-indigo-500/15 px-4 py-2 text-sm uppercase tracking-[0.35em] text-indigo-300">
              SaaS-ready HR & Operations
            </span>
            <h1 className="text-5xl font-semibold leading-tight text-white sm:text-6xl">
              Professional employee management for modern teams.
            </h1>
            <p className="max-w-2xl text-lg text-slate-300">
              Launch a polished company management application with secure authentication, role access, attendance tracking, HR workflows, and analytics dashboards.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register">
                <Button className="bg-indigo-500 hover:bg-indigo-400">Get started</Button>
              </Link>
              <Link to="/login">
                <Button className="bg-slate-800 hover:bg-slate-700">Sign in</Button>
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-950/95 p-8 shadow-glass">
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Trusted by growing teams</p>
              <h2 className="text-3xl font-semibold text-white">Everything a polished HR dashboard needs</h2>
              <p className="text-slate-400">From candidates and attendance to projects and notifications, this app is built to ship as a professional SaaS product.</p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {features.map((feature) => (
                <Card key={feature.title} className="border-slate-800 bg-slate-950/90 p-5">
                  <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-slate-400">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
