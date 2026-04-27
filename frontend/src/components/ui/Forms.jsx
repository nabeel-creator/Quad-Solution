import React from 'react';

export function FormGroup({ label, error, children, className = '' }) {
  return (
    <div className={`mb-3 ${className}`}>
      {label && (
        <label className="block text-[10px] text-ink3 mb-1 uppercase tracking-[0.07em]">
          {label}
        </label>
      )}
      {children}
      {error && <div className="text-[11px] text-danger mt-1">{error}</div>}
    </div>
  );
}

export const Input = React.forwardRef(({ error, className = '', ...props }, ref) => {
  const baseStyle = "w-full px-3 py-2 border-[0.5px] rounded-md text-[13px] font-sans bg-white text-ink placeholder:text-ink3 outline-none transition-colors";
  const stateStyle = error 
    ? "border-danger focus:border-danger" 
    : "border-border2 focus:border-accent";
    
  return (
    <input 
      ref={ref}
      className={`${baseStyle} ${stateStyle} ${className}`} 
      {...props} 
    />
  );
});

Input.displayName = 'Input';

export const Select = React.forwardRef(({ error, children, className = '', ...props }, ref) => {
  const baseStyle = "w-full px-3 py-2 border-[0.5px] rounded-md text-[13px] font-sans bg-white text-ink outline-none transition-colors appearance-auto";
  const stateStyle = error 
    ? "border-danger focus:border-danger" 
    : "border-border2 focus:border-accent";

  return (
    <select
      ref={ref}
      className={`${baseStyle} ${stateStyle} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});

Select.displayName = 'Select';
