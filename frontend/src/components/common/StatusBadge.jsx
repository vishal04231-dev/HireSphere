const STATUS_STYLES = {
  // Application statuses
  Applied: 'bg-surface-container text-on-surface-variant border-outline-variant',
  'Under Review': 'bg-primary-soft text-primary-hover border-primary-line',
  Shortlisted: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'Interview Scheduled': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Selected: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Rejected: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',

  // Company / Moderation / Job / Interview statuses
  approved: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  open: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  pending: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  rejected: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  closed: 'bg-surface-container text-on-surface-variant border-outline-variant',
  expired: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Scheduled: 'bg-primary-soft text-primary-hover border-primary-line',
  Rescheduled: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Completed: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Cancelled: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  resolved: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  dismissed: 'bg-surface-container text-on-surface-variant border-outline-variant',

  // Scorecard recommendations
  'Strong Hire': 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Hire: 'bg-primary-soft text-primary-hover border-primary-line',
  Hold: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'No Hire': 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-surface-container text-on-surface-variant border-outline-variant';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-semibold tracking-wide capitalize whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
}
