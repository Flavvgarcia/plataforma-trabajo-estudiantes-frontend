type RatingBarProps = {
  label: string;
  value: number;
  max?: number;
};

export default function RatingBar({ label, value, max = 5 }: RatingBarProps) {
  const percent = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3 text-[13.5px]">
        <span className="text-pizarra">{label}</span>
        <span className="font-bold tabular-nums text-tinta">{value.toFixed(1)}</span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-tinte"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div className="h-full rounded-full bg-marca" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
