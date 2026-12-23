export type BookStatus = "want" | "reading" | "completed"

export type SortOption = "updated" | "title" | "author" | "progress" | "rating"

export type FilterOption = "all" | BookStatus

export type ThemeMode = "light" | "dark"

export interface UserRecord {
  id: string
  name: string
  email: string
  passwordHash: string
  createdAt: string
}

export interface SessionUser {
  id: string
  name: string
  email: string
}

export interface ChapterNote {
  id: string
  chapter: string
  page: number | null
  content: string
  createdAt: string
}

export interface Book {
  id: string
  title: string
  author: string
  genre: string
  status: BookStatus
  rating: number
  totalPages: number
  currentPage: number
  coverUrl: string
  coverGradient: string
  summary: string
  takeaways: string
  quotes: string
  notes: ChapterNote[]
  readingMinutes: number
  createdAt: string
  updatedAt: string
}

export interface BookInput {
  title: string
  author: string
  genre?: string
  status?: BookStatus
  rating?: number
  totalPages: number
  currentPage?: number
  coverUrl?: string
  summary?: string
  takeaways?: string
  quotes?: string
  notes?: ChapterNote[]
  readingMinutes?: number
}
