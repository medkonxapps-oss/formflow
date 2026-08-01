import { Suspense } from "react"
import { AcceptTransferClient } from "./accept-transfer-client"
import { Loader2 } from "lucide-react"

export const dynamic = "force-dynamic"

export default function AcceptTransferPage() {
  return (
    <div className="bg-primary-gradient min-h-screen flex items-center justify-center p-4">
      <Suspense fallback={
        <div className="glass-panel p-8 rounded-xl max-w-sm w-full flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }>
        <AcceptTransferClient />
      </Suspense>
    </div>
  )
}
