type MetricCardProps = {
  label: string;
  value: string;
  hint: string;
};

export function MetricCard({ label, value, hint }: MetricCardProps) {
  return (
    <article className="rounded-3xl border border-white/10 bg-[#f1f5f9] p-5 shadow-2xl shadow-black/20 backdrop-blur">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#020617]">
          {label}
        </p>
        <p className="text-3xl font-semibold tracking-tight text-[#020617]-50">
          {value}
        </p>
      </div>
      <p className="mt-3 text-sm text-[#020617]">{hint}</p>
    </article>
  );
}
