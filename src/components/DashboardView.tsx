import { useMemo, useState } from "react"
import { BookOpen, BookOpenCheck, Menu, Plus, Search } from "lucide-react"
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
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BookCard } from "@/components/BookCard"
import { BookFormPanel } from "@/components/BookFormPanel"
import { FinanceView } from "@/components/FinanceView"
import { ReaderStudioDialog } from "@/components/ReaderStudioDialog"
import { Sidebar } from "@/components/Sidebar"
import {
  addBook,
  addChapterNote,
  calcPercent,
  deleteBook,
  deleteChapterNote,
  getBooks,
  loadSampleBooks,
  updateBook,
} from "@/lib/storage"
import {
  addTransaction,
  deleteTransaction,
  getBudgets,
  getTransactions,
  loadSampleFinanceData,
  saveBudgets,
  updateTransaction,
  upsertBudget,
} from "@/lib/financeStorage"
import type {
  Book,
  BookInput,
  FilterOption,
  SessionUser,
  SortOption,
  ThemeMode,
} from "@/types/book"
import type {
  BooksSection,
  CategoryBudget,
  FinanceSection,
  MainSection,
  Transaction,
  TransactionInput,
} from "@/types/finance"

interface DashboardViewProps {
  user: SessionUser
  theme: ThemeMode
  onToggleTheme: () => void
  onLogout: () => void
}

const BOOK_SECTION_TITLES: Record<FilterOption, string> = {
  all: "All Books",
  reading: "Reading Now",
  want: "Want to Read",
  completed: "Completed Books",
}

export function DashboardView({
  user,
  theme,
  onToggleTheme,
  onLogout,
}: DashboardViewProps) {
  // Books state
  const [books, setBooks] = useState<Book[]>(() => getBooks(user.id))
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<SortOption>("updated")
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [readingBookId, setReadingBookId] = useState<string | null>(null)
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null)

  // Financial state
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    getTransactions(user.id)
  )
  const [budgets, setBudgets] = useState<CategoryBudget[]>(() =>
    getBudgets(user.id)
  )

  // Navigation state (defaults based on user role)
  const canAccessFinance = user.role === "finance" || user.role === "admin"
  const canAccessBooks = user.role === "reader" || user.role === "admin"
  const [mainSection, setMainSection] = useState<MainSection>(() =>
    user.role === "finance" ? "financial" : "books"
  )
  const [financeSection, setFinanceSection] =
    useState<FinanceSection>("overview")
  const [booksSection, setBooksSection] = useState<BooksSection>("all")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  function refreshBooks() {
    setBooks(getBooks(user.id))
  }

  function refreshFinance() {
    setTransactions(getTransactions(user.id))
    setBudgets(getBudgets(user.id))
  }

  const bookFilter: FilterOption =
    booksSection === "add" ? "all" : booksSection

  const bookStats = useMemo(() => {
    const total = books.length
    const reading = books.filter((b) => b.status === "reading").length
    const want = books.filter((b) => b.status === "want").length
    const completed = books.filter((b) => b.status === "completed").length
    const summaries = books.filter(
      (b) => b.summary && b.summary.trim().length > 0
    ).length
    return { total, reading, want, completed, summaries }
  }, [books])

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = books.filter((book) => {
      if (bookFilter !== "all" && book.status !== bookFilter) return false
      if (!q) return true
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        (book.genre || "").toLowerCase().includes(q) ||
        (book.summary || "").toLowerCase().includes(q) ||
        (book.takeaways || "").toLowerCase().includes(q)
      )
    })

    return [...list].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title)
      if (sort === "author") return a.author.localeCompare(b.author)
      if (sort === "progress") return calcPercent(b) - calcPercent(a)
      if (sort === "rating") return (b.rating || 0) - (a.rating || 0)
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  }, [books, bookFilter, search, sort])

  const activeReadingBook = useMemo(
    () => books.find((b) => b.id === readingBookId) ?? null,
    [books, readingBookId]
  )

  // ==================== NAVIGATION HANDLERS ====================
  function handleSelectFinance(sub: FinanceSection) {
    if (!canAccessFinance) return
    setMainSection("financial")
    setFinanceSection(sub)
  }

  function handleSelectBooks(sub: BooksSection) {
    if (!canAccessBooks) return
    setMainSection("books")
    if (sub === "add") {
      setEditingBook(null)
    }
    setBooksSection(sub)
  }

  // ==================== BOOK CRUD ====================
  function openAddBookForm() {
    setMainSection("books")
    setEditingBook(null)
    setBooksSection("add")
  }

  function openEditBookForm(book: Book) {
    setMainSection("books")
    setEditingBook(book)
    setBooksSection("add")
  }

  function handleSaveBook(data: BookInput, existingId?: string) {
    if (existingId) {
      updateBook(user.id, existingId, data)
      toast.success("Book updated")
    } else {
      addBook(user.id, data)
      toast.success("Book saved to your library")
    }
    refreshBooks()
    setEditingBook(null)
    setBooksSection("all")
  }

  function handleUpdateBook(bookId: string, updates: Partial<BookInput>) {
    updateBook(user.id, bookId, updates)
    refreshBooks()
  }

  function handleAddNote(
    bookId: string,
    note: { chapter: string; page?: string | number | null; content: string }
  ) {
    addChapterNote(user.id, bookId, note)
    refreshBooks()
  }

  function handleDeleteNote(bookId: string, noteId: string) {
    deleteChapterNote(user.id, bookId, noteId)
    refreshBooks()
  }

  function handleConfirmDeleteBook() {
    if (!bookToDelete) return
    deleteBook(user.id, bookToDelete.id)
    setBookToDelete(null)
    refreshBooks()
    toast.success("Book deleted")
  }

  function handleLoadSampleBooks() {
    loadSampleBooks(user.id)
    refreshBooks()
    toast.success("Sample books added to your library")
  }

  // ==================== FINANCIAL CRUD ====================
  function handleAddTransaction(data: TransactionInput) {
    addTransaction(user.id, data)
    refreshFinance()
  }

  function handleUpdateTransaction(
    id: string,
    updates: Partial<TransactionInput>
  ) {
    updateTransaction(user.id, id, updates)
    refreshFinance()
  }

  function handleDeleteTransaction(id: string) {
    deleteTransaction(user.id, id)
    refreshFinance()
  }

  function handleUpsertBudget(category: string, limit: number) {
    const next = upsertBudget(user.id, category, limit)
    setBudgets(next)
  }

  function handleLoadSampleFinance() {
    loadSampleFinanceData(user.id)
    refreshFinance()
    toast.success("Sample financial data loaded")
  }

  // ==================== BACKUP EXPORT / IMPORT ====================
  function handleExport() {
    const payload = {
      app: "myFolio",
      exportedAt: new Date().toISOString(),
      user: user.name,
      books,
      transactions,
      budgets,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `myfolio-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Backup exported as JSON")
  }

  function handleImport(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        const importedBooks = Array.isArray(parsed) ? parsed : parsed.books
        const importedTx = Array.isArray(parsed?.transactions)
          ? parsed.transactions
          : []
        const importedBudgets = Array.isArray(parsed?.budgets)
          ? parsed.budgets
          : []

        let bookCount = 0
        if (Array.isArray(importedBooks)) {
          importedBooks.forEach((b) => {
            if (b && b.title && b.author) {
              addBook(user.id, b as BookInput)
              bookCount += 1
            }
          })
        }

        let txCount = 0
        importedTx.forEach((t: TransactionInput) => {
          if (t && t.title && t.amount) {
            addTransaction(user.id, t)
            txCount += 1
          }
        })

        if (importedBudgets.length > 0) {
          saveBudgets(user.id, importedBudgets as CategoryBudget[])
        }

        refreshBooks()
        refreshFinance()
        toast.success(
          `Imported ${bookCount} book${bookCount === 1 ? "" : "s"} and ${txCount} transaction${txCount === 1 ? "" : "s"}`
        )
      } catch {
        toast.error("Could not import file. Please use a valid myFolio JSON.")
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Collapsible Left Sidebar */}
      <Sidebar
        user={user}
        theme={theme}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        mainSection={mainSection}
        financeSection={financeSection}
        booksSection={booksSection}
        bookCounts={{
          all: bookStats.total,
          reading: bookStats.reading,
          want: bookStats.want,
          completed: bookStats.completed,
        }}
        txCount={transactions.length}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectFinance={handleSelectFinance}
        onSelectBooks={handleSelectBooks}
        onExport={handleExport}
        onImport={handleImport}
        onToggleTheme={onToggleTheme}
        onLogout={onLogout}
      />

      {/* Right Main Column */}
      <div className="flex flex-1 min-w-0 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-card/95 px-4 backdrop-blur md:hidden">
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" />
            </Button>
            <div className="inline-flex items-center gap-2 font-extrabold text-base tracking-tight">
              <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BookOpen className="size-3.5" />
              </span>
              <span>myFolio</span>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() =>
              mainSection === "financial"
                ? handleSelectFinance("add")
                : openAddBookForm()
            }
          >
            <Plus className="size-4" />
            Add
          </Button>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-8 pb-14">
          {mainSection === "financial" && canAccessFinance ? (
            <FinanceView
              section={financeSection}
              transactions={transactions}
              budgets={budgets}
              onChangeSection={setFinanceSection}
              onAddTransaction={handleAddTransaction}
              onUpdateTransaction={handleUpdateTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              onUpsertBudget={handleUpsertBudget}
              onLoadSamples={handleLoadSampleFinance}
            />
          ) : booksSection === "add" ? (
            <BookFormPanel
              book={editingBook}
              onCancel={() => {
                setEditingBook(null)
                setBooksSection("all")
              }}
              onSave={handleSaveBook}
            />
          ) : (
            <div className="space-y-6">
              {/* Page Title Row */}
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
                    {BOOK_SECTION_TITLES[bookFilter]}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {filteredBooks.length}{" "}
                    {filteredBooks.length === 1 ? "book" : "books"} shown
                  </p>
                </div>

                <Button type="button" onClick={openAddBookForm}>
                  <Plus className="size-4" />
                  Add Book
                </Button>
              </div>

              {/* Stats Overview */}
              <section
                className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
                aria-label="Reading statistics"
              >
                <Card className="p-4 sm:p-5 gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Total Books
                  </span>
                  <strong className="text-3xl font-extrabold tracking-tight">
                    {bookStats.total}
                  </strong>
                </Card>
                <Card className="p-4 sm:p-5 gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Reading Now
                  </span>
                  <strong className="text-3xl font-extrabold tracking-tight text-amber-600 dark:text-amber-400">
                    {bookStats.reading}
                  </strong>
                </Card>
                <Card className="p-4 sm:p-5 gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Completed
                  </span>
                  <strong className="text-3xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400">
                    {bookStats.completed}
                  </strong>
                </Card>
                <Card className="p-4 sm:p-5 gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Summaries Written
                  </span>
                  <strong className="text-3xl font-extrabold tracking-tight text-blue-700 dark:text-blue-400">
                    {bookStats.summaries}
                  </strong>
                </Card>
              </section>

              {/* Search & Sort Toolbar */}
              <section
                className="flex flex-wrap items-center justify-between gap-3"
                aria-label="Search and sort books"
              >
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search title, author, genre, or summary..."
                    className="pl-9"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search books"
                  />
                </div>

                <Select
                  value={sort}
                  onValueChange={(v) => setSort(v as SortOption)}
                >
                  <SelectTrigger className="w-[180px]" aria-label="Sort books">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="updated">Recently Updated</SelectItem>
                    <SelectItem value="title">Title (A–Z)</SelectItem>
                    <SelectItem value="author">Author (A–Z)</SelectItem>
                    <SelectItem value="progress">Highest Progress</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
              </section>

              {/* Books Grid / Empty State */}
              {filteredBooks.length > 0 ? (
                <section
                  className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                  aria-live="polite"
                >
                  {filteredBooks.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      onRead={(b) => setReadingBookId(b.id)}
                      onEdit={openEditBookForm}
                      onDelete={(b) => setBookToDelete(b)}
                    />
                  ))}
                </section>
              ) : (
                <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
                  <span className="mb-3 inline-flex size-14 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                    <BookOpenCheck className="size-7" />
                  </span>
                  <h2 className="font-serif text-xl font-bold mb-1.5">
                    {books.length === 0
                      ? "Your library is empty"
                      : "No matching books"}
                  </h2>
                  <p className="text-sm text-muted-foreground mb-5 max-w-md">
                    {books.length === 0
                      ? "Add your first book to start tracking pages and writing summaries."
                      : "Try adjusting your search or sidebar filter selection."}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button type="button" onClick={openAddBookForm}>
                      <Plus className="size-4" />
                      Add Your First Book
                    </Button>
                    {books.length === 0 && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleLoadSampleBooks}
                      >
                        Load Sample Books
                      </Button>
                    )}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Reading & Summary Studio Modal */}
      <ReaderStudioDialog
        open={Boolean(activeReadingBook)}
        book={activeReadingBook}
        onOpenChange={(open) => {
          if (!open) setReadingBookId(null)
        }}
        onUpdateBook={handleUpdateBook}
        onAddNote={handleAddNote}
        onDeleteNote={handleDeleteNote}
      />

      {/* Delete Book Confirmation Dialog */}
      <AlertDialog
        open={Boolean(bookToDelete)}
        onOpenChange={(open) => {
          if (!open) setBookToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete book?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{bookToDelete?.title}
              &rdquo; along with its summary and chapter notes? This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDeleteBook}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
