import { useState } from 'react';
import Button from '../../components/ui/Button';

const LEAVE_TYPES = ['Annual Leave', 'Sick Leave', 'Work From Home', 'Maternity Leave', 'Other'];

const LeaveRequestForm = ({ onSubmit }) => {
  const [form, setForm] = useState({
    type: 'Annual Leave',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
      <label className="block text-sm font-medium text-slate-200">
        Leave type
        <select value={form.type} onChange={handleChange('type')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
          {LEAVE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-200">
          Start date
          <input type="date" value={form.startDate} onChange={handleChange('startDate')} required className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100" />
        </label>
        <label className="block text-sm font-medium text-slate-200">
          End date
          <input type="date" value={form.endDate} onChange={handleChange('endDate')} required className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100" />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-200">
        Reason
        <textarea value={form.reason} onChange={handleChange('reason')} rows={3} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100" placeholder="Optional reason" />
      </label>
      <Button type="submit" className="w-full">Submit leave request</Button>
    </form>
  );
};

export default LeaveRequestForm;
