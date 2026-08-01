"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Search } from "lucide-react"
import { useRouter } from "next/navigation"

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  if (!open) return null

  const handleSelect = (path: string) => {
    setOpen(false)
    router.push(path)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search forms, settings, and commands..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => handleSelect('/dashboard')}>
            Dashboard
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/forms')}>
            Forms
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/templates')}>
            Templates
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/submissions')}>
            Submissions
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/analytics')}>
            Analytics
          </CommandItem>
        </CommandGroup>
        
        <CommandGroup heading="Settings">
          <CommandItem onSelect={() => handleSelect('/settings')}>
            General Settings
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/billing')}>
            Billing & Plans
          </CommandItem>
          <CommandItem onSelect={() => handleSelect('/team')}>
            Team Management
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
