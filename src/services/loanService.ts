import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseQueryOptions } from "@tanstack/react-query";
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

  return response.json() as Promise<T>;
}

export async function fetchLoanApplications(): Promise<LoanApplication[]> {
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

export const loanQueryKeys = {
  all: ["loans"] as const,
  lists: () => [...loanQueryKeys.all, "list"] as const,
  details: () => [...loanQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...loanQueryKeys.details(), id] as const,
};

export function useLoanApplicationsQuery(
  options?: Omit<
    UseQueryOptions<LoanApplication[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: loanQueryKeys.lists(),
    queryFn: fetchLoanApplications,
    ...options,
  });
}

export function useLoanApplicationQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<LoanApplication, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: loanQueryKeys.detail(id),
    queryFn: () => fetchLoanApplication(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function useCreateLoanApplicationMutation() {
  const queryClient = useQueryClient();

  return useMutation<LoanApplication, Error, CreateLoanPayload>({
    mutationFn: createLoanApplication,
    onSuccess: async (loan) => {
      await queryClient.invalidateQueries({ queryKey: loanQueryKeys.lists() });
      await queryClient.setQueryData(loanQueryKeys.detail(loan.id), loan);
    },
  });
}

export function useEditLoanApplicationMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    LoanApplication,
    Error,
    { id: string; payload: UpdateLoanPayload }
  >({
    mutationFn: ({ id, payload }) => editLoanApplication(id, payload),
    onSuccess: async (loan) => {
      await queryClient.invalidateQueries({ queryKey: loanQueryKeys.lists() });
      await queryClient.setQueryData(loanQueryKeys.detail(loan.id), loan);
    },
  });
}

export function useSaveLoanDraftMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    LoanApplication,
    Error,
    { id: string; payload: UpdateLoanPayload }
  >({
    mutationFn: ({ id, payload }) => saveLoanDraft(id, payload),
    onSuccess: async (loan) => {
      await queryClient.invalidateQueries({ queryKey: loanQueryKeys.lists() });
      await queryClient.setQueryData(loanQueryKeys.detail(loan.id), loan);
    },
  });
}

export function useWithdrawLoanApplicationMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: withdrawLoanApplication,
    onSuccess: async (_data, id) => {
      await queryClient.invalidateQueries({ queryKey: loanQueryKeys.lists() });
      queryClient.removeQueries({ queryKey: loanQueryKeys.detail(id) });
    },
  });
}
