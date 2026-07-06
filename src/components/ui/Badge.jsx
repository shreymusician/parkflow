import React from 'react';

export function Badge({ children, variant = 'neutral', className = '', dot = false }) {
  const variants = {
    success: 'bg-success-soft text-success border-success/30',
    warning: 'bg-warning-soft text-warning border-warning/30',
    error: 'bg-danger-soft text-danger border-danger/30',
    danger: 'bg-danger-soft text-danger border-danger/30',
    primary: 'bg-primary-soft text-primary border-primary/30',
    info: 'bg-primary-soft text-primary border-primary/30',
    neutral: 'bg-surface-muted text-muted-foreground border-border',
  };

  const dotColor = {
    success: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-danger',
    danger: 'bg-danger',
    primary: 'bg-primary',
    info: 'bg-primary',
    neutral: 'bg-muted-foreground',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${variants[variant]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor[variant]}`} aria-hidden="true" />}
      {children}
    </span>
  );
}
