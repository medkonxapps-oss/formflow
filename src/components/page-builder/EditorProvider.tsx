"use client"

import React, { createContext, useContext, useReducer, ReactNode } from "react"
import { PageData, PageNode, ViewportDevice } from "@/types/page-builder"

// Base empty page
const emptyPage: PageData = {
  id: "new-page",
  title: "New Page",
  slug: "new-page",
  status: "draft",
  content: {
    sections: [],
  },
}

interface EditorState {
  page: PageData;
  selectedId: string | null;
  hoveredId: string | null;
  viewport: ViewportDevice;
  activePanelTab: "content" | "style" | "advanced";
  history: PageData[];
  historyIndex: number;
}

const initialState: EditorState = {
  page: emptyPage,
  selectedId: null,
  hoveredId: null,
  viewport: "desktop",
  activePanelTab: "content",
  history: [emptyPage],
  historyIndex: 0,
}

type EditorAction =
  | { type: "INIT_PAGE"; payload: PageData }
  | { type: "SELECT_ELEMENT"; payload: string | null }
  | { type: "HOVER_ELEMENT"; payload: string | null }
  | { type: "SET_VIEWPORT"; payload: ViewportDevice }
  | { type: "SET_PANEL_TAB"; payload: "content" | "style" | "advanced" }
  | { type: "UPDATE_ELEMENT"; payload: { id: string; updates: any } }
  | { type: "ADD_SECTION"; payload: { section: PageNode; index?: number } }
  | { type: "ADD_CHILD"; payload: { parentId: string; child: PageNode } }
  | { type: "REMOVE_ELEMENT"; payload: string }
  | { type: "DUPLICATE_ELEMENT"; payload: string }
  | { type: "REORDER_SECTIONS"; payload: { activeId: string; overId: string } }
  | { type: "UNDO" }
  | { type: "REDO" };

function getNextId(type: string) {
  return `${type}_${Math.random().toString(36).substr(2, 9)}`
}

// A recursive function to find and update a node.
function updateNodeRecursively(nodes: PageNode[], id: string, updates: any): PageNode[] {
  return nodes.map(node => {
    if (node.id === id) {
      return { ...node, ...updates }
    }
    if (node.children) {
      return { ...node, children: updateNodeRecursively(node.children, id, updates) }
    }
    return node
  })
}

// A recursive function to add a child to a specific node.
function addChildRecursively(nodes: PageNode[], parentId: string, child: PageNode): PageNode[] {
  return nodes.map(node => {
    if (node.id === parentId) {
      return { ...node, children: [...(node.children || []), child] }
    }
    if (node.children) {
      return { ...node, children: addChildRecursively(node.children, parentId, child) }
    }
    return node
  })
}

// A recursive function to remove a node.
function removeNodeRecursively(nodes: PageNode[], id: string): PageNode[] {
  return nodes.filter(node => {
    if (node.id === id) return false;
    if (node.children) {
      node.children = removeNodeRecursively(node.children, id);
    }
    return true;
  });
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

function pushHistory(state: EditorState, newPage: PageData): EditorState {
  const newHistory = state.history.slice(0, state.historyIndex + 1)
  newHistory.push(newPage)
  return {
    ...state,
    page: newPage,
    history: newHistory,
    historyIndex: newHistory.length - 1,
  }
}

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "INIT_PAGE":
      return { ...state, page: action.payload, history: [action.payload], historyIndex: 0 }
    case "SELECT_ELEMENT":
      return { ...state, selectedId: action.payload }
    case "HOVER_ELEMENT":
      return { ...state, hoveredId: action.payload }
    case "SET_VIEWPORT":
      return { ...state, viewport: action.payload }
    case "SET_PANEL_TAB":
      return { ...state, activePanelTab: action.payload }
    case "UPDATE_ELEMENT": {
      const newPage = {
        ...state.page,
        content: {
          ...state.page.content,
          sections: updateNodeRecursively(state.page.content.sections, action.payload.id, action.payload.updates)
        }
      }
      return pushHistory(state, newPage)
    }
    case "ADD_SECTION": {
      const newSections = [...state.page.content.sections]
      if (typeof action.payload.index === "number") {
        newSections.splice(action.payload.index, 0, action.payload.section)
      } else {
        newSections.push(action.payload.section)
      }
      const newPage = { ...state.page, content: { ...state.page.content, sections: newSections } }
      return pushHistory(state, newPage)
    }
    case "ADD_CHILD": {
      const newSections = addChildRecursively(state.page.content.sections, action.payload.parentId, action.payload.child)
      const newPage = { ...state.page, content: { ...state.page.content, sections: newSections } }
      return pushHistory(state, newPage)
    }
    case "REMOVE_ELEMENT": {
      const newSections = removeNodeRecursively(deepClone(state.page.content.sections), action.payload)
      const newPage = { ...state.page, content: { ...state.page.content, sections: newSections } }
      return pushHistory(state, newPage)
    }
    case "DUPLICATE_ELEMENT": {
      // Basic duplication logic for sections. A robust one would walk down and generate new IDs for all children.
      const newSections = [...state.page.content.sections]
      const idx = newSections.findIndex(s => s.id === action.payload)
      if (idx !== -1) {
        const toDup = deepClone(newSections[idx])
        toDup.id = getNextId(toDup.type)
        newSections.splice(idx + 1, 0, toDup)
      }
      const newPage = { ...state.page, content: { ...state.page.content, sections: newSections } }
      return pushHistory(state, newPage)
    }
    case "REORDER_SECTIONS": {
      const newSections = [...state.page.content.sections]
      const oldIndex = newSections.findIndex(s => s.id === action.payload.activeId)
      const newIndex = newSections.findIndex(s => s.id === action.payload.overId)
      if (oldIndex !== -1 && newIndex !== -1) {
        const [moved] = newSections.splice(oldIndex, 1)
        newSections.splice(newIndex, 0, moved)
      }
      const newPage = { ...state.page, content: { ...state.page.content, sections: newSections } }
      return pushHistory(state, newPage)
    }
    case "UNDO": {
      if (state.historyIndex > 0) {
        return {
          ...state,
          historyIndex: state.historyIndex - 1,
          page: state.history[state.historyIndex - 1],
        }
      }
      return state
    }
    case "REDO": {
      if (state.historyIndex < state.history.length - 1) {
        return {
          ...state,
          historyIndex: state.historyIndex + 1,
          page: state.history[state.historyIndex + 1],
        }
      }
      return state
    }
    default:
      return state
  }
}

const EditorContext = createContext<{
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
} | null>(null)

export function EditorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(editorReducer, initialState)

  return (
    <EditorContext.Provider value={{ state, dispatch }}>
      {children}
    </EditorContext.Provider>
  )
}

export function useEditor() {
  const context = useContext(EditorContext)
  if (!context) throw new Error("useEditor must be used within EditorProvider")
  return context
}

// Utility for easily pulling the currently selected element
export function useSelectedElement(): PageNode | null {
  const { state } = useEditor()
  
  if (!state.selectedId) return null;

  // Search through the tree
  let found: PageNode | null = null;
  const search = (nodes: PageNode[]) => {
    for (const node of nodes) {
      if (node.id === state.selectedId) {
        found = node;
        return;
      }
      if (node.children) {
        search(node.children);
      }
    }
  }
  search(state.page.content.sections);
  return found;
}
