import React from 'react';

export function StatusChip({ status, className = '' }) {
  const config = {
    'Draft': 'bg-surface2 text-ink3',
    'Submitted': 'bg-accent-soft text-accent',
    'In Review': 'bg-warn-soft text-[#92400e]',
    'Pending Info': 'bg-danger-soft text-[#991b1b]',
    'Verification': 'bg-accent-soft text-[#1e429f]',
    'Committee': 'bg-[#fdf4ff] text-[#7e22ce]',
    'Approved': 'bg-accent2-soft text-accent2',
    'Conditional': 'bg-warn-soft text-[#92400e]',
    'Denied': 'bg-danger-soft text-[#991b1b]',
    'Withdrawn': 'bg-surface2 text-ink3',
    'Expired': 'bg-danger-soft text-danger',
  };

  const styles = config[status] || 'bg-surface2 text-ink3';

  return (
    <span className={`inline-flex items-center gap-[6px] px-[10px] py-[5px] rounded-full text-[11px] font-medium leading-none ${styles} ${className}`}>
      <span className="w-[6px] h-[6px] rounded-full bg-current shrink-0" />
      {status}
    </span>
  );
}
export default StatusChip;
