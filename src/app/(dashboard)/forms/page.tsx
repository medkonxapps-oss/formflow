import FormsClient from "./forms-client"
import { getForms } from "@/actions/forms"
import { requireActiveTenant } from "@/lib/tenant"
import { checkFormCreationLimit, checkSubmissionLimit } from "@/lib/limits"

export const metadata = {
  title: "Forms | FormFlow",
}

export default async function FormsPage() {
  const { tenantId } = await requireActiveTenant()
  const forms = await getForms()
  
  const formLimit = await checkFormCreationLimit(tenantId)
  const subLimit = await checkSubmissionLimit(tenantId)

  return <FormsClient initialForms={forms} limits={{ forms: formLimit, submissions: subLimit }} />
}
