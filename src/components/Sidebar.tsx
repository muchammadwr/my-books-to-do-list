import { useRef, useState } from "react"
import {
  ArrowLeftRight,
  Bookmark,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  LayoutDashboard,
  Library,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PiggyBank,
  Plus,
  PlusCircle,
  Sun,
  Upload,
  Wallet,
  X,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { roleLabel } from "@/lib/storage"
import { cn } from "@/lib/utils"
import type { SessionUser, ThemeMode } from "@/types/book"
import type {
  BooksSection,
  FinanceSection,
  MainSection,
} from "@/types/finance"

interface SidebarProps {
  user: SessionUser
  theme: ThemeMode
  collapsed: boolean
  mobileOpen: boolean
  mainSection: MainSection
  financeSection: FinanceSection
  booksSection: BooksSection
  bookCounts: {
    all: number
    reading: number
    want: number
    completed: number
  }
  txCount: number
  onToggleCollapse: () => void
  onCloseMobile: () => void
  onSelectFinance: (sub: FinanceSection) => void
  onSelectBooks: (sub: BooksSection) => void
  onExport: () => void
  onImport: (file: File) => void
  onToggleTheme: () => void
  onLogout: () => void
}

const FINANCIAL_SUBNAV: {
  value: FinanceSection
  label: string
  icon: typeof LayoutDashboard
}[] = [
  { value: "overview", label: "Overview", icon: LayoutDashboard },
  { value: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { value: "add", label: "Add Entry", icon: PlusCircle },
  { value: "budgets", label: "Budgets", icon: PiggyBank },
]

const BOOKS_SUBNAV: {
  value: BooksSection
  label: string
  icon: typeof Library
  countKey?: "all" | "reading" | "want" | "completed"
}[] = [
  { value: "all", label: "All Books", icon: Library, countKey: "all" },
  {
    value: "reading",
    label: "Reading Now",
    icon: BookMarked,
    countKey: "reading",
  },
  {
    value: "want",
    label: "Want to Read",
    icon: Bookmark,
    countKey: "want",
  },
  {
    value: "completed",
    label: "Completed",
    icon: CheckCircle2,
    countKey: "completed",
  },
  { value: "add", label: "Add Book", icon: Plus },
]

export function Sidebar({
  user,
  theme,
  collapsed,
  mobileOpen,
  mainSection,
  financeSection,
  booksSection,
  bookCounts,
  txCount,
  onToggleCollapse,
  onCloseMobile,
  onSelectFinance,
  onSelectBooks,
  onExport,
  onImport,
  onToggleTheme,
  onLogout,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [financeOpen, setFinanceOpen] = useState(true)
  const [booksOpen, setBooksOpen] = useState(true)
  const initial = (user.name || "R").trim().charAt(0).toUpperCase()
  const canAccessFinance = user.role === "finance" || user.role === "admin"
  const canAccessBooks = user.role === "reader" || user.role === "admin"

  function renderContent(isMobileDrawer = false) {
    const isMini = collapsed && !isMobileDrawer

    return (
      <div className="flex h-full flex-col bg-card border-r">
        {/* Brand + Collapse Toggle */}
        <div
          className={cn(
            "flex h-15 items-center border-b px-3 gap-2 shrink-0",
            isMini ? "justify-center" : "justify-between"
          )}
        >
          {!isMini && (
            <div className="inline-flex items-center gap-2.5 font-extrabold text-base tracking-tight px-1 overflow-hidden">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <BookOpen className="size-4" />
              </span>
              <span className="truncate">myFolio</span>
            </div>
          )}

          {isMobileDrawer ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onCloseMobile}
              aria-label="Close navigation"
            >
              <X className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              title={isMini ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={isMini ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isMini ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </Button>
          )}
        </div>

        {/* Scrollable Navigation Groups */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-2.5 py-4">
          {/* GROUP 1: FINANCIAL */}
          {canAccessFinance && (
          <div className="grid gap-1">
            <button
              type="button"
              title="Financial"
              onClick={() => {
                if (isMini) {
                  onSelectFinance("overview")
                  if (isMobileDrawer) onCloseMobile()
                } else {
                  setFinanceOpen((prev) => !prev)
                }
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors cursor-pointer",
                isMini ? "justify-center px-0" : "justify-between",
                mainSection === "financial"
                  ? "text-primary bg-primary/8"
                  : "text-foreground hover:bg-muted"
              )}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Wallet className="size-4 shrink-0" />
                {!isMini && <span className="truncate">Financial</span>}
              </span>
              {!isMini &&
                (financeOpen ? (
                  <ChevronDown className="size-3.5 opacity-60 shrink-0" />
                ) : (
                  <ChevronRight className="size-3.5 opacity-60 shrink-0" />
                ))}
            </button>

            {!isMini && financeOpen && (
              <div className="ml-3.5 pl-2.5 border-l border-border grid gap-0.5 mt-0.5">
                {FINANCIAL_SUBNAV.map(({ value, label, icon: Icon }) => {
                  const active =
                    mainSection === "financial" && financeSection === value
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        onSelectFinance(value)
                        if (isMobileDrawer) onCloseMobile()
                      }}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                        active
                          ? "bg-secondary text-secondary-foreground font-semibold"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <Icon className="size-3.5 shrink-0" />
                        <span className="truncate">{label}</span>
                      </span>
                      {value === "transactions" && txCount > 0 && (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                            active
                              ? "bg-primary/15 text-primary"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {txCount}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
          )}

          {/* GROUP 2: BOOKS */}
          {canAccessBooks && (
          <div className="grid gap-1">
            <button
              type="button"
              title="Books"
              onClick={() => {
                if (isMini) {
                  onSelectBooks("all")
                  if (isMobileDrawer) onCloseMobile()
                } else {
                  setBooksOpen((prev) => !prev)
                }
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors cursor-pointer",
                isMini ? "justify-center px-0" : "justify-between",
                mainSection === "books"
                  ? "text-primary bg-primary/8"
                  : "text-foreground hover:bg-muted"
              )}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <BookOpen className="size-4 shrink-0" />
                {!isMini && <span className="truncate">Books</span>}
              </span>
              {!isMini &&
                (booksOpen ? (
                  <ChevronDown className="size-3.5 opacity-60 shrink-0" />
                ) : (
                  <ChevronRight className="size-3.5 opacity-60 shrink-0" />
                ))}
            </button>

            {!isMini && booksOpen && (
              <div className="ml-3.5 pl-2.5 border-l border-border grid gap-0.5 mt-0.5">
                {BOOKS_SUBNAV.map(({ value, label, icon: Icon, countKey }) => {
                  const active =
                    mainSection === "books" && booksSection === value
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        onSelectBooks(value)
                        if (isMobileDrawer) onCloseMobile()
                      }}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer",
                        active
                          ? "bg-secondary text-secondary-foreground font-semibold"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <Icon className="size-3.5 shrink-0" />
                        <span className="truncate">{label}</span>
                      </span>
                      {countKey && (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                            active
                              ? "bg-primary/15 text-primary"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {bookCounts[countKey]}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
          )}

          {/* DATA UTILITIES */}
          <div className="mt-auto pt-3 border-t grid gap-1">
            {!isMini && (
              <span className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Backup
              </span>
            )}
            <button
              type="button"
              onClick={onExport}
              title="Export JSON"
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer",
                isMini && "justify-center px-0"
              )}
            >
              <Download className="size-3.5 shrink-0" />
              {!isMini && <span className="truncate">Export JSON</span>}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import JSON"
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer",
                isMini && "justify-center px-0"
              )}
            >
              <Upload className="size-3.5 shrink-0" />
              {!isMini && <span className="truncate">Import JSON</span>}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onImport(file)
                e.target.value = ""
              }}
            />
          </div>
        </div>

        {/* Footer: Theme + User + Logout */}
        <div className="border-t px-2.5 py-3 grid gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer",
              isMini && "justify-center px-0"
            )}
          >
            {theme === "dark" ? (
              <Sun className="size-4 shrink-0" />
            ) : (
              <Moon className="size-4 shrink-0" />
            )}
            {!isMini && (
              <span className="truncate">
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </span>
            )}
          </button>

          <div
            className={cn(
              "flex items-center gap-2.5 rounded-lg bg-muted/70 p-2",
              isMini && "justify-center p-1.5"
            )}
            title={`${user.name} (${user.email})`}
          >
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {initial}
            </span>
            {!isMini && (
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold leading-tight">
                    {user.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="px-1.5 py-0 text-[9px]">
                    {roleLabel(user.role)}
                  </Badge>
                  <span className="truncate text-[10px] text-muted-foreground leading-tight">
                    {user.email}
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer",
              isMini && "justify-center px-0"
            )}
          >
            <LogOut className="size-4 shrink-0" />
            {!isMini && <span className="truncate">Sign Out</span>}
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={cn(
          "hidden md:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ease-in-out",
          collapsed ? "w-[68px]" : "w-60"
        )}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] shadow-xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
