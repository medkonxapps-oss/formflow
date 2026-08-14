export default function EditorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="h-screen w-screen overflow-hidden bg-[#1a1d23] text-[#c5cdd5] font-sans selection:bg-[#71d7f7]/30">
      {children}
    </div>
  )
}
