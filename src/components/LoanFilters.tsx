import type { LoanStatus } from "../types";

type LoanFiltersProps = {
  search: string;
  status: "All statuses" | LoanStatus;
  product: string;
  branch: string;
  officer: string;
  sortKey: "updatedAt" | "amount";
  statuses: Array<"All statuses" | LoanStatus>;
  products: string[];
  branches: string[];
  officers: string[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: "All statuses" | LoanStatus) => void;
  onProductChange: (value: string) => void;
  onBranchChange: (value: string) => void;
  onOfficerChange: (value: string) => void;
  onSortKeyChange: (value: "updatedAt" | "amount") => void;
};

export function LoanFilters({
  search,
  status,
  product,
  branch,
  officer,
  sortKey,
  statuses,
  products,
  branches,
  officers,
  onSearchChange,
  onStatusChange,
  onProductChange,
  onBranchChange,
  onOfficerChange,
  onSortKeyChange,
}: LoanFiltersProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:flex-wrap">
      <input
        className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
        placeholder="Search application, customer, or ID"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select
        className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as typeof status)}
      >
        {statuses.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
        value={product}
        onChange={(e) => onProductChange(e.target.value)}
      >
        {products.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
        value={branch}
        onChange={(e) => onBranchChange(e.target.value)}
      >
        {branches.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
        value={officer}
        onChange={(e) => onOfficerChange(e.target.value)}
      >
        {officers.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
        value={sortKey}
        onChange={(e) => onSortKeyChange(e.target.value as typeof sortKey)}
      >
        <option value="updatedAt">Sort by recent update</option>
        <option value="amount">Sort by highest amount</option>
      </select>
    </div>
  );
}
