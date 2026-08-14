"use client"

import React, { useState } from "react"
import { useEditor } from "./EditorProvider"
import { useDraggable } from "@dnd-kit/core"
import { Search, LayoutTemplate, Type, Image, Square, Link as LinkIcon, SplitSquareHorizontal, FileVideo } from "lucide-react"
import { WidgetCategory, WidgetTile, LayersPanel } from "./elementor-components"

const WIDGET_LIBRARY = [
  // Layouts
  { type: "section", label: "1 Column", icon: Square, category: "Layout", color: "bg-gray-700", layoutPreset: "1" },
  { type: "section", label: "2 Columns", icon: SplitSquareHorizontal, category: "Layout", color: "bg-gray-700", layoutPreset: "2" },
  { type: "section", label: "3 Columns", icon: LayoutTemplate, category: "Layout", color: "bg-gray-700", layoutPreset: "3" },
  // Basic
  { type: "w_heading", label: "Heading", icon: Type, category: "Basic", color: "bg-blue-500" },
  { type: "w_text", label: "Text", icon: LayoutTemplate, category: "Basic", color: "bg-gray-500" },
  { type: "w_image", label: "Image", icon: Image, category: "Basic", color: "bg-purple-500" },
  { type: "w_button", label: "Button", icon: Square, category: "Basic", color: "bg-green-500" },
  { type: "w_divider", label: "Divider", icon: SplitSquareHorizontal, category: "Basic", color: "bg-orange-500" },
  { type: "w_spacer", label: "Spacer", icon: Square, category: "Basic", color: "bg-orange-400" },
  { type: "w_video", label: "Video", icon: FileVideo, category: "Basic", color: "bg-red-500" },
  // Content
  { type: "w_hero", label: "Hero", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_features", label: "Features", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_testimonials", label: "Testimonials", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_stats", label: "Stats", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_team", label: "Team", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_pricing", label: "Pricing", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_faq", label: "FAQ", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_cta", label: "CTA", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_timeline", label: "Timeline", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_image_split", label: "Image Split", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  { type: "w_video_hero", label: "Video Hero", icon: LayoutTemplate, category: "Content", color: "bg-indigo-500" },
  // Media
  { type: "w_gallery", label: "Gallery", icon: Image, category: "Media", color: "bg-purple-400" },
  { type: "w_logo_wall", label: "Logo Wall", icon: Image, category: "Media", color: "bg-purple-400" },
  // Marketing
  { type: "w_navbar", label: "Navbar", icon: LayoutTemplate, category: "Marketing", color: "bg-pink-500" },
  { type: "w_footer", label: "Footer", icon: LayoutTemplate, category: "Marketing", color: "bg-pink-500" },
  { type: "w_newsletter", label: "Newsletter", icon: LayoutTemplate, category: "Marketing", color: "bg-pink-500" },
  { type: "w_contact", label: "Contact", icon: LayoutTemplate, category: "Marketing", color: "bg-pink-500" },
  { type: "w_form_embed", label: "Form Embed", icon: LayoutTemplate, category: "Marketing", color: "bg-pink-500" },
  { type: "w_countdown", label: "Countdown", icon: LayoutTemplate, category: "Marketing", color: "bg-pink-500" },
  { type: "w_marquee", label: "Marquee", icon: LayoutTemplate, category: "Marketing", color: "bg-pink-500" },
]

function DraggableWidgetTile({ block }: { block: any }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `new::${block.label}`, // Changed from block.type to block.label to avoid id collisions for multiple sections
    data: {
      type: "new_widget",
      widgetType: block.type,
      layoutPreset: block.layoutPreset,
    }
  })

  return (
    <WidgetTile
      block={block}
      dragRef={setNodeRef}
      dragProps={{ ...listeners, ...attributes }}
      isDragging={isDragging}
    />
  )
}

export function LeftSidebar() {
  const { state, dispatch } = useEditor()
  const [activeTab, setActiveTab] = useState<"widgets" | "layers">("widgets")
  const [search, setSearch] = useState("")

  const filteredWidgets = WIDGET_LIBRARY.filter(w => w.label.toLowerCase().includes(search.toLowerCase()))
  
  const categories = Array.from(new Set(filteredWidgets.map(w => w.category)))

  return (
    <div className="w-64 bg-[#26292c] border-r border-[#1a1d23] flex flex-col h-full shrink-0 z-40 shadow-xl">
      <div className="flex bg-[#2d3139] p-2 gap-1 shrink-0">
        <button
          onClick={() => setActiveTab("widgets")}
          className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${activeTab === "widgets" ? "bg-[#3a3f47] text-white shadow-sm" : "text-[#69727d] hover:text-[#a4afb7]"}`}
        >
          Widgets
        </button>
        <button
          onClick={() => setActiveTab("layers")}
          className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${activeTab === "layers" ? "bg-[#3a3f47] text-white shadow-sm" : "text-[#69727d] hover:text-[#a4afb7]"}`}
        >
          Layers
        </button>
      </div>

      {activeTab === "widgets" ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#69727d]" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search widgets..."
                className="w-full h-8 pl-8 pr-3 text-[11px] bg-[#1a1d23] border border-[#3a3f47] rounded-md text-white placeholder:text-[#69727d] focus:border-[#71d7f7] focus:outline-none transition-colors"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {categories.map(cat => (
              <WidgetCategory key={cat} title={cat} defaultOpen={true}>
                {filteredWidgets.filter(w => w.category === cat).map(w => (
                  <DraggableWidgetTile key={w.type} block={w} />
                ))}
              </WidgetCategory>
            ))}
            {filteredWidgets.length === 0 && (
              <div className="p-4 text-center text-xs text-[#69727d]">
                No widgets found.
              </div>
            )}
          </div>
        </div>
      ) : (
        <LayersPanel
          sections={state.page.content.sections}
          selectedId={state.selectedId}
          onSelect={(id) => dispatch({ type: "SELECT_ELEMENT", payload: id })}
          onToggleVisibility={(id) => {
            // Complex toggle logic for visibility would go here, dispatching an update.
          }}
          getBlockMeta={(type) => WIDGET_LIBRARY.find(w => w.type === type)}
        />
      )}
    </div>
  )
}
