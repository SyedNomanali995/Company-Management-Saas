import React from 'react';

const Input = ({ label, id, type = 'text', value, onChange, placeholder, className = '' }) => {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-slate-200">
      {label}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`mt-2 w-full rounded-3xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/20 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 ${className}`}
      />
    </label>
  );
};

export default Input;
