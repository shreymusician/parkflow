import React from 'react';

/** Occupancy percentage -> shared success/warning/danger color language. */
export function occupancyStatus(pct) {
  if (pct >= 90) return 'danger';
  if (pct >= 70) return 'warning';
  return 'success';
}

const statusVar = {
  success: 'var(--success)',
  warning: 'var(--warning)',
  danger: 'var(--danger)',
};

export function OccupancyBar({ value = 0, showLabel = false, className = '' }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const status = occupancyStatus(pct);

  return (
    <div className={className}>
      {showLabel && (
        <div className="mb-1 flex items-center justify-between text-xs font-medium">
          <span className="text-muted-foreground">Occupancy</span>
          <span className="text-foreground">{pct}%</span>
        </div>
      )}
      <div className="occupancy-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="occupancy-fill" style={{ width: `${pct}%`, backgroundColor: statusVar[status] }} />
      </div>
    </div>
  );
}
