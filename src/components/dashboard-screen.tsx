'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Copy,
  Plus,
  Receipt,
  ArrowRight,
  Loader2,
  Wallet,
  TrendingUp,
} from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/lib/store'
import * as api from '@/lib/api'
import { CATEGORIES, getCategoryInfo, formatCurrency } from '@/lib/types'
import type { ExpenseCategory } from '@/lib/types'

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

// ─── Animation Variants ──────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

// ─── Component ───────────────────────────────────────────────────

export default function DashboardScreen() {
  const {
    currentWedding,
    expenses,
    setExpenses,
    addExpense,
    userName,
    setScreen,
    isLoading,
    setIsLoading,
  } = useAppStore()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Quick-add form state
  const [formTitle, setFormTitle] = useState('')
  const [formAmount, setFormAmount] = useState('')
  const [formCategory, setFormCategory] = useState<ExpenseCategory>('Food')
  const [formPaidBy, setFormPaidBy] = useState('')
  const [formDate, setFormDate] = useState('')

  // ─── Data Loading ────────────────────────────────────────────────

  useEffect(() => {
    if (!currentWedding) return

    let cancelled = false
    async function load() {
      setIsLoading(true)
      try {
        const data = await api.getExpenses(currentWedding!.id)
        if (!cancelled) setExpenses(data)
      } catch {
        if (!cancelled) toast.error('Failed to load expenses')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [currentWedding?.id])

  // ─── Derived Data ────────────────────────────────────────────────

  const totalAmount = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  )

  const categoryBreakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, number>()
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) || 0) + e.amount)
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [expenses])

  const topCategories = categoryBreakdown.slice(0, 4)

  const recentExpenses = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [expenses]
  )

  // ─── Handlers ────────────────────────────────────────────────────

  function handleCopyCode() {
    if (!currentWedding) return
    navigator.clipboard.writeText(currentWedding.code).then(() => {
      toast.success('Code copied!')
    })
  }

  function resetForm() {
    setFormTitle('')
    setFormAmount('')
    setFormCategory('Food')
    setFormPaidBy(userName)
    setFormDate(new Date().toISOString().split('T')[0])
  }

  async function handleSubmit() {
    if (!currentWedding) return
    if (!formTitle.trim() || !formAmount || Number(formAmount) <= 0) {
      toast.error('Please fill in all required fields')
      return
    }

    setSubmitting(true)
    try {
      const expense = await api.createExpense(currentWedding.id, {
        title: formTitle.trim(),
        amount: Number(formAmount),
        category: formCategory,
        paidBy: formPaidBy.trim() || userName,
        date: formDate || new Date().toISOString().split('T')[0],
      })
      addExpense(expense)
      toast.success('Expense added!')
      setDialogOpen(false)
      resetForm()
    } catch {
      toast.error('Failed to add expense')
    } finally {
      setSubmitting(false)
    }
  }

  // ─── Open form defaults ──────────────────────────────────────────

  useEffect(() => {
    if (dialogOpen) resetForm()
  }, [dialogOpen])

  // ─── Empty / Loading Guards ──────────────────────────────────────

  if (!currentWedding) return null

  if (isLoading && expenses.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // ─── Render ──────────────────────────────────────────────────────

  return (
    <motion.div
      className="mx-auto w-full max-w-2xl space-y-6 px-4 pb-28 pt-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* ── Header Section ──────────────────────────────────────── */}
      <motion.header variants={itemVariants} className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {currentWedding.name}
        </h1>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="font-mono text-sm tracking-wider">
            {currentWedding.code}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={handleCopyCode}
            aria-label="Copy wedding code"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Share this code with family &amp; friends to join
        </p>
      </motion.header>

      {/* ── Total Expenses Card ──────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="relative bg-gradient-to-br from-rose-500 via-pink-500 to-amber-500 p-6 text-white">
            {/* Decorative circles */}
            <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-white/10" />

            <div className="relative space-y-1">
              <div className="flex items-center gap-2 text-white/80">
                <Wallet className="h-4 w-4" />
                <span className="text-sm font-medium">Total Expenses</span>
              </div>
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {formatCurrency(totalAmount)}
              </p>
              <p className="text-sm text-white/70">
                {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ── Top Categories Section ──────────────────────────────── */}
      {topCategories.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                Top Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {topCategories.map(({ category, amount }) => {
                const info = getCategoryInfo(category)
                const pct = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5">
                        <span>{info.emoji}</span>
                        <span className="font-medium">{info.name}</span>
                      </span>
                      <span className="text-muted-foreground">
                        {formatCurrency(amount)}{' '}
                        <span className="text-xs">({pct}%)</span>
                      </span>
                    </div>
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{ backgroundColor: info.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
                      />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ── Recent Expenses Section ─────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Receipt className="h-4 w-4 text-muted-foreground" />
                Recent Expenses
              </CardTitle>
              {expenses.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 text-xs text-muted-foreground"
                  onClick={() => setScreen('expenses')}
                >
                  View All
                  <ArrowRight className="h-3 w-3" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <EmptyState onAdd={() => setDialogOpen(true)} />
            ) : (
              <ul className="space-y-3">
                {recentExpenses.map((expense, idx) => {
                  const info = getCategoryInfo(expense.category)
                  return (
                    <motion.li
                      key={expense.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, delay: idx * 0.05 }}
                      className="flex items-center gap-3"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${info.bgClass}`}
                      >
                        <span className="text-base">{info.emoji}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{expense.title}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {expense.paidBy} &middot;{' '}
                          {new Date(expense.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <span className={`shrink-0 text-sm font-semibold ${info.textClass}`}>
                        {formatCurrency(expense.amount)}
                      </span>
                    </motion.li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── FAB: Quick Add ──────────────────────────────────────── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <motion.button
            className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-pink-500/30 transition-shadow hover:shadow-xl hover:shadow-pink-500/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-2"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Add expense"
          >
            <Plus className="h-6 w-6" />
          </motion.button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Quick Add Expense</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="qa-title">Title</Label>
              <Input
                id="qa-title"
                placeholder="e.g. Wedding cake"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />
            </div>

            {/* Amount */}
            <div className="space-y-1.5">
              <Label htmlFor="qa-amount">Amount ($)</Label>
              <Input
                id="qa-amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={formCategory} onValueChange={(v) => setFormCategory(v as ExpenseCategory)}>
                <SelectTrigger className="w-full">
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

            {/* Paid By */}
            <div className="space-y-1.5">
              <Label htmlFor="qa-paidby">Paid By</Label>
              <Input
                id="qa-paidby"
                placeholder="Your name"
                value={formPaidBy}
                onChange={(e) => setFormPaidBy(e.target.value)}
              />
            </div>

            {/* Date */}
            <div className="space-y-1.5">
              <Label htmlFor="qa-date">Date</Label>
              <Input
                id="qa-date"
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-rose-500 to-pink-600 text-white hover:from-rose-600 hover:to-pink-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding…
                </>
              ) : (
                'Add Expense'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-3 py-8 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        <Receipt className="h-6 w-6 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No expenses yet</p>
        <p className="text-xs text-muted-foreground">
          Start tracking your wedding expenses
        </p>
      </div>
      <Button
        size="sm"
        className="gap-1.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white hover:from-rose-600 hover:to-pink-700"
        onClick={onAdd}
      >
        <Plus className="h-3.5 w-3.5" />
        Add First Expense
      </Button>
    </motion.div>
  )
}
