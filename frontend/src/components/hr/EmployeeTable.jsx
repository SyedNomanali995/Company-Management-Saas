import React from 'react';
import { useNavigate } from 'react-router-dom';

const EmployeeTable = ({ employees }) => {
  const navigate = useNavigate();

  return (
    <div className="table-scroll overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/90 shadow-glass sm:rounded-[2rem]">
      <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-300">
        <thead className="bg-slate-900/80 text-slate-400">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Email</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Verified</th>
            <th className="px-6 py-4">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {employees.map((employee) => (
            <tr
              key={employee._id}
              className="cursor-pointer hover:bg-slate-900/80"
              onClick={() => navigate(`/dashboard/employees/${employee._id}`)}
            >
              <td className="px-6 py-4 font-medium text-white">{employee.fullName}</td>
              <td className="px-6 py-4">{employee.email}</td>
              <td className="px-6 py-4 text-slate-100">{employee.role}</td>
              <td className="px-6 py-4">{employee.emailVerified ? 'Yes' : 'No'}</td>
              <td className="px-6 py-4">{new Date(employee.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeTable;
