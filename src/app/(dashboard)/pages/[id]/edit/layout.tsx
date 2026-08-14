import React from "react"

// This layout bypasses the dashboard wrapper so the editor can be truly full-page
export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
