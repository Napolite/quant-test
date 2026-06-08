// src/mocks/db.ts
import Dexie, { type Table } from "dexie";
import type { LoanApplication } from "../types";
import loanApplications from "../data/loanApplications.json";
import productTypes from "../data/productTypes.json";
import relationshipOfficers from "../data/relationshipOfficers.json";

class MockDatabase extends Dexie {
  loans!: Table<LoanApplication, string>;
  products: any;
  officers: any;

  constructor() {
    super("MockLoanDatabase");
    this.version(1).stores({
      loans: "id, applicantName, status",
    });
  }
}

export const db = new MockDatabase();

// Seed the database with JSON file data if it's empty. To show how I handled the approved and rejectaed status. I cannot use the approve/rejected feature because no maker checker flow.
export async function seedDatabase() {
  const count = await db.loans.count();

  if (count === 0) {
    await db.loans.bulkAdd(loanApplications as LoanApplication[]);
    await db.officers.bulkAdd(relationshipOfficers as string[]);
    await db.products.bulkAdd(productTypes as string[]);
    console.log("[IndexedDB] Database seeded with local JSON file data.");
  }
}
