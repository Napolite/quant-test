import type { LoanStatus } from "../types";

export function StatusPill({ status }: { status: LoanStatus }) {
  return <span className={`status-pill status-${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>;
}

