type RatingBarProps = {
  label: string;
  value: number;
  max?: number;
};

export default function RatingBar({ label, value, max = 5 }: RatingBarProps) {
  const percent = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[15px] text-tinta">{label}</span>
        <span className="text-[15px] font-bold text-tinta">
          {value.toFixed(1)}
        </span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-tinte"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div
          className="h-full rounded-full bg-marca"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
