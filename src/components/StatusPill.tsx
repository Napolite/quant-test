import type { LoanStatus } from "../types";

export function StatusPill({ status }: { status: LoanStatus }) {
  const classes: Record<LoanStatus, string> = {
    "Pending Review": "bg-amber-400/15 text-amber-200 ring-1 ring-inset ring-amber-400/30",
    Approved: "bg-emerald-400/15 text-emerald-200 ring-1 ring-inset ring-emerald-400/30",
    Declined: "bg-rose-400/15 text-rose-200 ring-1 ring-inset ring-rose-400/30",
    Draft: "bg-slate-400/15 text-slate-200 ring-1 ring-inset ring-slate-400/30",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${classes[status]}`}>
      {status}
    </span>
  );
}
