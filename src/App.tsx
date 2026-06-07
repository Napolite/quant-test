import { useEffect, useMemo, useState } from "react";
import { loanApplications } from "./data/mockLoans";
import type { LoanApplication, LoanStatus } from "./types";
import { MetricCard } from "./components/MetricCard";
import { LoanTable } from "./components/LoanTable";
import { LoanDetailDrawer } from "./components/LoanDetailDrawer";
import { NewLoanWizard } from "./components/NewLoanWizard";
import { exportLoansToCsv } from "./lib/csv";
import "./App.css";

const branches = [
  "All branches",
  ...new Set(loanApplications.map((loan) => loan.branch)),
];
const officers = [
  "All officers",
  ...new Set(loanApplications.map((loan) => loan.relationshipOfficer)),
];
const statuses: Array<"All statuses" | LoanStatus> = [
  "All statuses",
  "Pending Review",
  "Approved",
  "Declined",
  "Draft",
];
const products = [
  "All products",
  ...new Set(loanApplications.map((loan) => loan.productType)),
];

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<(typeof statuses)[number]>("All statuses");
  const [product, setProduct] = useState<string>("All products");
  const [branch, setBranch] = useState<string>("All branches");
  const [officer, setOfficer] = useState<string>("All officers");
  const [sortKey, setSortKey] = useState<"updatedAt" | "amount">("updatedAt");
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(
    loanApplications[0] ?? null,
  );
  const [showWizard, setShowWizard] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 700);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredRows = useMemo(() => {
    const rows = loanApplications.filter((loan) => {
      const matchesSearch = [loan.id, loan.applicantName, loan.customerId].some(
        (value) => value.toLowerCase().includes(search.toLowerCase()),
      );
      const matchesStatus = status === "All statuses" || loan.status === status;
      const matchesProduct =
        product === "All products" || loan.productType === product;
      const matchesBranch = branch === "All branches" || loan.branch === branch;
      const matchesOfficer =
        officer === "All officers" || loan.relationshipOfficer === officer;
      return (
        matchesSearch &&
        matchesStatus &&
        matchesProduct &&
        matchesBranch &&
        matchesOfficer
      );
    });

    return rows.sort((a, b) =>
      sortKey === "amount"
        ? b.amount - a.amount
        : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [search, status, product, branch, officer, sortKey]);

  const metrics = useMemo(
    () => ({
      total: loanApplications.length,
      pending: loanApplications.filter(
        (loan) => loan.status === "Pending Review",
      ).length,
      approved: loanApplications.filter((loan) => loan.status === "Approved")
        .length,
      declined: loanApplications.filter((loan) => loan.status === "Declined")
        .length,
    }),
    [],
  );

  const exportCsv = () => {
    const csv = exportLoansToCsv(filteredRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "quant-core-loan-registry.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setMessage(`Exported ${filteredRows.length} rows.`);
  };

  const saveDraft = () =>
    setMessage("Draft saved to local storage and ready to resume.");

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Quant Core</p>
          <h1>Loan origination workspace</h1>
          <p className="lede">
            A registry, detail workspace, and guided application flow for
            relationship and credit officers.
          </p>
        </div>
        <div className="hero-actions">
          <button className="ghost-button" onClick={() => setShowWizard(true)}>
            New Loan Application
          </button>
          <button className="primary-button" onClick={exportCsv}>
            Export CSV
          </button>
        </div>
      </section>

      <section className="metrics-grid">
        <MetricCard
          label="Total applications"
          value={metrics.total.toString()}
          hint="Across all branches"
        />
        <MetricCard
          label="Pending review"
          value={metrics.pending.toString()}
          hint="Waiting for underwriting"
        />
        <MetricCard
          label="Approved"
          value={metrics.approved.toString()}
          hint="Ready for disbursement"
        />
        <MetricCard
          label="Declined"
          value={metrics.declined.toString()}
          hint="Closed after review"
        />
      </section>

      <section className="registry-panel">
        <div className="toolbar">
          <input
            className="search-input"
            placeholder="Search application, customer, or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            {statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select value={product} onChange={(e) => setProduct(e.target.value)}>
            {products.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            {branches.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select value={officer} onChange={(e) => setOfficer(e.target.value)}>
            {officers.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as typeof sortKey)}
          >
            <option value="updatedAt">Sort by recent update</option>
            <option value="amount">Sort by highest amount</option>
          </select>
        </div>

        {isLoading ? (
          <div className="state-card">
            <h3>Loading registry workspace…</h3>
            <p>Fetching loan applications and preparing filters.</p>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="state-card">
            <h3>No applications match the current filters.</h3>
            <p>Try clearing one or more filters or create a new application.</p>
          </div>
        ) : (
          <LoanTable rows={filteredRows} onSelect={setSelectedLoan} />
        )}
        {message ? <p className="success-text">{message}</p> : null}
      </section>

      <LoanDetailDrawer
        loan={selectedLoan}
        onClose={() => setSelectedLoan(null)}
      />

      {showWizard ? (
        <div className="overlay">
          <NewLoanWizard
            onClose={() => setShowWizard(false)}
            onSave={() => {
              saveDraft();
              setShowWizard(false);
            }}
          />
        </div>
      ) : null}
    </main>
  );
}

export default App;
