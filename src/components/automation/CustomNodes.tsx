import React from 'react'
import { Handle, Position } from '@xyflow/react'
import { Zap, MessageSquare, Globe, AlertTriangle, Tag, Mail, Bot, Flag, Users, CheckCircle, Clock, GitBranch, Code } from 'lucide-react'

// Map action types to icons
const getIcon = (type: string, className = "w-5 h-5") => {
  switch (type) {
    case 'slack': return <MessageSquare className={className} />
    case 'webhook': return <Globe className={className} />
    case 'email': return <Mail className={className} />
    case 'tag': return <Tag className={className} />
    case 'priority': return <Flag className={className} />
    case 'assign': return <Users className={className} />
    case 'status': return <CheckCircle className={className} />
    case 'wait': return <Clock className={className} />
    case 'condition': return <AlertTriangle className={className} />
    case 'switch': return <GitBranch className={className} />
    case 'trigger': return <Zap className={className} />
    default: return <Zap className={className} />
  }
}

export function TriggerNode({ data, selected }: any) {
  return (
    <div className={`w-[320px] ${data.isActive ? 'ring-4 ring-primary/50 shadow-[0_0_30px_rgba(59,130,246,0.6)]' : 'shadow-[0_8px_30px_rgb(0,0,0,0.12)] shadow-primary/10'} flex flex-col group relative rounded-2xl`}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50 pointer-events-none rounded-2xl" />
      <div className={`bg-card/80 backdrop-blur-xl border ${data.isActive ? 'border-primary' : 'border-primary/30'} rounded-2xl flex flex-col overflow-hidden relative z-10`}>
        <div className="px-5 py-4 flex items-center gap-4">
          <div className="bg-primary text-primary-foreground p-3 rounded-xl shadow-lg shadow-primary/30">
            {getIcon('trigger', 'w-6 h-6')}
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest mb-0.5">Trigger</span>
            <span className="text-base font-bold truncate text-foreground">{data.label || 'Form Submitted'}</span>
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-4 h-4 bg-primary border-2 border-background rounded-full hover:w-5 hover:h-5 transition-all shadow-md z-20" />
    </div>
  )
}

export function ActionNode({ data, selected }: any) {
  let isConfigured = false
  if (data.actionType === 'email') {
    isConfigured = !!data.config?.value && !!data.config?.subject && !!data.config?.body
  } else {
    isConfigured = !!data.config?.value
  }
  
  return (
    <div className={`w-[320px] ${data.isActive ? 'ring-4 ring-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.6)]' : 'shadow-[0_8px_30px_rgb(0,0,0,0.08)]'} flex flex-col transition-all group relative rounded-2xl`}>
      <Handle type="target" position={Position.Top} className="w-4 h-4 bg-muted-foreground border-2 border-background rounded-full hover:w-5 hover:h-5 transition-all shadow-md z-20" />
      <div className={`bg-card/80 backdrop-blur-xl border ${data.isActive ? 'border-blue-500' : isConfigured ? 'border-border/60' : 'border-destructive/60'} rounded-2xl flex flex-col overflow-hidden`}>
        <div className="px-5 py-4 flex items-center gap-4 relative z-10">
          <div className={`p-3 rounded-xl shadow-inner ${isConfigured ? 'bg-secondary text-secondary-foreground' : 'bg-destructive/10 text-destructive'}`}>
            {getIcon(data.actionType, 'w-6 h-6')}
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-0.5">{data.actionType} Action</span>
            <span className="text-base font-bold truncate text-foreground">{data.label}</span>
          </div>
          {!isConfigured && (
            <div className="w-3 h-3 rounded-full bg-destructive shadow-[0_0_12px_rgba(239,68,68,0.8)] animate-pulse" title="Requires Configuration" />
          )}
        </div>
        
        {data.actionType === 'email' && isConfigured && (
          <div className="px-5 pb-5 pt-1 text-xs flex flex-col gap-1.5 relative z-10">
            <div className="flex items-center gap-2 text-muted-foreground bg-muted/40 p-2 rounded-md">
              <span className="font-semibold uppercase text-[10px] tracking-wider w-8">To</span>
              <span className="truncate">{data.config.value}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground bg-muted/40 p-2 rounded-md">
              <span className="font-semibold uppercase text-[10px] tracking-wider w-8">Sub</span>
              <span className="truncate">{data.config.subject}</span>
            </div>
          </div>
        )}
        
        
        {data.actionType !== 'email' && data.config?.value && (
          <div className="px-5 pb-5 pt-1 relative z-10">
            <div className="text-xs text-muted-foreground truncate bg-muted/40 p-2.5 rounded-md font-mono">
              {data.config.value}
            </div>
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="w-4 h-4 bg-muted-foreground border-2 border-background rounded-full hover:w-5 hover:h-5 transition-all shadow-md z-20" />
    </div>
  )
}

export function ConditionNode({ data, selected }: any) {
  const isConfigured = !!data.config?.field && !!data.config?.value
  
  return (
    <div className={`w-[320px] ${data.isActive ? 'ring-4 ring-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.6)]' : 'shadow-[0_8px_30px_rgb(0,0,0,0.12)] shadow-amber-500/5'} flex flex-col transition-all group relative rounded-2xl`}>
      <Handle type="target" position={Position.Top} className="w-4 h-4 bg-amber-500 border-2 border-background rounded-full hover:w-5 hover:h-5 transition-all shadow-md z-20" />
      
      <div className={`bg-card/80 backdrop-blur-xl border ${data.isActive ? 'border-amber-500' : isConfigured ? 'border-amber-500/40' : 'border-destructive/60'} rounded-2xl flex flex-col overflow-hidden`}>
        <div className="px-5 py-4 flex items-center gap-4 relative z-10">
          <div className="bg-amber-500/20 text-amber-600 p-3 rounded-xl shadow-inner border border-amber-500/20">
            {getIcon('condition', 'w-6 h-6')}
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mb-0.5">Condition</span>
            <span className="text-base font-bold truncate text-foreground">Filter Flow</span>
          </div>
          {!isConfigured && (
            <div className="w-3 h-3 rounded-full bg-destructive shadow-[0_0_12px_rgba(239,68,68,0.8)] animate-pulse" title="Requires Configuration" />
          )}
        </div>
        
        {isConfigured && (
          <div className="px-5 pb-4 relative z-10">
            <div className="bg-muted/40 p-3 rounded-lg text-xs flex flex-col gap-2">
              <div className="flex items-center justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground font-medium">If field</span>
                <span className="font-bold font-mono text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded">{data.config.field}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-muted-foreground font-medium">equals</span>
                <span className="font-bold truncate max-w-[150px]">{data.config.value}</span>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex border-t border-border/50 bg-muted/20">
          {/* True Handle Area */}
          <div className="relative flex-1 p-3 flex justify-center items-center border-r border-border/50 hover:bg-emerald-500/5 transition-colors">
            <span className="text-[11px] font-black text-emerald-600 uppercase tracking-widest">Yes</span>
          </div>
          
          {/* False Handle Area */}
          <div className="relative flex-1 p-3 flex justify-center items-center hover:bg-destructive/5 transition-colors">
            <span className="text-[11px] font-black text-destructive uppercase tracking-widest">No</span>
          </div>
        </div>
      </div>
      
      {/* Handles positioned outside the overflow-hidden wrapper */}
      <Handle type="source" position={Position.Bottom} id="true" className="w-4 h-4 bg-emerald-500 border-2 border-background rounded-full !left-1/4 !bottom-[-8px] shadow-md z-20" />
      <Handle type="source" position={Position.Bottom} id="false" className="w-4 h-4 bg-destructive border-2 border-background rounded-full !left-[75%] !bottom-[-8px] shadow-md z-20" />
    </div>
  )
}

export function WaitNode({ data, selected }: any) {
  const isConfigured = !!data.config?.value && !!data.config?.unit
  
  return (
    <div className={`w-[320px] ${data.isActive ? 'ring-4 ring-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.6)]' : 'shadow-[0_8px_30px_rgb(0,0,0,0.12)] shadow-purple-500/5'} flex flex-col transition-all group relative rounded-2xl`}>
      <Handle type="target" position={Position.Top} className="w-4 h-4 bg-purple-500 border-2 border-background rounded-full hover:w-5 hover:h-5 transition-all shadow-md z-20" />
      
      <div className={`bg-card/80 backdrop-blur-xl border ${data.isActive ? 'border-purple-500' : isConfigured ? 'border-purple-500/40' : 'border-destructive/60'} rounded-2xl flex flex-col overflow-hidden`}>
        <div className="px-5 py-4 flex items-center gap-4 relative z-10">
          <div className="bg-purple-500/20 text-purple-600 p-3 rounded-xl shadow-inner border border-purple-500/20">
            {getIcon('wait', 'w-6 h-6')}
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-0.5">Delay</span>
            <span className="text-base font-bold truncate text-foreground">Wait Before Next</span>
          </div>
          {!isConfigured && (
            <div className="w-3 h-3 rounded-full bg-destructive shadow-[0_0_12px_rgba(239,68,68,0.8)] animate-pulse" title="Requires Configuration" />
          )}
        </div>
        
        {isConfigured && (
          <div className="px-5 pb-5 pt-1 relative z-10">
             <div className="flex items-center gap-2 justify-center bg-muted/40 p-2.5 rounded-md font-mono text-xs text-muted-foreground">
                <Clock className="w-3 h-3" /> Waiting for <span className="font-bold text-foreground">{data.config.value} {data.config.unit}</span>
             </div>
          </div>
        )}
      </div>
      
      <Handle type="source" position={Position.Bottom} className="w-4 h-4 bg-purple-500 border-2 border-background rounded-full hover:w-5 hover:h-5 transition-all shadow-md z-20" />
    </div>
  )
}

export function SwitchNode({ data, selected }: any) {
  const branches = data.config?.branches || [{ id: 'branch_1', label: 'Case 1' }]

  return (
    <div className={`w-[340px] ${data.isActive ? 'ring-4 ring-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.6)]' : 'shadow-[0_8px_30px_rgb(0,0,0,0.12)] shadow-indigo-500/5'} flex flex-col transition-all group relative rounded-2xl`}>
      <Handle type="target" position={Position.Top} className="w-4 h-4 bg-indigo-500 border-2 border-background rounded-full hover:w-5 hover:h-5 transition-all shadow-md z-20" />
      
      <div className={`bg-card/80 backdrop-blur-xl border ${data.isActive ? 'border-indigo-500' : 'border-indigo-500/40'} rounded-2xl flex flex-col overflow-hidden`}>
        <div className="px-5 py-4 flex items-center gap-4 relative z-10">
          <div className="bg-indigo-500/20 text-indigo-600 p-3 rounded-xl shadow-inner border border-indigo-500/20">
            {getIcon('switch', 'w-6 h-6')}
          </div>
          <div className="flex flex-col flex-1">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-0.5">Switch</span>
            <span className="text-base font-bold truncate text-foreground">{data.label || 'Multi-Path Routing'}</span>
          </div>
        </div>
        
        <div className="px-3 pb-3 pt-1 flex flex-col gap-2 relative z-10 w-full">
          {branches.map((b: any, i: number) => (
             <div key={b.id} className="relative bg-muted/40 p-2 rounded-md font-mono text-xs text-muted-foreground flex items-center justify-between border border-border/50">
                <span className="font-bold text-foreground">{b.label}</span>
                {/* Dynamically position the source handle for this branch to the right */}
                <Handle 
                  type="source" 
                  position={Position.Right} 
                  id={b.id}
                  className="w-3 h-3 bg-indigo-400 border-2 border-background rounded-full hover:w-4 hover:h-4 transition-all -right-1.5" 
                />
             </div>
          ))}
          <div className="relative bg-muted/20 p-2 rounded-md font-mono text-xs text-muted-foreground flex items-center justify-between border border-border/30 border-dashed">
            <span>Default / Fallback</span>
            <Handle 
              type="source" 
              position={Position.Right} 
              id="default"
              className="w-3 h-3 bg-muted-foreground border-2 border-background rounded-full hover:w-4 hover:h-4 transition-all -right-1.5" 
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export const customNodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  wait: WaitNode,
  switch: SwitchNode,
}
