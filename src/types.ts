export const loanStatuses = [
  "Pending Review",
  "Approved",
  "Declined",
  "Draft",
] as const;

export type LoanStatus = (typeof loanStatuses)[number];

export const loanProducts = [
  "SME Working Capital",
  "Asset Finance",
  "Mortgage",
  "Salary Advance",
] as const;

export type LoanProduct = (typeof loanProducts)[number];

export const loanBranches = [
  "Lagos Island",
  "Abuja Central",
  "Port Harcourt",
  "Victoria Island",
] as const;

export const relationshipOfficers = [
  "Ngozi Okafor",
  "Ibrahim Musa",
  "Kemi Adebayo",
] as const;

export type RiskFlag =
  | "KYC pending"
  | "Income mismatch"
  | "Collateral review"
  | "Credit score watch";

export type LoanApplication = {
  id: string;
  applicantName: string;
  customerId: string;
  branch: string;
  relationshipOfficer: string;
  status: LoanStatus;
  productType: LoanProduct;
  amount: number;
  tenorMonths: number;
  submittedAt: string;
  updatedAt: string;
  riskFlags: RiskFlag[];
  collateral: string;
  stage: string;
  activity: Array<{
    at: string;
    title: string;
    description: string;
  }>;
};
