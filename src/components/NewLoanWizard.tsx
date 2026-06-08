import { useEffect, useMemo, useState } from "react";
import type { LoanProduct } from "../types";
import { loanBranches, loanProducts, relationshipOfficers } from "../types";

export type Draft = {
  applicantName: string;
  customerId: string;
  branch: string;
  relationshipOfficer: string;
  productType: LoanProduct | "";
  amount: string;
  tenorMonths: string;
  collateral: string;
  notes: string;
};

const initialDraft: Draft = {
  applicantName: "",
  customerId: "",
  branch: "",
  relationshipOfficer: "",
  productType: "",
  amount: "",
  tenorMonths: "",
  collateral: "",
  notes: "",
};

const steps = [
  "Customer",
  "Loan Details",
  "Supporting Data",
  "Review and Submit",
];

export function NewLoanWizard({
  onClose,
  onSave,
  initialDraft: initialLoanDraft,
  title = "Start a facility",
}: {
  onClose: () => void;
  onSave: (draft: Draft) => void;
  initialDraft?: Draft;
  title?: string;
}) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(initialLoanDraft ?? initialDraft);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    if (initialLoanDraft) {
      setDraft(initialLoanDraft);
      return;
    }

    const saved = localStorage.getItem("quant-core.loan-draft");
    if (saved) setDraft(JSON.parse(saved) as Draft);
  }, [initialLoanDraft]);

  const validationError = useMemo(() => {
    if (
      step === 0 &&
      (!draft.applicantName ||
        !draft.customerId ||
        !draft.branch ||
        !draft.relationshipOfficer)
    )
      return "Complete the customer fields to continue.";
    if (
      step === 1 &&
      (!draft.productType || !draft.amount || !draft.tenorMonths)
    )
      return "Add product and facility terms before proceeding.";
    if (step === 2 && (!draft.collateral || !draft.notes))
      return "Add supporting data or collateral notes.";
    return "";
  }, [step, draft]);

  const saveDraft = () => {
    localStorage.setItem("quant-core.loan-draft", JSON.stringify(draft));
    setSavedMessage("Draft saved locally.");
    onSave(draft);
  };

  const next = () => {
    if (!validationError) setStep((s) => Math.min(s + 1, steps.length - 1));
  };
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="w-full max-w-4xl rounded-3xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl shadow-black/30 backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            New loan application
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-50">
            {title}
          </h2>
        </div>
        <button
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {steps.map((label, index) => (
          <span
            key={label}
            className={`rounded-full px-3 py-2 text-sm font-semibold ${
              index === step
                ? "bg-indigo-400 text-slate-950"
                : index < step
                  ? "bg-emerald-400/15 text-emerald-200 ring-1 ring-inset ring-emerald-400/30"
                  : "bg-white/5 text-slate-300"
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="mt-6 min-h-[260px]">
        {step === 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Customer Name"
              value={draft.applicantName}
              onChange={(v) => setDraft({ ...draft, applicantName: v })}
            />
            <Field
              label="Customer ID"
              value={draft.customerId}
              onChange={(v) => setDraft({ ...draft, customerId: v })}
            />
            <SelectField
              label="Branch"
              value={draft.branch}
              options={loanBranches}
              placeholder="Select branch"
              onChange={(v) => setDraft({ ...draft, branch: v })}
            />
            <SelectField
              label="Relationship Officer"
              value={draft.relationshipOfficer}
              options={relationshipOfficers}
              placeholder="Select officer"
              onChange={(v) => setDraft({ ...draft, relationshipOfficer: v })}
            />
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-3 md:grid-cols-2">
            <SelectField
              label="Product Type"
              value={draft.productType}
              options={loanProducts}
              placeholder="Select product"
              onChange={(v) =>
                setDraft({ ...draft, productType: v as LoanProduct })
              }
            />
            <Field
              label="Requested Amount"
              type="number"
              value={draft.amount}
              onChange={(v) => setDraft({ ...draft, amount: v })}
            />
            <Field
              label="Tenor Months"
              type="number"
              value={draft.tenorMonths}
              onChange={(v) => setDraft({ ...draft, tenorMonths: v })}
            />
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Collateral / Support"
              value={draft.collateral}
              onChange={(v) => setDraft({ ...draft, collateral: v })}
            />
            <Field
              label="Supporting Notes"
              value={draft.notes}
              onChange={(v) => setDraft({ ...draft, notes: v })}
            />
          </div>
        )}
        {step === 3 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="font-semibold text-slate-50">
              {draft.applicantName || "Customer name"} ·{" "}
              {draft.customerId || "Customer ID"}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {draft.branch || "Branch"} ·{" "}
              {draft.relationshipOfficer || "Relationship officer"}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {draft.productType || "Product"} · ₦{draft.amount || "0"} ·{" "}
              {draft.tenorMonths || "0"} months
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {draft.collateral || "Collateral"} ·{" "}
              {draft.notes || "Supporting notes"}
            </p>
          </div>
        )}
      </div>
      {validationError ? (
        <p className="mt-4 text-sm font-medium text-rose-300">
          {validationError}
        </p>
      ) : null}
      {savedMessage ? (
        <p className="mt-2 text-sm font-medium text-emerald-300">
          {savedMessage}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={prev}
          disabled={step === 0}
        >
          Back
        </button>
        <button
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10"
          onClick={saveDraft}
        >
          Save Draft
        </button>
        {step < 3 ? (
          <button
            className="rounded-xl bg-indigo-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-300"
            onClick={next}
          >
            Continue
          </button>
        ) : (
          <button
            className="rounded-xl bg-indigo-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-300"
            onClick={() => onSave(draft)}
          >
            Submit
          </button>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
        {label}
      </span>
      <input
        type={type}
        className="rounded-xl border border-white/10 bg-slate-950 px-5 py-3 text-slate-50 outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
        {label}
      </span>
      <select
        className="rounded-xl border border-white/10 bg-slate-950 px-5 py-3 text-slate-50 outline-none transition focus:border-indigo-400"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
