import type { LoanApplication } from "../types";

export function exportLoansToCsv(rows: LoanApplication[]) {
  const headers = [
    "Application ID",
    "Customer",
    "Branch",
    "Relationship Officer",
    "Status",
    "Product",
    "Amount",
    "Tenor Months",
    "Updated At",
  ];

  const csvRows = rows.map((row) => [
    row.id,
    row.applicantName,
    row.branch,
    row.relationshipOfficer,
    row.status,
    row.productType,
    row.amount.toString(),
    row.tenorMonths.toString(),
    row.updatedAt,
  ]);

  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  return [headers, ...csvRows].map((row) => row.map((cell) => escape(cell)).join(",")).join("\n");
}

