"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle2, ArrowLeft, Mail } from "lucide-react"
import { requestPasswordReset } from "@/actions/auth"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!email.includes("@")) {
      setError("Please enter a valid email address.")
      return
    }
    setLoading(true)
    try {
      const result = await requestPasswordReset(email)
      if (result?.error) {
        setError(result.error)
      } else {
        setSent(true)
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
          <Mail className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-[20px] font-bold text-foreground">Forgot your password?</h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          Enter your email and we'll send you a reset link
        </p>
      </div>

      {sent ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[8px] border border-success/20 bg-success-soft px-4 py-3">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] font-medium text-success">Check your email</p>
              <p className="text-[12px] text-success/80 mt-0.5">
                If an account with <strong>{email}</strong> exists, we've sent a password reset link. Check your inbox (and spam folder).
              </p>
            </div>
          </div>
          <p className="text-[12px] text-muted-foreground text-center">
            Didn't receive it?{" "}
            <button
              className="text-primary hover:underline font-medium"
              onClick={() => { setSent(false); setEmail("") }}
            >
              Try again
            </button>
          </p>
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
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </div>
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send reset link"}
            </Button>
          </form>
        </>
      )}

      <div className="mt-6 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>
      </div>
    </div>
  )
}
