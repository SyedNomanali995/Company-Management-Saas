import React from 'react';
import Button from '../ui/Button';

const CandidateTable = ({ candidates, onEdit, onDelete }) => {
  return (
    <div className="table-scroll overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/90 shadow-glass sm:rounded-[2rem]">
      <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-300">
        <thead className="bg-slate-900/80 text-slate-400">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Position</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Stage</th>
            <th className="px-6 py-4">Applied</th>
            {(onEdit || onDelete) && <th className="px-6 py-4">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {candidates.map((candidate) => (
            <tr key={candidate._id} className="hover:bg-slate-900/80">
              <td className="px-6 py-4 font-medium text-white">{candidate.fullName}</td>
              <td className="px-6 py-4">{candidate.position}</td>
              <td className="px-6 py-4 text-emerald-300">{candidate.status}</td>
              <td className="px-6 py-4">{candidate.stage}</td>
              <td className="px-6 py-4">{new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString()}</td>
              {(onEdit || onDelete) && (
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {onEdit && <Button onClick={() => onEdit(candidate)} className="px-3 py-1 text-xs">Edit</Button>}
                    {onDelete && <Button onClick={() => onDelete(candidate._id)} className="bg-rose-500 px-3 py-1 text-xs hover:bg-rose-400">Delete</Button>}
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

export default CandidateTable;
