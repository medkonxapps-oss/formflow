import prisma from "@/lib/prisma"
import { notFound } from "next/navigation"
import { SectionWrapper, WidgetRenderer } from "../../../../page-builder-blocks"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function PublicPage({
  params, searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ preview?: string }>
}) {
  const { slug } = await params
  const { preview } = await searchParams
  const isPreview = preview === "1"

  const page = await prisma.page.findFirst({ where: { slug } })
  if (!page) return notFound()
  if (page.status !== "published" && !isPreview) return notFound()

  const content = page.content as any;
  const seo = content?.seo || {}

  // -- Code Editor Mode: render via full-screen srcdoc iframe ---------------
  if (content?.mode === "code_editor") {
    const html: string = content.html || ""
    const css: string = content.css || ""
    const js: string = content.js || ""

    // Build a complete HTML document
    const isFullDoc = html.trim().toLowerCase().startsWith("<!doctype") || html.trim().toLowerCase().startsWith("<html")

    let fullHtml: string
    if (isFullDoc) {
      let doc = html
      if (css) doc = doc.includes("</head>") ? doc.replace("</head>", `<style>\n${css}\n</style>\n</head>`) : `<style>${css}</style>` + doc
      if (js) doc = doc.includes("</body>") ? doc.replace("</body>", `<script>\n${js}\n</script>\n</body>`) : doc + `<script>${js}</script>`
      fullHtml = doc
    } else {
      fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${page.title || "Page"}</title>
  <style>${css}</style>
</head>
<body>
${html}
<script>${js}</script>
</body>
</html>`
    }

    // Return JSX with a full-screen iframe
    return (
      <>
        <style>{`html,body{margin:0;padding:0;overflow:hidden;background:#fff;}`}</style>
        <iframe
          srcDoc={fullHtml}
          title={page.title || "Page"}
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            top: 0,
            width: "100%",
            height: "100%",
            border: "none",
            zIndex: 1,
          }}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-top-navigation"
        />
      </>
    )
  }

  // -- Visual Builder Mode ---------------------------------------------------
  const sections: any[] = content?.sections || []
  const theme = content?.theme || {}

  return (
    <div className="min-h-screen ff-public-page bg-white text-gray-900 antialiased">
      <style>{`
        .ff-public-page {
          font-family: ${theme.fontFamily && theme.fontFamily !== 'System' ? `"${theme.fontFamily}", sans-serif` : 'system-ui, -apple-system, sans-serif'};
          --primary: ${theme.primaryColor || '#4f46e5'};
          --btn-radius: ${theme.buttonRadius || '8px'};
          background-color: ${theme.backgroundColor || '#ffffff'};
          color: ${theme.textColor || '#000000'};
          font-size: ${theme.baseTextSize ? `${theme.baseTextSize}px` : '16px'};
          line-height: ${theme.baseLineHeight || '1.5'};
          --heading-font: ${theme.headingFontFamily && theme.headingFontFamily !== 'System' ? `"${theme.headingFontFamily}", sans-serif` : 'inherit'};
          --max-width: ${theme.containerMaxWidth || '1200px'};
          --section-padding: ${theme.defaultSectionPadding || '5rem 2rem'};
        }
        ${theme.headingFontFamily && theme.headingFontFamily !== 'System' ? `@import url('https://fonts.googleapis.com/css2?family=${theme.headingFontFamily.replace(/ /g, '+')}:wght@400;500;600;700;800;900&display=swap');` : ''}
        ${theme.fontFamily && theme.fontFamily !== 'System' ? `@import url('https://fonts.googleapis.com/css2?family=${theme.fontFamily.replace(/ /g, '+')}:wght@400;500;600;700;800;900&display=swap');` : ''}
      `}</style>

      <main className="w-full overflow-hidden">
        {sections.map((section: any) => {
          if (!section.columns) return null;

          const innerStyle: React.CSSProperties = {
            width: "100%",
            margin: "0 auto",
            maxWidth: section.contentWidth === "full" ? "100%" : (section.maxWidth || "1200px"),
          }

          return (
            <SectionWrapper key={section.id} section={section}>
              <div style={innerStyle}>
                <div className={cn(
                  section.layoutType === "grid" ? "grid" : "flex",
                  section.layoutType !== "grid" && "gap-4",
                  section.reverseColumns && (section.layoutType === "grid" ? "dir-rtl" : "flex-row-reverse")
                )}
                  style={{
                    alignItems: section.layoutType !== "grid" ? (section.verticalAlign || "center") : undefined,
                    gridTemplateColumns: section.layoutType === "grid" ? `repeat(${section.gridCols || section.columns.length}, minmax(0, 1fr))` : undefined,
                    gap: section.layoutType === "grid" ? `${section.gridGap ?? 16}px` : undefined,
                  }}>
                  {section.columns.map((col: any) => {
                    const colStyle: React.CSSProperties = {
                      backgroundColor: col.bgColor || undefined,
                      paddingTop: col.paddingTop || undefined,
                      paddingBottom: col.paddingBottom || undefined,
                      paddingLeft: col.paddingLeft || undefined,
                      paddingRight: col.paddingRight || undefined,
                      borderRadius: col.borderRadius || undefined,
                      borderWidth: col.borderWidth || undefined,
                      borderColor: col.borderColor || undefined,
                      borderStyle: col.borderWidth ? "solid" : undefined,
                    }
                    if (section.layoutType !== "grid") {
                      colStyle.width = `${col.width}%`
                      colStyle.flex = `0 0 ${col.width}%`
                    }
                    return (
                      <div key={col.id} style={colStyle}>
                        {col.widgets.map((w: any) => (
                          <div key={w.id} className="py-3">
                            <WidgetRenderer widget={w} />
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
              </div>
            </SectionWrapper>
          )
        })}
      </main>
      {seo.bodyCode && <div dangerouslySetInnerHTML={{ __html: seo.bodyCode }} className="hidden" />}
    </div>
  )
}
