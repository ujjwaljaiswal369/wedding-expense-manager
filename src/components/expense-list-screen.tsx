'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import * as api from '@/lib/api';
import { toast } from 'sonner';
import {
  CATEGORIES,
  getCategoryInfo,
  formatCurrency,
  type Expense,
  type ExpenseCategory,
} from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Pencil, Trash2, Loader2, IndianRupee } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import VoiceInput from '@/components/voice-input';

interface ExpenseFormData {
  title: string;
  amount: string;
  category: ExpenseCategory;
  paidBy: string;
  date: string;
}

const emptyForm = (): ExpenseFormData => ({
  title: '',
  amount: '',
  category: 'Food',
  paidBy: '',
  date: new Date().toISOString().split('T')[0],
});

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ExpenseListScreen() {
  const { expenses, currentWedding, userName, addExpense, updateExpense, removeExpense } =
    useAppStore();

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  // Form state
  const [formData, setFormData] = useState<ExpenseFormData>(emptyForm);

  // Loading states
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filtered & sorted expenses
  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.paidBy.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter((e) => e.category === categoryFilter);
    }

    // Sort by date (newest first)
    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return result;
  }, [expenses, searchQuery, categoryFilter]);

  // Total amount of filtered expenses
  const totalAmount = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  // Form handlers
  const updateFormField = <K extends keyof ExpenseFormData>(key: K, value: ExpenseFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleOpenAddDialog = () => {
    setFormData({
      ...emptyForm(),
      paidBy: userName || '',
    });
    setAddDialogOpen(true);
  };

  const handleOpenEditDialog = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      title: expense.title,
      amount: String(expense.amount),
      category: expense.category,
      paidBy: expense.paidBy,
      date: expense.date,
    });
    setEditDialogOpen(true);
  };

  const handleOpenDeleteDialog = (expense: Expense) => {
    setDeletingExpense(expense);
    setDeleteDialogOpen(true);
  };

  const handleCreateExpense = async () => {
    if (!currentWedding) {
      toast.error('No wedding selected');
      return;
    }
    if (!formData.title.trim() || !formData.amount || Number(formData.amount) <= 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsCreating(true);
    try {
      const created = await api.createExpense(currentWedding.id, {
        title: formData.title.trim(),
        amount: Number(formData.amount),
        category: formData.category,
        paidBy: formData.paidBy.trim() || userName,
        date: formData.date,
      });
      addExpense(created);
      toast.success('Expense added successfully');
      setAddDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create expense');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateExpense = async () => {
    if (!editingExpense) return;
    if (!formData.title.trim() || !formData.amount || Number(formData.amount) <= 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsUpdating(true);
    try {
      const updated = await api.updateExpense(editingExpense.id, {
        title: formData.title.trim(),
        amount: Number(formData.amount),
        category: formData.category,
        paidBy: formData.paidBy.trim(),
        date: formData.date,
      });
      updateExpense(updated);
      toast.success('Expense updated successfully');
      setEditDialogOpen(false);
      setEditingExpense(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update expense');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteExpense = async () => {
    if (!deletingExpense) return;

    setIsDeleting(true);
    try {
      await api.deleteExpense(deletingExpense.id);
      removeExpense(deletingExpense.id);
      toast.success('Expense deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingExpense(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete expense');
    } finally {
      setIsDeleting(false);
    }
  };

  // Expense Form shared component
  const renderExpenseForm = (onSubmit: () => void, isLoading: boolean, submitLabel: string) => (
    <div className="space-y-4">
      {/* Amount — Prominent & at the top */}
      <div className="space-y-2">
        <Label htmlFor="expense-amount" className="text-sm font-semibold flex items-center gap-1.5">
          <IndianRupee className="h-4 w-4 text-rose-500" />
          Amount
        </Label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-rose-500">₹</span>
          <Input
            id="expense-amount"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => updateFormField('amount', e.target.value)}
            className="h-16 text-3xl font-bold text-center pl-10 pr-4 border-2 border-rose-200 dark:border-rose-800/50 focus:border-rose-500 focus:ring-rose-500/20 rounded-xl bg-rose-50/50 dark:bg-rose-950/10"
          />
        </div>
      </div>

      {/* Title — with Voice Input */}
      <div className="space-y-2">
        <Label htmlFor="expense-title">Title</Label>
        <VoiceInput
          id="expense-title"
          placeholder="e.g., Wedding cake"
          value={formData.title}
          onChange={(v) => updateFormField('title', v)}
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="expense-category">Category</Label>
        <Select
          value={formData.category}
          onValueChange={(value) => updateFormField('category', value as ExpenseCategory)}
        >
          <SelectTrigger className="w-full" id="expense-category">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat.name} value={cat.name}>
                <span className="flex items-center gap-2">
                  <span>{cat.emoji}</span>
                  <span>{cat.name}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="expense-paidby">Paid By</Label>
        <Input
          id="expense-paidby"
          placeholder="e.g., Sarah"
          value={formData.paidBy}
          onChange={(e) => updateFormField('paidBy', e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="expense-date">Date</Label>
        <Input
          id="expense-date"
          type="date"
          value={formData.date}
          onChange={(e) => updateFormField('date', e.target.value)}
        />
      </div>
      <DialogFooter>
        <Button onClick={onSubmit} disabled={isLoading} className="w-full sm:w-auto">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </DialogFooter>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Expenses</h1>
          <Badge variant="secondary" className="text-sm">
            {expenses.length}
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-xl font-bold sm:text-2xl">{formatCurrency(totalAmount)}</p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title or paid by..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat.name} value={cat.name}>
                <span className="flex items-center gap-2">
                  <span>{cat.emoji}</span>
                  <span>{cat.name}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Expense List */}
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {filteredExpenses.length > 0 ? (
            filteredExpenses.map((expense) => {
              const catInfo = getCategoryInfo(expense.category);
              return (
                <motion.div
                  key={expense.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="overflow-hidden transition-shadow hover:shadow-md">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        {/* Category emoji circle */}
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg ${catInfo.bgClass}`}
                        >
                          {catInfo.emoji}
                        </div>

                        {/* Title, paidBy, date */}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{expense.title}</p>
                          <p className="truncate text-sm text-muted-foreground">
                            {expense.paidBy}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(expense.date)}
                          </p>
                        </div>

                        {/* Amount */}
                        <div className={`shrink-0 text-right font-bold ${catInfo.textClass}`}>
                          {formatCurrency(expense.amount)}
                        </div>

                        {/* Action buttons */}
                        <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleOpenEditDialog(expense)}
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleOpenDeleteDialog(expense)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <span className="mb-4 text-5xl">🥲</span>
              <p className="text-lg font-medium text-muted-foreground">No expenses found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery || categoryFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Tap the + button to add your first expense'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Expense Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
          </DialogHeader>
          {renderExpenseForm(handleCreateExpense, isCreating, 'Add Expense')}
        </DialogContent>
      </Dialog>

      {/* Edit Expense Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Expense</DialogTitle>
          </DialogHeader>
          {renderExpenseForm(handleUpdateExpense, isUpdating, 'Save Changes')}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this expense? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteExpense}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
