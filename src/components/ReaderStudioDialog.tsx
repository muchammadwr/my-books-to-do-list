import { useEffect, useRef, useState, type FormEvent } from "react"
import { Check, Pause, Play, Plus, RotateCcw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { BookCover } from "@/components/BookCover"
import { calcPercent, countWords, formatDuration } from "@/lib/storage"
import type { Book, BookInput, BookStatus } from "@/types/book"

interface ReaderStudioDialogProps {
  open: boolean
  book: Book | null
  onOpenChange: (open: boolean) => void
  onUpdateBook: (bookId: string, updates: Partial<BookInput>) => void
  onAddNote: (
    bookId: string,
    note: { chapter: string; page?: string | number | null; content: string }
  ) => void
  onDeleteNote: (bookId: string, noteId: string) => void
}

const PAGE_DELTAS = [-5, -1, 1, 10, 25]

export function ReaderStudioDialog({
  open,
  book,
  onOpenChange,
  onUpdateBook,
  onAddNote,
  onDeleteNote,
}: ReaderStudioDialogProps) {
  const [studioTab, setStudioTab] = useState<"summary" | "notes">("summary")

  // Summary fields
  const [summary, setSummary] = useState("")
  const [takeaways, setTakeaways] = useState("")
  const [quotes, setQuotes] = useState("")
  const [saveStatus, setSaveStatus] = useState("All changes saved")
  const autosaveRef = useRef<number | null>(null)

  // Note form
  const [noteChapter, setNoteChapter] = useState("")
  const [notePage, setNotePage] = useState("")
  const [noteContent, setNoteContent] = useState("")

  // Reading timer
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)

  // Reset local state when opening a book
  useEffect(() => {
    if (!open || !book) {
      setTimerRunning(false)
      if (autosaveRef.current) {
        window.clearTimeout(autosaveRef.current)
        autosaveRef.current = null
      }
      return
    }
    setSummary(book.summary || "")
    setTakeaways(book.takeaways || "")
    setQuotes(book.quotes || "")
    setSaveStatus("All changes saved")
    setStudioTab("summary")
    setTimerSeconds(0)
    setTimerRunning(false)
    setNoteChapter("")
    setNotePage("")
    setNoteContent("")
  }, [open, book?.id])

  // Timer interval
  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  if (!book) return null

  const pct = calcPercent(book)
  const wordCount = countWords(summary)
  const notes = book.notes ?? []

  function updateProgress(newPage: number, explicitStatus?: BookStatus) {
    if (!book) return
    const clampedPage = Math.min(book.totalPages, Math.max(0, newPage || 0))
    const updates: Partial<BookInput> = { currentPage: clampedPage }
    if (explicitStatus) updates.status = explicitStatus
    onUpdateBook(book.id, updates)
  }

  function persistSummary(
    nextSummary: string,
    nextTakeaways: string,
    nextQuotes: string,
    showToast = false
  ) {
    if (!book) return
    onUpdateBook(book.id, {
      summary: nextSummary.trim(),
      takeaways: nextTakeaways.trim(),
      quotes: nextQuotes.trim(),
    })
    setSaveStatus("All changes saved")
    if (showToast) toast.success("Summary saved")
  }

  function scheduleAutosave(
    nextSummary: string,
    nextTakeaways: string,
    nextQuotes: string
  ) {
    setSaveStatus("Saving...")
    if (autosaveRef.current) {
      window.clearTimeout(autosaveRef.current)
    }
    autosaveRef.current = window.setTimeout(() => {
      persistSummary(nextSummary, nextTakeaways, nextQuotes, false)
      autosaveRef.current = null
    }, 650)
  }

  function handleSaveSummaryClick() {
    if (autosaveRef.current) {
      window.clearTimeout(autosaveRef.current)
      autosaveRef.current = null
    }
    persistSummary(summary, takeaways, quotes, true)
  }

  function handleLogAndResetTimer() {
    if (!book) return
    setTimerRunning(false)
    if (timerSeconds < 10) {
      setTimerSeconds(0)
      toast("Timer reset (read at least 10s to log)")
      return
    }
    const addedMinutes = Math.max(1, Math.round(timerSeconds / 60))
    onUpdateBook(book.id, {
      readingMinutes: (book.readingMinutes || 0) + addedMinutes,
    })
    setTimerSeconds(0)
    toast.success(`Logged ${addedMinutes} min of reading`)
  }

  function handleAddNote(e: FormEvent) {
    e.preventDefault()
    if (!book || !noteChapter.trim() || !noteContent.trim()) return
    onAddNote(book.id, {
      chapter: noteChapter.trim(),
      page: notePage,
      content: noteContent.trim(),
    })
    setNoteChapter("")
    setNotePage("")
    setNoteContent("")
    toast.success("Chapter note added")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[960px] flex flex-col">
        <DialogHeader>
          <DialogTitle>{book.title}</DialogTitle>
          <DialogDescription>
            {book.author} · {book.genre || "General"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6 overflow-y-auto px-6 py-5 items-start">
          {/* Left sidebar */}
          <aside className="flex flex-col gap-4">
            <BookCover book={book} size="lg" />

            {/* Reading Progress Panel */}
            <div className="rounded-xl border bg-muted/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Reading Progress</h3>
                <Badge variant="secondary">{pct}%</Badge>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center gap-2">
                <Label htmlFor="reader-page-input" className="text-xs">
                  Page
                </Label>
                <Input
                  id="reader-page-input"
                  type="number"
                  min={0}
                  max={book.totalPages}
                  value={book.currentPage}
                  onChange={(e) => updateProgress(Number(e.target.value))}
                  className="h-8 w-20 text-center"
                />
                <span className="text-xs text-muted-foreground">
                  / {book.totalPages}
                </span>
              </div>

              <div className="flex gap-1.5">
                {PAGE_DELTAS.map((delta) => (
                  <Button
                    key={delta}
                    type="button"
                    variant="outline"
                    size="xs"
                    className="flex-1 px-0"
                    onClick={() => updateProgress(book.currentPage + delta)}
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Select
                  value={book.status}
                  onValueChange={(value) => {
                    const nextStatus = value as BookStatus
                    const nextPage =
                      nextStatus === "completed"
                        ? book.totalPages
                        : book.currentPage
                    updateProgress(nextPage, nextStatus)
                  }}
                >
                  <SelectTrigger size="sm" className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="want">Want to Read</SelectItem>
                    <SelectItem value="reading">Reading</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    updateProgress(book.totalPages, "completed")
                    toast.success("Marked as completed!")
                  }}
                >
                  <Check className="size-3.5" />
                  Done
                </Button>
              </div>
            </div>

            {/* Reading Timer Panel */}
            <div className="rounded-xl border bg-muted/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Reading Timer</h3>
                <span className="text-xs text-muted-foreground">
                  {book.readingMinutes || 0} min logged
                </span>
              </div>

              <div className="text-center text-3xl font-extrabold tracking-wider tabular-nums">
                {formatDuration(timerSeconds)}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="xs"
                  onClick={() => setTimerRunning((prev) => !prev)}
                >
                  {timerRunning ? (
                    <>
                      <Pause className="size-3" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="size-3" />
                      {timerSeconds > 0 ? "Resume" : "Start"}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={handleLogAndResetTimer}
                >
                  <RotateCcw className="size-3" />
                  Log &amp; Reset
                </Button>
              </div>
            </div>
          </aside>

          {/* Right main area */}
          <section className="flex flex-col gap-4">
            <Tabs
              value={studioTab}
              onValueChange={(v) =>
                setStudioTab(v === "notes" ? "notes" : "summary")
              }
              className="gap-4"
            >
              <TabsList className="w-fit">
                <TabsTrigger value="summary">Summary &amp; Takeaways</TabsTrigger>
                <TabsTrigger value="notes">
                  Chapter Notes ({notes.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="summary" className="space-y-4">
                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="studio-summary">Main Summary</Label>
                    <span className="text-xs text-muted-foreground">
                      {wordCount} word{wordCount === 1 ? "" : "s"}
                    </span>
                  </div>
                  <Textarea
                    id="studio-summary"
                    rows={6}
                    placeholder="Summarize the core ideas, story arc, or main argument in your own words..."
                    value={summary}
                    onChange={(e) => {
                      const next = e.target.value
                      setSummary(next)
                      scheduleAutosave(next, takeaways, quotes)
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="studio-takeaways">
                    Key Takeaways (one per line)
                  </Label>
                  <Textarea
                    id="studio-takeaways"
                    rows={4}
                    placeholder={
                      "- Small 1% improvements compound over time\n- Focus on systems rather than goals"
                    }
                    value={takeaways}
                    onChange={(e) => {
                      const next = e.target.value
                      setTakeaways(next)
                      scheduleAutosave(summary, next, quotes)
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="studio-quotes">Favorite Quotes</Label>
                  <Textarea
                    id="studio-quotes"
                    rows={3}
                    placeholder='"You do not rise to the level of your goals. You fall to the level of your systems."'
                    value={quotes}
                    onChange={(e) => {
                      const next = e.target.value
                      setQuotes(next)
                      scheduleAutosave(summary, takeaways, next)
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-muted-foreground">
                    {saveStatus}
                  </span>
                  <Button type="button" onClick={handleSaveSummaryClick}>
                    Save Summary
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="notes" className="space-y-4">
                <form
                  onSubmit={handleAddNote}
                  className="rounded-xl border bg-muted/60 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="note-chapter">Chapter / Section</Label>
                      <Input
                        id="note-chapter"
                        placeholder="e.g. Chapter 3: Habit Loops"
                        value={noteChapter}
                        onChange={(e) => setNoteChapter(e.target.value)}
                        required
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="note-page">Page #</Label>
                      <Input
                        id="note-page"
                        type="number"
                        min={0}
                        placeholder="e.g. 48"
                        value={notePage}
                        onChange={(e) => setNotePage(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="note-content">Note / Mini-Summary</Label>
                    <Textarea
                      id="note-content"
                      rows={3}
                      placeholder="What stood out in this section?"
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      required
                    />
                  </div>

                  <Button type="submit" size="sm">
                    <Plus className="size-3.5" />
                    Add Chapter Note
                  </Button>
                </form>

                {notes.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No chapter notes yet. Capture thoughts as you read!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-lg border bg-card p-3.5 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold">
                              {n.chapter}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(n.createdAt).toLocaleDateString()}
                              {n.page !== null && n.page !== undefined
                                ? ` · Page ${n.page}`
                                : ""}
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="dangerGhost"
                            size="xs"
                            onClick={() => {
                              onDeleteNote(book.id, n.id)
                              toast.success("Note removed")
                            }}
                          >
                            <Trash2 className="size-3" />
                            Delete
                          </Button>
                        </div>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">
                          {n.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}
