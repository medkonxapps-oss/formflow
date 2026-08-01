import { getRule } from "@/actions/automation"
import AutomationClient from "./automation-client"
import { redirect } from "next/navigation"

export default async function AutomationRulePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  
  let rule;
  try {
    rule = await getRule(id)
  } catch (error) {
    redirect("/automation")
  }

  return <AutomationClient rule={rule} />
}
