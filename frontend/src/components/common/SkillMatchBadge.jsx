export default function SkillMatchBadge({ percentage = 0, showBar = false }) {
  const pct = Math.max(0, Math.min(100, Number(percentage) || 0));

  const tone =
    pct >= 80
      ? {
          pill: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
          bar: 'bg-[#10B981]',
          label: 'Strong Match',
        }
      : pct >= 50
        ? {
            pill: 'bg-primary-soft text-primary-hover border-primary-line',
            bar: 'bg-primary',
            label: 'Good Match',
          }
        : {
            pill: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
            bar: 'bg-[#F59E0B]',
            label: 'Partial Match',
          };

  if (showBar) {
    return (
      <div className="min-w-[110px]">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="font-semibold text-on-surface tabular-nums">{pct}%</span>
          <span className="text-[11px] text-on-surface-variant">{tone.label}</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-outline-variant overflow-hidden">
          <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-semibold tabular-nums ${tone.pill}`}
    >
      {pct}% Match
    </span>
  );
}
