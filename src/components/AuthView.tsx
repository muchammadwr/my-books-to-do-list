import { useState, type FormEvent } from "react"
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  LogIn,
  Moon,
  ShieldCheck,
  Sun,
  Wallet,
} from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  loginSampleAccount,
  loginUser,
  registerUser,
  SAMPLE_ACCOUNTS,
} from "@/lib/storage"
import type { SessionUser, ThemeMode, UserRole } from "@/types/book"

interface AuthViewProps {
  theme: ThemeMode
  onToggleTheme: () => void
  onAuthenticated: (user: SessionUser) => void
}

export function AuthView({
  theme,
  onToggleTheme,
  onAuthenticated,
}: AuthViewProps) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Login state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showLoginPassword, setShowLoginPassword] = useState(false)

  // Register state
  const [registerName, setRegisterName] = useState("")
  const [registerEmail, setRegisterEmail] = useState("")
  const [registerRole, setRegisterRole] = useState<UserRole>("reader")
  const [registerPassword, setRegisterPassword] = useState("")
  const [registerConfirm, setRegisterConfirm] = useState("")
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)

  function handleTabChange(value: string) {
    setError("")
    setMode(value === "register" ? "register" : "login")
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      const user = await loginUser({ email: loginEmail, password: loginPassword })
      onAuthenticated(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault()
    setError("")
    if (registerPassword !== registerConfirm) {
      setError("Passwords do not match.")
      return
    }
    setSubmitting(true)
    try {
      const user = await registerUser({
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        role: registerRole,
      })
      onAuthenticated(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSampleLogin(role: UserRole) {
    setError("")
    setSubmitting(true)
    try {
      const user = await loginSampleAccount(role)
      onAuthenticated(user)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not sign in to sample account."
      )
    } finally {
      setSubmitting(false)
    }
  }

  function getRoleIcon(role: UserRole) {
    if (role === "reader") return <BookOpen className="size-3.5" />
    if (role === "finance") return <Wallet className="size-3.5" />
    return <ShieldCheck className="size-3.5" />
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Minimal Header */}
      <header className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="inline-flex items-center gap-2.5 font-extrabold text-lg tracking-tight">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <BookOpen className="size-4" />
            </span>
            <span>myFolio</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
            title="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </Button>
        </div>
      </header>

      {/* Centered Login Area */}
      <main
        className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-10"
        aria-label="Authentication"
      >
        <Card className="w-full max-w-[460px] p-6 sm:p-8 shadow-lg rounded-2xl">
          <div className="text-center space-y-2 mb-5">
            <div className="mx-auto inline-flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <BookOpen className="size-5" />
            </div>
            <h1 className="font-serif text-2xl font-bold tracking-tight">
              {mode === "login" ? "Sign in to myFolio" : "Create your account"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {mode === "login"
                ? "Track your reading habits, book summaries, and personal finances."
                : "Set up a private workspace stored right in your browser."}
            </p>
          </div>

          <Tabs
            value={mode}
            onValueChange={handleTabChange}
            className="w-full gap-4"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Create Account</TabsTrigger>
            </TabsList>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="grid gap-4" noValidate>
                <div className="grid gap-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="reader@myfolio.app"
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="pr-10"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  Sign In
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form
                onSubmit={handleRegister}
                className="grid gap-4"
                noValidate
              >
                <div className="grid gap-1.5">
                  <Label htmlFor="register-name">Full Name</Label>
                  <Input
                    id="register-name"
                    type="text"
                    placeholder="e.g. Wildan"
                    autoComplete="name"
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="register-role">Role / Akses</Label>
                  <Select
                    value={registerRole}
                    onValueChange={(v) => setRegisterRole(v as UserRole)}
                  >
                    <SelectTrigger id="register-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="reader">
                        Pembaca (Books Dashboard)
                      </SelectItem>
                      <SelectItem value="finance">
                        Keuangan (Financial Dashboard)
                      </SelectItem>
                      <SelectItem value="admin">
                        Admin (Akses Semua Dashboard)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="register-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="register-password"
                      type={showRegisterPassword ? "text" : "password"}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      className="pr-10"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      minLength={6}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showRegisterPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="register-confirm">Confirm Password</Label>
                  <Input
                    id="register-confirm"
                    type="password"
                    placeholder="Repeat password"
                    autoComplete="new-password"
                    value={registerConfirm}
                    onChange={(e) => setRegisterConfirm(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  Create Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Sample Accounts Panel */}
        <Card className="w-full max-w-[460px] p-5 gap-3 rounded-2xl">
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold">Akun Sampel (Uji Coba)</h2>
            <p className="text-xs text-muted-foreground">
              Pilih salah satu akun di bawah untuk masuk otomatis atau salin
              kredensialnya ke form login.
            </p>
          </div>

          <div className="grid gap-2.5">
            {SAMPLE_ACCOUNTS.map((acc) => (
              <div
                key={acc.role}
                className="flex items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant={
                        acc.role === "admin"
                          ? "default"
                          : acc.role === "finance"
                            ? "reading"
                            : "secondary"
                      }
                      className="gap-1"
                    >
                      {getRoleIcon(acc.role)}
                      {acc.label}
                    </Badge>
                  </div>
                  <div className="text-[11px] font-mono text-foreground truncate">
                    {acc.email} / {acc.password}
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    {acc.description}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handleSampleLogin(acc.role)}
                  className="shrink-0"
                >
                  <LogIn className="size-3.5" />
                  Masuk
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  )
}
