import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  position: '',
  source: 'Website',
  status: 'Applied',
  stage: 'Screening',
  notes: '',
  resume: null,
};

const NewCandidateForm = ({ onSubmit, initialData = null }) => {
  const [formState, setFormState] = useState(initialForm);

  useEffect(() => {
    if (initialData) {
      setFormState({
        fullName: initialData.fullName || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        position: initialData.position || '',
        source: initialData.source || 'Website',
        status: initialData.status || 'Applied',
        stage: initialData.stage || 'Screening',
        notes: initialData.notes || '',
        resume: null,
      });
    } else {
      setFormState(initialForm);
    }
  }, [initialData]);

  const handleChange = (name) => (event) => {
    const value = name === 'resume' ? event.target.files[0] : event.target.value;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const submitHandler = (event) => {
    event.preventDefault();
    onSubmit(formState);
  };

  return (
    <form onSubmit={submitHandler} className="space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6 shadow-glass">
      <div className="grid gap-4 md:grid-cols-2">
        <Input id="fullName" label="Full name" value={formState.fullName} onChange={handleChange('fullName')} placeholder="Jane Doe" />
        <Input id="email" label="Email" type="email" value={formState.email} onChange={handleChange('email')} placeholder="jane@example.com" />
        <Input id="phone" label="Phone" value={formState.phone} onChange={handleChange('phone')} placeholder="+1 555 123 4567" />
        <Input id="position" label="Position" value={formState.position} onChange={handleChange('position')} placeholder="Product Manager" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-200">
          Status
          <select value={formState.status} onChange={handleChange('status')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
            <option>Applied</option>
            <option>Interviewing</option>
            <option>Offered</option>
            <option>Hired</option>
            <option>Rejected</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Stage
          <select value={formState.stage} onChange={handleChange('stage')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
            <option>Screening</option>
            <option>Interview</option>
            <option>Assessment</option>
            <option>Offer</option>
          </select>
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-200">
          Application source
          <select value={formState.source} onChange={handleChange('source')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
            <option>Website</option>
            <option>Referral</option>
            <option>LinkedIn</option>
            <option>Job Board</option>
            <option>Recruiter</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-200">
          Resume upload
          <input type="file" accept=".pdf,.doc,.docx" onChange={handleChange('resume')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100" />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-200">
        Notes
        <textarea value={formState.notes} onChange={handleChange('notes')} placeholder="Add candidate notes..." className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100" rows="4" />
      </label>
      <Button type="submit" className="w-full">{initialData ? 'Update candidate' : 'Create candidate'}</Button>
    </form>
  );
};

export default NewCandidateForm;
