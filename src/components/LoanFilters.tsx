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
        className="min-w-0 flex-1 rounded-xl border border-slate/10 bg-[#f1f5f9] px-5 py-3 text-[#020617]-50 outline-none transition placeholder:text-[#020617]-500"
        placeholder="Search application ID, orcustomer"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select
        className="rounded-xl focus:outline-[red] border border-white bg-[#f1f5f9] px-5 py-3 text-[#020617]-50 outline-none transition"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as typeof status)}
      >
        {statuses.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl focus:outline-[red] border border-white/10 bg-[#f1f5f9] px-5 py-3 text-[#020617]-50 outline-none transition"
        value={product}
        onChange={(e) => onProductChange(e.target.value)}
      >
        {products.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl focus:outline-[red] border border-white/10 bg-[#f1f5f9] px-5 py-3 text-[#020617]-50 outline-none transition"
        value={branch}
        onChange={(e) => onBranchChange(e.target.value)}
      >
        {branches.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl focus:outline-[red] border border-white/10 bg-[#f1f5f9] px-5 py-3 text-[#020617]-50 outline-none transition"
        value={officer}
        onChange={(e) => onOfficerChange(e.target.value)}
      >
        {officers.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
      <select
        className="rounded-xl focus:outline-[red] border border-white/10 bg-[#f1f5f9] px-5 py-3 text-[#020617]-50 outline-none transition"
        value={sortKey}
        onChange={(e) => onSortKeyChange(e.target.value as typeof sortKey)}
      >
        <option value="updatedAt">Sort by recent update</option>
        <option value="amount">Sort by highest amount</option>
      </select>
    </div>
  );
}
