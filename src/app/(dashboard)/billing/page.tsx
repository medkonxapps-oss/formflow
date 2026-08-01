"use client"

import { useEffect, useState, useTransition } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import {
  getWorkspace, getWorkspaceUsage, getSubscription,
  createCheckoutSession, createPortalSession,
} from "@/actions/settings"
import { CreditCard, Check, Zap, ArrowUpRight, Loader2, ExternalLink, IndianRupee } from "lucide-react"
import { cn } from "@/lib/utils"

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    priceUsd: "$0",
    period: "/mo",
    description: "For personal projects and testing",
    formLimit: 3,
    submissionLimit: 100,
    features: ["3 forms", "100 submissions/mo", "Basic analytics", "Email notifications", "FormFlow branding"],
    planKey: "free" as const,
    highlight: false,
  },
  {
    name: "Starter",
    price: "₹999",
    priceUsd: "$12",
    period: "/mo",
    description: "For freelancers and small sites",
    formLimit: 25,
    submissionLimit: 2000,
    features: ["25 forms", "2,000 submissions/mo", "Advanced analytics", "File uploads", "Email notifications", "Google Sheets integration", "Custom branding"],
    planKey: "starter" as const,
    highlight: false,
  },
  {
    name: "Pro",
    price: "₹2,499",
    priceUsd: "$29",
    period: "/mo",
    description: "For growing businesses",
    formLimit: -1,
    submissionLimit: 20000,
    features: ["Unlimited forms", "20,000 submissions/mo", "Full analytics", "1 GB file uploads", "All automations", "All integrations", "Webhooks & REST API", "Priority support"],
    planKey: "pro" as const,
    highlight: true,
  },
  {
    name: "Agency",
    price: "₹5,999",
    priceUsd: "$69",
    period: "/mo",
    description: "For agencies with client workspaces",
    formLimit: -1,
    submissionLimit: -1,
    features: ["Everything in Pro", "Unlimited submissions", "Unlimited workspaces", "White-label branding", "Custom domain", "Team roles & permissions", "Dedicated support"],
    planKey: "agency" as const,
    highlight: false,
  },
]

const PLAN_ORDER = ["free", "starter", "pro", "agency"]

export default function BillingPage() {
  const [workspace, setWorkspace] = useState<any>(null)
  const [usage, setUsage] = useState<any>(null)
  const [subscription, setSubscription] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const searchParams = useSearchParams()
  const { addToast } = useToast()

  const razorpayConfigured = !!(typeof window !== "undefined" && process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID)
  const stripeConfigured = !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  const paymentConfigured = razorpayConfigured || stripeConfigured

  const handleRazorpayUpgrade = async (planKey: "starter" | "pro" | "agency") => {
    setUpgradingPlan(planKey)
    try {
      // Create order on server
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey }),
      })
      const order = await res.json()
      if (!res.ok) throw new Error(order.error || "Failed to create order")

      // Load Razorpay script
      await new Promise<void>((resolve, reject) => {
        if ((window as any).Razorpay) { resolve(); return; }
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.onload = () => resolve()
        script.onerror = () => reject(new Error("Failed to load Razorpay"))
        document.body.appendChild(script)
      })

      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "FormFlow",
        description: `${order.planName} Plan`,
        order_id: order.orderId,
        prefill: { name: order.prefill.name, email: order.prefill.email },
        theme: { color: "#2F5DF2" },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                planKey,
                tenantId: workspace?.id,
              }),
            })
            const result = await verifyRes.json()
            if (result.success) {
              addToast({ type: "success", title: `🎉 Upgraded to ${planKey}!`, description: "Your plan is now active." })
              Promise.all([getWorkspace(), getWorkspaceUsage(), getSubscription()]).then(([ws, u, sub]) => {
                setWorkspace(ws); setUsage(u); setSubscription(sub)
              })
            } else {
              addToast({ type: "error", title: "Payment verification failed" })
            }
          } catch {
            addToast({ type: "error", title: "Payment verification failed" })
          }
          setUpgradingPlan(null)
        },
        modal: { ondismiss: () => { setUpgradingPlan(null); addToast({ type: "info", title: "Payment cancelled" }) } },
      })
      rzp.open()
    } catch (err: any) {
      addToast({ type: "error", title: "Couldn't start checkout", description: err.message })
      setUpgradingPlan(null)
    }
  }

  const handleUpgrade = (planKey: "starter" | "pro" | "agency") => {
    // Use Razorpay if configured (India), otherwise Stripe
    if (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      handleRazorpayUpgrade(planKey)
      return
    }
    setUpgradingPlan(planKey)
    startTransition(async () => {
      try {
        const url = await createCheckoutSession(planKey)
        window.location.href = url
      } catch (err: any) {
        if (err.message === "STRIPE_NOT_CONFIGURED" || err.message === "STRIPE_PRICE_NOT_CONFIGURED") {
          addToast({
            type: "error",
            title: "Payment gateway not configured",
            description: "Add Razorpay or Stripe keys to your .env to enable checkout.",
          })
        } else {
          addToast({ type: "error", title: "Couldn't start checkout", description: err.message })
        }
      } finally {
        setUpgradingPlan(null)
      }
    })
  }

  useEffect(() => {
    // Handle success/cancel redirects from Stripe
    if (searchParams.get("success")) {
      const plan = searchParams.get("plan") || "pro"
      addToast({ type: "success", title: `🎉 Upgraded to ${plan.charAt(0).toUpperCase() + plan.slice(1)}!`, description: "Your plan is now active." })
      window.history.replaceState({}, "", "/billing")
    }
    if (searchParams.get("canceled")) {
      addToast({ type: "info", title: "Upgrade canceled", description: "No charges were made." })
      window.history.replaceState({}, "", "/billing")
    }

    Promise.all([getWorkspace(), getWorkspaceUsage(), getSubscription()]).then(([ws, u, sub]) => {
      setWorkspace(ws)
      setUsage(u)
      setSubscription(sub)
      setLoading(false)
    })
  }, [])

  const currentPlan = workspace?.plan || "free"
  const currentPlanInfo = PLANS.find((p) => p.planKey === currentPlan) || PLANS[0]
  const currentPlanIdx = PLAN_ORDER.indexOf(currentPlan)

  const formPct = currentPlanInfo.formLimit > 0
    ? Math.min(100, Math.round(((usage?.formCount || 0) / currentPlanInfo.formLimit) * 100))
    : 0
  const subPct = currentPlanInfo.submissionLimit > 0
    ? Math.min(100, Math.round(((usage?.submissionCount || 0) / currentPlanInfo.submissionLimit) * 100))
    : 0


  const handleManageSubscription = () => {
    startTransition(async () => {
      try {
        const url = await createPortalSession()
        window.location.href = url
      } catch (err: any) {
        addToast({ type: "error", title: "Couldn't open billing portal", description: err.message })
      }
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[22px] font-bold text-foreground">Billing</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Manage your subscription and usage</p>
      </div>

      {/* Stripe not configured banner */}
      {!stripeConfigured && (
        <div className="rounded-[10px] border border-amber-500/30 bg-amber-500/10 p-4">
          <p className="text-[13px] font-medium text-amber-900 dark:text-amber-200">⚠ Stripe payments not configured</p>
          <p className="text-[12px] text-amber-700 dark:text-amber-300 mt-1">
            Add <code className="bg-amber-500/20 px-1 rounded font-mono">STRIPE_SECRET_KEY</code>,{" "}
            <code className="bg-amber-500/20 px-1 rounded font-mono">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code>, and price IDs to your{" "}
            <code className="bg-amber-500/20 px-1 rounded font-mono">.env</code> to enable plan upgrades.{" "}
            <a href="https://dashboard.stripe.com/products" target="_blank" rel="noopener noreferrer" className="text-amber-600 dark:text-amber-400 underline font-medium">
              Set up Stripe →
            </a>
          </p>
        </div>
      )}

      {/* Current Plan + Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
              <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Current Plan</span>
            </div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-[28px] font-bold text-foreground">{currentPlanInfo.price}</span>
              <span className="text-[13px] text-muted-foreground">{currentPlanInfo.period}</span>
            </div>
            <Badge variant={currentPlan === "free" ? "secondary" : "default"} className="mb-4 capitalize">
              {currentPlanInfo.name}
            </Badge>

            {subscription?.subscription?.currentPeriodEnd && currentPlan !== "free" && (
              <p className="text-[12px] text-muted-foreground mb-3">
                Renews {new Date(subscription.subscription.currentPeriodEnd).toLocaleDateString("en-GB", {
                  day: "numeric", month: "long", year: "numeric"
                })}
              </p>
            )}

            {subscription?.subscription?.status && subscription.subscription.status !== "active" && (
              <Badge variant="secondary" className="mb-3">
                {subscription.subscription.status}
              </Badge>
            )}

            {currentPlan !== "free" && subscription?.subscription?.stripeCustomerId ? (
              <Button
                variant="secondary"
                size="sm"
                className="w-full gap-1"
                onClick={handleManageSubscription}
                disabled={isPending}
              >
                {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ExternalLink className="w-3.5 h-3.5" />}
                Manage Subscription
              </Button>
            ) : currentPlan === "free" ? (
              <Button
                size="sm"
                className="w-full gap-1"
                onClick={() => handleUpgrade("pro")}
                disabled={!stripeConfigured || !!upgradingPlan}
              >
                {upgradingPlan === "pro" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                Upgrade to Pro
              </Button>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-muted-foreground" />
              <span className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">Usage This Month</span>
            </div>
            <div className="space-y-5">
              {[
                {
                  label: "Forms",
                  used: usage?.formCount || 0,
                  limit: currentPlanInfo.formLimit,
                  pct: formPct,
                },
                {
                  label: "Submissions",
                  used: usage?.submissionCount || 0,
                  limit: currentPlanInfo.submissionLimit,
                  pct: subPct,
                },
              ].map((u) => (
                <div key={u.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[13px] font-medium text-foreground">{u.label}</span>
                    <span className="text-[12px] text-muted-foreground">
                      {u.used.toLocaleString()} / {u.limit < 0 ? "∞" : u.limit.toLocaleString()}
                    </span>
                  </div>
                  {u.limit > 0 ? (
                    <>
                      <div className="h-2 bg-border-soft rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            u.pct >= 90 ? "bg-danger" : u.pct >= 70 ? "bg-warning" : "bg-primary"
                          )}
                          style={{ width: `${u.pct}%` }}
                        />
                      </div>
                      {u.pct >= 80 && (
                        <p className="text-[11px] text-warning mt-1">
                          {u.pct}% used — consider upgrading your plan
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="h-2 bg-success-soft rounded-full" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plans Grid */}
      <div>
        <h2 className="text-[16px] font-semibold text-foreground mb-4">Available Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((plan) => {
            const isCurrent = plan.planKey === currentPlan
            const planIdx = PLAN_ORDER.indexOf(plan.planKey)
            const isUpgrade = planIdx > currentPlanIdx
            const isDowngrade = planIdx < currentPlanIdx
            const isLoading = upgradingPlan === plan.planKey

            return (
              <Card
                key={plan.name}
                className={cn(
                  "flex flex-col transition-all duration-300 glass-panel hover:-translate-y-1 hover:shadow-xl",
                  plan.highlight ? "ring-1 ring-primary/50 shadow-primary/10 border-primary/20" : "hover:border-primary/30",
                  isCurrent && "bg-accent-soft/10"
                )}
              >
                <CardContent className="p-5 flex flex-col flex-1">
                  {plan.highlight && <Badge className="mb-3 w-fit">Most Popular</Badge>}
                  {isCurrent && !plan.highlight && <Badge variant="secondary" className="mb-3 w-fit">Current Plan</Badge>}

                  <h3 className="text-[16px] font-semibold text-foreground">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-1 mb-0.5">
                    <span className="text-[22px] font-bold text-foreground">{plan.price}</span>
                    <span className="text-[11px] text-muted-foreground">{plan.period}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-1">{plan.priceUsd}/mo USD</p>
                  <p className="text-[12px] text-muted-foreground mb-4">{plan.description}</p>

                  <ul className="space-y-2 mb-5 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[12px] text-muted-foreground">
                        <Check className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {isCurrent ? (
                    <Button variant="secondary" size="sm" className="w-full" disabled>
                      Current Plan
                    </Button>
                  ) : plan.planKey === "free" ? (
                    <Button variant="secondary" size="sm" className="w-full" disabled={currentPlan === "free"}>
                      {isDowngrade ? "Contact support to downgrade" : "Free Plan"}
                    </Button>
                  ) : (
                    <Button
                      variant={plan.highlight ? "default" : "secondary"}
                      size="sm"
                      className="w-full gap-1"
                      onClick={() => handleUpgrade(plan.planKey as any)}
                      disabled={!stripeConfigured || !!upgradingPlan || isDowngrade}
                      title={!stripeConfigured ? "Stripe not configured — add keys to .env" : isDowngrade ? "Contact support to downgrade" : ""}
                    >
                      {isLoading ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing...</>
                      ) : isUpgrade ? (
                        <>Upgrade to {plan.name} <ArrowUpRight className="w-3 h-3" /></>
                      ) : isDowngrade ? (
                        "Contact support"
                      ) : (
                        plan.name
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="mt-4 p-4 rounded-[10px] bg-border-soft/40 space-y-1">
          <p className="text-[13px] font-medium text-foreground">How to enable Stripe payments</p>
          <ol className="text-[12px] text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Create a Stripe account at <a href="https://stripe.com" target="_blank" className="text-primary">stripe.com</a></li>
            <li>Create 3 products (Starter, Pro, Agency) with recurring prices in your <a href="https://dashboard.stripe.com/products" target="_blank" className="text-primary">Stripe dashboard</a></li>
            <li>Add to <code className="bg-background px-1 rounded font-mono">.env</code>: <code className="bg-background px-1 rounded font-mono">STRIPE_SECRET_KEY</code>, <code className="bg-background px-1 rounded font-mono">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code>, <code className="bg-background px-1 rounded font-mono">STRIPE_WEBHOOK_SECRET</code></li>
            <li>Add price IDs: <code className="bg-background px-1 rounded font-mono">STRIPE_PRICE_STARTER</code>, <code className="bg-background px-1 rounded font-mono">STRIPE_PRICE_PRO</code>, <code className="bg-background px-1 rounded font-mono">STRIPE_PRICE_AGENCY</code></li>
            <li>Restart the dev server — upgrade buttons will become active</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
