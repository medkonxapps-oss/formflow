"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { acceptWorkspaceTransfer } from "@/actions/workspace"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, CheckCircle2, XCircle } from "lucide-react"

export function AcceptTransferClient() {
  const searchParams = useSearchParams()
  const token = searchParams?.get("token")
  const router = useRouter()
  
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!token) {
      setError("No transfer token found in the link.")
    }
  }, [token])

  const handleAccept = async () => {
    if (!token) return
    setLoading(true)
    setError("")
    
    try {
      await acceptWorkspaceTransfer(token)
      setSuccess(true)
      setTimeout(() => {
        router.push("/dashboard")
      }, 2000)
    } catch (e: any) {
      setError(e.message || "Failed to accept transfer. The link might be expired.")
    } finally {
      setLoading(false)
    }
  }

  if (error) {
    return (
      <Card className="max-w-sm w-full">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-2">
            <XCircle className="w-6 h-6 text-destructive" />
          </div>
          <CardTitle>Transfer Failed</CardTitle>
          <CardDescription className="text-destructive font-medium">{error}</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (success) {
    return (
      <Card className="max-w-sm w-full">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mb-2">
            <CheckCircle2 className="w-6 h-6 text-success" />
          </div>
          <CardTitle>Transfer Complete</CardTitle>
          <CardDescription>
            You are now the owner of this workspace. Redirecting you...
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="max-w-sm w-full">
      <CardHeader className="text-center pb-2">
        <CardTitle>Accept Workspace Transfer</CardTitle>
        <CardDescription>
          You have been invited to become the Owner of a workspace. By accepting, you will have full control over the workspace and its forms.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center pt-4">
        <Button onClick={handleAccept} disabled={loading || !token} className="w-full">
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {loading ? "Accepting..." : "Accept Ownership"}
        </Button>
      </CardContent>
    </Card>
  )
}
