"use client"

import React from "react"
import { useEditor, useSelectedElement } from "./EditorProvider"
import { ElementorPanelTabs, PanelSection, SliderControl, ColorControl, TypographyControl, SpacingControl, BackgroundControl, BorderControl, BoxShadowControl, ResponsiveToggle, InlineEditable, TextAlignControl, CssIdentifiersControl, RepeaterControl } from "./elementor-components"

export function RightSidebar() {
  const { state, dispatch } = useEditor()
  const selectedElement = useSelectedElement()

  if (!selectedElement) {
    return (
      <div className="w-72 bg-[#26292c] border-l border-[#1a1d23] flex flex-col h-full shrink-0 z-40 shadow-xl items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-[#3a3f47] rounded-full flex items-center justify-center mb-4 border border-[#4a5560]">
          <span className="text-2xl">🖱️</span>
        </div>
        <h3 className="text-sm font-bold text-white mb-2 tracking-wide">No Element Selected</h3>
        <p className="text-[11px] text-[#8a9ab0] leading-relaxed">
          Click an element on the canvas or in the Layers panel to edit its properties.
        </p>
      </div>
    )
  }

  const update = (key: string, value: any) => {
    dispatch({ type: "UPDATE_ELEMENT", payload: { id: selectedElement.id, updates: { [key]: value } } })
  }

  // Determine what panels to show based on type
  const isTextLike = ["w_heading", "w_text", "w_button"].includes(selectedElement.type)
  const isImageLike = selectedElement.type === "w_image"
  const isSection = selectedElement.type === "section" || selectedElement.type === "column"
  const isFeatures = selectedElement.type === "w_features"
  const isFaq = selectedElement.type === "w_faq"
  const isTestimonials = selectedElement.type === "w_testimonials"

  return (
    <div className="w-72 bg-[#26292c] border-l border-[#1a1d23] flex flex-col h-full shrink-0 z-40 shadow-xl">
      <div className="px-4 py-3 bg-[#2d3139] border-b border-[#1a1d23]">
        <h2 className="text-xs font-black text-white uppercase tracking-widest">{selectedElement.type.replace("w_", "")}</h2>
      </div>

      <ElementorPanelTabs
        active={state.activePanelTab}
        onChange={(tab) => dispatch({ type: "SET_PANEL_TAB", payload: tab })}
      />

      <div className="flex-1 overflow-y-auto p-2">
        {state.activePanelTab === "content" && (
          <div className="space-y-[1px]">
            {isTextLike && (
              <PanelSection title="Text Content">
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">Text</label>
                    <textarea
                      value={selectedElement.text || selectedElement.content || selectedElement.label || ""}
                      onChange={e => {
                        if (selectedElement.type === "w_button") update("label", e.target.value)
                        else if (selectedElement.type === "w_text") update("content", e.target.value)
                        else update("text", e.target.value)
                      }}
                      className="w-full h-24 text-[11px] p-2 bg-[#1a1d23] border border-[#4a5560] rounded-lg text-white placeholder:text-[#69727d] focus:border-[#71d7f7] focus:outline-none resize-none"
                    />
                  </div>
                  {selectedElement.type === "w_heading" && (
                    <div>
                      <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">HTML Tag</label>
                      <select
                        value={selectedElement.tag || "h2"}
                        onChange={e => update("tag", e.target.value)}
                        className="w-full h-8 text-[11px] px-2 bg-[#1a1d23] border border-[#4a5560] rounded-lg text-white focus:border-[#71d7f7] focus:outline-none"
                      >
                        {["h1", "h2", "h3", "h4", "h5", "h6", "div", "span", "p"].map(t => (
                          <option key={t} value={t}>{t.toUpperCase()}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </PanelSection>
            )}
            
            {isImageLike && (
              <PanelSection title="Image Details">
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">Image URL</label>
                    <input
                      type="text"
                      value={selectedElement.src || ""}
                      onChange={e => update("src", e.target.value)}
                      placeholder="https://..."
                      className="w-full h-8 text-[11px] px-2 bg-[#1a1d23] border border-[#4a5560] rounded-lg text-white focus:border-[#71d7f7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">Alt Text</label>
                    <input
                      type="text"
                      value={selectedElement.alt || ""}
                      onChange={e => update("alt", e.target.value)}
                      className="w-full h-8 text-[11px] px-2 bg-[#1a1d23] border border-[#4a5560] rounded-lg text-white focus:border-[#71d7f7] focus:outline-none"
                    />
                  </div>
                </div>
              </PanelSection>
            )}

            {isFeatures && (
              <PanelSection title="Features List">
                <RepeaterControl
                  label="Features"
                  items={selectedElement.items || []}
                  onChange={v => update("items", v)}
                  defaultItem={{ title: "New Feature", description: "Feature description", icon: "Check" }}
                  fields={[
                    { name: "title", label: "Title", type: "text" },
                    { name: "description", label: "Description", type: "textarea" },
                    { name: "icon", label: "Icon Name", type: "text" }
                  ]}
                />
              </PanelSection>
            )}

            {isFaq && (
              <PanelSection title="FAQ Items">
                <RepeaterControl
                  label="Questions & Answers"
                  items={selectedElement.items || []}
                  onChange={v => update("items", v)}
                  defaultItem={{ question: "New Question?", answer: "Answer goes here." }}
                  fields={[
                    { name: "question", label: "Question", type: "text" },
                    { name: "answer", label: "Answer", type: "textarea" }
                  ]}
                />
              </PanelSection>
            )}

            {isTestimonials && (
              <PanelSection title="Testimonials">
                <RepeaterControl
                  label="Testimonials"
                  items={selectedElement.items || []}
                  onChange={v => update("items", v)}
                  defaultItem={{ name: "John Doe", role: "CEO", quote: "Great product!", avatar: "" }}
                  fields={[
                    { name: "name", label: "Name", type: "text" },
                    { name: "role", label: "Role", type: "text" },
                    { name: "quote", label: "Quote", type: "textarea" },
                    { name: "avatar", label: "Avatar URL", type: "text" }
                  ]}
                />
              </PanelSection>
            )}

            {selectedElement.type === "w_stats" && (
              <PanelSection title="Stats">
                <RepeaterControl
                  label="Stats Items"
                  items={selectedElement.items || []}
                  onChange={v => update("items", v)}
                  defaultItem={{ value: "100+", label: "Happy Clients" }}
                  fields={[
                    { name: "value", label: "Value", type: "text" },
                    { name: "label", label: "Label", type: "text" }
                  ]}
                />
              </PanelSection>
            )}

            {selectedElement.type === "w_team" && (
              <PanelSection title="Team Members">
                <RepeaterControl
                  label="Members"
                  items={selectedElement.items || []}
                  onChange={v => update("items", v)}
                  defaultItem={{ name: "Jane Doe", role: "Engineer" }}
                  fields={[
                    { name: "name", label: "Name", type: "text" },
                    { name: "role", label: "Role", type: "text" }
                  ]}
                />
              </PanelSection>
            )}

            {selectedElement.type === "w_pricing" && (
              <PanelSection title="Pricing Plans">
                <RepeaterControl
                  label="Plans"
                  items={selectedElement.plans || []}
                  onChange={v => update("plans", v)}
                  defaultItem={{ name: "Basic", price: "$9", period: "/mo", desc: "For starters", ctaLabel: "Get Started" }}
                  fields={[
                    { name: "name", label: "Plan Name", type: "text" },
                    { name: "price", label: "Price", type: "text" },
                    { name: "period", label: "Period", type: "text" },
                    { name: "desc", label: "Description", type: "textarea" },
                    { name: "ctaLabel", label: "Button Label", type: "text" }
                  ]}
                />
              </PanelSection>
            )}

            <PanelSection title="Link">
              <div>
                <label className="block text-[10px] font-semibold text-[#a4afb7] uppercase tracking-wider mb-1">URL</label>
                <input
                  type="text"
                  value={selectedElement.href || ""}
                  onChange={e => update("href", e.target.value)}
                  placeholder="https://..."
                  className="w-full h-8 text-[11px] px-2 bg-[#1a1d23] border border-[#4a5560] rounded-lg text-white focus:border-[#71d7f7] focus:outline-none"
                />
              </div>
            </PanelSection>
          </div>
        )}

        {state.activePanelTab === "style" && (
          <div className="space-y-[1px]">
            {isTextLike && (
              <PanelSection title="Typography">
                <ColorControl label="Text Color" value={selectedElement.color || ""} onChange={v => update("color", v)} />
                <TypographyControl values={selectedElement} onChange={update} />
                <TextAlignControl value={selectedElement.align || "left"} onChange={v => update("align", v)} />
              </PanelSection>
            )}
            {(isSection || isImageLike) && (
              <PanelSection title="Background">
                <BackgroundControl values={selectedElement} onChange={update} onReset={() => update("bgType", "none")} />
              </PanelSection>
            )}
            <PanelSection title="Border">
              <BorderControl values={selectedElement} onChange={update} />
              <BoxShadowControl value={selectedElement.boxShadow || ""} onChange={v => update("boxShadow", v)} />
            </PanelSection>
          </div>
        )}

        {state.activePanelTab === "advanced" && (
          <div className="space-y-[1px]">
            <PanelSection title="Layout">
              <SpacingControl label="Margin" values={{ top: selectedElement.marginTop, right: selectedElement.marginRight, bottom: selectedElement.marginBottom, left: selectedElement.marginLeft }} onChange={(s, v) => update(`margin${s.charAt(0).toUpperCase() + s.slice(1)}`, v)} />
              <SpacingControl label="Padding" values={{ top: selectedElement.paddingTop, right: selectedElement.paddingRight, bottom: selectedElement.paddingBottom, left: selectedElement.paddingLeft }} onChange={(s, v) => update(`padding${s.charAt(0).toUpperCase() + s.slice(1)}`, v)} />
              <SliderControl label="Opacity" value={selectedElement.opacity ?? 1} min={0} max={1} step={0.1} onChange={v => update("opacity", v)} unit="" units={[""]} />
            </PanelSection>
            
            <PanelSection title="Responsive">
              <ResponsiveToggle 
                hideDesktop={!!selectedElement.hideDesktop} 
                hideTablet={!!selectedElement.hideTablet} 
                hideMobile={!!selectedElement.hideMobile} 
                onChange={update} 
              />
            </PanelSection>

            <PanelSection title="CSS ID & Classes">
              <CssIdentifiersControl cssId={selectedElement.cssId || ""} cssClass={selectedElement.cssClass || ""} onChange={update} />
            </PanelSection>
          </div>
        )}
      </div>
    </div>
  )
}
