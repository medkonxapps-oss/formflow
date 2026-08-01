import { auth } from "@/lib/auth"
import { notFound } from "next/navigation"
import prisma from "@/lib/prisma"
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

  const plan = tenantMember?.tenant?.plan || "free"

  return <TemplatesClient plan={plan} />
}
