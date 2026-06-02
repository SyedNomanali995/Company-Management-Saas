const PageShell = ({ children, className = '' }) => (
  <div className={`space-y-5 sm:space-y-6 ${className}`}>{children}</div>
);

export default PageShell;
