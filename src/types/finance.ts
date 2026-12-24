export type TransactionType = "income" | "expense"

export type FinanceSection = "overview" | "transactions" | "add" | "budgets"

export type BooksSection = "all" | "reading" | "want" | "completed" | "add"

export type MainSection = "financial" | "books"

export interface Transaction {
  id: string
  type: TransactionType
  title: string
  category: string
  amount: number
  date: string
  note: string
  createdAt: string
  updatedAt: string
}

export interface TransactionInput {
  type: TransactionType
  title: string
  category: string
  amount: number
  date: string
  note?: string
}

export interface CategoryBudget {
  category: string
  limit: number
}

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Business",
  "Investment",
  "Gift",
  "Other",
] as const

export const EXPENSE_CATEGORIES = [
  "Food & Drink",
  "Transport",
  "Bills & Utilities",
  "Books & Learning",
  "Entertainment",
  "Shopping",
  "Health",
  "Savings",
  "Other",
] as const
