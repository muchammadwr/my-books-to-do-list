import type {
  CategoryBudget,
  Transaction,
  TransactionInput,
} from "@/types/finance"

const KEYS = {
  TX_PREFIX: "myfolio_transactions_v1_",
  BUDGET_PREFIX: "myfolio_budgets_v1_",
} as const

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

function generateId(prefix = "tx"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function txKey(userId: string): string {
  return `${KEYS.TX_PREFIX}${userId}`
}

function budgetKey(userId: string): string {
  return `${KEYS.BUDGET_PREFIX}${userId}`
}

// ==================== TRANSACTIONS ====================
export function getTransactions(userId: string): Transaction[] {
  return readJSON<Transaction[]>(txKey(userId), [])
}

export function saveTransactions(userId: string, list: Transaction[]): void {
  writeJSON(txKey(userId), list)
}

export function addTransaction(
  userId: string,
  data: TransactionInput
): Transaction {
  const list = getTransactions(userId)
  const now = new Date().toISOString()
  const tx: Transaction = {
    id: generateId("tx"),
    type: data.type,
    title: String(data.title || "").trim(),
    category: String(data.category || "Other").trim() || "Other",
    amount: Math.max(0, Number(data.amount) || 0),
    date: data.date || now.slice(0, 10),
    note: String(data.note || "").trim(),
    createdAt: now,
    updatedAt: now,
  }
  list.unshift(tx)
  saveTransactions(userId, list)
  return tx
}

export function updateTransaction(
  userId: string,
  txId: string,
  updates: Partial<TransactionInput>
): Transaction | null {
  const list = getTransactions(userId)
  const idx = list.findIndex((t) => t.id === txId)
  if (idx === -1) return null

  const existing = list[idx]
  const updated: Transaction = {
    ...existing,
    ...updates,
    title: String(updates.title ?? existing.title).trim(),
    category: String(updates.category ?? existing.category).trim() || "Other",
    amount: Math.max(0, Number(updates.amount ?? existing.amount) || 0),
    note: String(updates.note ?? existing.note).trim(),
    updatedAt: new Date().toISOString(),
  }
  list[idx] = updated
  saveTransactions(userId, list)
  return updated
}

export function deleteTransaction(userId: string, txId: string): void {
  const list = getTransactions(userId).filter((t) => t.id !== txId)
  saveTransactions(userId, list)
}

// ==================== BUDGETS ====================
export function getBudgets(userId: string): CategoryBudget[] {
  return readJSON<CategoryBudget[]>(budgetKey(userId), [])
}

export function saveBudgets(userId: string, budgets: CategoryBudget[]): void {
  writeJSON(budgetKey(userId), budgets)
}

export function upsertBudget(
  userId: string,
  category: string,
  limit: number
): CategoryBudget[] {
  const budgets = getBudgets(userId)
  const cleanLimit = Math.max(0, Number(limit) || 0)
  const idx = budgets.findIndex((b) => b.category === category)
  if (idx >= 0) {
    if (cleanLimit === 0) {
      budgets.splice(idx, 1)
    } else {
      budgets[idx] = { category, limit: cleanLimit }
    }
  } else if (cleanLimit > 0) {
    budgets.push({ category, limit: cleanLimit })
  }
  saveBudgets(userId, budgets)
  return budgets
}

// ==================== SAMPLE DATA ====================
export function createSampleTransactions(): Transaction[] {
  const today = new Date()
  const monthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`
  const now = today.toISOString()

  return [
    {
      id: generateId("tx"),
      type: "income",
      title: "Monthly Salary",
      category: "Salary",
      amount: 8500000,
      date: `${monthStr}-01`,
      note: "Main income",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId("tx"),
      type: "income",
      title: "Freelance Analytics Project",
      category: "Freelance",
      amount: 2250000,
      date: `${monthStr}-09`,
      note: "Dashboard consulting",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId("tx"),
      type: "expense",
      title: "Atomic Habits & Deep Work Books",
      category: "Books & Learning",
      amount: 320000,
      date: `${monthStr}-04`,
      note: "Monthly reading habit budget",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId("tx"),
      type: "expense",
      title: "Groceries & Coffee",
      category: "Food & Drink",
      amount: 950000,
      date: `${monthStr}-10`,
      note: "Weekly essentials",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId("tx"),
      type: "expense",
      title: "Internet & Electricity",
      category: "Bills & Utilities",
      amount: 680000,
      date: `${monthStr}-12`,
      note: "Monthly home bills",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId("tx"),
      type: "expense",
      title: "Commute & Fuel",
      category: "Transport",
      amount: 420000,
      date: `${monthStr}-14`,
      note: "",
      createdAt: now,
      updatedAt: now,
    },
  ]
}

export function createSampleBudgets(): CategoryBudget[] {
  return [
    { category: "Food & Drink", limit: 2000000 },
    { category: "Books & Learning", limit: 500000 },
    { category: "Bills & Utilities", limit: 1000000 },
    { category: "Transport", limit: 750000 },
  ]
}

export function loadSampleFinanceData(userId: string): {
  transactions: Transaction[]
  budgets: CategoryBudget[]
} {
  const existingTx = getTransactions(userId)
  const samples = createSampleTransactions()
  saveTransactions(userId, [...samples, ...existingTx])

  if (getBudgets(userId).length === 0) {
    saveBudgets(userId, createSampleBudgets())
  }

  return {
    transactions: getTransactions(userId),
    budgets: getBudgets(userId),
  }
}

// ==================== FORMATTERS ====================
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}
