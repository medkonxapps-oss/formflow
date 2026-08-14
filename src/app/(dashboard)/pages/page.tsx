import { auth } from "@/lib/auth"
import { notFound } from "next/navigation"
import { listPages, deletePage } from "@/actions/pages"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { FileText, Plus, ExternalLink, Edit, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

function timeAgo(dateString: string | Date) {
  const date = new Date(dateString)
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
  
  let interval = seconds / 31536000
  if (interval > 1) return Math.floor(interval) + " years ago"
  interval = seconds / 2592000
  if (interval > 1) return Math.floor(interval) + " months ago"
  interval = seconds / 86400
  if (interval > 1) return Math.floor(interval) + " days ago"
  interval = seconds / 3600
  if (interval > 1) return Math.floor(interval) + " hours ago"
  interval = seconds / 60
  if (interval > 1) return Math.floor(interval) + " mins ago"
  return Math.floor(seconds) + " seconds ago"
}

export const metadata = {
  title: "Pages | FormFlow",
  description: "Manage your landing pages",
}

export default async function PagesDashboard() {
  const session = await auth()
  if (!session?.user?.id) return notFound()

  const pages = await listPages()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Landing Pages</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Manage your AI-generated landing pages and funnels.
          </p>
        </div>
        <Link href="/pages/new" className={buttonVariants({ className: "gap-2" })}>
          <Plus className="w-4 h-4" /> Create Page
        </Link>
      </div>

      {pages.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-card border border-border-line rounded-xl border-dashed">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No pages yet</h3>
          <p className="text-sm text-muted-foreground text-center mt-1 mb-6 max-w-sm">
            Generate your first landing page or link-in-bio in seconds using AI.
          </p>
          <Link href="/pages/new" className={buttonVariants()}>Generate Page</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map(page => (
            <div key={page.id} className="bg-card border border-border-line rounded-xl p-5 hover:shadow-md transition-shadow flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-foreground truncate" title={page.title}>{page.title}</h3>
                <Badge variant={page.status === "published" ? "default" : "secondary"}>
                  {page.status}
                </Badge>
              </div>
              
              <div className="text-xs text-muted-foreground space-y-1 mb-4 flex-1">
                <p>Slug: /{page.slug}</p>
                <p>Updated {timeAgo(page.updatedAt)}</p>
              </div>
              
              <div className="flex gap-2 pt-4 border-t border-border-line">
                <Link href={`/pages/${page.id}/edit`} className={buttonVariants({ variant: "secondary", size: "sm", className: "flex-1 gap-1.5" })}>
                  <Edit className="w-3.5 h-3.5" /> Edit
                </Link>
                {page.status === "published" ? (
                  <a href={`/p/${page.slug}`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size: "sm", className: "flex-1 gap-1.5" })}>
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </a>
                ) : (
                  <Button variant="outline" size="sm" className="flex-1 gap-1.5" disabled>
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </Button>
                )}
                <form action={deletePage.bind(null, page.id)}>
                  <Button type="submit" variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950 px-2" title="Delete Page">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
