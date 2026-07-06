import React from 'react';

export function Card({ children, className = '', interactive = false, ...props }) {
  return (
    <div
      className={`bg-surface rounded-xl border border-border shadow-sm overflow-hidden ${
        interactive ? 'card-interactive cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={`px-5 py-4 border-b border-border ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '', ...props }) {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div className={`px-5 py-4 bg-surface-muted border-t border-border ${className}`} {...props}>
      {children}
    </div>
  );
}
