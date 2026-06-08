import type { LoanApplication } from "../types";
import loanApplicationsJson from "./loanApplications.json";

export const loanApplications: LoanApplication[] =
  loanApplicationsJson as LoanApplication[];
