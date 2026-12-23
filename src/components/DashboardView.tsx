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
import type {
  Book,
  BookInput,
  FilterOption,
  SessionUser,
  SortOption,
  ThemeMode,
} from "@/types/book"

interface DashboardViewProps {
  user: SessionUser
  theme: ThemeMode
  onToggleTheme: () => void
  onLogout: () => void
}

const SECTION_TITLES: Record<FilterOption, string> = {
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
  const [books, setBooks] = useState<Book[]>(() => getBooks(user.id))
  const [filter, setFilter] = useState<FilterOption>("all")
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<SortOption>("updated")

  // Sidebar states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Workspace view states (Library vs inline CRUD Form)
  const [workspaceView, setWorkspaceView] = useState<"library" | "form">(
    "library"
  )
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [readingBookId, setReadingBookId] = useState<string | null>(null)
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null)

  function refreshBooks() {
    setBooks(getBooks(user.id))
  }

  const stats = useMemo(() => {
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
      if (filter !== "all" && book.status !== filter) return false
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
  }, [books, filter, search, sort])

  const activeReadingBook = useMemo(
    () => books.find((b) => b.id === readingBookId) ?? null,
    [books, readingBookId]
  )

  function openAddForm() {
    setEditingBook(null)
    setWorkspaceView("form")
  }

  function openEditForm(book: Book) {
    setEditingBook(book)
    setWorkspaceView("form")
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
    setWorkspaceView("library")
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

  function handleConfirmDelete() {
    if (!bookToDelete) return
    deleteBook(user.id, bookToDelete.id)
    setBookToDelete(null)
    refreshBooks()
    toast.success("Book deleted")
  }

  function handleLoadSamples() {
    loadSampleBooks(user.id)
    refreshBooks()
    toast.success("Sample books added to your library")
  }

  function handleExport() {
    const payload = {
      app: "FolioRead",
      exportedAt: new Date().toISOString(),
      user: user.name,
      books,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `folioread-library-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Library exported as JSON")
  }

  function handleImport(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        const importedBooks = Array.isArray(parsed) ? parsed : parsed.books
        if (!Array.isArray(importedBooks)) throw new Error("Invalid format")

        let count = 0
        importedBooks.forEach((b) => {
          if (b && b.title && b.author) {
            addBook(user.id, b as BookInput)
            count += 1
          }
        })
        refreshBooks()
        toast.success(`Imported ${count} book${count === 1 ? "" : "s"}`)
      } catch {
        toast.error("Could not import file. Please use a valid FolioRead JSON.")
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
        activeFilter={filter}
        isFormView={workspaceView === "form"}
        counts={{
          all: stats.total,
          reading: stats.reading,
          want: stats.want,
          completed: stats.completed,
        }}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectFilter={(nextFilter) => {
          setFilter(nextFilter)
          setWorkspaceView("library")
        }}
        onAddBook={openAddForm}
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
              <span>FolioRead</span>
            </div>
          </div>

          <Button type="button" size="sm" onClick={openAddForm}>
            <Plus className="size-4" />
            Add
          </Button>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-8 pb-14">
          {workspaceView === "form" ? (
            <BookFormPanel
              book={editingBook}
              onCancel={() => {
                setEditingBook(null)
                setWorkspaceView("library")
              }}
              onSave={handleSaveBook}
            />
          ) : (
            <div className="space-y-6">
              {/* Page Title Row */}
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
                    {SECTION_TITLES[filter]}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {filteredBooks.length}{" "}
                    {filteredBooks.length === 1 ? "book" : "books"} shown
                  </p>
                </div>

                <Button type="button" onClick={openAddForm}>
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
                    {stats.total}
                  </strong>
                </Card>
                <Card className="p-4 sm:p-5 gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Reading Now
                  </span>
                  <strong className="text-3xl font-extrabold tracking-tight text-amber-600 dark:text-amber-400">
                    {stats.reading}
                  </strong>
                </Card>
                <Card className="p-4 sm:p-5 gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Completed
                  </span>
                  <strong className="text-3xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400">
                    {stats.completed}
                  </strong>
                </Card>
                <Card className="p-4 sm:p-5 gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Summaries Written
                  </span>
                  <strong className="text-3xl font-extrabold tracking-tight text-blue-700 dark:text-blue-400">
                    {stats.summaries}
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
                      onEdit={openEditForm}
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
                    <Button type="button" onClick={openAddForm}>
                      <Plus className="size-4" />
                      Add Your First Book
                    </Button>
                    {books.length === 0 && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleLoadSamples}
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

      {/* Delete Confirmation Dialog */}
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
            <AlertDialogAction onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
