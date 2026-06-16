import type { LoanApplication } from "../types";
import { useRef, useState } from "react";
import { StatusPill } from "./StatusPill";
import useClickOutside from "../lib/useClickOutside";

type LoanTableProps = {
  rows: LoanApplication[];
  onSelect: (row: LoanApplication) => void;
  onAction: (
    row: LoanApplication,
    action: "view" | "edit" | "withdraw",
  ) => void;
};

export function LoanTable({ rows, onSelect, onAction }: LoanTableProps) {
  return (
    <div className="lg:overflow-visible oveflow-hidden rounded-2xl border border-white/10">
      <div className="lg:overflow-visible overflow-x-auto">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-white/5 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#020617]">
            <tr>
              <th className="px-4 py-3">Application</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">Officer</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 bg-[#f1f5f9] text-[#020617]-50">
            {rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onSelect(row)}
                tabIndex={0}
                className="cursor-pointer transition hover:bg-indigo-400/20 focus:bg-indigo-400/5 focus:outline-none"
              >
                <td className="px-4 py-4 align-top">
                  <strong className="block text-sm text-[#020617]-50">
                    {row.id}
                  </strong>
                  <span className="mt-1 block text-sm text-[#020617]">
                    {row.stage}
                  </span>
                </td>
                <td className="px-4 py-4 align-top">
                  <strong className="block text-sm text-[#020617]-50">
                    {row.applicantName}
                  </strong>
                  <span className="mt-1 block text-sm text-[#020617]">
                    {row.customerId}
                  </span>
                </td>
                <td className="px-4 py-4 align-top text-sm text-[#020617]-200">
                  {row.branch}
                </td>
                <td className="px-4 py-4 align-top text-sm text-[#020617]-200">
                  {row.relationshipOfficer}
                </td>
                <td className="px-4 py-4 align-top">
                  <StatusPill status={row.status} />
                </td>
                <td className="px-4 py-4 align-top text-sm text-[#020617]-200">
                  {row.productType}
                </td>
                <td className="px-4 py-4 align-top text-sm font-medium text-[#020617]-50">
                  ₦{row.amount.toLocaleString()}
                </td>
                <td className="px-4 py-4 align-top text-right">
                  <ActionMenu loan={row} onAction={onAction} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ActionMenu({
  loan,
  onAction,
}: {
  loan: LoanApplication;
  onAction: (
    loan: LoanApplication,
    action: "view" | "edit" | "withdraw",
  ) => void;
}) {
  const [open, setOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useClickOutside(actionsRef as React.RefObject<HTMLElement>, () => {
    setOpen(false);
  });

  const options =
    loan.status === "Draft"
      ? [
          { label: "Edit", action: "edit" as const },
          { label: "Withdraw", action: "withdraw" as const },
        ]
      : loan.status === "Pending Review"
        ? [
            { label: "View details", action: "view" as const },
            { label: "Edit", action: "edit" as const },
            { label: "Withdraw", action: "withdraw" as const },
          ]
        : [{ label: "View details", action: "view" as const }];

  return (
    <div className="inline-block text-left" ref={actionsRef}>
      <div className="relative">
        <button
          type="button"
          className="rounded-[2px] border border-slate/10 rounded-md bg-white/5 px-3 py-2 text-xs font-semibold text-[#020617]-100 transition hover:bg-white/10"
          onClick={(event) => {
            event.stopPropagation();
            setOpen((value) => !value);
          }}
        >
          ...
        </button>
        {open ? (
          <div className="absolute right-0 z-20 mt-2 w-40 rounded-2xl border border-white/10 bg-[#f1f5f9] shadow-xl">
            {options.map((option) => (
              <button
                key={option.action}
                type="button"
                className="block w-full px-4 py-3 text-left text-sm text-[#020617]-100 transition hover:bg-white/10"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                  onAction(loan, option.action);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
