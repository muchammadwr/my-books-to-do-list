import type {
  Book,
  BookInput,
  BookStatus,
  SessionUser,
  ThemeMode,
  UserRecord,
  UserRole,
} from "@/types/book"
import {
  getTransactions,
  loadSampleFinanceData,
} from "@/lib/financeStorage"

const KEYS = {
  USERS: "folioread_users_v1",
  SESSION: "folioread_session_v1",
  BOOKS_PREFIX: "folioread_books_v1_",
  THEME: "folioread_theme_v1",
} as const

export interface SampleAccount {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  label: string
  description: string
}

export const SAMPLE_ACCOUNTS: SampleAccount[] = [
  {
    id: "usr_sample_reader",
    name: "Wildan (Pembaca)",
    email: "reader@myfolio.app",
    password: "reader123",
    role: "reader",
    label: "Pembaca",
    description: "Hanya menampilkan dashboard Books & Reading Tracker.",
  },
  {
    id: "usr_sample_finance",
    name: "Wildan (Keuangan)",
    email: "finance@myfolio.app",
    password: "finance123",
    role: "finance",
    label: "Keuangan",
    description: "Hanya menampilkan dashboard Financial & Budgets.",
  },
  {
    id: "usr_sample_admin",
    name: "Wildan (Admin)",
    email: "admin@myfolio.app",
    password: "admin123",
    role: "admin",
    label: "Admin",
    description: "Akses penuh: Financial dan Books sekaligus.",
  },
]

export function roleLabel(role: UserRole): string {
  if (role === "reader") return "Pembaca"
  if (role === "finance") return "Keuangan"
  return "Admin"
}

const COVER_PALETTES = [
  "linear-gradient(145deg, #2f5d50, #1c3b33)",
  "linear-gradient(145deg, #7c2d12, #431407)",
  "linear-gradient(145deg, #1e3a8a, #172554)",
  "linear-gradient(145deg, #581c87, #3b0764)",
  "linear-gradient(145deg, #9a3412, #7c2d12)",
  "linear-gradient(145deg, #0f766e, #134e4a)",
  "linear-gradient(145deg, #374151, #111827)",
]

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

function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

export function pickCoverGradient(seedText = ""): string {
  let hash = 0
  for (let i = 0; i < seedText.length; i++) {
    hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0
  }
  return COVER_PALETTES[Math.abs(hash) % COVER_PALETTES.length]
}

async function hashPassword(
  password: string,
  salt = "folioread_salt"
): Promise<string> {
  const input = `${salt}:${password}`
  if (window.crypto && window.crypto.subtle) {
    try {
      const encoded = new TextEncoder().encode(input)
      const buf = await window.crypto.subtle.digest("SHA-256", encoded)
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
    } catch {
      // Fallback below
    }
  }
  let h1 = 0xdeadbeef ^ input.length
  let h2 = 0x41c6ce57 ^ input.length
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return `fb_${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`
}

// ==================== USERS & SESSION ====================
function getUsers(): UserRecord[] {
  return readJSON<UserRecord[]>(KEYS.USERS, [])
}

function saveUsers(users: UserRecord[]): void {
  writeJSON(KEYS.USERS, users)
}

function findUserByEmail(email: string): UserRecord | null {
  const normalized = String(email || "").trim().toLowerCase()
  return getUsers().find((u) => u.email === normalized) || null
}

function setSession(user: SessionUser): void {
  writeJSON(KEYS.SESSION, {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  })
}

async function ensureSampleAccountRecord(
  account: SampleAccount
): Promise<UserRecord> {
  let user = findUserByEmail(account.email)
  if (!user) {
    const passwordHash = await hashPassword(account.password, account.email)
    user = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      passwordHash,
      createdAt: new Date().toISOString(),
    }
    const users = getUsers()
    users.push(user)
    saveUsers(users)
  }

  // Seed sample data relevant to the role if empty
  if (account.role === "reader" || account.role === "admin") {
    if (getBooks(user.id).length === 0) {
      saveBooks(user.id, createSampleBooks())
    }
  }
  if (account.role === "finance" || account.role === "admin") {
    if (getTransactions(user.id).length === 0) {
      loadSampleFinanceData(user.id)
    }
  }

  return user
}

export async function ensureAllSampleAccounts(): Promise<void> {
  for (const account of SAMPLE_ACCOUNTS) {
    await ensureSampleAccountRecord(account)
  }
}

export async function registerUser({
  name,
  email,
  password,
  role = "admin",
}: {
  name: string
  email: string
  password: string
  role?: UserRole
}): Promise<SessionUser> {
  const normalizedEmail = String(email || "").trim().toLowerCase()
  const cleanName = String(name || "").trim()

  if (!cleanName) throw new Error("Please enter your name.")
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.")
  }
  if (!password || password.length < 6) {
    throw new Error("Password must be at least 6 characters.")
  }

  const users = getUsers()
  if (users.some((u) => u.email === normalizedEmail)) {
    throw new Error("An account with this email already exists.")
  }

  const passwordHash = await hashPassword(password, normalizedEmail)
  const user: UserRecord = {
    id: generateId("usr"),
    name: cleanName,
    email: normalizedEmail,
    role,
    passwordHash,
    createdAt: new Date().toISOString(),
  }

  users.push(user)
  saveUsers(users)
  const session: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
  }
  setSession(session)
  return session
}

export async function loginUser({
  email,
  password,
}: {
  email: string
  password: string
}): Promise<SessionUser> {
  const normalizedEmail = String(email || "").trim().toLowerCase()

  // Auto-seed sample account if logging in manually with sample credentials
  const sampleMatch = SAMPLE_ACCOUNTS.find((a) => a.email === normalizedEmail)
  if (sampleMatch) {
    await ensureSampleAccountRecord(sampleMatch)
  }

  const user = findUserByEmail(normalizedEmail)
  if (!user) {
    throw new Error("No account found with that email.")
  }
  const passwordHash = await hashPassword(password, normalizedEmail)
  if (user.passwordHash !== passwordHash) {
    throw new Error("Incorrect password. Please try again.")
  }
  const session: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role ?? "admin",
  }
  setSession(session)
  return session
}

export async function loginSampleAccount(role: UserRole): Promise<SessionUser> {
  const account = SAMPLE_ACCOUNTS.find((a) => a.role === role)
  if (!account) {
    throw new Error("Sample account not found.")
  }
  const user = await ensureSampleAccountRecord(account)
  const session: SessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: account.role,
  }
  setSession(session)
  return session
}

export async function loginDemoUser(): Promise<SessionUser> {
  return loginSampleAccount("admin")
}

export function getSession(): SessionUser | null {
  const raw = readJSON<Partial<SessionUser> | null>(KEYS.SESSION, null)
  if (!raw || !raw.id || !raw.email) return null
  return {
    id: raw.id,
    name: raw.name || "Reader",
    email: raw.email,
    role: raw.role ?? "admin",
  }
}

export function clearSession(): void {
  localStorage.removeItem(KEYS.SESSION)
}

// ==================== BOOKS ====================
function booksKey(userId: string): string {
  return `${KEYS.BOOKS_PREFIX}${userId}`
}

export function getBooks(userId: string): Book[] {
  return readJSON<Book[]>(booksKey(userId), [])
}

export function saveBooks(userId: string, books: Book[]): void {
  writeJSON(booksKey(userId), books)
}

export function addBook(userId: string, data: BookInput): Book {
  const books = getBooks(userId)
  const totalPages = Math.max(1, Number(data.totalPages) || 1)
  const currentPage = Math.min(
    totalPages,
    Math.max(0, Number(data.currentPage) || 0)
  )
  let status: BookStatus = data.status || "want"
  if (currentPage >= totalPages) status = "completed"
  else if (currentPage > 0 && status === "want") status = "reading"

  const now = new Date().toISOString()
  const book: Book = {
    id: generateId("bk"),
    title: String(data.title || "").trim(),
    author: String(data.author || "").trim(),
    genre: String(data.genre || "General").trim() || "General",
    status,
    rating: Number(data.rating) || 0,
    totalPages,
    currentPage: status === "completed" ? totalPages : currentPage,
    coverUrl: String(data.coverUrl || "").trim(),
    coverGradient: pickCoverGradient(`${data.title}${data.author}`),
    summary: String(data.summary || "").trim(),
    takeaways: String(data.takeaways || "").trim(),
    quotes: String(data.quotes || "").trim(),
    notes: Array.isArray(data.notes) ? data.notes : [],
    readingMinutes: Number(data.readingMinutes) || 0,
    createdAt: now,
    updatedAt: now,
  }

  books.unshift(book)
  saveBooks(userId, books)
  return book
}

export function updateBook(
  userId: string,
  bookId: string,
  updates: Partial<BookInput>
): Book | null {
  const books = getBooks(userId)
  const idx = books.findIndex((b) => b.id === bookId)
  if (idx === -1) return null

  const existing = books[idx]
  const totalPages = Math.max(
    1,
    Number(updates.totalPages ?? existing.totalPages) || 1
  )
  let currentPage = Math.min(
    totalPages,
    Math.max(0, Number(updates.currentPage ?? existing.currentPage) || 0)
  )
  let status: BookStatus = updates.status ?? existing.status

  if (updates.status === "completed" && updates.currentPage === undefined) {
    currentPage = totalPages
  } else if (currentPage >= totalPages) {
    status = "completed"
  } else if (currentPage > 0 && status === "want") {
    status = "reading"
  }

  const updated: Book = {
    ...existing,
    ...updates,
    totalPages,
    currentPage,
    status,
    updatedAt: new Date().toISOString(),
  }

  books[idx] = updated
  saveBooks(userId, books)
  return updated
}

export function deleteBook(userId: string, bookId: string): void {
  const books = getBooks(userId).filter((b) => b.id !== bookId)
  saveBooks(userId, books)
}

export function addChapterNote(
  userId: string,
  bookId: string,
  {
    chapter,
    page,
    content,
  }: { chapter: string; page?: string | number | null; content: string }
): Book | null {
  const books = getBooks(userId)
  const book = books.find((b) => b.id === bookId)
  if (!book) return null

  const parsedPage =
    page !== "" && page !== null && page !== undefined ? Number(page) : null

  const note = {
    id: generateId("nt"),
    chapter: String(chapter || "").trim(),
    page: parsedPage !== null && !Number.isNaN(parsedPage) ? parsedPage : null,
    content: String(content || "").trim(),
    createdAt: new Date().toISOString(),
  }

  book.notes = [note, ...(book.notes || [])]
  book.updatedAt = new Date().toISOString()
  saveBooks(userId, books)
  return book
}

export function deleteChapterNote(
  userId: string,
  bookId: string,
  noteId: string
): Book | null {
  const books = getBooks(userId)
  const book = books.find((b) => b.id === bookId)
  if (!book) return null

  book.notes = (book.notes || []).filter((n) => n.id !== noteId)
  book.updatedAt = new Date().toISOString()
  saveBooks(userId, books)
  return book
}

export function createSampleBooks(): Book[] {
  const now = new Date().toISOString()
  return [
    {
      id: generateId("bk"),
      title: "Atomic Habits",
      author: "James Clear",
      genre: "Self-Improvement",
      status: "completed",
      rating: 5,
      totalPages: 320,
      currentPage: 320,
      coverUrl: "",
      coverGradient: pickCoverGradient("Atomic HabitsJames Clear"),
      summary:
        "Tiny, consistent 1% improvements compound into remarkable results over time. Instead of relying on motivation or setting big goals, redesign your environment and build identity-based systems using the four laws of behavior change: Make it obvious, attractive, easy, and satisfying.",
      takeaways:
        "- Focus on systems, not just goals.\n- Habits are the compound interest of self-improvement.\n- Tie new habits to the identity you want to build.\n- Reduce friction for good habits and increase friction for bad ones.",
      quotes:
        '"You do not rise to the level of your goals. You fall to the level of your systems."',
      notes: [
        {
          id: generateId("nt"),
          chapter: "Chapter 2: Identity-Based Habits",
          page: 31,
          content:
            "True behavior change is identity change. Every action is a vote for the type of person you wish to become.",
          createdAt: now,
        },
      ],
      readingMinutes: 245,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId("bk"),
      title: "Deep Work",
      author: "Cal Newport",
      genre: "Productivity",
      status: "reading",
      rating: 4,
      totalPages: 296,
      currentPage: 164,
      coverUrl: "",
      coverGradient: pickCoverGradient("Deep WorkCal Newport"),
      summary:
        "The ability to focus without distraction on a cognitively demanding task is becoming both rarer and more valuable. Newport outlines four rules to cultivate deep work: work deeply, embrace boredom, quit social media selectively, and drain the shallows.",
      takeaways:
        "- Schedule fixed deep-work blocks on your calendar.\n- Avoid context switching; attention residue lowers output quality.\n- End the workday with a strict shutdown ritual.",
      quotes:
        '"Clarity about what matters provides clarity about what does not."',
      notes: [
        {
          id: generateId("nt"),
          chapter: "Rule #1: Work Deeply",
          page: 98,
          content:
            "Rhythmic philosophy works best for daily writing and coding: same time every morning, no phone in the room.",
          createdAt: now,
        },
      ],
      readingMinutes: 130,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: generateId("bk"),
      title: "Thinking, Fast and Slow",
      author: "Daniel Kahneman",
      genre: "Psychology",
      status: "want",
      rating: 0,
      totalPages: 499,
      currentPage: 0,
      coverUrl: "",
      coverGradient: pickCoverGradient("Thinking, Fast and SlowDaniel Kahneman"),
      summary: "",
      takeaways: "",
      quotes: "",
      notes: [],
      readingMinutes: 0,
      createdAt: now,
      updatedAt: now,
    },
  ]
}

export function loadSampleBooks(userId: string): Book[] {
  const existing = getBooks(userId)
  const samples = createSampleBooks()
  saveBooks(userId, [...samples, ...existing])
  return getBooks(userId)
}

// ==================== THEME ====================
export function getTheme(): ThemeMode {
  return localStorage.getItem(KEYS.THEME) === "dark" ? "dark" : "light"
}

export function setTheme(theme: ThemeMode): void {
  localStorage.setItem(KEYS.THEME, theme)
}

// ==================== HELPERS ====================
export function calcPercent(
  book: Pick<Book, "currentPage" | "totalPages">
): number {
  if (!book.totalPages || book.totalPages <= 0) return 0
  return Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
}

export function statusLabel(status: BookStatus): string {
  if (status === "reading") return "Reading"
  if (status === "completed") return "Completed"
  return "Want to Read"
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export function countWords(text: string): number {
  const trimmed = String(text || "").trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}
