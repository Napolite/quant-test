// src/mocks/handlers.ts
import { http, HttpResponse } from "msw";
import { db } from "./db";
import type { LoanApplication, LoanStatus } from "../types";
import productTypes from "../data/productTypes.json";
import relationshipOfficers from "../data/relationshipOfficers.json";

const createLoanId = () => `LN-${Date.now()}`;

export const handlers = [
  // 1. GET all loans from IndexedDB
  http.get("/api/loans", async () => {
    console.log("[MSW] Fetching loans from IndexedDB:");

    const loans = await db.loans.toArray();
    return HttpResponse.json(loans, { status: 200 });
  }),

  // 2. GET loan by ID
  http.get("/api/loans/:id", async ({ params }) => {
    const { id } = params;
    const loan = await db.loans.get(id as string);
    if (!loan) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }
    return HttpResponse.json(loan, { status: 200 });
  }),

  // 3. POST new loan (saves persistently)
  http.post("/api/loans", async ({ request }) => {
    const payload = (await request.json()) as Partial<LoanApplication>;
    const now = new Date().toISOString();

    const officers = relationshipOfficers;
    const products = productTypes;

    const defaultOfficer = officers[0] ?? "";
    const defaultProduct = products[0] ?? "SME Working Capital";

    const newLoan: LoanApplication = {
      id: createLoanId(),
      applicantName: payload.applicantName ?? "",
      customerId: payload.customerId ?? "",
      branch: payload.branch ?? defaultOfficer,
      relationshipOfficer: payload.relationshipOfficer ?? defaultOfficer,
      status: payload.status ?? "Draft",
      productType: payload.productType ?? (defaultProduct as any),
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

    await db.loans.add(newLoan);
    return HttpResponse.json(newLoan, { status: 201 });
  }),

  // 4. PUT update loan details
  http.put("/api/loans/:id", async ({ params, request }) => {
    const { id } = params;
    const payload = (await request.json()) as Partial<LoanApplication>;

    const existingLoan = await db.loans.get(id as string);
    if (!existingLoan) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }

    const updatedLoan: LoanApplication = {
      ...existingLoan,
      ...payload,
      updatedAt: new Date().toISOString(),
      activity: [
        {
          at: new Date().toISOString(),
          title: "Application edited",
          description: "Loan application details were updated.",
        },
        ...(existingLoan.activity || []),
      ],
    };

    await db.loans.put(updatedLoan);
    return HttpResponse.json(updatedLoan, { status: 200 });
  }),

  // 5. PUT update draft status
  http.put("/api/loans/:id/draft", async ({ params, request }) => {
    const { id } = params;
    const payload = (await request.json()) as Partial<LoanApplication>;

    const existingLoan = await db.loans.get(id as string);
    if (!existingLoan) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }

    const draftLoan: LoanApplication = {
      ...existingLoan,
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
        ...(existingLoan.activity || []),
      ],
    };

    await db.loans.put(draftLoan);
    return HttpResponse.json(draftLoan, { status: 200 });
  }),

  // 6. DELETE loan from database
  http.delete(
    "/api/loans/:id",
    async ({ params }: { params: { id: string } }) => {
    const { id } = params;
    const exists = await db.loans.get(id as string);
    if (!exists) {
      return HttpResponse.json(
        { message: "Loan application not found." },
        { status: 404 },
      );
    }

    await db.loans.delete(id as string);
    return new HttpResponse(null, { status: 204 });
  },
  ),

  // 7. GET relationship officers list
  http.get("/api/relationship-officers", async () => {
    const officers = await db.officers.toArray();
    return HttpResponse.json(
      officers.map((o: { name: string }) => o.name),
      { status: 200 },
    );
  }),

  // 8. GET product types list
  http.get("/api/product-types", async () => {
    const products = await db.products.toArray();
    // Cleans out the primary structural ID we injected for indexedDB requirements
    const cleanedProducts = products.map((product: { id: string }) => {
      const { id, ...rest } = product;
      return rest;
    });
    return HttpResponse.json(cleanedProducts, { status: 200 });
  }),
];
