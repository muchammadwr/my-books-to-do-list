import { useEffect, useState } from "react"
import { AuthView } from "@/components/AuthView"
import { DashboardView } from "@/components/DashboardView"
import { Toaster } from "@/components/ui/sonner"
import { clearSession, getSession, getTheme, setTheme } from "@/lib/storage"
import type { SessionUser, ThemeMode } from "@/types/book"

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(() => getSession())
  const [theme, setThemeState] = useState<ThemeMode>(() => getTheme())

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", theme === "dark")
    setTheme(theme)
  }, [theme])

  function handleToggleTheme() {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"))
  }

  function handleLogout() {
    clearSession()
    setUser(null)
  }

  return (
    <>
      {user ? (
        <DashboardView
          user={user}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogout={handleLogout}
        />
      ) : (
        <AuthView
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAuthenticated={setUser}
        />
      )}
      <Toaster theme={theme} />
    </>
  )
}
