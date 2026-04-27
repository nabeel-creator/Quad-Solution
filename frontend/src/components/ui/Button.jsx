import React from 'react';

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  children, 
  ...props 
}) {
  const baseStyles = 'inline-flex items-center justify-center font-sans font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-accent text-white hover:opacity-90 border border-transparent',
    secondary: 'bg-transparent text-accent border-[0.5px] border-accent hover:bg-accent-soft',
    ghost: 'bg-surface2 text-ink border-[0.5px] border-border2 hover:bg-surface3',
    danger: 'bg-danger-soft text-[#991b1b] hover:opacity-90 border border-transparent'
  };

  const sizes = {
    sm: 'text-[11px] px-[10px] py-[4px] rounded-[6px]',
    md: 'text-[13px] px-4 py-2 rounded-[8px]',
    lg: 'text-[15px] px-[22px] py-[11px] rounded-[10px]'
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}
export default Button;
