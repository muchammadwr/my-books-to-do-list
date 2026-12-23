import { useRef } from "react"
import {
  Bookmark,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Download,
  Library,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Sun,
  Upload,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { FilterOption, SessionUser, ThemeMode } from "@/types/book"

interface SidebarProps {
  user: SessionUser
  theme: ThemeMode
  collapsed: boolean
  mobileOpen: boolean
  activeFilter: FilterOption
  isFormView: boolean
  counts: {
    all: number
    reading: number
    want: number
    completed: number
  }
  onToggleCollapse: () => void
  onCloseMobile: () => void
  onSelectFilter: (filter: FilterOption) => void
  onAddBook: () => void
  onExport: () => void
  onImport: (file: File) => void
  onToggleTheme: () => void
  onLogout: () => void
}

const NAV_ITEMS: {
  value: FilterOption
  label: string
  icon: typeof Library
}[] = [
  { value: "all", label: "All Books", icon: Library },
  { value: "reading", label: "Reading Now", icon: BookMarked },
  { value: "want", label: "Want to Read", icon: Bookmark },
  { value: "completed", label: "Completed", icon: CheckCircle2 },
]

export function Sidebar({
  user,
  theme,
  collapsed,
  mobileOpen,
  activeFilter,
  isFormView,
  counts,
  onToggleCollapse,
  onCloseMobile,
  onSelectFilter,
  onAddBook,
  onExport,
  onImport,
  onToggleTheme,
  onLogout,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const initial = (user.name || "R").trim().charAt(0).toUpperCase()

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
              <span className="truncate">FolioRead</span>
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

        {/* Scrollable Nav */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-4">
          {/* Primary Action */}
          <Button
            type="button"
            onClick={() => {
              onAddBook()
              if (isMobileDrawer) onCloseMobile()
            }}
            size={isMini ? "icon" : "default"}
            className={cn(isMini ? "mx-auto" : "w-full justify-start")}
            title="Add Book"
            aria-label="Add Book"
          >
            <Plus className="size-4 shrink-0" />
            {!isMini && <span>Add Book</span>}
          </Button>

          {/* Library Filters */}
          <nav className="grid gap-1" aria-label="Library navigation">
            {!isMini && (
              <span className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Library
              </span>
            )}
            {NAV_ITEMS.map(({ value, label, icon: Icon }) => {
              const active = !isFormView && activeFilter === value
              return (
                <button
                  key={value}
                  type="button"
                  title={label}
                  onClick={() => {
                    onSelectFilter(value)
                    if (isMobileDrawer) onCloseMobile()
                  }}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                    isMini ? "justify-center px-0" : "justify-between",
                    active
                      ? "bg-secondary text-secondary-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Icon className="size-4 shrink-0" />
                    {!isMini && <span className="truncate">{label}</span>}
                  </span>
                  {!isMini && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                        active
                          ? "bg-primary/15 text-primary"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {counts[value]}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Data Tools */}
          <div className="grid gap-1">
            {!isMini && (
              <span className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Data
              </span>
            )}
            <button
              type="button"
              onClick={onExport}
              title="Export JSON"
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer",
                isMini && "justify-center px-0"
              )}
            >
              <Download className="size-4 shrink-0" />
              {!isMini && <span className="truncate">Export JSON</span>}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import JSON"
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer",
                isMini && "justify-center px-0"
              )}
            >
              <Upload className="size-4 shrink-0" />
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
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer",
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
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold leading-tight">
                  {user.name}
                </div>
                <div className="truncate text-[11px] text-muted-foreground leading-tight">
                  {user.email}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer",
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
