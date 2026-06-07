import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Wedding, Expense, AppScreen } from "./types";

interface AuthUser {
  id: string;
  name: string;
  email: string | null;
}

interface AppState {
  // Navigation
  currentScreen: AppScreen;
  setScreen: (screen: AppScreen) => void;

  // User
  userName: string;
  setUserName: (name: string) => void;

  // Auth
  isAuthenticated: boolean;
  user: AuthUser | null;
  setAuth: (user: AuthUser | null) => void;
  logout: () => void;

  // Current Wedding
  currentWedding: Wedding | null;
  setCurrentWedding: (wedding: Wedding | null) => void;

  // Expenses
  expenses: Expense[];
  setExpenses: (expenses: Expense[]) => void;
  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void;
  removeExpense: (id: string) => void;

  // Pending changes (for offline sync)
  pendingChanges: { type: "create" | "update" | "delete"; data: Expense | { id: string } }[];
  addPendingChange: (change: { type: "create" | "update" | "delete"; data: Expense | { id: string } }) => void;
  clearPendingChanges: () => void;

  // Sync
  lastSyncTime: string | null;
  setLastSyncTime: (time: string | null) => void;

  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Navigation
      currentScreen: "home",
      setScreen: (screen) => set({ currentScreen: screen }),

      // User
      userName: "",
      setUserName: (name) => set({ userName: name }),

      // Auth
      isAuthenticated: false,
      user: null,
      setAuth: (user) => set({
        isAuthenticated: user !== null,
        user,
        // Auto-fill userName from auth if available
        ...(user && !useAppStore.getState().userName ? { userName: user.name } : {}),
      }),
      logout: () => set({
        isAuthenticated: false,
        user: null,
        currentWedding: null,
        expenses: [],
        pendingChanges: [],
      }),

      // Current Wedding
      currentWedding: null,
      setCurrentWedding: (wedding) =>
        set({ currentWedding: wedding, expenses: [], pendingChanges: [] }),

      // Expenses
      expenses: [],
      setExpenses: (expenses) => set({ expenses }),
      addExpense: (expense) =>
        set((state) => ({ expenses: [...state.expenses, expense] })),
      updateExpense: (expense) =>
        set((state) => ({
          expenses: state.expenses.map((e) =>
            e.id === expense.id ? expense : e
          ),
        })),
      removeExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((e) => e.id !== id),
        })),

      // Pending changes
      pendingChanges: [],
      addPendingChange: (change) =>
        set((state) => ({ pendingChanges: [...state.pendingChanges, change] })),
      clearPendingChanges: () => set({ pendingChanges: [] }),

      // Sync
      lastSyncTime: null,
      setLastSyncTime: (time) => set({ lastSyncTime: time }),

      // Loading
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: "wedding-expense-manager",
      partialize: (state) => ({
        currentWedding: state.currentWedding,
        expenses: state.expenses,
        userName: state.userName,
        currentScreen: state.currentScreen,
        pendingChanges: state.pendingChanges,
        lastSyncTime: state.lastSyncTime,
        isAuthenticated: state.isAuthenticated,
        user: state.user,
      }),
    }
  )
);
