import React, { forwardRef } from 'react';

const fieldBase =
  'w-full px-4 py-2.5 bg-surface border rounded-lg text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground disabled:bg-surface-muted disabled:text-muted-foreground';

function fieldState(error) {
  return error
    ? 'border-danger focus:border-danger focus-visible:ring-2 focus-visible:ring-danger/30'
    : 'border-border hover:border-muted-foreground focus:border-ring focus-visible:ring-2 focus-visible:ring-ring/30';
}

export const Input = forwardRef(({ label, error, icon: Icon, className = '', containerClassName = '', ...props }, ref) => {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && <label className="text-sm font-medium text-foreground">{label}</label>}
      <div className="relative">
        {Icon && (
          <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        )}
        <input
          ref={ref}
          className={`${fieldBase} ${Icon ? 'pl-10' : ''} ${fieldState(error)} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
});
Input.displayName = 'Input';

export const Select = forwardRef(({ label, error, className = '', containerClassName = '', children, ...props }, ref) => {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && <label className="text-sm font-medium text-foreground">{label}</label>}
      <select
        ref={ref}
        className={`${fieldBase} appearance-none pr-10 ${fieldState(error)} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
});
Select.displayName = 'Select';

export const Textarea = forwardRef(({ label, error, className = '', containerClassName = '', ...props }, ref) => {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && <label className="text-sm font-medium text-foreground">{label}</label>}
      <textarea
        ref={ref}
        className={`${fieldBase} resize-y min-h-[96px] ${fieldState(error)} ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
});
Textarea.displayName = 'Textarea';
