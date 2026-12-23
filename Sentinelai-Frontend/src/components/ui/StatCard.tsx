import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
export function StatCard({
  label,
  value,
  detail,
  trend,
  icon,
  tone = 'silver',
}: {
  label: string;
  value: string;
  detail: string;
  trend?: number;
  icon: ReactNode;
  tone?: 'silver' | 'amber' | 'red' | 'green';
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon stat-${tone}`}>{icon}</span>
        {trend !== undefined && (
          <span className={`stat-trend ${trend >= 0 ? 'trend-up' : 'trend-down'}`}>
            {trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{' '}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-detail">{detail}</div>
    </div>
  );
}
