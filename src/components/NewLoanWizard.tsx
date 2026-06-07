import { useEffect, useMemo, useState } from "react";
import type { LoanProduct } from "../types";

type Draft = {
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

const initialDraft: Draft = { applicantName: "", customerId: "", branch: "", relationshipOfficer: "", productType: "", amount: "", tenorMonths: "", collateral: "", notes: "" };

const steps = ["Customer", "Loan Details", "Supporting Data", "Review and Submit"];

export function NewLoanWizard({ onClose, onSave }: { onClose: () => void; onSave: (draft: Draft) => void }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("quant-core.loan-draft");
    if (saved) setDraft(JSON.parse(saved) as Draft);
  }, []);

  const validationError = useMemo(() => {
    if (step === 0 && (!draft.applicantName || !draft.customerId || !draft.branch || !draft.relationshipOfficer)) return "Complete the customer fields to continue.";
    if (step === 1 && (!draft.productType || !draft.amount || !draft.tenorMonths)) return "Add product and facility terms before proceeding.";
    if (step === 2 && (!draft.collateral || !draft.notes)) return "Add supporting data or collateral notes.";
    return "";
  }, [step, draft]);

  const saveDraft = () => {
    localStorage.setItem("quant-core.loan-draft", JSON.stringify(draft));
    setSavedMessage("Draft saved locally.");
    onSave(draft);
  };

  const next = () => { if (!validationError) setStep((s) => Math.min(s + 1, steps.length - 1)); };
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="wizard">
      <div className="wizard-header">
        <div>
          <p className="eyebrow">New loan application</p>
          <h2>Start a facility</h2>
        </div>
        <button className="ghost-button" onClick={onClose}>Close</button>
      </div>
      <div className="stepper">{steps.map((label, index) => <span key={label} className={index === step ? "active" : index < step ? "done" : ""}>{label}</span>)}</div>
      <div className="wizard-body">
        {step === 0 && (
          <div className="form-grid">
            <Field label="Customer Name" value={draft.applicantName} onChange={(v) => setDraft({ ...draft, applicantName: v })} />
            <Field label="Customer ID" value={draft.customerId} onChange={(v) => setDraft({ ...draft, customerId: v })} />
            <Field label="Branch" value={draft.branch} onChange={(v) => setDraft({ ...draft, branch: v })} />
            <Field label="Relationship Officer" value={draft.relationshipOfficer} onChange={(v) => setDraft({ ...draft, relationshipOfficer: v })} />
          </div>
        )}
        {step === 1 && (
          <div className="form-grid">
            <Field label="Product Type" value={draft.productType} onChange={(v) => setDraft({ ...draft, productType: v as LoanProduct })} />
            <Field label="Requested Amount" value={draft.amount} onChange={(v) => setDraft({ ...draft, amount: v })} />
            <Field label="Tenor Months" value={draft.tenorMonths} onChange={(v) => setDraft({ ...draft, tenorMonths: v })} />
          </div>
        )}
        {step === 2 && (
          <div className="form-grid">
            <Field label="Collateral / Support" value={draft.collateral} onChange={(v) => setDraft({ ...draft, collateral: v })} />
            <Field label="Supporting Notes" value={draft.notes} onChange={(v) => setDraft({ ...draft, notes: v })} />
          </div>
        )}
        {step === 3 && (
          <div className="review-card">
            <p><strong>{draft.applicantName || "Customer name"}</strong> · {draft.customerId || "Customer ID"}</p>
            <p>{draft.branch || "Branch"} · {draft.relationshipOfficer || "Relationship officer"}</p>
            <p>{draft.productType || "Product"} · ₦{draft.amount || "0"} · {draft.tenorMonths || "0"} months</p>
            <p>{draft.collateral || "Collateral"} · {draft.notes || "Supporting notes"}</p>
          </div>
        )}
      </div>
      {validationError ? <p className="error-text">{validationError}</p> : null}
      {savedMessage ? <p className="success-text">{savedMessage}</p> : null}
      <div className="wizard-actions">
        <button className="ghost-button" onClick={prev} disabled={step === 0}>Back</button>
        <button className="ghost-button" onClick={saveDraft}>Save Draft</button>
        {step < 3 ? <button className="primary-button" onClick={next}>Continue</button> : <button className="primary-button" onClick={() => onSave(draft)}>Submit</button>}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

