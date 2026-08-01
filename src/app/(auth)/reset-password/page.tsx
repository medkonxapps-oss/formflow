"use client"

import React, { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle2, Lock, Eye, EyeOff } from "lucide-react"
import { resetPassword } from "@/actions/auth"

function ResetForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""
  const router = useRouter()

  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)

  if (!token) {
    return (
      <div className="rounded-[12px] border border-border bg-background p-6 shadow-sm text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-danger-soft flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6 text-danger" />
        </div>
        <h1 className="text-[18px] font-bold text-foreground">Invalid reset link</h1>
        <p className="text-[13px] text-muted-foreground">
          This reset link is missing or malformed. Please request a new one.
        </p>
        <Link href="/forgot-password">
          <Button className="w-full">Request new link</Button>
        </Link>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    if (password !== confirm) {
      setError("Passwords don't match.")
      return
    }
    setLoading(true)
    try {
      const result = await resetPassword(token, password)
      if (result?.error) {
        setError(result.error)
      } else {
        setDone(true)
        setTimeout(() => router.push("/login"), 3000)
      }
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-[12px] border border-border bg-background p-6 shadow-sm">
      <div className="mb-6 text-center">
        <div className="w-12 h-12 rounded-full bg-accent-soft flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-[20px] font-bold text-foreground">Set new password</h1>
        <p className="text-[13px] text-muted-foreground mt-1">Choose a strong password for your account</p>
      </div>

      {done ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[8px] border border-success/20 bg-success-soft px-4 py-3">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] font-medium text-success">Password updated!</p>
              <p className="text-[12px] text-success/80 mt-0.5">
                Redirecting you to sign in...
              </p>
            </div>
          </div>
          <Link href="/login">
            <Button className="w-full">Sign in now</Button>
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-[8px] border border-danger/20 bg-danger-soft px-3 py-2 text-[12.5px] text-danger">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="password">New password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="8+ characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {/* Password strength indicator */}
              {password.length > 0 && (
                <div className="flex gap-1 mt-1.5">
                  {[
                    password.length >= 8,
                    /[A-Z]/.test(password),
                    /[0-9]/.test(password),
                    /[^A-Za-z0-9]/.test(password),
                  ].map((met, i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        met ? (password.length >= 12 ? "bg-success" : "bg-warning") : "bg-border-line"
                      }`}
                    />
                  ))}
                </div>
              )}
              {password.length > 0 && (
                <p className="text-[11px] text-muted-foreground">
                  {password.length < 8 ? "Too short" :
                   password.length < 12 ? "Could be stronger — add uppercase, numbers, or symbols" :
                   "Strong password ✓"}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type={showPassword ? "text" : "password"}
                placeholder="Repeat your password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              {confirm.length > 0 && password !== confirm && (
                <p className="text-[11px] text-danger">Passwords don't match</p>
              )}
            </div>

            <Button
              className="w-full"
              type="submit"
              disabled={loading || password.length < 8 || password !== confirm}
            >
              {loading ? "Saving..." : "Set new password"}
            </Button>
          </form>
        </>
      )}
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  )
}
