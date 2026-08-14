"use client"

import React from "react"
import { useDroppable } from "@dnd-kit/core"
import { WidgetWrapper } from "./WidgetWrapper"
import { WidgetRenderer } from "../../../page-builder-blocks"
import { cn } from "@/lib/utils"

export function ColumnDroppable({ column }: { column: any }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column" }
  })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col min-h-[100px] border border-dashed p-1 transition-colors",
        isOver ? "border-[#71d7f7] bg-[#71d7f7]/10" : "border-gray-200"
      )}
      style={{ width: column.width || "100%" }}
    >
      {(!column.children || column.children.length === 0) && (
        <div className="flex-1 flex items-center justify-center pointer-events-none opacity-50">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center">
            Drop Widget
          </span>
        </div>
      )}
      {column.children?.map((child: any) => (
        <WidgetWrapper key={child.id} id={child.id} type={child.type}>
          <WidgetRenderer widget={child} />
        </WidgetWrapper>
      ))}
    </div>
  )
}
