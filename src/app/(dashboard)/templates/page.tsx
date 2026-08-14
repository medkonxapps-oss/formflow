import { auth } from "@/lib/auth"
import { notFound } from "next/navigation"
import prisma from "@/lib/prisma"
import { checkFormCreationLimit } from "@/lib/limits"
import TemplatesClient from "./templates-client"

export const metadata = {
  title: "Templates | FormFlow",
  description: "Start faster with professionally designed form templates.",
}

export default async function TemplatesPage() {
  const session = await auth()
  if (!session?.user?.id) return notFound()

  const tenantMember = await prisma.tenantMember.findFirst({
    where: { userId: session.user.id },
    include: { tenant: { select: { plan: true } } },
  })
  
  if (!tenantMember?.tenant) return notFound()

  const plan = tenantMember.tenant.plan || "free"
  const limits = await checkFormCreationLimit(tenantMember.tenantId)

  return <TemplatesClient plan={plan} limits={limits} />
}
