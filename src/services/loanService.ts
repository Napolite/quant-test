import type { LoanApplication } from "../types";

export type CreateLoanPayload = Omit<LoanApplication, "id">;

export type UpdateLoanPayload = Partial<Omit<LoanApplication, "id">>;

const baseUrl = "/api/loans";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message =
      typeof errorBody === "object" &&
      errorBody !== null &&
      "message" in errorBody &&
      typeof (errorBody as { message?: unknown }).message === "string"
        ? (errorBody as { message: string }).message
        : response.statusText;
    throw new Error(message);
  }
  if (response.status === 204) {
    return undefined as unknown as T;
  }
  return response.json();
}

export async function fetchLoanApplications(): Promise<LoanApplication[]> {
  console.log("[LoanService] Fetching loan applications...");
  const response = await fetch(baseUrl);
  return handleResponse<LoanApplication[]>(response);
}

export async function fetchLoanApplication(
  id: string,
): Promise<LoanApplication> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`);
  return handleResponse<LoanApplication>(response);
}

export async function createLoanApplication(
  payload: CreateLoanPayload,
): Promise<LoanApplication> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<LoanApplication>(response);
}

export async function editLoanApplication(
  id: string,
  payload: UpdateLoanPayload,
): Promise<LoanApplication> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<LoanApplication>(response);
}

export async function saveLoanDraft(
  id: string,
  payload: UpdateLoanPayload,
): Promise<LoanApplication> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}/draft`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<LoanApplication>(response);
}

export async function withdrawLoanApplication(id: string): Promise<void> {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return handleResponse<void>(response);
}
