import prisma from "@/lib/prisma"
import { notFound } from "next/navigation"
import Script from "next/script"

// Public form preview page — /forms/[id]
// Renders the embedded form using the embed.js pattern so it looks identical to production
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const form = await prisma.form.findFirst({ 
    where: { OR: [{ id }, { slug: id }] }, 
    select: { name: true } 
  })
  return { title: form ? `${form.name} — FormFlow` : "FormFlow" }
}

export default async function PublicFormPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams?: Promise<{ domain?: string }>
}) {
  const { id } = await params
  const sp = searchParams ? await searchParams : {}
  const domain = sp.domain

  const form = await prisma.form.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { 
      id: true, 
      name: true, 
      status: true,
      abTestEnabled: true,
      tenant: {
        select: { plan: true, domain: true }
      }
    },
  })

  if (!form) notFound()

  // Domain authorization check
  if (domain && form.tenant.domain !== domain) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
        <h1 className="text-xl font-semibold mb-2">Domain Not Configured</h1>
        <p className="text-muted-foreground">This domain is not authorized to serve this form.</p>
      </div>
    )
  }

  const appUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
  
  // White-label logic
  const isAgency = form.tenant.plan === "agency"
  const showBranding = !isAgency

  // A/B Testing Random Assignment (50/50 split)
  const variant = form.abTestEnabled ? (Math.random() > 0.5 ? "B" : "A") : "A"

  const settings = (form as any).settings || {}

  const FormEmbed = (
    <>
      <div id={`formflow-${form.id}`}></div>
      <Script src={`${appUrl}/embed.js?v=${Date.now()}`} strategy="afterInteractive" />
      <Script
        id="formflow-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function init() {
              if (window.FormFlow) {
                window.FormFlow.init({ formId: ${JSON.stringify(form.id)}, variant: ${JSON.stringify(variant)} });
              } else {
                setTimeout(init, 50);
              }
            })();
          `,
        }}
      />
    </>
  )



  return (
    <div className="page-container">
      <style>{`
        * { box-sizing: border-box; }
        .page-container {
          font-family: Inter, system-ui, -apple-system, sans-serif;
          background: #F9FAFB;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 40px 20px;
        }
        .wrapper {
          width: 100%;
          max-width: 560px;
          background: white;
          border-radius: 12px;
          border: 1px solid #E5E7EB;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          padding: 32px;
        }
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          color: ${form.status === "published" ? "#30A46C" : "#9498A2"};
          background: ${form.status === "published" ? "#F0FDF4" : "#F9FAFB"};
          border: 1px solid ${form.status === "published" ? "#86EFAC" : "#E5E7EB"};
          border-radius: 999px;
          padding: 2px 8px;
          margin-bottom: 16px;
        }
        .brand {
          text-align: center;
          margin-top: 32px;
          font-size: 12px;
          color: #9498A2;
        }
        .brand a { color: #2F5DF2; text-decoration: none; }
      `}</style>
      <div className="wrapper">
        <div className="badge">
          {form.status === "published" ? "● Live" : "○ Draft"}
        </div>
        {FormEmbed}
      </div>
      {showBranding && (
        <p className="brand">
          Powered by <a href={appUrl}>FormFlow</a>
        </p>
      )}
    </div>
  )
}

