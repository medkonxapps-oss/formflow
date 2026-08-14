"use client"

import React from "react"
import { useEditor } from "./EditorProvider"
import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { WidgetWrapper } from "./WidgetWrapper"
import { ColumnDroppable } from "./ColumnDroppable"
import { WidgetRenderer, SectionWrapper } from "../../../page-builder-blocks" // Import existing components

export function Canvas() {
  const { state, dispatch } = useEditor()
  const { page, viewport } = state

  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-root",
    data: { type: "canvas" }
  })

  // Responsive widths for the canvas wrapper
  const viewportWidth = 
    viewport === "desktop" ? "100%" : 
    viewport === "tablet" ? "768px" : "390px"

  return (
    <div className="flex-1 bg-[#1a1d23] overflow-y-auto flex justify-center p-4" onClick={() => dispatch({ type: "SELECT_ELEMENT", payload: null })}>
      <div 
        ref={setNodeRef}
        className="min-h-full bg-white transition-all duration-300 ease-in-out relative shadow-2xl"
        style={{ width: viewportWidth }}
      >
        {page.content.sections.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={`p-8 border-2 border-dashed ${isOver ? 'border-[#71d7f7] bg-[#71d7f7]/5' : 'border-gray-300'} rounded-2xl text-center`}>
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Your page is empty</h3>
              <p className="text-gray-500">Drag and drop widgets from the left panel to get started.</p>
            </div>
          </div>
        )}

        <SortableContext items={page.content.sections.map(s => `widget::${s.id}`)} strategy={verticalListSortingStrategy}>
          {page.content.sections.map(section => (
            <SectionWrapper key={section.id} section={section} disableEffects={true}>
              {section.type === "section" ? (
                <div className="flex w-full" style={{ flexDirection: section.flexDirection || "row" }}>
                  {section.children?.map((child: any) => {
                    if (child.type === "column") {
                      return <ColumnDroppable key={child.id} column={child} />
                    }
                    return (
                      <WidgetWrapper key={child.id} id={child.id} type={child.type}>
                        <WidgetRenderer widget={child} />
                      </WidgetWrapper>
                    )
                  })}
                </div>
              ) : (
                // If it's just a widget dropped directly on canvas (auto-wrapped or rendered)
                <WidgetWrapper id={section.id} type={section.type}>
                  <WidgetRenderer widget={section} />
                </WidgetWrapper>
              )}
            </SectionWrapper>
          ))}
        </SortableContext>
      </div>
    </div>
  )
}
