'use client'

import { useEffect, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Copy,
  Receipt,
  ArrowRight,
  Loader2,
  Wallet,
  TrendingUp,
} from 'lucide-react'
import { toast } from 'sonner'
import Image from 'next/image'

import { useAppStore } from '@/lib/store'
import * as api from '@/lib/api'
import { CATEGORIES, getCategoryInfo, formatCurrency } from '@/lib/types'
import type { ExpenseCategory } from '@/lib/types'

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

// ─── Animation Variants ──────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
}

// ─── Component ───────────────────────────────────────────────────

export default function DashboardScreen() {
  const {
    currentWedding,
    expenses,
    setExpenses,
    userName,
    setScreen,
    isLoading,
    setIsLoading,
  } = useAppStore()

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
  }, [currentWedding?.id, setExpenses, setIsLoading])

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

  const handleCopyCode = useCallback(() => {
    if (!currentWedding) return
    navigator.clipboard.writeText(currentWedding.code).then(() => {
      toast.success('Code copied!')
    })
  }, [currentWedding])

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
      className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-28 pt-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* ── Header Section ──────────────────────────────────────── */}
      <motion.header variants={itemVariants} className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 shrink-0">
            <Image
              src="/character-couple.png"
              alt="Couple"
              fill
              className="object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl truncate">
              {currentWedding.name}
            </h1>
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary" className="font-mono text-xs tracking-wider">
                {currentWedding.code}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={handleCopyCode}
                aria-label="Copy wedding code"
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Share this code with family &amp; friends to join
        </p>
      </motion.header>

      {/* ── Total Expenses Card ──────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="relative bg-gradient-to-br from-rose-500 via-pink-500 to-amber-500 p-5 text-white">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-4 -left-4 h-16 w-16 rounded-full bg-white/10" />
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
            <CardContent className="space-y-3">
              {topCategories.map(({ category, amount }) => {
                const info = getCategoryInfo(category)
                const pct = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0
                return (
                  <div key={category} className="space-y-1">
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
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{ backgroundColor: info.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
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
              <EmptyState />
            ) : (
              <ul className="space-y-2.5">
                {recentExpenses.map((expense) => {
                  const info = getCategoryInfo(expense.category)
                  return (
                    <li
                      key={expense.id}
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
                          {new Date(expense.date).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <span className={`shrink-0 text-sm font-semibold ${info.textClass}`}>
                        {formatCurrency(expense.amount)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <div className="relative h-20 w-20">
        <Image
          src="/character-couple.png"
          alt="Couple"
          fill
          className="object-contain opacity-60"
        />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium">No expenses yet</p>
        <p className="text-xs text-muted-foreground">
          Tap the + button below to add your first expense
        </p>
      </div>
    </div>
  )
}
