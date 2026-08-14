"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Search, FileText, Inbox } from "lucide-react"
import { useRouter } from "next/navigation"
import { globalSearch } from "@/actions/search"
import { useDebounce } from "@/hooks/use-debounce"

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

  const [query, setQuery] = useState("")
  const [results, setResults] = useState<{ forms: any[], submissions: any[] }>({ forms: [], submissions: [] })
  const debouncedQuery = useDebounce(query, 300)

  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      globalSearch(debouncedQuery).then((res) => {
        setResults({ forms: res.forms, submissions: res.submissions })
      })
    } else {
      setResults({ forms: [], submissions: [] })
    }
  }, [debouncedQuery])

  const handleSelect = (path: string) => {
    setOpen(false)
    setQuery("")
    router.push(path)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen} commandProps={{ shouldFilter: false }}>
      <CommandInput placeholder="Search forms, settings, and commands..." value={query} onValueChange={setQuery} />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        
        {results.forms.length > 0 && (
          <CommandGroup heading="Forms">
            {results.forms.map(form => (
              <CommandItem key={form.id} onSelect={() => handleSelect(`/forms/${form.id}/builder`)}>
                <FileText className="w-4 h-4 mr-2" />
                {form.name}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {results.submissions.length > 0 && (
          <CommandGroup heading="Submissions">
            {results.submissions.map(sub => (
              <CommandItem key={sub.id} onSelect={() => handleSelect(`/submissions`)}>
                <Inbox className="w-4 h-4 mr-2" />
                Submission #{sub.id.slice(0, 8)} ({sub.form?.name})
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {!query && (
          <>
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
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}
