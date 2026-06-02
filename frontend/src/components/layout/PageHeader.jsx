const PageHeader = ({ eyebrow, title, description, actions }) => (
  <section className="rounded-2xl border border-slate-800 bg-slate-950/95 p-4 shadow-glass sm:rounded-[2rem] sm:p-6 lg:p-8">
    {eyebrow && (
      <span className="text-xs uppercase tracking-[0.3em] text-indigo-300/80 sm:text-sm sm:tracking-[0.35em]">
        {eyebrow}
      </span>
    )}
    <h1 className="mt-2 text-2xl font-semibold text-white sm:mt-3 sm:text-3xl lg:text-4xl">{title}</h1>
    {description && (
      <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:mt-3 sm:text-base">{description}</p>
    )}
    {actions && <div className="mt-4 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:flex-wrap">{actions}</div>}
  </section>
);

export default PageHeader;
