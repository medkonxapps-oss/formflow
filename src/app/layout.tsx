import type { Metadata } from "next"
import { Inter, Geist } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const APP_URL = process.env.NEXTAUTH_URL || "https://formflow.app"

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "FormFlow — Turn any website into a lead machine",
    template: "%s | FormFlow",
  },
  description:
    "Native form backend and builder for static sites. One embed script, full power — validation, storage, notifications, analytics, and automations out of the box.",
  keywords: ["form builder", "form backend", "static site forms", "lead generation", "contact form"],
  authors: [{ name: "FormFlow" }],
  openGraph: {
    type: "website",
    url: "/",
    title: "FormFlow — Turn any website into a lead machine",
    description:
      "Create forms, embed them anywhere, collect leads, automate workflows — no backend needed.",
    siteName: "FormFlow",
  },
  twitter: {
    card: "summary_large_image",
    title: "FormFlow — Turn any website into a lead machine",
    description: "Native form backend + builder. One embed script, full power.",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", inter.variable, "font-sans", geist.variable)} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
