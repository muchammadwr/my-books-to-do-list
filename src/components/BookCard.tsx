import { BookOpen, Pencil, Star, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookCover } from "@/components/BookCover"
import { calcPercent, statusLabel } from "@/lib/storage"
import type { Book } from "@/types/book"

interface BookCardProps {
  book: Book
  onRead: (book: Book) => void
  onEdit: (book: Book) => void
  onDelete: (book: Book) => void
}

export function BookCard({ book, onRead, onEdit, onDelete }: BookCardProps) {
  const pct = calcPercent(book)
  const hasSummary = Boolean(book.summary && book.summary.trim().length > 0)
  const notesCount = book.notes?.length ?? 0

  const badgeVariant =
    book.status === "reading"
      ? "reading"
      : book.status === "completed"
        ? "completed"
        : "muted"

  return (
    <Card className="p-4 gap-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md">
      {/* Top */}
      <div className="flex gap-3.5">
        <BookCover book={book} size="sm" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={badgeVariant}>{statusLabel(book.status)}</Badge>
            <span className="text-xs text-muted-foreground truncate">
              {book.genre || "General"}
            </span>
          </div>

          <h3
            className="font-serif text-[1.05rem] font-bold leading-snug line-clamp-2"
            title={book.title}
          >
            {book.title}
          </h3>
          <p className="text-sm text-muted-foreground truncate">
            by {book.author}
          </p>

          {book.rating > 0 && (
            <div
              className="flex items-center gap-0.5 pt-0.5"
              aria-label={`Rated ${book.rating} out of 5`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={
                    i < book.rating
                      ? "size-3.5 fill-amber-500 text-amber-500"
                      : "size-3.5 text-border"
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium text-muted-foreground">
          <span>
            Page {book.currentPage} of {book.totalPages}
          </span>
          <span>
            {pct}%
            {notesCount > 0
              ? ` · ${notesCount} note${notesCount > 1 ? "s" : ""}`
              : ""}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Summary preview */}
      <div
        className={`min-h-[3.4rem] rounded-md bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground line-clamp-2 ${
          hasSummary ? "" : "italic opacity-80"
        }`}
      >
        {hasSummary
          ? book.summary
          : "No summary yet — open Reading & Summary to write key takeaways."}
      </div>

      {/* Actions */}
      <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
        <Button size="sm" onClick={() => onRead(book)}>
          <BookOpen className="size-3.5" />
          Read &amp; Summary
        </Button>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onEdit(book)}
          >
            <Pencil className="size-3.5" />
            <span className="hidden sm:inline">Edit</span>
          </Button>
          <Button
            type="button"
            variant="dangerGhost"
            size="sm"
            onClick={() => onDelete(book)}
          >
            <Trash2 className="size-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </div>
      </div>
    </Card>
  )
}
