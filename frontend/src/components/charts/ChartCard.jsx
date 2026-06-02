import Card from '../ui/Card';

const ChartCard = ({ title, description, children, className = '' }) => (
  <Card title={title} className={`border-slate-800 bg-slate-950/90 ${className}`}>
    {description && <p className="-mt-2 mb-4 text-sm text-slate-400">{description}</p>}
    <div className="chart-container min-w-0">{children}</div>
  </Card>
);

export default ChartCard;
