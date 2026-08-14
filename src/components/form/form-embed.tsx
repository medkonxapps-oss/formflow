"use client"

import { useEffect, useRef } from "react"

export function FormEmbed({ formId }: { formId: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current || !formId) return

    // Ensure the web component script is loaded
    if (!window.customElements.get('form-flow')) {
      const script = document.createElement('script')
      script.src = '/embed.js' // Assuming embed.js is at root public
      script.async = true
      document.head.appendChild(script)
    }

    // Mount the web component
    const el = document.createElement('form-flow')
    el.setAttribute('form', formId)
    // For local dev / same host, we can omit host or pass it
    el.setAttribute('host', window.location.origin)
    
    containerRef.current.innerHTML = ''
    containerRef.current.appendChild(el)

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
    }
  }, [formId])

  return <div ref={containerRef} className="w-full" />
}
