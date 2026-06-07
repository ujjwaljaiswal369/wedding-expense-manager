'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import type { AppScreen } from '@/lib/types';
import HomeScreen from '@/components/home-screen';
import DashboardScreen from '@/components/dashboard-screen';
import ExpenseListScreen from '@/components/expense-list-screen';
import { ReportsScreen } from '@/components/reports-screen';
import SettingsScreen from '@/components/settings-screen';
import { Home, Receipt, BarChart3, Settings, Plus, IndianRupee } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import InstallPrompt from '@/components/install-prompt';
import * as api from '@/lib/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { CATEGORIES } from '@/lib/types';
import type { ExpenseCategory } from '@/lib/types';
import VoiceInput from '@/components/voice-input';

const NAV_ITEMS: { screen: AppScreen; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { screen: 'dashboard', label: 'Home', icon: Home },
  { screen: 'expenses', label: 'Expenses', icon: Receipt },
  { screen: 'reports', label: 'Reports', icon: BarChart3 },
  { screen: 'settings', label: 'Settings', icon: Settings },
];

export default function AppShell() {
  const { currentScreen, setScreen, currentWedding, setCurrentWedding, userName, addExpense, setExpenses, setIsLoading } = useAppStore();

  // Add expense dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState<ExpenseCategory>('Food');
  const [formPaidBy, setFormPaidBy] = useState('');
  const [formDate, setFormDate] = useState('');

  // Persist login: re-validate wedding from server on mount
  const [isRevalidating, setIsRevalidating] = useState(true);

  useEffect(() => {
    async function revalidate() {
      if (!currentWedding) {
        setIsRevalidating(false);
        return;
      }
      // If wedding exists but screen is 'home', redirect to dashboard
      if (currentScreen === 'home') {
        setScreen('dashboard');
      }
      try {
        // Verify wedding still exists on server
        await api.getWedding(currentWedding.id);
        // Load fresh expenses
        const expenses = await api.getExpenses(currentWedding.id);
        setExpenses(expenses);
      } catch {
        // Wedding no longer exists, clear it
        setCurrentWedding(null);
        setScreen('home');
      } finally {
        setIsRevalidating(false);
      }
    }
    revalidate();
  }, []);

  // Reset form when dialog opens
  useEffect(() => {
    if (addDialogOpen) {
      setFormTitle('');
      setFormAmount('');
      setFormCategory('Food');
      setFormPaidBy(userName);
      setFormDate(new Date().toISOString().split('T')[0]);
    }
  }, [addDialogOpen, userName]);

  const handleQuickAdd = useCallback(async () => {
    if (!currentWedding) return;
    if (!formTitle.trim() || !formAmount || Number(formAmount) <= 0) {
      toast.error('Please fill in title and amount');
      return;
    }
    setIsCreating(true);
    try {
      const expense = await api.createExpense(currentWedding.id, {
        title: formTitle.trim(),
        amount: Number(formAmount),
        category: formCategory,
        paidBy: formPaidBy.trim() || userName,
        date: formDate || new Date().toISOString().split('T')[0],
      });
      addExpense(expense);
      toast.success('Expense added!');
      setAddDialogOpen(false);
    } catch {
      toast.error('Failed to add expense');
    } finally {
      setIsCreating(false);
    }
  }, [currentWedding, formTitle, formAmount, formCategory, formPaidBy, formDate, userName, addExpense]);

  // If no wedding, show home screen
  if (!currentWedding) {
    return (
      <>
        <HomeScreen />
        <InstallPrompt />
      </>
    );
  }

  // Show loading while revalidating
  if (isRevalidating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-rose-500 border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading your wedding...</p>
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'expenses':
        return <ExpenseListScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Main Content */}
      <main className="flex-1 pb-24">
        <AnimatePresence mode="wait">
          <div key={currentScreen}>
            {renderScreen()}
          </div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation with Center Plus Button */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t">
        <div className="mx-auto flex max-w-lg items-end justify-around px-2 pb-1 pt-1">
          {/* Left nav items */}
          {NAV_ITEMS.slice(0, 2).map(({ screen, label, icon: Icon }) => {
            const isActive = currentScreen === screen;
            return (
              <button
                key={screen}
                onClick={() => setScreen(screen)}
                className={`flex flex-col items-center gap-0.5 py-1.5 px-3 transition-colors duration-150 ${
                  isActive
                    ? 'text-rose-500 dark:text-rose-400'
                    : 'text-muted-foreground'
                }`}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}

          {/* Center Plus Button */}
          <button
            onClick={() => setAddDialogOpen(true)}
            className="relative -mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/40 active:scale-95 transition-transform duration-150"
            aria-label="Add expense"
          >
            <Plus className="h-7 w-7" />
          </button>

          {/* Right nav items */}
          {NAV_ITEMS.slice(2).map(({ screen, label, icon: Icon }) => {
            const isActive = currentScreen === screen;
            return (
              <button
                key={screen}
                onClick={() => setScreen(screen)}
                className={`flex flex-col items-center gap-0.5 py-1.5 px-3 transition-colors duration-150 ${
                  isActive
                    ? 'text-rose-500 dark:text-rose-400'
                    : 'text-muted-foreground'
                }`}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quick Add Expense Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-lg !top-[12%] !translate-y-0 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-rose-500" />
              Add Expense
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Amount — Prominent & at the top */}
            <div className="space-y-2">
              <Label htmlFor="nav-amount" className="text-sm font-semibold flex items-center gap-1.5">
                <IndianRupee className="h-5 w-5 text-rose-500" />
                Amount
              </Label>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-4xl font-bold text-rose-500">₹</span>
                <Input
                  id="nav-amount"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  className="h-24 !text-5xl font-bold text-center pl-14 pr-6 border-2 border-rose-200 dark:border-rose-800/50 focus:border-rose-500 focus:ring-rose-500/20 rounded-2xl bg-rose-50/50 dark:bg-rose-950/10"
                />
              </div>
            </div>

            {/* Title — with Voice Input */}
            <div className="space-y-2">
              <Label htmlFor="nav-title" className="text-sm font-semibold">Title</Label>
              <VoiceInput
                id="nav-title"
                placeholder="e.g. Wedding cake"
                value={formTitle}
                onChange={setFormTitle}
                className="h-12 !text-base"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Category</Label>
              <Select value={formCategory} onValueChange={(v) => setFormCategory(v as ExpenseCategory)}>
                <SelectTrigger className="w-full h-12 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.name} value={c.name}>
                      <span className="flex items-center gap-2">
                        <span>{c.emoji}</span>
                        <span>{c.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="nav-paidby" className="text-sm font-semibold">Paid By</Label>
                <Input
                  id="nav-paidby"
                  placeholder="Your name"
                  value={formPaidBy}
                  onChange={(e) => setFormPaidBy(e.target.value)}
                  className="h-12 !text-base"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nav-date" className="text-sm font-semibold">Date</Label>
                <Input
                  id="nav-date"
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="h-12 !text-base"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => setAddDialogOpen(false)}
              disabled={isCreating}
              className="h-12 px-6"
            >
              Cancel
            </Button>
            <Button
              onClick={handleQuickAdd}
              disabled={isCreating}
              className="h-12 px-6 bg-gradient-to-r from-rose-500 to-pink-600 text-white hover:from-rose-600 hover:to-pink-700 text-base font-semibold shadow-lg shadow-rose-500/30"
            >
              {isCreating ? 'Adding...' : 'Add Expense'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Install Prompt for Android */}
      <InstallPrompt />
    </div>
  );
}
