import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const AttendanceForm = ({ onSubmit, employees = [], showEmployeeSelect = false, initialData = null }) => {
  const [form, setForm] = useState({
    employeeId: '',
    date: new Date().toISOString().slice(0, 10),
    status: 'Present',
    checkIn: '',
    checkOut: '',
    locationType: 'Office',
    locationDetails: '',
    overtimeHours: 0,
    notes: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        employeeId: initialData.employee?._id || initialData.employee || '',
        date: new Date(initialData.date).toISOString().slice(0, 10),
        status: initialData.status,
        checkIn: initialData.checkIn ? new Date(initialData.checkIn).toISOString().slice(0, 16) : '',
        checkOut: initialData.checkOut ? new Date(initialData.checkOut).toISOString().slice(0, 16) : '',
        locationType: initialData.locationType,
        locationDetails: initialData.locationDetails || '',
        overtimeHours: initialData.overtimeHours || 0,
        notes: initialData.notes || '',
      });
    }
  }, [initialData]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const payload = { ...form };
    if (!payload.employeeId) delete payload.employeeId;
    onSubmit(payload, initialData?._id);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6 shadow-glass">
      {showEmployeeSelect && (
        <label className="block text-sm font-medium text-slate-200">
          Employee
          <select value={form.employeeId} onChange={handleChange('employeeId')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100">
            <option value="">Select employee (self if empty)</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp._id}>{emp.fullName}</option>
            ))}
          </select>
        </label>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Input id="attendance-date" label="Date" type="date" value={form.date} onChange={handleChange('date')} />
        <label className="block text-sm font-medium text-slate-200">
          Status
          <select value={form.status} onChange={handleChange('status')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30">
            <option>Present</option>
            <option>Absent</option>
            <option>Late</option>
            <option>On Leave</option>
          </select>
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Input id="check-in" label="Check-in" type="datetime-local" value={form.checkIn} onChange={handleChange('checkIn')} />
        <Input id="check-out" label="Check-out" type="datetime-local" value={form.checkOut} onChange={handleChange('checkOut')} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-200">
          Location Type
          <select value={form.locationType} onChange={handleChange('locationType')} className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30">
            <option>Office</option>
            <option>Remote</option>
            <option>GPS</option>
            <option>QR</option>
          </select>
        </label>
        <Input id="overtime-hours" label="Overtime hours" type="number" value={form.overtimeHours} onChange={handleChange('overtimeHours')} />
      </div>
      <label className="block text-sm font-medium text-slate-200">
        Location details
        <input
          id="location-details"
          type="text"
          value={form.locationDetails}
          onChange={handleChange('locationDetails')}
          className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
          placeholder="GPS coordinates or office desk"
        />
      </label>
      <label className="block text-sm font-medium text-slate-200">
        Notes
        <textarea
          value={form.notes}
          onChange={handleChange('notes')}
          className="mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
          rows="3"
          placeholder="Optional attendance notes"
        />
      </label>
      <Button type="submit" className="w-full">{initialData ? 'Update attendance' : 'Submit attendance'}</Button>
    </form>
  );
};

export default AttendanceForm;
