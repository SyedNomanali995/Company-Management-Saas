import React from 'react';

const Button = ({ type = 'button', children, className = '', ...props }) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 min-h-[3rem] rounded-2xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition duration-200 ease-out hover:bg-indigo-400 active:scale-[0.98] active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
