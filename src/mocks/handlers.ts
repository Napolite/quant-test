import { http, HttpResponse } from "msw";
import type { LoanApplication, LoanProduct, LoanStatus } from "../types";
import loanApplications from "../data/loanApplications.json";
import relationshipOfficers from "../data/relationshipOfficers.json";
import productTypes from "../data/productTypes.json";

const loans = loanApplications as LoanApplication[];
const officers = relationshipOfficers as string[];
// Assuming productTypes is an array of LoanProduct based on your index access below
const products = productTypes as unknown as LoanProduct[];

const createLoanId = () => `LN-${Date.now()}`;

export const handlers = [
  http.get("/api/loans", () => {
    return HttpResponse.json(loans, { status: 200 });
  }),

  http.get("/api/loans/:id", ({ params }) => {
    const { id } = params;
    const loan = loans.find((item) => item.id === id);
    if (!loan) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }
    return HttpResponse.json(loan, { status: 200 });
  }),

  http.post("/api/loans", async ({ request }) => {
    const payload = (await request.json()) as Partial<LoanApplication>;
    const now = new Date().toISOString();

    const newLoan: LoanApplication = {
      id: createLoanId(),
      applicantName: payload.applicantName ?? "",
      customerId: payload.customerId ?? "",
      branch: payload.branch ?? officers[0] ?? "",
      relationshipOfficer: payload.relationshipOfficer ?? officers[0] ?? "",
      status: payload.status ?? "Draft",
      productType:
        payload.productType ??
        (products[0] as unknown as LoanProduct) ??
        "SME Working Capital",
      amount: payload.amount ?? 0,
      tenorMonths: payload.tenorMonths ?? 0,
      submittedAt: now,
      updatedAt: now,
      riskFlags: payload.riskFlags ?? [],
      collateral: payload.collateral ?? "",
      stage: payload.stage ?? "Draft",
      activity: payload.activity ?? [
        {
          at: now,
          title: "Draft created",
          description: "A new loan application draft was created.",
        },
      ],
    };

    loans.push(newLoan);
    return HttpResponse.json(newLoan, { status: 201 });
  }),

  http.put("/api/loans/:id", async ({ params, request }) => {
    const { id } = params;
    const payload = (await request.json()) as Partial<LoanApplication>;
    const loanIndex = loans.findIndex((item) => item.id === id);

    if (loanIndex === -1) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }

    const updatedLoan = {
      ...loans[loanIndex],
      ...payload,
      updatedAt: new Date().toISOString(),
      activity: [
        {
          at: new Date().toISOString(),
          title: "Application edited",
          description: "Loan application details were updated.",
        },
        ...loans[loanIndex].activity,
      ],
    };

    loans[loanIndex] = updatedLoan;
    return HttpResponse.json(updatedLoan, { status: 200 });
  }),

  http.put("/api/loans/:id/draft", async ({ params, request }) => {
    const { id } = params;
    const payload = (await request.json()) as Partial<LoanApplication>;
    const loanIndex = loans.findIndex((item) => item.id === id);

    if (loanIndex === -1) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }

    const draftLoan = {
      ...loans[loanIndex],
      ...payload,
      status: "Draft" as LoanStatus,
      stage: "Draft",
      updatedAt: new Date().toISOString(),
      activity: [
        {
          at: new Date().toISOString(),
          title: "Draft saved",
          description: "The loan application was saved as a draft.",
        },
        ...loans[loanIndex].activity,
      ],
    };

    loans[loanIndex] = draftLoan;
    return HttpResponse.json(draftLoan, { status: 200 });
  }),

  http.delete("/api/loans/:id", ({ params }) => {
    const { id } = params;
    const loanIndex = loans.findIndex((item) => item.id === id);

    if (loanIndex === -1) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }

    loans.splice(loanIndex, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get("/api/relationship-officers", () => {
    return HttpResponse.json(officers, { status: 200 });
  }),

  http.get("/api/product-types", () => {
    return HttpResponse.json(products, { status: 200 });
  }),
];
