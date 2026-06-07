import type { LoanApplication } from "../types";
import { StatusPill } from "./StatusPill";

type LoanDetailDrawerProps = {
  loan: LoanApplication | null;
  onClose: () => void;
};

export function LoanDetailDrawer({ loan, onClose }: LoanDetailDrawerProps) {
  if (!loan) return null;

  return (
    <aside className="drawer">
      <div className="drawer-header">
        <div>
          <p className="eyebrow">Loan workspace</p>
          <h2>{loan.id}</h2>
        </div>
        <button className="ghost-button" onClick={onClose}>Close</button>
      </div>
      <div className="drawer-section">
        <StatusPill status={loan.status} />
        <h3>{loan.applicantName}</h3>
        <p>{loan.branch} · {loan.relationshipOfficer}</p>
      </div>
      <div className="drawer-grid">
        <div><span>Amount</span><strong>₦{loan.amount.toLocaleString()}</strong></div>
        <div><span>Product</span><strong>{loan.productType}</strong></div>
        <div><span>Collateral</span><strong>{loan.collateral}</strong></div>
        <div><span>Risk Flags</span><strong>{loan.riskFlags.join(", ")}</strong></div>
      </div>
      <div className="timeline">
        <h3>Activity</h3>
        {loan.activity.map((entry) => (
          <article key={entry.at}>
            <span>{new Date(entry.at).toLocaleString()}</span>
            <strong>{entry.title}</strong>
            <p>{entry.description}</p>
          </article>
        ))}
      </div>
    </aside>
  );
}

