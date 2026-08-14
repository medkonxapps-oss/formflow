"use client"

import React, { use } from "react"
import { EditorProvider, useEditor } from "@/components/page-builder/EditorProvider"
import { TopToolbar } from "@/components/page-builder/TopToolbar"
import { LeftSidebar } from "@/components/page-builder/LeftSidebar"
import { RightSidebar } from "@/components/page-builder/RightSidebar"
import { Canvas } from "@/components/page-builder/Canvas"
import { DndContext, DragEndEvent, DragOverlay, closestCenter, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core"

function EditorShell() {
  const { dispatch } = useEditor()
  
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    
    if (!over) return

    const isDroppingOnCanvas = over.id === "canvas-root" || String(over.id).startsWith("canvas-root")
    const isDroppingOnColumn = String(over.id).startsWith("column_")

    if (active.data.current?.type === "new_widget") {
      const widgetType = active.data.current.widgetType
      const layoutPreset = active.data.current.layoutPreset

      const newWidget: any = {
        id: `${widgetType}_${Math.random().toString(36).substr(2, 9)}`,
        type: widgetType,
      }

      if (widgetType === "section") {
        newWidget.children = []
        newWidget.flexDirection = "row" // default to row layout for sections
        const numColumns = layoutPreset ? parseInt(layoutPreset) : 1
        for (let i = 0; i < numColumns; i++) {
          newWidget.children.push({
            id: `column_${Math.random().toString(36).substr(2, 9)}`,
            type: "column",
            width: `${100 / numColumns}%`, // Default equal width
            children: []
          })
        }
        dispatch({ type: "ADD_SECTION", payload: { section: newWidget } })
        dispatch({ type: "SELECT_ELEMENT", payload: newWidget.id })
      } else {
        if (isDroppingOnColumn) {
          // Find the column and push the new widget into it
          // Since our ADD_SECTION currently only appends to the root sections array, 
          // we need a new action or reuse UPDATE_ELEMENT to append a child to a column.
          // For now, let's dispatch a generic UPDATE_ELEMENT or we can introduce ADD_CHILD.
          dispatch({ type: "ADD_CHILD", payload: { parentId: over.id, child: newWidget } } as any)
          dispatch({ type: "SELECT_ELEMENT", payload: newWidget.id })
        } else {
          // Drop on root
          dispatch({ type: "ADD_SECTION", payload: { section: newWidget } })
          dispatch({ type: "SELECT_ELEMENT", payload: newWidget.id })
        }
      }
    } 
    // Handle reordering in Phase 3
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="flex flex-col h-screen w-full">
        <TopToolbar />
        <div className="flex flex-1 overflow-hidden">
          <LeftSidebar />
          <Canvas />
          <RightSidebar />
        </div>
      </div>
      <DragOverlay>
        {/* We can add a custom drag overlay for widgets later */}
      </DragOverlay>
    </DndContext>
  )
}

export default function Page({ params }: { params: Promise<{ pageId: string }> }) {
  const { pageId } = use(params)
  return (
    <EditorProvider>
      <EditorShell />
    </EditorProvider>
  )
}
