export interface Wedding {
  id: string;
  code: string;
  name: string;
  budget: number;
  createdBy: string;
  members?: string;
  userId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  paidBy: string;
  weddingId: string;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseCategory = "Food" | "Decoration" | "Venue" | "Transport" | "Gift" | "Other";

export interface CategoryInfo {
  name: ExpenseCategory;
  emoji: string;
  color: string;
  bgClass: string;
  textClass: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { name: "Food", emoji: "🍽️", color: "#ef4444", bgClass: "bg-red-100 dark:bg-red-950/40", textClass: "text-red-600 dark:text-red-400" },
  { name: "Decoration", emoji: "🎨", color: "#f59e0b", bgClass: "bg-amber-100 dark:bg-amber-950/40", textClass: "text-amber-600 dark:text-amber-400" },
  { name: "Venue", emoji: "🏛️", color: "#8b5cf6", bgClass: "bg-violet-100 dark:bg-violet-950/40", textClass: "text-violet-600 dark:text-violet-400" },
  { name: "Transport", emoji: "🚗", color: "#3b82f6", bgClass: "bg-blue-100 dark:bg-blue-950/40", textClass: "text-blue-600 dark:text-blue-400" },
  { name: "Gift", emoji: "🎁", color: "#10b981", bgClass: "bg-emerald-100 dark:bg-emerald-950/40", textClass: "text-emerald-600 dark:text-emerald-400" },
  { name: "Other", emoji: "📦", color: "#6b7280", bgClass: "bg-gray-100 dark:bg-gray-950/40", textClass: "text-gray-600 dark:text-gray-400" },
];

export function getCategoryInfo(name: string): CategoryInfo {
  return CATEGORIES.find((c) => c.name === name) || CATEGORIES[CATEGORIES.length - 1];
}

export function generateWeddingCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "WED-";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export type AppScreen = "home" | "dashboard" | "expenses" | "reports" | "settings";
