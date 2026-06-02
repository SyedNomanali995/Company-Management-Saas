import Card from '../ui/Card';

const TopTracker = ({ items }) => {
  if (!items?.length) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="border-slate-800 bg-slate-950/95 p-3 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[10px] uppercase tracking-[0.2em] text-slate-400 sm:text-xs sm:tracking-[0.35em]">
                {item.label}
              </p>
              <p className="mt-2 text-xl font-semibold text-white sm:mt-3 sm:text-3xl">{item.value}</p>
            </div>
            {item.change && (
              <span
                className={`shrink-0 rounded-2xl px-2 py-1 text-[10px] font-semibold sm:rounded-3xl sm:px-3 sm:py-2 sm:text-sm ${
                  item.change.includes('-') ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'
                }`}
              >
                {item.change}
              </span>
            )}
          </div>
          {item.description && (
            <p className="mt-2 line-clamp-2 text-xs text-slate-400 sm:mt-4 sm:text-sm">{item.description}</p>
          )}
        </Card>
      ))}
    </div>
  );
};

export default TopTracker;
