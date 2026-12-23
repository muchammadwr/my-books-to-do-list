import { useState } from "react"
import { cn } from "@/lib/utils"
import type { Book } from "@/types/book"

interface BookCoverProps {
  book: Book
  size?: "sm" | "lg"
  className?: string
}

export function BookCover({ book, size = "sm", className }: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const showImage = Boolean(book.coverUrl && !imgFailed)

  return (
    <div
      className={cn(
        "relative flex shrink-0 flex-col justify-between overflow-hidden rounded-lg text-white font-serif shadow-[inset_3px_0_0_rgba(0,0,0,0.18)]",
        size === "sm" ? "h-[108px] w-[74px] p-2" : "h-[156px] w-full p-4 justify-end",
        showImage && "p-0",
        className
      )}
      style={{ background: book.coverGradient }}
    >
      {showImage ? (
        <img
          src={book.coverUrl}
          alt={`${book.title} cover`}
          className="h-full w-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : size === "lg" ? (
        <div>
          <div className="text-base font-bold leading-snug line-clamp-2">
            {book.title}
          </div>
          <div className="mt-1 text-xs opacity-85 truncate">{book.author}</div>
        </div>
      ) : (
        <>
          <span className="text-[11px] font-bold leading-tight line-clamp-3">
            {book.title}
          </span>
          <span className="text-[10px] opacity-85 truncate">{book.author}</span>
        </>
      )}
    </div>
  )
}
