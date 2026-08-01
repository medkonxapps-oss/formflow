import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md space-y-4">
        <p className="text-[72px] font-bold text-primary leading-none">404</p>
        <h1 className="text-[24px] font-bold text-foreground">Page not found</h1>
        <p className="text-[14px] text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="pt-2">
          <Link href="/dashboard">
            <Button>Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
