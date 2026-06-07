'use client';

import { useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import {
  CATEGORIES,
  getCategoryInfo,
  formatCurrency,
  type ExpenseCategory,
} from '@/lib/types';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  Layers,
  BarChart3,
} from 'lucide-react';

// ── Animation variants ─────────────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// ── Custom tooltip for Pie ─────────────────────────────────────────────────
function PieCustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: { fill: string; percent: number };
  }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="rounded-lg border bg-background px-3 py-2 shadow-md text-sm">
      <p className="font-medium" style={{ color: d.payload.fill }}>
        {d.name}
      </p>
      <p className="text-muted-foreground">
        {formatCurrency(d.value)} &middot; {(d.payload.percent * 100).toFixed(1)}%
      </p>
    </div>
  );
}

// ── Custom tooltip for Bar ─────────────────────────────────────────────────
function BarCustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: { fill: string } }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="rounded-lg border bg-background px-3 py-2 shadow-md text-sm">
      <p className="font-medium">{label}</p>
      <p className="text-muted-foreground">{formatCurrency(d.value)}</p>
    </div>
  );
}

// ── Custom label for pie slices ────────────────────────────────────────────
function renderPieLabel({
  cx,
  cy,
  midAngle,
  outerRadius,
  name,
  percent,
}: {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  name: string;
  percent: number;
}) {
  const RADIAN = Math.PI / 180;
  const radius = outerRadius + 28;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.05) return null;

  return (
    <text
      x={x}
      y={y}
      fill="currentColor"
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      className="text-xs"
    >
      {name} {(percent * 100).toFixed(0)}%
    </text>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  bg,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  bg: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3">
        <div className={`rounded-lg p-2.5 ${bg}`}>
          <Icon className={`h-5 w-5 ${accent}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground truncate">{label}</p>
          <p className="text-lg font-bold truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export function ReportsScreen() {
  const expenses = useAppStore((s) => s.expenses);

  // ── Derived data ──────────────────────────────────────────────────────────
  const totalAmount = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses],
  );

  const categoryData = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    expenses.forEach((e) => {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    });
    return CATEGORIES.filter((c) => (map.get(c.name) ?? 0) > 0).map((c) => ({
      name: c.name,
      value: map.get(c.name) ?? 0,
      color: c.color,
    }));
  }, [expenses]);

  const paidByData = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>();
    expenses.forEach((e) => {
      const entry = map.get(e.paidBy) ?? { total: 0, count: 0 };
      entry.total += e.amount;
      entry.count += 1;
      map.set(e.paidBy, entry);
    });
    return Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.total - a.total);
  }, [expenses]);

  const avgExpense = useMemo(
    () => (expenses.length ? totalAmount / expenses.length : 0),
    [expenses, totalAmount],
  );

  const highestExpense = useMemo(
    () =>
      expenses.length ? Math.max(...expenses.map((e) => e.amount)) : 0,
    [expenses],
  );

  const categoriesUsed = useMemo(
    () => new Set(expenses.map((e) => e.category)).size,
    [expenses],
  );

  const maxPaidByTotal = useMemo(
    () => Math.max(...paidByData.map((d) => d.total), 1),
    [paidByData],
  );

  // ── Empty state ───────────────────────────────────────────────────────────
  if (expenses.length === 0) {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6 p-4 md:p-6"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reports &amp; Analytics
          </h1>
          <p className="text-muted-foreground">
            Visualize your wedding spending
          </p>
        </div>

        <motion.div variants={itemVariants}>
          <Card className="flex flex-col items-center justify-center py-16">
            <BarChart3 className="mb-4 h-16 w-16 text-muted-foreground/40" />
            <p className="text-lg font-medium text-muted-foreground">
              No expenses yet
            </p>
            <p className="mt-1 text-sm text-muted-foreground/70">
              Add some expenses to see reports and analytics here.
            </p>
          </Card>
        </motion.div>
      </motion.div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 p-4 md:p-6"
    >
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <motion.div variants={itemVariants} className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reports &amp; Analytics
          </h1>
          <p className="text-muted-foreground">
            Visualize your wedding spending
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[140px]">
              <p className="text-sm text-muted-foreground">Total Spent</p>
              <p className="text-2xl font-bold">
                {formatCurrency(totalAmount)}
              </p>
            </div>
            <Separator
              orientation="vertical"
              className="hidden sm:block h-10"
            />
            <div>
              <p className="text-sm text-muted-foreground">Transactions</p>
              <p className="text-2xl font-bold">{expenses.length}</p>
            </div>
            <Separator
              orientation="vertical"
              className="hidden sm:block h-10"
            />
            <div>
              <p className="text-sm text-muted-foreground">Categories</p>
              <p className="text-2xl font-bold">{categoriesUsed}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Summary Stats Grid ──────────────────────────────────────────── */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <StatCard
          label="Total Expenses"
          value={formatCurrency(totalAmount)}
          icon={DollarSign}
          accent="text-emerald-600 dark:text-emerald-400"
          bg="bg-emerald-100 dark:bg-emerald-950/40"
        />
        <StatCard
          label="Average Expense"
          value={formatCurrency(avgExpense)}
          icon={TrendingUp}
          accent="text-amber-600 dark:text-amber-400"
          bg="bg-amber-100 dark:bg-amber-950/40"
        />
        <StatCard
          label="Highest Expense"
          value={formatCurrency(highestExpense)}
          icon={ArrowUpRight}
          accent="text-rose-600 dark:text-rose-400"
          bg="bg-rose-100 dark:bg-rose-950/40"
        />
        <StatCard
          label="Categories Used"
          value={String(categoriesUsed)}
          icon={Layers}
          accent="text-violet-600 dark:text-violet-400"
          bg="bg-violet-100 dark:bg-violet-950/40"
        />
      </motion.div>

      {/* ── Charts Row ──────────────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pie Chart */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Category Breakdown
              </CardTitle>
              <CardDescription>
                Spending distribution by category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={40}
                    paddingAngle={2}
                    dataKey="value"
                    label={renderPieLabel}
                    labelLine={false}
                  >
                    {categoryData.map((entry, idx) => (
                      <Cell key={`pie-cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieCustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(value: string) => (
                      <span className="text-xs text-foreground">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Bar Chart */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Category Comparison
              </CardTitle>
              <CardDescription>
                Amount spent per category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={categoryData}
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => `$${v}`}
                  />
                  <Tooltip content={<BarCustomTooltip />} />
                  <Bar
                    dataKey="value"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                  >
                    {categoryData.map((entry, idx) => (
                      <Cell key={`bar-cell-${idx}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Paid-By Breakdown ───────────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Paid-By Breakdown</CardTitle>
            <CardDescription>
              Who paid for what &mdash; total amount and number of expenses
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {paidByData.map((item) => {
              const pct = (item.total / maxPaidByTotal) * 100;
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {item.count}{' '}
                        {item.count === 1 ? 'expense' : 'expenses'}
                      </Badge>
                      <span className="font-semibold">
                        {formatCurrency(item.total)}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-4 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ backgroundColor: '#10b981' }}
                    />
                    {pct > 15 && (
                      <span
                        className="absolute inset-y-0 left-2 flex items-center text-[10px] font-medium text-white"
                        style={{ width: `${pct}%` }}
                      >
                        {formatCurrency(item.total)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
