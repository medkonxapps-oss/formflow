"use client"

import React from "react"
import { useEditor } from "./EditorProvider"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { cn } from "@/lib/utils"
import { ElementToolbar } from "./elementor-components"

export function WidgetWrapper({ id, children, label, type }: { id: string, children: React.ReactNode, label?: string, type: string }) {
  const { state, dispatch } = useEditor()
  
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `widget::${id}`,
    data: { id, type: "widget", widgetType: type }
  })

  const isSelected = state.selectedId === id
  const isHovered = state.hoveredId === id && !isSelected

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative group/widget transition-all",
        isSelected && "ring-2 ring-[#71d7f7] ring-offset-2 ring-offset-[#1a1d23] z-20",
        isHovered && "ring-1 ring-[#5bc5e5]/50 ring-offset-1 ring-offset-[#1a1d23] z-10"
      )}
      onClick={(e) => {
        e.stopPropagation()
        dispatch({ type: "SELECT_ELEMENT", payload: id })
      }}
      onMouseEnter={(e) => {
        e.stopPropagation()
        dispatch({ type: "HOVER_ELEMENT", payload: id })
      }}
      onMouseLeave={() => {
        dispatch({ type: "HOVER_ELEMENT", payload: null })
      }}
    >
      {isSelected && (
        <ElementToolbar
          label={label || type.replace("w_", "")}
          onDuplicate={() => dispatch({ type: "DUPLICATE_ELEMENT", payload: id })}
          onDelete={() => {
            dispatch({ type: "SELECT_ELEMENT", payload: null })
            dispatch({ type: "REMOVE_ELEMENT", payload: id })
          }}
          dragHandleProps={{ ...attributes, ...listeners }}
        />
      )}
      {children}
    </div>
  )
}
