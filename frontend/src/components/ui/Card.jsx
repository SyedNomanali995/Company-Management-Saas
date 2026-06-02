import React from 'react';

const Card = ({ title, children, className = '' }) => {
  return (
    <section className={`rounded-[2rem] border border-slate-800 bg-slate-900/80 p-6 shadow-glass backdrop-blur-xl ${className}`}>
      {title && <h2 className="mb-4 text-xl font-semibold text-white">{title}</h2>}
      {children}
    </section>
  );
};

export default Card;
