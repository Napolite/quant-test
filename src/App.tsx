import { useEffect, useMemo, useState } from "react";
import { loanApplications } from "./data/mockLoans";
import type { LoanApplication, LoanProduct, LoanStatus } from "./types";
import { MetricCard } from "./components/MetricCard";
import { LoanTable } from "./components/LoanTable";
import { LoanDetailDrawer } from "./components/LoanDetailDrawer";
import { NewLoanWizard } from "./components/NewLoanWizard";
import type { Draft } from "./components/NewLoanWizard";
import { exportLoansToCsv } from "./lib/csv";
const statuses: Array<"All statuses" | LoanStatus> = [
  "All statuses",
  "Pending Review",
  "Approved",
  "Declined",
  "Draft",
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
  const [loans, setLoans] = useState<LoanApplication[]>(loanApplications);
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(
    null,
  );
  const [editingLoan, setEditingLoan] = useState<LoanApplication | null>(null);
  const [withdrawCandidate, setWithdrawCandidate] =
    useState<LoanApplication | null>(null);
  const [showWizard, setShowWizard] = useState(false);
  const [message, setMessage] = useState("");

  const branches = useMemo(
    () => ["All branches", ...new Set(loans.map((loan) => loan.branch))],
    [loans],
  );
  const officers = useMemo(
    () => [
      "All officers",
      ...new Set(loans.map((loan) => loan.relationshipOfficer)),
    ],
    [loans],
  );
  const products = useMemo(
    () => ["All products", ...new Set(loans.map((loan) => loan.productType))],
    [loans],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 700);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredRows = useMemo(() => {
    const rows = loans.filter((loan) => {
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
  }, [search, status, product, branch, officer, sortKey, loans]);

  const metrics = useMemo(
    () => ({
      total: loans.length,
      pending: loans.filter((loan) => loan.status === "Pending Review").length,
      approved: loans.filter((loan) => loan.status === "Approved").length,
      declined: loans.filter((loan) => loan.status === "Declined").length,
    }),
    [loans],
  );

  const createDraftFromLoan = (loan: LoanApplication): Draft => ({
    applicantName: loan.applicantName,
    customerId: loan.customerId,
    branch: loan.branch,
    relationshipOfficer: loan.relationshipOfficer,
    productType: loan.productType,
    amount: loan.amount.toString(),
    tenorMonths: loan.tenorMonths.toString(),
    collateral: loan.collateral,
    notes: loan.activity[0]?.description ?? "",
  });

  const handleLoanAction = (
    loan: LoanApplication,
    action: "view" | "edit" | "withdraw",
  ) => {
    if (action === "view") {
      setSelectedLoan(loan);
      return;
    }

    if (action === "edit") {
      setEditingLoan(loan);
      setShowWizard(true);
      setSelectedLoan(loan);
      return;
    }

    if (action === "withdraw") {
      setWithdrawCandidate(loan);
    }
  };

  const validateAndSaveLoan = (draft: Draft) => {
    if (!editingLoan) {
      setMessage("Draft saved to local storage and ready to resume.");
      return;
    }

    setLoans((current) =>
      current.map((loan) =>
        loan.id === editingLoan.id
          ? {
              ...loan,
              applicantName: draft.applicantName,
              customerId: draft.customerId,
              branch: draft.branch,
              relationshipOfficer: draft.relationshipOfficer,
              productType: (draft.productType ||
                loan.productType) as LoanProduct,
              amount: Number(draft.amount) || loan.amount,
              tenorMonths: Number(draft.tenorMonths) || loan.tenorMonths,
              collateral: draft.collateral,
              updatedAt: new Date().toISOString(),
              activity: [
                {
                  at: new Date().toISOString(),
                  title: "Application edited",
                  description: "Loan application details were updated.",
                },
                ...loan.activity,
              ],
            }
          : loan,
      ),
    );
    setMessage("Loan application updated.");
    setEditingLoan(null);
  };

  const confirmWithdraw = () => {
    if (!withdrawCandidate) return;

    setLoans((current) =>
      current.map((loan) =>
        loan.id === withdrawCandidate.id
          ? {
              ...loan,
              status: "Declined",
              stage: "Withdrawn",
              updatedAt: new Date().toISOString(),
              activity: [
                {
                  at: new Date().toISOString(),
                  title: "Application withdrawn",
                  description:
                    "This application was withdrawn by the relationship officer.",
                },
                ...loan.activity,
              ],
            }
          : loan,
      ),
    );

    setMessage(`Loan ${withdrawCandidate.id} withdrawn.`);
    setSelectedLoan((current) =>
      current?.id === withdrawCandidate.id ? null : current,
    );
    setWithdrawCandidate(null);
  };

  const cancelWithdraw = () => setWithdrawCandidate(null);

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

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-50 sm:px-6 lg:px-8">
      <section className="mb-5 rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-black/20 backdrop-blur xl:flex xl:items-start xl:justify-between xl:gap-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
            Quant Core
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Loan origination workspace
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
            A registry, detail workspace, and guided application flow for
            relationship and credit officers.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 xl:mt-0">
          <button
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-slate-100 transition hover:bg-white/10"
            onClick={() => setShowWizard(true)}
          >
            New Loan Application
          </button>
          <button
            className="rounded-xl bg-indigo-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-indigo-300"
            onClick={exportCsv}
          >
            Export CSV
          </button>
        </div>
      </section>

      <section className="mb-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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

      <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:flex-wrap">
          <input
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
            placeholder="Search application, customer, or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            {statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
            value={product}
            onChange={(e) => setProduct(e.target.value)}
          >
            {products.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          >
            {branches.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
            value={officer}
            onChange={(e) => setOfficer(e.target.value)}
          >
            {officers.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as typeof sortKey)}
          >
            <option value="updatedAt">Sort by recent update</option>
            <option value="amount">Sort by highest amount</option>
          </select>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <h3 className="text-lg font-semibold">
              Loading registry workspace…
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Fetching loan applications and preparing filters.
            </p>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <h3 className="text-lg font-semibold">
              No applications match the current filters.
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Try clearing one or more filters or create a new application.
            </p>
          </div>
        ) : (
          <LoanTable
            rows={filteredRows}
            onSelect={setSelectedLoan}
            onAction={handleLoanAction}
          />
        )}
        {message ? (
          <p className="mt-4 text-sm font-medium text-emerald-300">{message}</p>
        ) : null}
      </section>

      <LoanDetailDrawer
        loan={selectedLoan}
        onClose={() => setSelectedLoan(null)}
        onEdit={(loan) => {
          setEditingLoan(loan);
          setShowWizard(true);
        }}
        onWithdraw={(loan) => setWithdrawCandidate(loan)}
      />

      {withdrawCandidate ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl shadow-black/40">
            <h2 className="text-xl font-semibold text-slate-50">
              Withdraw application?
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Are you sure you want to withdraw {withdrawCandidate.id}? This
              action will close the application.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 justify-end">
              <button
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
                onClick={cancelWithdraw}
              >
                Cancel
              </button>
              <button
                className="rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-slate-50 transition hover:bg-rose-400"
                onClick={confirmWithdraw}
              >
                Withdraw application
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showWizard ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <NewLoanWizard
            onClose={() => {
              setShowWizard(false);
              setEditingLoan(null);
            }}
            onSave={(draft) => {
              validateAndSaveLoan(draft);
              setShowWizard(false);
            }}
            initialDraft={
              editingLoan ? createDraftFromLoan(editingLoan) : undefined
            }
            title={editingLoan ? "Edit loan application" : "Start a facility"}
          />
        </div>
      ) : null}
    </main>
  );
}

export default App;
