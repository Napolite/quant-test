import type { LoanApplication } from "../types";
import { StatusPill } from "./StatusPill";

type LoanTableProps = {
  rows: LoanApplication[];
  onSelect: (row: LoanApplication) => void;
};

export function LoanTable({ rows, onSelect }: LoanTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-white/5 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            <tr>
              <th className="px-4 py-3">Application</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Officer</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-slate-950/50">
            {rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onSelect(row)}
                tabIndex={0}
                className="cursor-pointer transition hover:bg-indigo-400/5 focus:bg-indigo-400/5 focus:outline-none"
              >
                <td className="px-4 py-4 align-top">
                  <strong className="block text-sm text-slate-50">
                    {row.id}
                  </strong>
                  <span className="mt-1 block text-sm text-slate-400">
                    {row.stage}
                  </span>
                </td>
                <td className="px-4 py-4 align-top">
                  <strong className="block text-sm text-slate-50">
                    {row.applicantName}
                  </strong>
                  <span className="mt-1 block text-sm text-slate-400">
                    {row.customerId}
                  </span>
                </td>
                <td className="px-4 py-4 align-top text-sm text-slate-200">
                  {row.branch}
                </td>
                <td className="px-4 py-4 align-top text-sm text-slate-200">
                  {row.relationshipOfficer}
                </td>
                <td className="px-4 py-4 align-top">
                  <StatusPill status={row.status} />
                </td>
                <td className="px-4 py-4 align-top text-sm text-slate-200">
                  {row.productType}
                </td>
                <td className="px-4 py-4 align-top text-sm font-medium text-slate-50">
                  ₦{row.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
