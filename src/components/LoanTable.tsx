import type { LoanApplication } from "../types";
import { StatusPill } from "./StatusPill";

type LoanTableProps = {
  rows: LoanApplication[];
  onSelect: (row: LoanApplication) => void;
};

export function LoanTable({ rows, onSelect }: LoanTableProps) {
  return (
    <div className="table-shell">
      <table className="loan-table">
        <thead>
          <tr>
            <th>Application</th>
            <th>Customer</th>
            <th>Branch</th>
            <th>Officer</th>
            <th>Status</th>
            <th>Product</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} onClick={() => onSelect(row)} tabIndex={0}>
              <td>
                <strong>{row.id}</strong>
                <span>{row.stage}</span>
              </td>
              <td>
                <strong>{row.applicantName}</strong>
                <span>{row.customerId}</span>
              </td>
              <td>{row.branch}</td>
              <td>{row.relationshipOfficer}</td>
              <td>
                <StatusPill status={row.status} />
              </td>
              <td>{row.productType}</td>
              <td>₦{row.amount.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

