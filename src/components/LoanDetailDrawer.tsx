import type { LoanApplication } from "../types";
import { StatusPill } from "./StatusPill";

type LoanDetailDrawerProps = {
  loan: LoanApplication | null;
  onClose: () => void;
  onEdit?: (loan: LoanApplication) => void;
  onWithdraw?: (loan: LoanApplication) => void;
};

export function LoanDetailDrawer({
  loan,
  onClose,
  onEdit,
  onWithdraw,
}: LoanDetailDrawerProps) {
  if (!loan) return null;

  return (
    <aside className="fixed right-4 top-4 z-40 h-[calc(100vh-2rem)] w-[min(420px,calc(100vw-2rem))] overflow-auto rounded-3xl border border-white/10 bg-[#f1f5f9] p-5 shadow-2xl shadow-black/30 backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#020617]">
            Loan workspace
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#020617]-50">
            {loan.id}
          </h2>
        </div>
        <button
          className="rounded-xl border border-white/10 bg-indigo-200 px-3 py-2 text-sm font-semibold text-[#020617]-100 transition hover:bg-white/10"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div className="mt-5 space-y-3 rounded-2xl border border-white/10bg-indigo-200 p-4">
        <StatusPill status={loan.status} />
        <h3 className="text-xl font-semibold text-[#020617]-50">
          {loan.applicantName}
        </h3>
        <p className="text-sm text-[#020617]">
          {loan.branch} · {loan.relationshipOfficer}
        </p>
        {(loan.status === "Draft" || loan.status === "Pending Review") && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="rounded-xl border border-white/10 bg-indigo-500 px-4 py-2 text-sm font-semibold text-[#020617]-950 transition hover:bg-indigo-400"
              onClick={() => onEdit?.(loan)}
            >
              Edit application
            </button>
            <button
              className="rounded-xl border border-white/10 bg-rose-500 px-4 py-2 text-sm font-semibold text-[#020617]-50 transition hover:bg-rose-400"
              onClick={() => onWithdraw?.(loan)}
            >
              Withdraw application
            </button>
          </div>
        )}
        {loan.status !== "Draft" && loan.status !== "Pending Review" && (
          <p className="mt-4 rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-[#020617]-300">
            This application is closed and can only be viewed.
          </p>
        )}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <InfoCard label="Amount" value={`₦${loan.amount.toLocaleString()}`} />
        <InfoCard label="Product" value={loan.productType} />
        <InfoCard label="Collateral" value={loan.collateral} />
        <InfoCard label="Risk Flags" value={loan.riskFlags.join(", ")} />
      </div>
      <div className="mt-6">
        <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#020617]">
          Activity
        </h3>
        <div className="mt-3 space-y-4">
          {loan.activity.map((entry) => (
            <article
              key={entry.at}
              className="rounded-2xl border border-white/10bg-indigo-200 p-4"
            >
              <span className="block text-xs text-[#020617]">
                {new Date(entry.at).toLocaleString()}
              </span>
              <strong className="mt-2 block text-sm text-[#020617]-50">
                {entry.title}
              </strong>
              <p className="mt-1 text-sm leading-6 text-[#020617]-300">
                {entry.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </aside>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10bg-indigo-200 p-4">
      <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#020617]">
        {label}
      </span>
      <strong className="mt-2 block text-sm leading-6 text-[#020617]-50">
        {value}
      </strong>
    </div>
  );
}
