import type { Wedding, Expense } from "./types";

const BASE_URL = "/api";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Wedding APIs
export async function createWedding(name: string, createdBy: string): Promise<Wedding> {
  return apiFetch<Wedding>("/weddings", {
    method: "POST",
    body: JSON.stringify({ name, createdBy }),
  });
}

export async function joinWedding(code: string): Promise<Wedding> {
  return apiFetch<Wedding>("/weddings/join", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export async function getWedding(weddingId: string): Promise<Wedding> {
  return apiFetch<Wedding>(`/weddings/${weddingId}`);
}

export async function updateWedding(weddingId: string, data: Partial<Wedding>): Promise<Wedding> {
  return apiFetch<Wedding>(`/weddings/${weddingId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// Expense APIs
export async function getExpenses(weddingId: string): Promise<Expense[]> {
  return apiFetch<Expense[]>(`/weddings/${weddingId}/expenses`);
}

export async function createExpense(
  weddingId: string,
  data: Omit<Expense, "id" | "weddingId" | "createdAt" | "updatedAt">
): Promise<Expense> {
  return apiFetch<Expense>(`/weddings/${weddingId}/expenses`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateExpense(
  expenseId: string,
  data: Partial<Expense>
): Promise<Expense> {
  return apiFetch<Expense>(`/expenses/${expenseId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteExpense(expenseId: string): Promise<void> {
  await apiFetch(`/expenses/${expenseId}`, { method: "DELETE" });
}

// Sync API
export async function syncData(
  weddingId: string,
  pendingChanges: { type: string; data: unknown }[]
): Promise<{ expenses: Expense[] }> {
  return apiFetch("/sync", {
    method: "POST",
    body: JSON.stringify({ weddingId, pendingChanges }),
  });
}
