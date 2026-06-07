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
export async function getExpenses(weddingId: string, page = 1, limit = 100): Promise<Expense[]> {
  const result = await apiFetch<{ expenses: Expense[]; total: number }>(`/weddings/${weddingId}/expenses?page=${page}&limit=${limit}`);
  return result.expenses;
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
  const res = await fetch(`${BASE_URL}/expenses/${expenseId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok && res.status !== 204) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }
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

// Auth APIs
export async function registerUser(name: string, email: string, password: string): Promise<{ user: { id: string; name: string; email: string } }> {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export async function loginUser(email: string, password: string): Promise<{ user: { id: string; name: string; email: string } }> {
  // NextAuth credentials sign-in
  const res = await fetch("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error("Invalid email or password");
  }
  // After successful sign-in, get the user info
  return getCurrentUser();
}

export async function getCurrentUser(): Promise<{ user: { id: string; name: string; email: string } } | null> {
  try {
    return await apiFetch<{ user: { id: string; name: string; email: string } }>("/auth/me");
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  // Sign out from NextAuth
  await fetch("/api/auth/signout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callbackUrl: "/" }),
  });
}
