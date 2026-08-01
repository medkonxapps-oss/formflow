import SubmissionsClient from "./submissions-client"
import { getSubmissions } from "@/actions/submissions"

export const metadata = {
  title: "Submissions | FormFlow",
}

export default async function SubmissionsPage() {
  const submissions = await getSubmissions()
  return <SubmissionsClient initialSubmissions={submissions} />
}
