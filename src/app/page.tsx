/**
 * Root route — smart redirect:
 * - Logged in  → /dashboard (the main app)  
 * - Logged out → /home (marketing landing page)
 *
 * This file must stay minimal because it competes with (dashboard)/page.tsx
 * for the "/" route. Next.js resolves the conflict by using THIS file
 * (the non-grouped one) and ignoring (dashboard)/page.tsx at "/".
 * The dashboard is accessible at "/dashboard".
 */
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export default async function RootPage() {
  const session = await auth()
  if (session?.user?.id) {
    redirect("/dashboard")
  } else {
    redirect("/home")
  }
}
