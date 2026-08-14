"use client"

import * as React from "react"
import { useState, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

export interface Widget {
  id: string;
  type: string;
  [key: string]: any;
}

export const HEADING_SIZES: Record<string, string> = {
  h1: "3rem",
  h2: "2.25rem",
  h3: "1.875rem",
  h4: "1.5rem",
  h5: "1.25rem",
  h6: "1rem",
}

export type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

// Resolves a widget/section background honoring explicit bgType mode.
// - "none"        → transparent (clears everything)
// - "color"       → solid bgColor
// - "gradient"/"image" → handled by the outer wrapper (backgroundImage)
// - undefined     → legacy fallback (default colors preserved)
function resolveBg(w: any, fallback?: string): string | undefined {
  if (w.bgType === "none") return "transparent"
  if (w.bgType === "color") return w.bgColor || "transparent"
  if (w.bgType === "gradient" || w.bgType === "image" || w.bgType === "video") return undefined
  return w.bgColor || fallback
}

function resolveBgType(w: any): "none" | "color" | "gradient" | "image" | "video" {
  if (w.bgType === "color" || w.bgType === "gradient" || w.bgType === "image" || w.bgType === "video" || w.bgType === "none") return w.bgType
  if (w.bgVideo) return "video"
  if (w.bgImage) return "image"
  if (w.bgGradientFrom) return "gradient"
  if (w.bgColor) return "color"
  return "none"
}

// Converts any common video link into an embeddable URL
export function toEmbedUrl(url?: string): string {
  if (!url) return ""
  const u = url.trim()
  if (!u) return ""
  if (/\/embed\//.test(u) || /player\.vimeo/.test(u) || /youtube-nocookie/.test(u)) return u
  const yt = u.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`
  const vimeo = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`
  return u
}

export function isEmbedVideo(url?: string): boolean {
  if (!url) return false
  return /youtube\.com|youtu\.be|vimeo\.com/.test(url)
}

// Renders a background video layer (iframe for YouTube/Vimeo, <video> for direct files)
function renderBgVideo(url?: string, poster?: string) {
  if (isEmbedVideo(url)) {
    return <iframe src={toEmbedUrl(url)} className="w-full h-full" allow="autoplay; fullscreen; picture-in-picture" title="background video" />
  }
  return <video src={url} poster={poster} autoPlay muted loop playsInline className="w-full h-full object-cover" />
}


export function SectionWrapper({ section, children, disableEffects }: { section: any, children: React.ReactNode, disableEffects?: boolean }) {
  const [isVisible, setIsVisible] = useState(disableEffects || !section.animation || section.animation === "none")
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (disableEffects || !section.animation || section.animation === "none") return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.1 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [section.animation, disableEffects])

  const bgType = resolveBgType(section)

  const style: React.CSSProperties = {
    // Typography
    fontFamily: section.fontFamily || undefined,
    fontWeight: section.fontWeight || undefined,
    letterSpacing: section.letterSpacing || undefined,
    lineHeight: section.lineHeight || undefined,
    textTransform: section.textTransform || undefined,
    textDecoration: section.textDecoration || undefined,
    textShadow: section.textShadow || undefined,
    
    // Layout
    paddingTop: section.paddingTop || undefined,
    paddingBottom: section.paddingBottom || undefined,
    paddingLeft: section.paddingLeft || undefined,
    paddingRight: section.paddingRight || undefined,
    marginTop: section.marginTop || undefined,
    marginBottom: section.marginBottom || undefined,
    marginLeft: section.marginLeft || undefined,
    marginRight: section.marginRight || undefined,
    display: section.flexDirection ? "flex" : undefined,
    flexDirection: section.flexDirection || undefined,
    justifyContent: section.justifyContent || undefined,
    alignItems: section.alignItems || undefined,
    gap: section.gap || undefined,
    maxWidth: section.maxWidth || undefined,
    minHeight: section.minHeight || undefined,
    
    // Borders
    borderWidth: section.borderWidth || undefined,
    borderStyle: section.borderWidth ? (section.borderStyle || 'solid') : undefined,
    borderColor: section.borderColor || undefined,
    borderRadius: section.borderRadius ? (section.borderRadius.endsWith('px') || section.borderRadius.endsWith('%') ? section.borderRadius : `${section.borderRadius}px`) : undefined,
    boxShadow: section.boxShadow || undefined,
    
    // Backgrounds & Effects
    backgroundColor: bgType === "color" ? section.bgColor : bgType === "none" ? "transparent" : undefined,
    backgroundImage: bgType === "image" && section.bgImage ? `url(${section.bgImage})` : (bgType === "gradient" && section.bgGradientFrom ? `linear-gradient(${section.bgGradientDir || 'to right'}, ${section.bgGradientFrom}, ${section.bgGradientTo || '#764ba2'})` : undefined),
    backgroundPosition: bgType === "image" ? (section.bgPosition || 'center') : undefined,
    backgroundSize: bgType === "image" ? (section.bgSize || 'cover') : undefined,
    backgroundRepeat: bgType === "image" ? (section.bgRepeat || undefined) : undefined,
    backgroundAttachment: section.bgAttachment || undefined,
    backdropFilter: section.backdropBlur ? `blur(${section.backdropBlur}px)` : undefined,
    mixBlendMode: section.mixBlendMode || undefined,
    filter: [
      section.filterGrayscale ? `grayscale(${section.filterGrayscale}%)` : "",
      section.filterSepia ? `sepia(${section.filterSepia}%)` : "",
      section.filterBrightness ? `brightness(${section.filterBrightness}%)` : "",
      section.filterContrast ? `contrast(${section.filterContrast}%)` : ""
    ].filter(Boolean).join(" ") || undefined,
    opacity: section.opacity !== undefined ? section.opacity : undefined,
    
    // Transforms & Animations
    transform: [
      section.scaleX ? `scaleX(${section.scaleX})` : "",
      section.scaleY ? `scaleY(${section.scaleY})` : "",
      section.rotate ? `rotate(${section.rotate}deg)` : "",
      section.translateX ? `translateX(${section.translateX}px)` : "",
      section.translateY ? `translateY(${section.translateY}px)` : ""
    ].filter(Boolean).join(" ") || undefined,
    transitionDuration: section.transitionDuration ? `${section.transitionDuration}ms` : undefined,
    transitionDelay: section.transitionDelay ? `${section.transitionDelay}ms` : undefined,
    transitionTimingFunction: section.transitionTiming || undefined,
    zIndex: section.zIndex || undefined,
  } as React.CSSProperties

  let animationClass = ""
  if (!disableEffects) {
    if (section.animation === "fade-in") {
      animationClass = isVisible ? "animate-in fade-in duration-1000 fill-mode-forwards" : "opacity-0"
    } else if (section.animation === "slide-up") {
      animationClass = isVisible ? "animate-in slide-in-from-bottom-10 fade-in duration-1000 fill-mode-forwards" : "opacity-0"
    }
  }

  let visibilityClass = ""
  if (!disableEffects) {
    if (section.hideMobile && section.hideDesktop) visibilityClass = "hidden"
    else if (section.hideMobile) visibilityClass = "hidden md:block"
    else if (section.hideDesktop) visibilityClass = "md:hidden"
  }

  const typographyClass = cn(
    section.textAlign || "",
    section.textScale || ""
  )

  return (
    <div ref={ref} id={section.cssId || undefined} className={cn("relative w-full transition-all", animationClass, visibilityClass, typographyClass, section.cssClass)} style={style}>
      {section.bgImage && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img src={section.bgImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${section.bgOverlay || 0})` }} />
        </div>
      )}
      {bgType === "video" && section.bgVideo && (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          {renderBgVideo(section.bgVideo, section.bgVideoPoster)}
          <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${section.bgOverlay || 0})` }} />
        </div>
      )}
      <div className={cn("relative z-10", section.contentWidth === "boxed" && "max-w-7xl mx-auto")}>
        {children}
      </div>
    </div>
  )
}

export function PricingBlock({ section }: { section: any }) {
  const [isYearly, setIsYearly] = useState(false);
  return (
    <div className="py-20 px-8" style={{ background: section.bgColor || "#f8fafc" }}>
      <div className="max-w-5xl mx-auto">
        {section.heading && <h2 className="text-3xl font-black text-center text-gray-900 mb-3">{section.heading}</h2>}
        {section.subhead && <p className="text-center text-gray-400 mb-12 text-sm">{section.subhead}</p>}
        {section.hasToggle && (
          <div className="flex justify-center items-center gap-3 mb-10">
            <span className={cn("text-sm font-bold", !isYearly ? "text-gray-900" : "text-gray-400")}>Monthly</span>
            <button onClick={(e) => { e.stopPropagation(); setIsYearly(!isYearly) }} className="w-12 h-6 rounded-full bg-indigo-600 relative p-1 transition-colors cursor-pointer">
              <div className={cn("w-4 h-4 rounded-full bg-white shadow-sm transition-transform", isYearly ? "translate-x-6" : "")} />
            </button>
            <span className={cn("text-sm font-bold", isYearly ? "text-gray-900" : "text-gray-400")}>Yearly</span>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {section.plans?.map((plan: any, i: number) => {
            const price = isYearly ? plan.yearlyPrice || plan.price : plan.price;
            const period = isYearly ? "/year" : plan.period;
            return (
              <div key={i} className={cn("relative p-7 rounded-2xl border flex flex-col", plan.highlighted ? "border-indigo-500 bg-indigo-600 text-white shadow-2xl shadow-indigo-500/30 scale-105" : "border-gray-100 bg-white")}>
                {plan.highlighted && <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-white text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-wider shadow">Most Popular</span>}
                <div className="mb-6"><p className={cn("font-black text-lg mb-1", plan.highlighted ? "text-indigo-100" : "text-gray-900")}>{plan.name}</p><p className={cn("text-xs mb-3", plan.highlighted ? "text-indigo-200" : "text-gray-400")}>{plan.desc}</p><div className="flex items-baseline gap-1"><span className="text-4xl font-black">{price}</span><span className={cn("text-sm", plan.highlighted ? "opacity-70" : "text-gray-400")}>{period}</span></div></div>
                <ul className="space-y-2.5 flex-1 mb-6">
                  {plan.features?.map((f: string, j: number) => (
                    <li key={j} className={cn("flex items-center gap-2 text-xs", plan.highlighted ? "text-indigo-100" : "text-gray-500")}>
                      <svg className={cn("w-4 h-4 shrink-0", plan.highlighted ? "text-indigo-300" : "text-indigo-500")} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <span className={cn("block text-center py-2.5 rounded-xl text-sm font-black cursor-pointer transition-all", plan.highlighted ? "bg-white text-indigo-600 hover:bg-indigo-50" : "bg-indigo-600 text-white hover:bg-indigo-700")}>{plan.ctaLabel}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function TabsBlock({ section }: { section: any }) {
  const [activeIdx, setActiveIdx] = useState(0);
  return (
    <div className="py-20 px-8" style={{ background: section.bgColor || "#ffffff" }}>
      <div className="max-w-4xl mx-auto">
        {section.heading && <h2 className="text-3xl font-black text-center text-gray-900 mb-10">{section.heading}</h2>}
        <div className="flex gap-4 mb-8 justify-center overflow-x-auto pb-2">
          {section.tabs?.map((t: any, i: number) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setActiveIdx(i) }} className={cn("px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors", activeIdx === i ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>{t.label}</button>
          ))}
        </div>
        <div className="bg-gray-50 p-8 rounded-3xl min-h-[200px] border border-gray-100 flex items-center justify-center text-center transition-all">
          {section.tabs?.[activeIdx] ? (
            <div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">{section.tabs[activeIdx].title}</h3>
              <p className="text-gray-500 max-w-lg mx-auto">{section.tabs[activeIdx].body}</p>
            </div>
          ) : <p className="text-gray-400">Add tabs in properties</p>}
        </div>
      </div>
    </div>
  )
}

export function CountdownBlock({ section }: { section: any }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    const target = new Date(section.targetDate || Date.now()).getTime();
    const interval = setInterval(() => {
      const distance = target - new Date().getTime();
      if (distance < 0) { clearInterval(interval); return; }
      setTimeLeft({
        d: Math.floor(distance / (1000 * 60 * 60 * 24)),
        h: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        m: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        s: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [section.targetDate]);

  return (
    <div className="py-16 px-8 text-center" style={{ background: section.bgColor || "#f8fafc" }}>
      <div className="max-w-2xl mx-auto">
        {section.heading && <h2 className="text-2xl font-black text-gray-900 mb-8">{section.heading}</h2>}
        <div className="flex justify-center gap-4 md:gap-8">
          {[{ label: "Days", val: timeLeft.d }, { label: "Hours", val: timeLeft.h }, { label: "Minutes", val: timeLeft.m }, { label: "Seconds", val: timeLeft.s }].map((u, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-white border-2 border-gray-100 rounded-2xl flex items-center justify-center mb-2 shadow-sm">
                <span className="text-2xl md:text-5xl font-black text-indigo-600 font-mono tracking-tighter">{String(u.val).padStart(2, '0')}</span>
              </div>
              <span className="text-xs uppercase tracking-widest font-bold text-gray-400">{u.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function MarqueeBlock({ section }: { section: any }) {
  return (
    <div className="py-4 overflow-hidden flex whitespace-nowrap" style={{ background: resolveBg(section, "#0f0f1a"), color: section.textColor || "#ffffff" }}>
      <style>{`@keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-100%); } } .animate-marquee { animation: marquee ${section.speed || 30}s linear infinite; }`}</style>
      <div className="animate-marquee flex-shrink-0 flex items-center">
        {Array(10).fill(section.text || "YOUR TEXT HERE • ").map((txt, i) => (
          <span key={i} className="text-sm font-black uppercase tracking-[0.2em] px-4">{txt}</span>
        ))}
      </div>
    </div>
  )
}


export function InnerWidgetRenderer({ widget }: { widget: Widget }) {
  const w = widget
  switch (w.type) {
    case "w_heading": {
      const tag = (w.tag || "h2") as HeadingLevel
      const prevTagDefault = w.tag ? HEADING_SIZES[w.tag] : undefined
      const isDefaultSize = !w.fontSize || w.fontSize === "36px" || (prevTagDefault && w.fontSize === prevTagDefault)
      const fontSize = isDefaultSize ? HEADING_SIZES[tag] : w.fontSize
      return React.createElement(tag, {
        style: {
          color: w.color || "var(--ff-text, #111827)",
          fontSize,
          fontWeight: w.fontWeight || "700",
          textAlign: (w.align as any) || "left",
          letterSpacing: w.letterSpacing,
          lineHeight: w.lineHeight,
          textTransform: w.textTransform as any,
          fontFamily: w.fontFamily,
          margin: "0",
        } as React.CSSProperties,
      }, w.text || "Heading")
    }
    case "w_text":
      return <p style={{ color: w.color || "var(--ff-text, #4b5563)", fontSize: w.fontSize || "1rem", lineHeight: w.lineHeight || "1.7", textAlign: (w.align as any) || "left", fontFamily: w.fontFamily }}>{w.content || "Text goes here."}</p>
    case "w_image":
      return <div style={{ textAlign: w.align as any || "center" }}><img src={w.src || "https://placehold.co/800x400"} alt={w.alt || ""} style={{ width: w.width || "100%", maxWidth: "100%", borderRadius: w.borderRadius || "0", boxShadow: w.boxShadow }} /></div>
    case "w_button":
      return (
        <div style={{ textAlign: (w.align as any) || "left" }}>
          <a href={w.href || "#"} className={cn("inline-block font-bold transition-all",
            w.size === "sm" ? "px-4 py-2 text-sm" : w.size === "lg" ? "px-8 py-4 text-lg" : "px-6 py-3 text-base",
            w.variant === "secondary" ? "bg-gray-200 text-gray-900 hover:bg-gray-300" :
            w.variant === "outline" ? "border-2 border-current hover:bg-current hover:bg-opacity-10" :
            w.variant === "ghost" ? "hover:bg-current hover:bg-opacity-10" :
            "text-white hover:opacity-90 shadow-lg"
          )} style={{
            backgroundColor: w.customBg || (w.variant === "primary" ? "var(--ff-primary, #4f46e5)" : undefined),
            color: w.customColor || ((w.variant === "outline" || w.variant === "ghost") ? "var(--ff-primary, #4f46e5)" : undefined),
            borderRadius: w.borderRadius || "var(--ff-btn-radius, 8px)",
          } as React.CSSProperties}>
            {w.label || "Button"}
          </a>
        </div>
      )
    case "w_divider":
      return <hr style={{ borderTopStyle: (w.style || "solid") as any, borderColor: w.color || "#e5e7eb", borderTopWidth: `${w.height || 1}px`, margin: `${w.marginV || 8}px 0` }} />
    case "w_spacer":
      return <div style={{ height: `${w.height || 40}px` }} />
    case "w_video":
      return (
        <div style={{ textAlign: (w.align as any) || "center" }}>
          {w.videoUrl ? (
            <div
              className="w-full max-w-full overflow-hidden rounded-xl shadow-lg aspect-video bg-black/5"
              style={{ minHeight: 180, width: w.width && w.width !== "100%" ? w.width : undefined, maxWidth: w.width && w.width !== "100%" ? undefined : "100%" }}
            >
              {isEmbedVideo(w.videoUrl) ? (
                <iframe src={toEmbedUrl(w.videoUrl)} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title="video" />
              ) : (
                <video src={w.videoUrl} controls className="w-full h-full object-contain" />
              )}
            </div>
          ) : (
            <div className="w-full aspect-video rounded-xl border-2 border-dashed border-[#3a3d47] bg-[#1e2128] flex items-center justify-center text-[#9ca3af] text-xs">
              🎬 Add a video URL in the right panel
            </div>
          )}
        </div>
      )
    case "w_hero":
      return (
        <div className="py-20 px-8 text-center" style={{ background: resolveBg(w, "#1e293b"), color: w.textColor || "#fff" }}>
          <h1 className="text-5xl font-black mb-5 leading-tight">{w.headline || "Hero Headline"}</h1>
          <p className="text-lg opacity-70 mb-8 max-w-xl mx-auto">{w.subhead}</p>
          <a href={w.ctaHref || "#"} className="inline-block px-8 py-3.5 text-white rounded-xl font-bold" style={{ background: "var(--ff-primary, #4f46e5)", borderRadius: "var(--ff-btn-radius, 8px)" }}>{w.ctaLabel || "Get Started"}</a>
        </div>
      )
    case "w_navbar":
      return (
        <nav className="flex items-center justify-between px-8 py-4 shadow-sm" style={{ background: w.bgColor || "#fff", color: w.textColor || "#1e293b" }}>
          <span className="font-black text-xl">{w.logo || "Brand"}</span>
          <div className="flex gap-6 text-sm font-medium">{(w.links || []).map((l: string, i: number) => <span key={i}>{l}</span>)}</div>
          <a href={w.ctaHref || "#"} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold">{w.ctaLabel || "CTA"}</a>
        </nav>
      )
    case "w_footer":
      return (
        <footer className="py-10 px-8 text-center" style={{ background: w.bgColor || "#1e293b", color: w.textColor || "#94a3b8" }}>
          <div className="flex justify-center gap-6 mb-4 text-sm">{(w.links || []).map((l: string, i: number) => <span key={i}>{l}</span>)}</div>
          <p className="text-sm opacity-60">{w.text || "Footer text"}</p>
        </footer>
      )
    case "w_features":
      return (
        <div className="py-12">
          {w.heading && <h2 className="text-2xl font-black text-center mb-8 text-gray-900">{w.heading}</h2>}
          <div className="grid grid-cols-3 gap-5">
            {(w.items || []).map((item: any, i: number) => (
              <div key={i} className="p-5 border border-gray-100 rounded-2xl bg-white shadow-sm text-center">
                <div className="text-3xl mb-2">{item.icon || "⚡"}</div>
                <h3 className="font-bold text-gray-900 mb-1 text-sm">{item.title}</h3>
                <p className="text-xs text-gray-500">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )
    case "w_testimonials":
      return (
        <div className="py-12">
          {w.heading && <h2 className="text-2xl font-black text-center mb-8 text-gray-900">{w.heading}</h2>}
          <div className="grid grid-cols-2 gap-5">
            {(w.items || []).map((item: any, i: number) => (
              <div key={i} className="p-5 bg-white rounded-2xl shadow-sm border border-gray-100">
                <p className="text-gray-600 italic mb-3 text-sm">"{item.quote}"</p>
                <p className="font-bold text-sm text-gray-900">{item.author}</p>
                <p className="text-xs text-gray-400">{item.role}</p>
              </div>
            ))}
          </div>
        </div>
      )
    case "w_stats":
      return (
        <div className="py-12 px-8" style={{ background: resolveBg(w, "#1e293b"), color: w.textColor || "#fff" }}>
          <div className="flex justify-center gap-16 flex-wrap">
            {(w.items || []).map((item: any, i: number) => (
              <div key={i} className="text-center">
                <div className="text-4xl font-black mb-1">{item.value}</div>
                <div className="text-xs opacity-60 uppercase tracking-widest">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      )
    case "w_team":
      return (
        <div className="py-12">
          {w.heading && <h2 className="text-2xl font-black text-center mb-8 text-gray-900">{w.heading}</h2>}
          <div className="flex flex-wrap gap-5 justify-center">
            {(w.items || []).map((item: any, i: number) => (
              <div key={i} className="w-36 text-center">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center mx-auto mb-2 text-xl font-black text-white">{(item.name || "?")[0]}</div>
                <p className="font-bold text-gray-900 text-sm">{item.name}</p>
                <p className="text-xs text-indigo-500">{item.role}</p>
              </div>
            ))}
          </div>
        </div>
      )
    case "w_pricing":
      return <PricingBlock section={{ ...w, plans: w.plans }} />
    case "w_faq":
      return (
        <div className="py-12">
          {w.heading && <h2 className="text-2xl font-black text-center mb-8 text-gray-900">{w.heading}</h2>}
          <div className="max-w-xl mx-auto divide-y divide-gray-200">
            {(w.items || []).map((item: any, i: number) => (
              <div key={i} className="py-4"><p className="font-bold text-gray-900 text-sm mb-1">{item.question}</p><p className="text-sm text-gray-500">{item.answer}</p></div>
            ))}
          </div>
        </div>
      )
    case "w_cta":
      return (
        <div className="py-14 px-8 text-center rounded-2xl" style={{ background: resolveBg(w, "#4f46e5"), color: w.textColor || "#fff" }}>
          <h2 className="text-3xl font-black mb-3">{w.headline || "CTA"}</h2>
          <p className="opacity-80 mb-6 text-sm">{w.subhead}</p>
          <a href={w.ctaHref || "#"} className="inline-block px-8 py-3 bg-white text-indigo-600 rounded-xl font-black text-sm">{w.ctaLabel || "Get Started"}</a>
        </div>
      )
    case "w_gallery":
      return (
        <div className="py-8">
          {w.heading && <h2 className="text-2xl font-black text-center mb-6 text-gray-900">{w.heading}</h2>}
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${w.columns || 3}, 1fr)` }}>
            {Array(w.columns || 3).fill(null).map((_: any, i: number) => (
              <div key={i} className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center text-gray-300 text-2xl">🖼</div>
            ))}
          </div>
        </div>
      )
    case "w_image_split":
      return (
        <div className={cn("flex gap-10 items-center py-8", w.imageSide === "right" ? "flex-row-reverse" : "flex-row")}>
          <img src={w.imageUrl || "https://placehold.co/600x400"} alt="" className="w-1/2 rounded-2xl shadow-lg object-cover" />
          <div className="flex-1"><h2 className="text-2xl font-black text-gray-900 mb-3">{w.heading}</h2><p className="text-gray-500 text-sm leading-relaxed">{w.body}</p></div>
        </div>
      )
    case "w_video_hero":
      return (
        <div className="py-16 px-8 text-center" style={{ background: resolveBg(w, "#1e293b"), color: w.textColor || "#fff" }}>
          {w.heading && <h2 className="text-3xl font-black mb-6">{w.heading}</h2>}
          <div className="max-w-2xl mx-auto aspect-video bg-black/30 rounded-2xl overflow-hidden border border-white/10">
            {isEmbedVideo(w.videoUrl) ? (
              <iframe src={toEmbedUrl(w.videoUrl)} className="w-full h-full" allow="autoplay; fullscreen" title="video" />
            ) : (
              <video src={w.videoUrl} controls className="w-full h-full object-contain" />
            )}
          </div>
        </div>
      )
    case "w_newsletter":
      return (
        <div className="py-14 px-8 text-center" style={{ background: resolveBg(w, "#4f46e5") }}>
          {w.heading && <h2 className="text-2xl font-black text-white mb-2">{w.heading}</h2>}
          {w.subhead && <p className="text-indigo-200 mb-6 text-sm">{w.subhead}</p>}
          <div className="flex gap-2 max-w-sm mx-auto">
            <input placeholder="your@email.com" className="flex-1 px-4 py-2 rounded-lg text-sm" />
            <button className="px-4 py-2 bg-white text-indigo-600 rounded-lg font-bold text-sm">{w.ctaLabel || "Subscribe"}</button>
          </div>
        </div>
      )
    case "w_contact":
      return (
        <div className="py-12">
          {w.heading && <h2 className="text-2xl font-black text-center text-gray-900 mb-6">{w.heading}</h2>}
          <div className="flex gap-8 justify-center text-sm text-gray-600 flex-wrap">
            {w.address && <div className="text-center"><p className="font-bold text-xs uppercase mb-1">Address</p><p>{w.address}</p></div>}
            {w.email && <div className="text-center"><p className="font-bold text-xs uppercase mb-1">Email</p><p>{w.email}</p></div>}
            {w.phone && <div className="text-center"><p className="font-bold text-xs uppercase mb-1">Phone</p><p>{w.phone}</p></div>}
          </div>
        </div>
      )
    case "w_form_embed":
      return (
        <div className="py-12 text-center">
          {w.heading && <h2 className="text-2xl font-black text-gray-900 mb-5">{w.heading}</h2>}
          <div className="max-w-md mx-auto p-8 border-2 border-dashed border-gray-300 rounded-2xl text-gray-400 text-sm">📋 Form will appear here</div>
        </div>
      )
    case "w_countdown":
      return <CountdownBlock section={w} />
    case "w_marquee":
      return <MarqueeBlock section={w} />
    case "w_logo_wall":
      return (
        <div className="py-10">
          {w.heading && <p className="text-center text-xs uppercase tracking-widest text-gray-400 mb-5 font-bold">{w.heading}</p>}
          <div className="flex flex-wrap justify-center gap-3">
            {(w.logos || []).map((logo: any, i: number) => <div key={i} className="px-5 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-400">{logo.name}</div>)}
          </div>
        </div>
      )
    case "w_timeline":
      return (
        <div className="py-12">
          {w.heading && <h2 className="text-2xl font-black text-center mb-8 text-gray-900">{w.heading}</h2>}
          <div className="max-w-lg mx-auto space-y-5">
            {(w.items || []).map((item: any, i: number) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-black text-xs shrink-0">{item.step || i + 1}</div>
                <div className="pt-1"><p className="font-bold text-gray-900 text-sm">{item.title}</p><p className="text-xs text-gray-500 mt-0.5">{item.body}</p></div>
              </div>
            ))}
          </div>
        </div>
      )
    default:
      return <div className="py-6 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-lg">[{w.type}]</div>
  }
}

export function WidgetRenderer({ widget }: { widget: Widget }) {
  const w = widget;
  const bgType = resolveBgType(w);

  const style: React.CSSProperties = {
    backgroundColor: bgType === "color" ? w.bgColor : bgType === "none" ? "transparent" : undefined,
    backgroundImage: bgType === "image" && w.bgImage ? `url(${w.bgImage})` : (bgType === "gradient" && w.bgGradientFrom ? `linear-gradient(${w.bgGradientDir || 'to right'}, ${w.bgGradientFrom}, ${w.bgGradientTo || '#764ba2'})` : undefined),
    backgroundPosition: bgType === "image" ? (w.bgPosition || 'center') : undefined,
    backgroundSize: bgType === "image" ? (w.bgSize || 'cover') : undefined,
    backgroundRepeat: bgType === "image" ? (w.bgRepeat || undefined) : undefined,
    paddingTop: w.paddingTop || undefined,
    paddingBottom: w.paddingBottom || undefined,
    paddingLeft: w.paddingLeft || undefined,
    paddingRight: w.paddingRight || undefined,
    marginTop: w.marginTop || undefined,
    marginBottom: w.marginBottom || undefined,
    marginLeft: w.marginLeft || undefined,
    marginRight: w.marginRight || undefined,
    borderWidth: w.borderWidth || undefined,
    borderStyle: w.borderWidth ? (w.borderStyle || 'solid') : undefined,
    borderColor: w.borderColor || undefined,
    borderRadius: w.borderRadius ? (w.borderRadius.endsWith('px') || w.borderRadius.endsWith('%') ? w.borderRadius : `${w.borderRadius}px`) : undefined,
    boxShadow: w.boxShadow || undefined,
    opacity: w.opacity !== undefined ? w.opacity : undefined,
    zIndex: w.zIndex || undefined,
  };

  let visibilityClass = "";
  if (w.hideMobile && w.hideDesktop) visibilityClass = "hidden";
  else if (w.hideMobile) visibilityClass = "hidden md:block";
  else if (w.hideDesktop) visibilityClass = "md:hidden";

  let animationClass = "";
  if (w.animation && w.animation !== "none") {
    // Basic mapping for tailwind-animate / existing logic
    if (w.animation === "fade-in") animationClass = "animate-in fade-in duration-1000 fill-mode-forwards";
    else if (w.animation === "slide-up") animationClass = "animate-in slide-in-from-bottom-10 fade-in duration-1000 fill-mode-forwards";
    else if (w.animation === "slide-down") animationClass = "animate-in slide-in-from-top-10 fade-in duration-1000 fill-mode-forwards";
    else if (w.animation === "zoom-in") animationClass = "animate-in zoom-in-50 fade-in duration-1000 fill-mode-forwards";
    else if (w.animation === "bounce-in") animationClass = "animate-in zoom-in-90 fade-in duration-1000 fill-mode-forwards";
  }

  const hasVideoBg = bgType === "video" && w.bgVideo;

  return (
    <>
      {w.customCss && <style>{w.customCss}</style>}
      <div 
        id={w.cssId || undefined} 
        className={cn("w-full transition-all", hasVideoBg && "relative", visibilityClass, animationClass, w.cssClass)} 
        style={style}
      >
        {hasVideoBg && (
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            {renderBgVideo(w.bgVideo, w.bgVideoPoster)}
          </div>
        )}
        <div className={cn("w-full", hasVideoBg && "relative z-10")}>
          <InnerWidgetRenderer widget={widget} />
        </div>
      </div>
    </>
  );
}
