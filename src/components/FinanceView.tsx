import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Pencil,
  PiggyBank,
  Plus,
  Save,
  Search,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type CategoryBudget,
  type FinanceSection,
  type Transaction,
  type TransactionInput,
  type TransactionType,
} from "@/types/finance"
import { formatCurrency } from "@/lib/financeStorage"

interface FinanceViewProps {
  section: FinanceSection
  transactions: Transaction[]
  budgets: CategoryBudget[]
  onChangeSection: (section: FinanceSection) => void
  onAddTransaction: (data: TransactionInput) => void
  onUpdateTransaction: (id: string, data: Partial<TransactionInput>) => void
  onDeleteTransaction: (id: string) => void
  onUpsertBudget: (category: string, limit: number) => void
  onLoadSamples: () => void
}

export function FinanceView({
  section,
  transactions,
  budgets,
  onChangeSection,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onUpsertBudget,
  onLoadSamples,
}: FinanceViewProps) {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all")
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)
  const [txToDelete, setTxToDelete] = useState<Transaction | null>(null)

  // Form state
  const [txType, setTxType] = useState<TransactionType>("expense")
  const [txTitle, setTxTitle] = useState("")
  const [txCategory, setTxCategory] = useState<string>(EXPENSE_CATEGORIES[0])
  const [txAmount, setTxAmount] = useState("")
  const [txDate, setTxDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [txNote, setTxNote] = useState("")

  // Budget form state
  const [budgetCategory, setBudgetCategory] = useState<string>(
    EXPENSE_CATEGORIES[0]
  )
  const [budgetLimit, setBudgetLimit] = useState("")

  useEffect(() => {
    if (section !== "add") return
    if (editingTx) {
      setTxType(editingTx.type)
      setTxTitle(editingTx.title)
      setTxCategory(editingTx.category)
      setTxAmount(String(editingTx.amount))
      setTxDate(editingTx.date)
      setTxNote(editingTx.note || "")
    } else {
      setTxType("expense")
      setTxTitle("")
      setTxCategory(EXPENSE_CATEGORIES[0])
      setTxAmount("")
      setTxDate(new Date().toISOString().slice(0, 10))
      setTxNote("")
    }
  }, [section, editingTx])

  const summary = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0)
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0)
    const balance = income - expense
    const savingsRate =
      income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0
    return { income, expense, balance, savingsRate }
  }, [transactions])

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>()
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map.set(t.category, (map.get(t.category) || 0) + t.amount)
      })
    return Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase()
    return transactions
      .filter((t) => {
        if (typeFilter !== "all" && t.type !== typeFilter) return false
        if (!q) return true
        return (
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.note.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [transactions, search, typeFilter])

  function handleTypeSwitch(nextType: TransactionType) {
    setTxType(nextType)
    setTxCategory(
      nextType === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    )
  }

  function handleSubmitTx(e: FormEvent) {
    e.preventDefault()
    const parsedAmount = Number(txAmount)
    if (!txTitle.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid description and positive amount.")
      return
    }
    const payload: TransactionInput = {
      type: txType,
      title: txTitle.trim(),
      category: txCategory,
      amount: parsedAmount,
      date: txDate || new Date().toISOString().slice(0, 10),
      note: txNote.trim(),
    }
    if (editingTx) {
      onUpdateTransaction(editingTx.id, payload)
      toast.success("Transaction updated")
    } else {
      onAddTransaction(payload)
      toast.success("Transaction added")
    }
    setEditingTx(null)
    onChangeSection("transactions")
  }

  function handleSubmitBudget(e: FormEvent) {
    e.preventDefault()
    const parsedLimit = Number(budgetLimit)
    if (Number.isNaN(parsedLimit) || parsedLimit < 0) {
      toast.error("Enter a valid budget limit.")
      return
    }
    onUpsertBudget(budgetCategory, parsedLimit)
    setBudgetLimit("")
    toast.success(
      parsedLimit === 0
        ? `Removed budget for ${budgetCategory}`
        : `Saved budget for ${budgetCategory}`
    )
  }

  function startEdit(tx: Transaction) {
    setEditingTx(tx)
    onChangeSection("add")
  }

  // ==================== ADD / EDIT ENTRY ====================
  if (section === "add") {
    const categories =
      txType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

    return (
      <div className="max-w-3xl space-y-5">
        <div className="space-y-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditingTx(null)
              onChangeSection("transactions")
            }}
            className="-ml-2 mb-1"
          >
            <ArrowLeft className="size-4" />
            Back to Transactions
          </Button>
          <h1 className="font-serif text-2xl font-bold tracking-tight">
            {editingTx ? "Edit Transaction" : "Add Financial Entry"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Record an income or expense to keep your balance and budgets up to
            date.
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmitTx} className="grid gap-5">
            {/* Type Toggle */}
            <div className="grid gap-1.5">
              <Label>Type</Label>
              <div className="grid grid-cols-2 gap-2 max-w-sm">
                <Button
                  type="button"
                  variant={txType === "income" ? "default" : "outline"}
                  onClick={() => handleTypeSwitch("income")}
                >
                  <ArrowUpRight className="size-4" />
                  Income
                </Button>
                <Button
                  type="button"
                  variant={txType === "expense" ? "default" : "outline"}
                  onClick={() => handleTypeSwitch("expense")}
                >
                  <ArrowDownRight className="size-4" />
                  Expense
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="tx-title">Title / Description *</Label>
                <Input
                  id="tx-title"
                  placeholder={
                    txType === "income"
                      ? "e.g. Monthly Salary"
                      : "e.g. Coffee & Books"
                  }
                  value={txTitle}
                  onChange={(e) => setTxTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="tx-category">Category</Label>
                <Select value={txCategory} onValueChange={setTxCategory}>
                  <SelectTrigger id="tx-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="tx-amount">Amount (IDR) *</Label>
                <Input
                  id="tx-amount"
                  type="number"
                  min={1}
                  step="any"
                  placeholder="e.g. 150000"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="tx-date">Date *</Label>
                <Input
                  id="tx-date"
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="tx-note">Note (optional)</Label>
              <Textarea
                id="tx-note"
                rows={3}
                placeholder="Any extra context or reference..."
                value={txNote}
                onChange={(e) => setTxNote(e.target.value)}
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingTx(null)
                  onChangeSection("transactions")
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                <Save className="size-4" />
                {editingTx ? "Save Changes" : "Save Entry"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    )
  }

  // ==================== BUDGETS ====================
  if (section === "budgets") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
              Monthly Budgets
            </h1>
            <p className="text-sm text-muted-foreground">
              Set spending limits per category and track your progress.
            </p>
          </div>
          {budgets.length === 0 && (
            <Button type="button" variant="secondary" onClick={onLoadSamples}>
              Load Sample Data
            </Button>
          )}
        </div>

        {/* Set Budget Form */}
        <Card className="p-5">
          <form
            onSubmit={handleSubmitBudget}
            className="grid grid-cols-1 sm:grid-cols-[1fr_200px_auto] gap-3 items-end"
          >
            <div className="grid gap-1.5">
              <Label htmlFor="budget-category">Expense Category</Label>
              <Select value={budgetCategory} onValueChange={setBudgetCategory}>
                <SelectTrigger id="budget-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="budget-limit">Monthly Limit (IDR)</Label>
              <Input
                id="budget-limit"
                type="number"
                min={0}
                step="any"
                placeholder="e.g. 1000000"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                required
              />
            </div>

            <Button type="submit">
              <PiggyBank className="size-4" />
              Save Budget
            </Button>
          </form>
        </Card>

        {/* Budget Cards */}
        {budgets.length === 0 ? (
          <Card className="flex flex-col items-center justify-center border-dashed p-12 text-center">
            <PiggyBank className="size-10 text-muted-foreground mb-2" />
            <h2 className="font-serif text-lg font-bold">No budgets yet</h2>
            <p className="text-sm text-muted-foreground max-w-md">
              Choose an expense category above to set a spending target.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {budgets.map((b) => {
              const spent =
                expenseByCategory.find((e) => e.category === b.category)
                  ?.amount ?? 0
              const pct =
                b.limit > 0
                  ? Math.min(100, Math.round((spent / b.limit) * 100))
                  : 0
              const over = spent > b.limit

              return (
                <Card key={b.category} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-sm">{b.category}</h3>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(spent)} of {formatCurrency(b.limit)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={over ? "destructive" : "secondary"}>
                        {pct}%
                      </Badge>
                      <Button
                        type="button"
                        variant="dangerGhost"
                        size="icon"
                        className="size-7"
                        onClick={() => {
                          onUpsertBudget(b.category, 0)
                          toast.success(`Removed budget for ${b.category}`)
                        }}
                        aria-label={`Remove budget for ${b.category}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        over ? "bg-destructive" : "bg-primary"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {over
                      ? `Over budget by ${formatCurrency(spent - b.limit)}`
                      : `${formatCurrency(b.limit - spent)} remaining`}
                  </p>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // ==================== TRANSACTIONS LIST ====================
  if (section === "transactions") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
              Transactions
            </h1>
            <p className="text-sm text-muted-foreground">
              {filteredTransactions.length}{" "}
              {filteredTransactions.length === 1 ? "entry" : "entries"} shown
            </p>
          </div>
          <Button
            type="button"
            onClick={() => {
              setEditingTx(null)
              onChangeSection("add")
            }}
          >
            <Plus className="size-4" />
            Add Entry
          </Button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search description, category, or note..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="inline-flex rounded-lg border bg-card p-1 gap-0.5 shadow-xs">
            {(["all", "income", "expense"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setTypeFilter(opt)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  typeFilter === opt
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <Card className="flex flex-col items-center justify-center border-dashed p-12 text-center">
            <Wallet className="size-10 text-muted-foreground mb-2" />
            <h2 className="font-serif text-lg font-bold">
              {transactions.length === 0
                ? "No transactions recorded yet"
                : "No matching transactions"}
            </h2>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              {transactions.length === 0
                ? "Add your first income or expense to start tracking your cashflow."
                : "Try adjusting your search or filter."}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button
                type="button"
                onClick={() => {
                  setEditingTx(null)
                  onChangeSection("add")
                }}
              >
                <Plus className="size-4" />
                Add First Entry
              </Button>
              {transactions.length === 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={onLoadSamples}
                >
                  Load Sample Data
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="divide-y">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-muted/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg ${
                        tx.type === "income"
                          ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400"
                          : "bg-destructive/15 text-destructive"
                      }`}
                    >
                      {tx.type === "income" ? (
                        <ArrowUpRight className="size-4" />
                      ) : (
                        <ArrowDownRight className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {tx.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{tx.date}</span>
                        <span>·</span>
                        <span>{tx.category}</span>
                        {tx.note && (
                          <>
                            <span>·</span>
                            <span className="truncate max-w-[200px]">
                              {tx.note}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        tx.type === "income"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-foreground"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={() => startEdit(tx)}
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="dangerGhost"
                        size="icon"
                        className="size-8"
                        onClick={() => setTxToDelete(tx)}
                        aria-label={`Delete ${tx.title}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Delete Confirmation */}
        <AlertDialog
          open={Boolean(txToDelete)}
          onOpenChange={(open) => {
            if (!open) setTxToDelete(null)
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
              <AlertDialogDescription>
                Remove &ldquo;{txToDelete?.title}&rdquo; (
                {formatCurrency(txToDelete?.amount ?? 0)}) from your records?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (!txToDelete) return
                  onDeleteTransaction(txToDelete.id)
                  setTxToDelete(null)
                  toast.success("Transaction deleted")
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    )
  }

  // ==================== OVERVIEW (DEFAULT) ====================
  const recentTx = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
            Financial Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your cashflow, expenses by category, and savings rate.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {transactions.length === 0 && (
            <Button type="button" variant="secondary" onClick={onLoadSamples}>
              Load Sample Data
            </Button>
          )}
          <Button
            type="button"
            onClick={() => {
              setEditingTx(null)
              onChangeSection("add")
            }}
          >
            <Plus className="size-4" />
            Add Entry
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <Card className="p-4 sm:p-5 gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Total Balance</span>
            <Wallet className="size-4 text-primary" />
          </div>
          <strong className="text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums">
            {formatCurrency(summary.balance)}
          </strong>
        </Card>

        <Card className="p-4 sm:p-5 gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Income</span>
            <ArrowUpRight className="size-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <strong className="text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums text-emerald-700 dark:text-emerald-400">
            {formatCurrency(summary.income)}
          </strong>
        </Card>

        <Card className="p-4 sm:p-5 gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Expenses</span>
            <ArrowDownRight className="size-4 text-destructive" />
          </div>
          <strong className="text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums text-destructive">
            {formatCurrency(summary.expense)}
          </strong>
        </Card>

        <Card className="p-4 sm:p-5 gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Savings Rate</span>
            <TrendingUp className="size-4 text-blue-700 dark:text-blue-400" />
          </div>
          <strong className="text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums text-blue-700 dark:text-blue-400">
            {summary.savingsRate}%
          </strong>
        </Card>
      </section>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent Transactions */}
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold">
              Recent Transactions
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChangeSection("transactions")}
            >
              View All
            </Button>
          </div>

          {recentTx.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              No transactions yet. Add an entry or load sample data.
            </p>
          ) : (
            <div className="divide-y">
              {recentTx.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {tx.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {tx.date} · {tx.category}
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums whitespace-nowrap ${
                      tx.type === "income"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-foreground"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Expense Breakdown */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold">Top Spending</h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChangeSection("budgets")}
            >
              Budgets
            </Button>
          </div>

          {expenseByCategory.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Expenses by category will appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {expenseByCategory.slice(0, 5).map(({ category, amount }) => {
                const pct =
                  summary.expense > 0
                    ? Math.round((amount / summary.expense) * 100)
                    : 0
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium truncate">{category}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {formatCurrency(amount)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
