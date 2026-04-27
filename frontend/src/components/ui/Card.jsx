import React from 'react';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-surface border-[0.5px] border-border2 rounded-lg p-5 ${className}`}>
      {children}
    </div>
  );
}

export function CardIcon({ icon: Icon, variant = 'blue', className = '' }) {
  const variants = {
    blue: 'bg-accent-soft text-accent',
    green: 'bg-accent2-soft text-accent2',
    amber: 'bg-warn-soft text-[#d97706]',
    red: 'bg-danger-soft text-danger'
  };

  return (
    <div className={`w-8 h-8 rounded-md flex items-center justify-center mb-3 ${variants[variant]} ${className}`}>
      {Icon && <Icon size={16} />}
    </div>
  );
}

export default Card;
