import { useEffect, useMemo, useState } from "react";
import {
  loanBranches,
  loanProducts,
  loanStatuses,
  relationshipOfficers,
} from "./types";
import type { LoanApplication, LoanProduct, LoanStatus } from "./types";
import { MetricCard } from "./components/MetricCard";
import { LoanFilters } from "./components/LoanFilters";
import { LoanTable } from "./components/LoanTable";
import { LoanDetailDrawer } from "./components/LoanDetailDrawer";
import { NewLoanWizard } from "./components/NewLoanWizard";
import type { Draft } from "./components/NewLoanWizard";
import { exportLoansToCsv } from "./lib/csv";
import {
  useCreateLoanApplicationMutation,
  useEditLoanApplicationMutation,
  useLoanApplicationsQuery,
  useSaveLoanDraftMutation,
  useWithdrawLoanApplicationMutation,
} from "./services/loanService";
const statuses: Array<"All statuses" | LoanStatus> = [
  "All statuses",
  ...loanStatuses,
];

const filterStorageKey = "quant-core.loan-table-filters";

type LoanTableFilters = {
  search: string;
  status: (typeof statuses)[number];
  product: string;
  branch: string;
  officer: string;
  sortKey: "updatedAt" | "amount";
};

function loadLoanTableFilters(): LoanTableFilters {
  if (typeof window === "undefined") {
    return {
      search: "",
      status: "All statuses",
      product: "All products",
      branch: "All branches",
      officer: "All officers",
      sortKey: "updatedAt",
    };
  }

  try {
    const raw = window.localStorage.getItem(filterStorageKey);
    if (!raw) {
      return {
        search: "",
        status: "All statuses",
        product: "All products",
        branch: "All branches",
        officer: "All officers",
        sortKey: "updatedAt",
      };
    }

    const parsed = JSON.parse(raw) as Partial<LoanTableFilters>;
    return {
      search: typeof parsed.search === "string" ? parsed.search : "",
      status:
        parsed.status && statuses.includes(parsed.status)
          ? parsed.status
          : "All statuses",
      product:
        typeof parsed.product === "string" ? parsed.product : "All products",
      branch:
        typeof parsed.branch === "string" ? parsed.branch : "All branches",
      officer:
        typeof parsed.officer === "string" ? parsed.officer : "All officers",
      sortKey: parsed.sortKey === "amount" ? "amount" : "updatedAt",
    };
  } catch {
    return {
      search: "",
      status: "All statuses",
      product: "All products",
      branch: "All branches",
      officer: "All officers",
      sortKey: "updatedAt",
    };
  }
}

function App() {
  const [search, setSearch] = useState(() => loadLoanTableFilters().search);
  const [status, setStatus] = useState<(typeof statuses)[number]>(
    () => loadLoanTableFilters().status,
  );
  const [product, setProduct] = useState<string>(
    () => loadLoanTableFilters().product,
  );
  const [branch, setBranch] = useState<string>(
    () => loadLoanTableFilters().branch,
  );
  const [officer, setOfficer] = useState<string>(
    () => loadLoanTableFilters().officer,
  );
  const [sortKey, setSortKey] = useState<"updatedAt" | "amount">(
    () => loadLoanTableFilters().sortKey,
  );
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(
    null,
  );
  const [editingLoan, setEditingLoan] = useState<LoanApplication | null>(null);
  const [withdrawCandidate, setWithdrawCandidate] =
    useState<LoanApplication | null>(null);
  const [showWizard, setShowWizard] = useState(false);
  const [message, setMessage] = useState("");
  const loansQuery = useLoanApplicationsQuery();
  const createMutation = useCreateLoanApplicationMutation();
  const editMutation = useEditLoanApplicationMutation();
  const draftMutation = useSaveLoanDraftMutation();
  const withdrawMutation = useWithdrawLoanApplicationMutation();

  const branches = ["All branches", ...loanBranches];
  const officers = ["All officers", ...relationshipOfficers];
  const products = ["All products", ...loanProducts];

  useEffect(() => {
    if (loansQuery.error) {
      setMessage("Unable to load loan applications from the mock API.");
    }
  }, [loansQuery.error]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const filters: LoanTableFilters = {
      search,
      status,
      product,
      branch,
      officer,
      sortKey,
    };
    window.localStorage.setItem(filterStorageKey, JSON.stringify(filters));
  }, [search, status, product, branch, officer, sortKey]);

  const loans = loansQuery.data ?? [];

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

  const buildLoanPayload = (draft: Draft, status: LoanStatus) => ({
    applicantName: draft.applicantName,
    customerId: draft.customerId,
    branch: draft.branch,
    relationshipOfficer: draft.relationshipOfficer,
    productType: (draft.productType || loanProducts[0]) as LoanProduct,
    amount: Number(draft.amount) || 0,
    tenorMonths: Number(draft.tenorMonths) || 0,
    collateral: draft.collateral,
    riskFlags: [],
    status,
    stage: status === "Draft" ? "Draft" : "Review",
    activity: [
      {
        at: new Date().toISOString(),
        title: status === "Draft" ? "Draft saved" : "Application submitted",
        description:
          status === "Draft"
            ? "The loan application was saved as a draft."
            : "The loan application was submitted for review.",
      },
    ],
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const saveDraft = (draft: Draft) => {
    const payload = buildLoanPayload(draft, "Draft" as LoanStatus);

    if (editingLoan) {
      void draftMutation
        .mutateAsync({ id: editingLoan.id, payload })
        .then(() => {
          setEditingLoan(null);
          setSelectedLoan(null);
          setMessage("Loan application draft saved.");
        })
        .catch(() => {
          setMessage("Unable to save the loan application right now.");
        });
      return;
    }

    void createMutation
      .mutateAsync(payload)
      .then(() => {
        setSelectedLoan(null);
        setEditingLoan(null);
        setMessage("New loan application created and saved as a draft.");
      })
      .catch(() => {
        setMessage("Unable to save the loan application right now.");
      });
  };

  const submitLoan = (draft: Draft) => {
    const payload = buildLoanPayload(draft, "Pending Review");

    if (editingLoan) {
      void editMutation
        .mutateAsync({ id: editingLoan.id, payload })
        .then(() => {
          setSelectedLoan(null);
          setEditingLoan(null);
          setMessage("Loan application updated and submitted.");
        })
        .catch(() => {
          setMessage("Unable to submit the loan application right now.");
        });
      return;
    }

    void createMutation
      .mutateAsync(payload)
      .then(() => {
        setSelectedLoan(null);
        setEditingLoan(null);
        setMessage("New loan application submitted.");
      })
      .catch(() => {
        setMessage("Unable to submit the loan application right now.");
      });
  };

  const confirmWithdraw = () => {
    if (!withdrawCandidate) return;

    void withdrawMutation
      .mutateAsync(withdrawCandidate.id)
      .then(() => {
        setMessage(`Loan ${withdrawCandidate.id} withdrawn and removed.`);
        setSelectedLoan((current) =>
          current?.id === withdrawCandidate.id ? null : current,
        );
        setWithdrawCandidate(null);
      })
      .catch(() => {
        setMessage("Unable to withdraw the loan application right now.");
      });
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
    <main className="min-h-screen bg-[#f1f5f9] px-4 py-8 text-[#020617]-50 sm:px-6 lg:px-8">
      <section className="mb-5 rounded-3xl border border-white/10 bg-[#f1f5f9] shadow-[2px_3px_2px_0px_rgba(0,0,0,0.2)] p-6 backdrop-blur xl:flex xl:items-start xl:justify-between xl:gap-6">
        <div className="space-y-3 text-[#020617]">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#020617]">
            Quant Core
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl text-[">
            Loan origination workspace
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-[#020617]-300 sm:text-base">
            A registry, detail workspace, and guided application flow for
            relationship and credit officers.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 xl:mt-0">
          <button
            className="rounded-xl border border-white/10 bg-[#020617] px-4 py-3 font-semibold text-[#f1f5f9] transition hover:bg-[#020617]/70"
            onClick={() => setShowWizard(true)}
          >
            New Loan Application
          </button>
          <button
            className="rounded-xl bg-indigo-400 px-4 py-3 font-semibold text-[#020617]-950 transition hover:bg-indigo-300"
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

      <section className="rounded-3xl border border-white/10 bg-[#f1f5f9] p-5 shadow-2xl shadow-black/20 backdrop-blur">
        <LoanFilters
          search={search}
          status={status}
          product={product}
          branch={branch}
          officer={officer}
          sortKey={sortKey}
          statuses={statuses}
          products={products}
          branches={branches}
          officers={officers}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onProductChange={setProduct}
          onBranchChange={setBranch}
          onOfficerChange={setOfficer}
          onSortKeyChange={setSortKey}
        />

        {loansQuery.isLoading ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <h3 className="text-lg font-semibold">
              Loading registry workspace…
            </h3>
            <p className="mt-2 text-sm text-[#020617]-300">
              Fetching loan applications and preparing filters.
            </p>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <h3 className="text-lg font-semibold">
              No applications match the current filters.
            </h3>
            <p className="mt-2 text-sm text-[#020617]-300">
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
            <h2 className="text-xl font-semibold text-[#020617]-50">
              Withdraw application?
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#020617]-300">
              Are you sure you want to withdraw {withdrawCandidate.id}? This
              action will close the application.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 justify-end">
              <button
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-[#020617]-100 transition hover:bg-white/10"
                onClick={cancelWithdraw}
              >
                Cancel
              </button>
              <button
                className="rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-[#020617]-50 transition hover:bg-rose-400"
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
              saveDraft(draft);
              setShowWizard(false);
            }}
            onSubmit={(draft) => {
              submitLoan(draft);
              setShowWizard(false);
            }}
            initialDraft={
              editingLoan ? createDraftFromLoan(editingLoan) : undefined
            }
            title={
              editingLoan ? "Edit loan application" : "Start an Application"
            }
          />
        </div>
      ) : null}
    </main>
  );
}

export default App;
