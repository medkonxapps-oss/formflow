"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { getTeam, inviteMember, removeMember, updateMemberRole } from "@/actions/team"
import {
  Plus, Users, Mail, MoreHorizontal,
  Shield, Crown, Pencil, Loader2, UserMinus, RefreshCcw,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSession } from "next-auth/react"

const ROLE_COLORS: Record<string, string> = {
  owner: "bg-warning-soft text-warning",
  admin: "bg-accent-soft text-primary",
  editor: "bg-success-soft text-success",
  viewer: "bg-border-soft text-muted-foreground",
}

const ROLE_ICONS: Record<string, typeof Shield> = {
  owner: Crown,
  admin: Shield,
  editor: Pencil,
  viewer: Users,
}

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin — Full access (no billing)" },
  { value: "editor", label: "Editor — Create & manage forms" },
  { value: "viewer", label: "Viewer — Read-only access" },
]

export default function TeamPage() {
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("editor")
  const [isSaving, setIsSaving] = useState(false)
  const [editRoleFor, setEditRoleFor] = useState<any>(null)
  const [editRole, setEditRole] = useState("editor")
  const [busyId, setBusyId] = useState<string | null>(null)
  const { addToast } = useToast()
  const { data: session } = useSession()

  const load = () => {
    setLoading(true)
    getTeam().then(setMembers).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleInvite = async () => {
    if (!inviteEmail.includes("@")) {
      addToast({ type: "error", title: "Please enter a valid email address" })
      return
    }
    setIsSaving(true)
    try {
      await inviteMember(inviteEmail, inviteRole)
      addToast({ type: "success", title: `${inviteEmail} added to your workspace` })
      setInviteOpen(false)
      setInviteEmail("")
      setInviteRole("editor")
      load()
    } catch (e: any) {
      addToast({ type: "error", title: e?.message || "Couldn't invite member" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleRemove = async (member: any) => {
    setBusyId(member.id)
    try {
      await removeMember(member.id)
      addToast({ type: "success", title: `${member.user?.name || member.user?.email} removed` })
      load()
    } catch (e: any) {
      addToast({ type: "error", title: e?.message || "Couldn't remove member" })
    } finally {
      setBusyId(null)
    }
  }

  const handleEditRole = async () => {
    if (!editRoleFor) return
    setBusyId(editRoleFor.id)
    try {
      await updateMemberRole(editRoleFor.id, editRole)
      addToast({ type: "success", title: "Role updated" })
      setEditRoleFor(null)
      load()
    } catch (e: any) {
      addToast({ type: "error", title: e?.message || "Couldn't update role" })
    } finally {
      setBusyId(null)
    }
  }

  const myMember = members.find((m) => m.user?.email === session?.user?.email)
  const canManage = myMember?.role === "owner" || myMember?.role === "admin"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Team</h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            {members.length} member{members.length !== 1 ? "s" : ""} in your workspace
          </p>
        </div>
        {canManage && (
          <Button className="gap-2" onClick={() => setInviteOpen(true)}>
            <Plus className="w-4 h-4" /> Invite Member
          </Button>
        )}
      </div>

      {/* Role legend */}
      <div className="flex gap-4 flex-wrap">
        {Object.entries(ROLE_COLORS).map(([role]) => {
          const Icon = ROLE_ICONS[role]
          return (
            <div key={role} className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <Icon className="w-3.5 h-3.5" />
              <span className="capitalize">{role}</span>
            </div>
          )
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : (
        <Card>
          <div className="divide-y divide-border-line">
            {members.length === 0 && (
              <div className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                No team members yet. Invite someone to collaborate.
              </div>
            )}
            {members.map((member) => {
              const Icon = ROLE_ICONS[member.role] || Users
              const displayNameStr = member.user?.name || member.user?.email?.split("@")[0] || "Member"
              const isMe = member.user?.email === session?.user?.email
              const busy = busyId === member.id

              return (
                <div
                  key={member.id}
                  className={cn(
                    "flex items-center justify-between px-5 py-4 hover:bg-border-soft/30 transition-colors",
                    busy && "opacity-50 pointer-events-none"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center text-primary text-[13px] font-semibold shrink-0">
                      {displayNameStr.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[13px] font-medium text-foreground truncate">{displayNameStr}</p>
                        {isMe && <span className="text-[11px] text-muted-foreground">(you)</span>}
                      </div>
                      <p className="text-[12px] text-muted-foreground truncate">{member.user?.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[12px] text-muted-foreground hidden sm:block">
                      Joined {new Date(member.createdAt).toLocaleDateString("en-GB")}
                    </span>
                    <Badge className={cn("gap-1", ROLE_COLORS[member.role])}>
                      <Icon className="w-3 h-3" />
                      {member.role}
                    </Badge>

                    {canManage && member.role !== "owner" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-border-soft transition-colors">
                          <MoreHorizontal className="w-4 h-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setEditRoleFor(member)
                            setEditRole(member.role)
                          }}>
                            <RefreshCcw className="w-4 h-4 mr-2" /> Change role
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRemove(member)} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                            <UserMinus className="w-4 h-4 mr-2" /> Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Invite Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite team member</DialogTitle>
            <DialogDescription>Add someone to your workspace. If they don't have an account, they can sign up with this email to access it.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Email address</Label>
              <Input
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleInvite()}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={inviteRole} onValueChange={(val) => { if(val) setInviteRole(val) }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setInviteOpen(false)} disabled={isSaving}>Cancel</Button>
            <Button className="gap-1" onClick={handleInvite} disabled={isSaving}>
              <Mail className="w-4 h-4" /> {isSaving ? "Adding..." : "Add Member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Role Modal */}
      <Dialog open={!!editRoleFor} onOpenChange={(open) => !open && setEditRoleFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change role — {editRoleFor?.user?.name || editRoleFor?.user?.email}</DialogTitle>
            <DialogDescription>Update this member's permissions in your workspace.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>New role</Label>
              <Select value={editRole} onValueChange={(val) => { if(val) setEditRole(val) }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditRoleFor(null)}>Cancel</Button>
            <Button onClick={handleEditRole}>Save Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
