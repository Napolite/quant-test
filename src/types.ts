export type LoanStatus = "Pending Review" | "Approved" | "Declined" | "Draft";

export type LoanProduct = "Salary Advance" | "Asset Finance" | "SME Working Capital" | "Mortgage";

export type RiskFlag = "KYC pending" | "Income mismatch" | "Collateral review" | "Credit score watch";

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

