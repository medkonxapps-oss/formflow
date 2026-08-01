"use client"

import React, { useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  Panel,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Save, Plus, Zap, Tag, MessageSquare, Globe, AlertTriangle, Mail, GripVertical, Flag, Users, CheckCircle, Play, Clock, GitBranch, Trash2, Code, ChevronRight } from "lucide-react"
import { updateRuleFlow } from "@/actions/automation"
import { getForms, getFormSchema } from "@/actions/forms"
import { useToast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { customNodeTypes } from "@/components/automation/CustomNodes"

const initialNodes: Node[] = [
  { id: "1", type: "trigger", position: { x: 250, y: 25 }, data: { label: "Form Submitted" } },
]
const initialEdges: Edge[] = []

const VariablePicker = ({ onSelect, fields = [] }: { onSelect: (v: string) => void, fields?: any[] }) => {
  return (
    <Select onValueChange={(val) => { onSelect(`{{${val}}}`) }}>
      <SelectTrigger className="h-6 text-[10px] w-[80px] border-none bg-primary/10 text-primary px-2 py-0 hover:bg-primary/20 focus:ring-0">
        <SelectValue placeholder="+ Var" />
      </SelectTrigger>
      <SelectContent>
        {fields && fields.length > 0 ? (
          fields.map((f) => (
            <SelectItem key={f.id} value={f.id}>{f.label}</SelectItem>
          ))
        ) : (
          <>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="phone">Phone</SelectItem>
            <SelectItem value="message">Message</SelectItem>
          </>
        )}
        <SelectItem value="meta.country">Country (Meta)</SelectItem>
        <SelectItem value="meta.device">Device (Meta)</SelectItem>
      </SelectContent>
    </Select>
  )
}

export default function AutomationClient({ rule }: { rule: any }) {
  const router = useRouter()
  const { addToast } = useToast()
  
  // Use existing flow state if present
  const [nodes, setNodes, onNodesChange] = useNodesState(
    Array.isArray(rule.conditions) && rule.conditions.length > 0 && rule.conditions[0]?.position ? rule.conditions : initialNodes
  )
  
  const savedEdges = Array.isArray(rule.actions) && rule.actions.length > 0 && rule.actions[0]?.source ? rule.actions : initialEdges
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    savedEdges.map((e: any) => ({ ...e, animated: true }))
  )
  
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null)
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null)
  const [forms, setForms] = useState<any[]>([])
  const [formFields, setFormFields] = useState<any[]>([])
  
  React.useEffect(() => {
    getForms().then(setForms).catch(() => {})
  }, [])
  
  const triggerNode = nodes.find(n => n.type === 'trigger')
  const targetFormId = (triggerNode?.data?.config as any)?.targetFormId
  
  React.useEffect(() => {
    if (targetFormId && targetFormId !== "all") {
      getFormSchema(targetFormId).then(schema => {
        console.log("SCHEMA FIELDS FROM DB:", schema?.fields)
        let parsed = []
        try {
          parsed = typeof schema?.fields === 'string' ? JSON.parse(schema.fields) : schema?.fields
        } catch(e) {}
        console.log("PARSED FIELDS:", parsed)
        setFormFields(Array.isArray(parsed) ? parsed : [])
      }).catch(() => setFormFields([]))
    } else {
      setFormFields([])
    }
  }, [targetFormId])
  
  const reactFlowWrapper = useRef<HTMLDivElement>(null)

  const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)), [setEdges])

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const type = event.dataTransfer.getData("application/reactflow-type")
      const actionType = event.dataTransfer.getData("application/reactflow-actionType")
      const label = event.dataTransfer.getData("application/reactflow-label")

      if (typeof type === "undefined" || !type) {
        return
      }

      if (!reactFlowWrapper.current || !reactFlowInstance) return

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      const newNode: Node = {
        id: Math.random().toString(36).substr(2, 9),
        type,
        position,
        data: { label, actionType, config: {} },
      }
      setNodes((nds) => [...nds, newNode])
    },
    [setNodes, reactFlowInstance]
  )

  const onDragStart = (event: React.DragEvent, type: string, actionType: string, label: string) => {
    event.dataTransfer.setData("application/reactflow-type", type)
    event.dataTransfer.setData("application/reactflow-actionType", actionType)
    event.dataTransfer.setData("application/reactflow-label", label)
    event.dataTransfer.effectAllowed = "move"
  }

  const onSave = async () => {
    setIsSaving(true)
    try {
      await updateRuleFlow(rule.id, { nodes, edges })
      addToast({ type: "success", title: "Automation saved" })
    } catch (e) {
      addToast({ type: "error", title: "Failed to save automation" })
    } finally {
      setIsSaving(false)
    }
  }

  const runTest = async () => {
    if (isTesting) return
    setIsTesting(true)
    addToast({ type: "success", title: "Test run started", description: "Executing simulated flow..." })

    let currentNodes = [...nodes]
    
    const trigger = currentNodes.find(n => n.type === 'trigger')
    if (!trigger) {
      setIsTesting(false)
      return
    }

    const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

    let queue = [trigger.id]
    
    while (queue.length > 0) {
      // Highlight current layer
      setNodes((nds) => nds.map(n => queue.includes(n.id) ? { ...n, data: { ...n.data, isActive: true } } : { ...n, data: { ...n.data, isActive: false } }))
      
      await wait(1200)
      
      // Find next layer
      let nextQueue: string[] = []
      for (const id of queue) {
        const n = currentNodes.find(x => x.id === id)
        if (!n) continue
        const outgoing = edges.filter(e => e.source === id)
        // For testing, just follow true path of conditions, and first path of switch
        if (n.type === 'switch') {
          if (outgoing.length > 0) nextQueue.push(outgoing[0].target)
        } else {
          outgoing.forEach(e => {
            if (n.type === 'condition' && e.sourceHandle === 'false') return
            nextQueue.push(e.target)
          })
        }
      }
      queue = nextQueue
    }
    
    // Clear all
    setNodes((nds) => nds.map(n => ({ ...n, data: { ...n.data, isActive: false } })))
    addToast({ type: "success", title: "Test run completed" })
    setIsTesting(false)
  }

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node)
    setSelectedEdge(null)
  }

  const onEdgeClick = (_: React.MouseEvent, edge: Edge) => {
    setSelectedEdge(edge)
    setSelectedNode(null)
  }

  const updateNodeData = (id: string, newData: any) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === id) {
          return { ...n, data: { ...n.data, ...newData } }
        }
        return n
      })
    )
    if (selectedNode?.id === id) {
      setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, ...newData } } as Node)
    }
  }

  // Removed old addNode function

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-background shrink-0">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/automation")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h2 className="text-[16px] font-semibold text-foreground">{rule.name}</h2>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={runTest} disabled={isTesting || isSaving} className="gap-2 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 hover:text-emerald-600 border-emerald-500/20">
            <Play className={`w-4 h-4 ${isTesting ? 'animate-pulse' : ''}`} /> {isTesting ? "Running..." : "Test Flow"}
          </Button>
          <Button onClick={onSave} disabled={isSaving || isTesting} className="gap-2">
            <Save className="w-4 h-4" /> {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* React Flow Canvas */}
        <div className="flex-1 h-full" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={customNodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={() => {
              setSelectedNode(null)
              setSelectedEdge(null)
            }}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onInit={setReactFlowInstance}
            fitView
            fitViewOptions={{ padding: 0.2, maxZoom: 1.2 }}
          >
            <Background color="rgba(255,255,255,0.1)" gap={20} size={1.5} />
            <Controls className="!bg-card !border-border shadow-md rounded-md overflow-hidden [&>button]:!bg-card [&>button]:!border-border hover:[&>button]:!bg-muted [&>button]:!fill-foreground [&>button]:!border-b" />
            
            <Panel position="top-left" className="bg-background/80 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl p-4 flex flex-col gap-3 w-56 m-4">
              <span className="text-[10px] font-bold text-muted-foreground uppercase mb-1 tracking-widest">Drag Blocks to Canvas</span>
              
              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "condition", "condition", "Condition (IF)")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Condition
              </div>

              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "switch", "switch", "Switch")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <GitBranch className="w-4 h-4 text-indigo-500" /> Switch / Routing
              </div>
              
              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "wait", "wait", "Delay")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <Clock className="w-4 h-4 text-purple-500" /> Wait / Delay
              </div>
              
              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "action", "tag", "Add Tag")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <Tag className="w-4 h-4 text-emerald-500" /> Add Tag
              </div>

              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "action", "priority", "Set Priority")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <Flag className="w-4 h-4 text-orange-500" /> Set Priority
              </div>

              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "action", "assign", "Assign Team")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <Users className="w-4 h-4 text-indigo-400" /> Assign Team
              </div>

              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "action", "status", "Update Status")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <CheckCircle className="w-4 h-4 text-teal-500" /> Set Status
              </div>

              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "action", "email", "Send Email")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <Mail className="w-4 h-4 text-blue-500" /> Email
              </div>
              
              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "action", "slack", "Slack Message")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <MessageSquare className="w-4 h-4 text-green-500" /> Slack
              </div>
              
              <div 
                className="flex items-center gap-2 p-2 rounded-lg border border-border bg-muted/50 hover:bg-muted cursor-grab active:cursor-grabbing text-sm font-medium"
                draggable
                onDragStart={(e) => onDragStart(e, "action", "webhook", "HTTP Request")}
              >
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                <Globe className="w-4 h-4 text-indigo-500" /> HTTP Request
              </div>


            </Panel>
          </ReactFlow>
        </div>

        {/* Selected Edge Settings */}
        {selectedEdge && (
          <div className="absolute right-0 top-0 bottom-0 z-10 w-[320px] border-l border-border bg-background/90 backdrop-blur-md p-5 flex flex-col gap-6 overflow-y-auto shadow-2xl animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight">Connection Settings</h3>
              <Button variant="ghost" size="icon" onClick={() => setSelectedEdge(null)} className="h-8 w-8">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This is a connection between two steps in your flow.
              </p>
              <Button
                variant="destructive"
                className="w-full bg-red-500/10 text-red-500 hover:bg-red-500/20"
                onClick={() => {
                  setEdges(eds => eds.filter(e => e.id !== selectedEdge.id))
                  setSelectedEdge(null)
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Connection
              </Button>
            </div>
          </div>
        )}

        {/* Selected Node Settings */}
        {selectedNode && (
          <div className="absolute right-0 top-0 bottom-0 z-10 w-[320px] border-l border-border bg-background/90 backdrop-blur-md p-5 flex flex-col gap-6 overflow-y-auto shadow-2xl">
            <h3 className="text-lg font-bold tracking-tight">Node Settings</h3>
            
            <div className="space-y-1.5">
              <Label>Label</Label>
              <Input
                value={(selectedNode.data.label as string) || ""}
                onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
              />
            </div>
            
            {selectedNode.type === "trigger" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Apply to Form</Label>
                  <Select 
                    value={(selectedNode.data.config as any)?.targetFormId || "all"}
                    onValueChange={(val) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), targetFormId: val } })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Forms (Default)</SelectItem>
                      {forms.map(f => (
                        <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground mt-1">If "All Forms" is selected, this automation will run for any form submission.</p>
                </div>
              </div>
            )}

            {selectedNode.type === "condition" && (
              <>
                <div className="space-y-1.5">
                  <Label>Field to Match</Label>
                  {formFields.length > 0 ? (
                    <Select 
                      value={(selectedNode.data.config as any)?.field || ""}
                      onValueChange={(val) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), field: val } })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select field..." />
                      </SelectTrigger>
                      <SelectContent>
                        {formFields.map(f => (
                          <SelectItem key={f.id} value={f.id}>{f.label || f.id}</SelectItem>
                        ))}
                        <SelectItem value="meta.country">Country (Meta)</SelectItem>
                        <SelectItem value="meta.device">Device (Meta)</SelectItem>
                        <SelectItem value="meta.source">Source (Meta)</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <>
                      <Input
                        value={(selectedNode.data.config as any)?.field || ""}
                        onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), field: e.target.value } })}
                        placeholder="e.g. country, email..."
                      />
                      <p className="text-[10px] text-muted-foreground mt-1 text-orange-500">
                        💡 Tip: Select a specific form in the "Form Submitted" trigger node to automatically load dropdown fields here!
                      </p>
                    </>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Match Operator</Label>
                  <Select 
                    value={(selectedNode.data.config as any)?.operator || "equals"}
                    onValueChange={(val) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), operator: val } })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select operator..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equals">Equals</SelectItem>
                      <SelectItem value="not_equals">Not Equals</SelectItem>
                      <SelectItem value="contains">Contains</SelectItem>
                      <SelectItem value="not_contains">Does Not Contain</SelectItem>
                      <SelectItem value="starts_with">Starts With</SelectItem>
                      <SelectItem value="ends_with">Ends With</SelectItem>
                      <SelectItem value="greater_than">Greater Than</SelectItem>
                      <SelectItem value="less_than">Less Than</SelectItem>
                      <SelectItem value="is_empty">Is Empty</SelectItem>
                      <SelectItem value="is_not_empty">Is Not Empty</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className={["is_empty", "is_not_empty"].includes((selectedNode.data.config as any)?.operator) ? "hidden" : "space-y-1.5"}>
                  <Label>Must Match Value</Label>
                  <Input
                    value={(selectedNode.data.config as any)?.value || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: e.target.value } })}
                    placeholder="e.g. IN, john@example.com"
                  />
                </div>
              </>
            )}

            {selectedNode.type === "switch" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Branches (Cases)</Label>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-xs"
                    onClick={() => {
                      const branches = (selectedNode.data.config as any)?.branches || [{ id: 'branch_1', label: 'Case 1' }]
                      const newId = `branch_${Date.now()}`
                      updateNodeData(selectedNode.id, { 
                        config: { ...(selectedNode.data.config as any), branches: [...branches, { id: newId, label: `Case ${branches.length + 1}` }] } 
                      })
                    }}
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add
                  </Button>
                </div>
                {((selectedNode.data.config as any)?.branches || [{ id: 'branch_1', label: 'Case 1' }]).map((b: any, index: number) => (
                  <div key={`${b.id}_${index}`} className="p-3 border border-border rounded-lg bg-card/50 space-y-3 relative group">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute right-1 top-1 h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive transition-opacity"
                      onClick={() => {
                        const branches = (selectedNode.data.config as any)?.branches || []
                        if (branches.length <= 1) return
                        updateNodeData(selectedNode.id, { 
                          config: { ...(selectedNode.data.config as any), branches: branches.filter((br: any) => br.id !== b.id) } 
                        })
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                    <div className="space-y-1.5 pr-6">
                      <Label className="text-[10px] uppercase">Label</Label>
                      <Input
                        value={b.label || ""}
                        onChange={(e) => {
                           const branches = [...((selectedNode.data.config as any)?.branches || [])]
                           branches[index] = { ...branches[index], label: e.target.value }
                           updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), branches } })
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5 flex-[2]">
                        <Label className="text-[10px] uppercase">Field</Label>
                        {formFields.length > 0 ? (
                          <Select 
                            value={b.field || ""}
                            onValueChange={(val) => {
                               const branches = [...((selectedNode.data.config as any)?.branches || [])]
                               branches[index] = { ...branches[index], field: val }
                               updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), branches } })
                            }}
                          >
                            <SelectTrigger className="h-8 text-xs w-full">
                              <SelectValue placeholder="Select..." />
                            </SelectTrigger>
                            <SelectContent>
                              {formFields.map(f => (
                                <SelectItem key={f.id} value={f.id}>{f.label || f.id}</SelectItem>
                              ))}
                              <SelectItem value="meta.country">Country (Meta)</SelectItem>
                              <SelectItem value="meta.device">Device (Meta)</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <>
                            <Input
                              value={b.field || ""}
                              onChange={(e) => {
                                 const branches = [...((selectedNode.data.config as any)?.branches || [])]
                                 branches[index] = { ...branches[index], field: e.target.value }
                                 updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), branches } })
                              }}
                              className="h-8 text-xs"
                            />
                            {index === 0 && (
                              <p className="text-[10px] text-muted-foreground mt-1 text-orange-500">
                                💡 Tip: Select a specific form in the Trigger node to load dropdown fields!
                              </p>
                            )}
                          </>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase">Operator</Label>
                        <Select 
                          value={b.operator || "equals"}
                          onValueChange={(val) => {
                             const branches = [...((selectedNode.data.config as any)?.branches || [])]
                             branches[index] = { ...branches[index], operator: val }
                             updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), branches } })
                          }}
                        >
                          <SelectTrigger className="h-8 text-xs w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="equals">Equals</SelectItem>
                            <SelectItem value="not_equals">Not Equals</SelectItem>
                            <SelectItem value="contains">Contains</SelectItem>
                            <SelectItem value="starts_with">Starts With</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase">Must Match</Label>
                      <Input
                        value={b.value || ""}
                        onChange={(e) => {
                           const branches = [...((selectedNode.data.config as any)?.branches || [])]
                           branches[index] = { ...branches[index], value: e.target.value }
                           updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), branches } })
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedNode.type === "wait" && (
              <>
                <div className="space-y-1.5">
                  <Label>Wait For</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="1"
                      className="flex-1"
                      value={(selectedNode.data.config as any)?.value || ""}
                      onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: e.target.value } })}
                      placeholder="e.g. 2"
                    />
                    <Select 
                      value={(selectedNode.data.config as any)?.unit || "days"}
                      onValueChange={(val) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), unit: val } })}
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minutes">Minutes</SelectItem>
                        <SelectItem value="hours">Hours</SelectItem>
                        <SelectItem value="days">Days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}

            {selectedNode.type === "action" && selectedNode.data.actionType === "email" && (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label>To Email Address</Label>
                    <VariablePicker fields={formFields} onSelect={(v) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: ((selectedNode.data.config as any)?.value || "") + v } })} />
                  </div>
                  <Input
                    value={(selectedNode.data.config as any)?.value || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: e.target.value } })}
                    placeholder="e.g. hello@domain.com or {{email}}"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Subject</Label>
                    <VariablePicker fields={formFields} onSelect={(v) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), subject: ((selectedNode.data.config as any)?.subject || "") + v } })} />
                  </div>
                  <Input
                    value={(selectedNode.data.config as any)?.subject || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), subject: e.target.value } })}
                    placeholder="e.g. New lead: {{name}}"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Body</Label>
                    <VariablePicker fields={formFields} onSelect={(v) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), body: ((selectedNode.data.config as any)?.body || "") + v } })} />
                  </div>
                  <Input
                    value={(selectedNode.data.config as any)?.body || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), body: e.target.value } })}
                    placeholder="e.g. We received a submission from {{email}}"
                  />
                </div>
              </>
            )}

            {selectedNode.type === "action" && selectedNode.data.actionType === "webhook" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Endpoint URL</Label>
                    <VariablePicker fields={formFields} onSelect={(v) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: ((selectedNode.data.config as any)?.value || "") + v } })} />
                  </div>
                  <Input
                    value={(selectedNode.data.config as any)?.value || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: e.target.value } })}
                    placeholder="https://api.example.com/v1/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Method</Label>
                  <Select 
                    value={(selectedNode.data.config as any)?.method || "POST"}
                    onValueChange={(val) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), method: val } })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GET">GET</SelectItem>
                      <SelectItem value="POST">POST</SelectItem>
                      <SelectItem value="PUT">PUT</SelectItem>
                      <SelectItem value="PATCH">PATCH</SelectItem>
                      <SelectItem value="DELETE">DELETE</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Headers (JSON Key-Value)</Label>
                  <Input
                    value={(selectedNode.data.config as any)?.headers || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), headers: e.target.value } })}
                    placeholder='{"Authorization": "Bearer token"}'
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Custom JSON Body</Label>
                    <VariablePicker fields={formFields} onSelect={(v) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), customBody: ((selectedNode.data.config as any)?.customBody || "") + v } })} />
                  </div>
                  <textarea
                    value={(selectedNode.data.config as any)?.customBody || ""}
                    onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), customBody: e.target.value } })}
                    placeholder='{"event": "signup", "user": "{{name}}"}'
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                  />
                </div>
              </div>
            )}


            {selectedNode.type === "action" && selectedNode.data.actionType !== "email" && selectedNode.data.actionType !== "webhook" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>
                    {selectedNode.data.actionType === "slack" ? "Slack Webhook URL" : 
                     selectedNode.data.actionType === "tag" ? "Tag Name" : 
                     selectedNode.data.actionType === "priority" ? "Priority Level (Low, Medium, High)" : 
                     selectedNode.data.actionType === "assign" ? "Assign to (Email)" : 
                     selectedNode.data.actionType === "status" ? "New Status (New, Review, Done)" : 
                     "Configuration Value"}
                  </Label>
                  <VariablePicker fields={formFields} onSelect={(v) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: ((selectedNode.data.config as any)?.value || "") + v } })} />
                </div>
                <Input
                  value={(selectedNode.data.config as any)?.value || ""}
                  onChange={(e) => updateNodeData(selectedNode.id, { config: { ...(selectedNode.data.config as any), value: e.target.value } })}
                  placeholder="Enter value..."
                />
              </div>
            )}
            
            {selectedNode.type !== "trigger" && (
              <Button 
                variant="destructive" 
                className="mt-6 w-full"
                onClick={() => {
                  setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id))
                  setSelectedNode(null)
                }}
              >
                Delete Node
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
