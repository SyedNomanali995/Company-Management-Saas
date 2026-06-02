import React from 'react';
import Button from '../ui/Button';

const AttendanceTable = ({ records, onEdit, onDelete, canManage }) => {
  return (
    <div className="table-scroll overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/90 shadow-glass sm:rounded-[2rem]">
      <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-300">
        <thead className="bg-slate-900/80 text-slate-400">
          <tr>
            <th className="px-6 py-4">Employee</th>
            <th className="px-6 py-4">Date</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Check In</th>
            <th className="px-6 py-4">Check Out</th>
            <th className="px-6 py-4">Location</th>
            {canManage && <th className="px-6 py-4">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {records.map((record) => (
            <tr key={record._id} className="hover:bg-slate-900/80">
              <td className="px-6 py-4 font-medium text-white">{record.employee?.fullName || '-'}</td>
              <td className="px-6 py-4">{new Date(record.date).toLocaleDateString()}</td>
              <td className="px-6 py-4 text-emerald-300">{record.status}</td>
              <td className="px-6 py-4">{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '-'}</td>
              <td className="px-6 py-4">{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '-'}</td>
              <td className="px-6 py-4">{record.locationType}</td>
              {canManage && (
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <Button onClick={() => onEdit(record)} className="px-3 py-1 text-xs">Edit</Button>
                    <Button onClick={() => onDelete(record._id)} className="bg-rose-500 px-3 py-1 text-xs hover:bg-rose-400">Delete</Button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceTable;
