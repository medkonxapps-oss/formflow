"use client"

import React from "react"
import { useEditor } from "./EditorProvider"
import { Monitor, Tablet, Smartphone, Save, Undo, Redo, Play, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

export function TopToolbar() {
  const { state, dispatch } = useEditor()
  const { viewport, historyIndex, history } = state

  const canUndo = historyIndex > 0
  const canRedo = historyIndex < history.length - 1

  return (
    <header className="h-12 bg-[#2d3139] border-b border-[#1a1d23] shrink-0 flex items-center justify-between px-4 z-50 relative shadow-sm">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-[#a4afb7] hover:text-white transition-colors" title="Back to Dashboard">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="h-4 w-px bg-[#4a5560]" />
        <span className="text-[12px] font-bold text-white tracking-wide">
          {state.page.title} <span className="text-[#69727d] ml-2 font-normal text-[10px]">Status: {state.page.status}</span>
        </span>
      </div>

      <div className="flex items-center gap-1 bg-[#1a1d23] p-1 rounded-lg">
        {[
          { key: "desktop", icon: Monitor, label: "Desktop" },
          { key: "tablet", icon: Tablet, label: "Tablet" },
          { key: "mobile", icon: Smartphone, label: "Mobile" },
        ].map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => dispatch({ type: "SET_VIEWPORT", payload: key as any })}
            title={label}
            className={cn(
              "w-8 h-6 flex items-center justify-center rounded transition-colors",
              viewport === key ? "bg-[#3a3f47] text-white" : "text-[#69727d] hover:text-[#a4afb7]"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => dispatch({ type: "UNDO" })}
          disabled={!canUndo}
          className="p-1.5 text-[#69727d] hover:text-[#a4afb7] disabled:opacity-30 transition-colors"
          title="Undo"
        >
          <Undo className="w-4 h-4" />
        </button>
        <button
          onClick={() => dispatch({ type: "REDO" })}
          disabled={!canRedo}
          className="p-1.5 text-[#69727d] hover:text-[#a4afb7] disabled:opacity-30 transition-colors"
          title="Redo"
        >
          <Redo className="w-4 h-4" />
        </button>
        <div className="h-4 w-px bg-[#4a5560] mx-1" />
        <button className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#a4afb7] hover:text-white transition-colors">
          <Play className="w-3.5 h-3.5" /> Preview
        </button>
        <button className="flex items-center gap-1.5 px-4 py-1.5 bg-[#71d7f7] hover:bg-[#5bc5e5] text-[#1a1d23] rounded text-[10px] font-black uppercase tracking-wider transition-colors shadow-lg shadow-[#71d7f7]/20">
          <Save className="w-3.5 h-3.5" /> Publish
        </button>
      </div>
    </header>
  )
}
