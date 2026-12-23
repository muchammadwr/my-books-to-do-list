import { useEffect, useState, type FormEvent } from "react"
import { ArrowLeft, Save } from "lucide-react"
import { toast } from "sonner"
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
import type { Book, BookInput, BookStatus } from "@/types/book"

interface BookFormPanelProps {
  book: Book | null
  onCancel: () => void
  onSave: (data: BookInput, existingId?: string) => void
}

export function BookFormPanel({ book, onCancel, onSave }: BookFormPanelProps) {
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [genre, setGenre] = useState("")
  const [status, setStatus] = useState<BookStatus>("reading")
  const [rating, setRating] = useState("0")
  const [totalPages, setTotalPages] = useState("250")
  const [currentPage, setCurrentPage] = useState("0")
  const [coverUrl, setCoverUrl] = useState("")
  const [summary, setSummary] = useState("")

  useEffect(() => {
    if (book) {
      setTitle(book.title)
      setAuthor(book.author)
      setGenre(book.genre || "")
      setStatus(book.status)
      setRating(String(book.rating || 0))
      setTotalPages(String(book.totalPages))
      setCurrentPage(String(book.currentPage))
      setCoverUrl(book.coverUrl || "")
      setSummary(book.summary || "")
    } else {
      setTitle("")
      setAuthor("")
      setGenre("")
      setStatus("reading")
      setRating("0")
      setTotalPages("250")
      setCurrentPage("0")
      setCoverUrl("")
      setSummary("")
    }
  }, [book])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !author.trim()) {
      toast.error("Title and author are required")
      return
    }
    onSave(
      {
        title: title.trim(),
        author: author.trim(),
        genre: genre.trim() || "General",
        status,
        rating: Number(rating) || 0,
        totalPages: Math.max(1, Number(totalPages) || 1),
        currentPage: Math.max(0, Number(currentPage) || 0),
        coverUrl: coverUrl.trim(),
        summary: summary.trim(),
      },
      book?.id
    )
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="-ml-2 mb-1"
          >
            <ArrowLeft className="size-4" />
            Back to Library
          </Button>
          <h1 className="font-serif text-2xl font-bold tracking-tight">
            {book ? `Edit "${book.title}"` : "Add New Book"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {book
              ? "Update details, reading status, page count, or summary."
              : "Fill in the details below to add a book to your library."}
          </p>
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="book-title">Book Title *</Label>
              <Input
                id="book-title"
                placeholder="e.g. Atomic Habits"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="book-author">Author *</Label>
              <Input
                id="book-author"
                placeholder="e.g. James Clear"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <Label htmlFor="book-genre">Genre</Label>
              <Input
                id="book-genre"
                placeholder="e.g. Non-Fiction"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="book-status">Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as BookStatus)}
              >
                <SelectTrigger id="book-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="want">Want to Read</SelectItem>
                  <SelectItem value="reading">Reading</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="book-rating">Rating</Label>
              <Select value={rating} onValueChange={setRating}>
                <SelectTrigger id="book-rating">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Not rated</SelectItem>
                  <SelectItem value="5">★★★★★ (5)</SelectItem>
                  <SelectItem value="4">★★★★☆ (4)</SelectItem>
                  <SelectItem value="3">★★★☆☆ (3)</SelectItem>
                  <SelectItem value="2">★★☆☆☆ (2)</SelectItem>
                  <SelectItem value="1">★☆☆☆☆ (1)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <Label htmlFor="book-total-pages">Total Pages *</Label>
              <Input
                id="book-total-pages"
                type="number"
                min={1}
                max={10000}
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="book-current-page">Current Page</Label>
              <Input
                id="book-current-page"
                type="number"
                min={0}
                max={10000}
                value={currentPage}
                onChange={(e) => setCurrentPage(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="book-cover">Cover URL (optional)</Label>
              <Input
                id="book-cover"
                type="url"
                placeholder="https://..."
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="book-summary-quick">Book Summary</Label>
            <Textarea
              id="book-summary-quick"
              rows={5}
              placeholder="Write a concise summary or core thesis of this book..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">
              <Save className="size-4" />
              {book ? "Save Changes" : "Save Book"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
