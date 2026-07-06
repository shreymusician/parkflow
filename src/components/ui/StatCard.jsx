import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Neutral-surface metric tile. Color is used ONLY to encode status/trend,
 * never as decoration.
 */
export function StatCard({ icon: Icon, label, value, sublabel, trend, status, className = '' }) {
  const statusRing = {
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
    primary: 'text-primary',
  };
  const iconTone = status ? statusRing[status] : 'text-muted-foreground';

  return (
    <div className={`bg-surface rounded-xl border border-border shadow-sm p-4 sm:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground truncate">{label}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-display font-bold text-foreground leading-none">{value}</p>
          {sublabel && <p className="mt-1.5 text-xs text-muted-foreground">{sublabel}</p>}
        </div>
        {Icon && (
          <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-surface-muted ${iconTone}`}>
            <Icon size={20} />
          </span>
        )}
      </div>
      {trend != null && (
        <div className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${trend >= 0 ? 'text-success' : 'text-danger'}`}>
          {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {Math.abs(trend)}%
          <span className="text-muted-foreground font-normal">vs last period</span>
        </div>
      )}
    </div>
  );
}
