import { notFound } from "next/navigation"
import { getPage } from "@/actions/pages"
import { getForms } from "@/actions/forms"
import PageEditor from "./page-editor"
import CodeEditorPage from "./code-editor"

export const metadata = {
  title: "Edit Page | FormFlow",
}

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const page = await getPage(id)
  if (!page) return notFound()

  // Serialize Prisma object → plain JSON before passing to Client Components
  const plainPage = JSON.parse(JSON.stringify(page))
  const content = plainPage.content as any

  const forms = await getForms()
  const formOptions = forms
    .filter(f => f.status !== "archived")
    .map(f => ({ id: f.id, name: f.name, status: f.status }))

  // Route to the right editor based on mode
  if (content?.mode === "code_editor") {
    return <CodeEditorPage initialPage={plainPage} availableForms={formOptions} />
  }

  return <PageEditor initialPage={plainPage} availableForms={formOptions} />
}


