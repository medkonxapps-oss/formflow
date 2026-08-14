import { z } from "zod"

// ─── Zod Schemas for Page Generation ─────────────────────────────────────────

export const SectionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("hero"),
    headline: z.string(),
    subhead: z.string(),
    ctaLabel: z.string().optional(),
    ctaHref: z.string().optional(),
    imageUrl: z.string().optional(),
  }),
  z.object({
    type: z.literal("feature_grid"),
    heading: z.string().optional(),
    items: z.array(z.object({
      title: z.string(),
      body: z.string(),
      icon: z.string().optional(),
    })),
  }),
  z.object({
    type: z.literal("testimonials"),
    items: z.array(z.object({
      quote: z.string(),
      author: z.string(),
      role: z.string().optional(),
    })),
  }),
  z.object({
    type: z.literal("faq"),
    items: z.array(z.object({
      question: z.string(),
      answer: z.string(),
    })),
  }),
  z.object({
    type: z.literal("form_embed"),
    formId: z.string(),
    heading: z.string().optional(),
  }),
  z.object({
    type: z.literal("cta_banner"),
    headline: z.string(),
    ctaLabel: z.string(),
    ctaHref: z.string().optional(),
  }),
  z.object({
    type: z.literal("image_split"),
    heading: z.string(),
    body: z.string(),
    imageUrl: z.string().optional(),
    imageSide: z.enum(["left", "right"]),
  }),
  z.object({
    type: z.literal("stats"),
    items: z.array(z.object({
      value: z.string(),
      label: z.string(),
    })),
  }),
  z.object({
    type: z.literal("profile_header"),
    avatarUrl: z.string().optional(),
    name: z.string(),
    bio: z.string().optional(),
  }),
  z.object({
    type: z.literal("link_list"),
    items: z.array(z.object({
      label: z.string(),
      href: z.string(),
      icon: z.string().optional(),
    })),
  }),
  z.object({
    type: z.literal("footer"),
    text: z.string().optional(),
  }),
  z.object({
    type: z.literal("countdown"),
    heading: z.string().optional(),
    targetDate: z.string(),
  }),
  z.object({
    type: z.literal("marquee"),
    text: z.string(),
    speed: z.number().optional(),
  }),
  z.object({
    type: z.literal("tabs"),
    heading: z.string().optional(),
    tabs: z.array(z.object({
      label: z.string(),
      title: z.string(),
      body: z.string(),
    })),
  }),
  z.object({
    type: z.literal("pricing"),
    heading: z.string().optional(),
    subhead: z.string().optional(),
    plans: z.array(z.object({
      name: z.string(),
      price: z.string(),
      period: z.string(),
      desc: z.string(),
      features: z.array(z.string()),
      ctaLabel: z.string(),
      highlighted: z.boolean().optional(),
    })),
  }),
])

export const PageContentSchema = z.object({
  mode: z.enum(["funnel", "link_in_bio", "builder"]),
  theme: z.object({
    fontFamily: z.string().optional(),
    primaryColor: z.string().optional(),
    buttonRadius: z.string().optional(),
  }).optional(),
  sections: z.array(SectionSchema),
})


export type PageSection = z.infer<typeof SectionSchema>
export type PageContent = z.infer<typeof PageContentSchema>

// ─── AI Provider Interfaces ──────────────────────────────────────────────

export interface PageGenerationProvider {
  generatePage(prompt: string, opts: { stylePreset?: string }): Promise<PageContent>
}

// ─── Implementation ──────────────────────────────────────────────────────

export class MockProvider implements PageGenerationProvider {
  async generatePage(prompt: string, opts: { stylePreset?: string }): Promise<PageContent> {
    // Artificial delay to simulate LLM latency
    await new Promise(resolve => setTimeout(resolve, 2000))

    const isLinkInBio = prompt.toLowerCase().includes("link") || prompt.toLowerCase().includes("bio")

    if (isLinkInBio) {
      return {
        mode: "link_in_bio",
        sections: [
          {
            type: "profile_header",
            name: "Alex Doe",
            bio: "Fitness Coach & Nutritionist. Helping you reach your goals.",
          },
          {
            type: "link_list",
            items: [
              { label: "Book a Consultation", href: "https://calendly.com", icon: "Calendar" },
              { label: "My YouTube Channel", href: "https://youtube.com", icon: "Youtube" },
              { label: "Follow on Instagram", href: "https://instagram.com", icon: "Instagram" },
            ]
          },
          {
            type: "form_embed",
            formId: "mock_form_id", // We will replace this on the server side
            heading: "Join my newsletter"
          },
          {
            type: "footer",
            text: "© 2024 Alex Doe. All rights reserved."
          }
        ]
      }
    }

    return {
      mode: "funnel",
      sections: [
        {
          type: "hero",
          headline: "Build Your Funnel in Minutes",
          subhead: "The easiest way to capture leads and grow your business.",
          ctaLabel: "Get Started",
          ctaHref: "#signup",
        },
        {
          type: "feature_grid",
          items: [
            { title: "Fast", body: "Generates in seconds using AI." },
            { title: "Beautiful", body: "Looks great on any device." },
            { title: "Integrated", body: "Submissions go straight to your CRM." },
          ]
        },
        {
          type: "testimonials",
          items: [
            { quote: "This changed my life!", author: "Jane Smith", role: "Creator" }
          ]
        },
        {
          type: "form_embed",
          formId: "mock_form_id", // We will replace this on the server side
          heading: "Sign up today"
        },
        {
          type: "footer",
          text: "© 2024 FormFlow Inc."
        }
      ]
    }
  }
}

export class GeminiProvider implements PageGenerationProvider {
  async generatePage(prompt: string, opts: { stylePreset?: string }): Promise<PageContent> {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set")
    }

    const systemPrompt = `You are an expert web designer and copywriter. Generate a JSON payload for a landing page based on the user's prompt. 
The JSON must strictly follow this TypeScript structure:

type PageContent = {
  mode: "funnel" | "link_in_bio";
  sections: Section[];
}

type Section = 
  | { type: "hero"; headline: string; subhead: string; ctaLabel?: string; ctaHref?: string; imageUrl?: string; }
  | { type: "feature_grid"; heading?: string; items: { title: string; body: string; icon?: string }[]; }
  | { type: "testimonials"; items: { quote: string; author: string; role?: string }[]; }
  | { type: "faq"; items: { question: string; answer: string }[]; }
  | { type: "form_embed"; formId: string; heading?: string; }
  | { type: "cta_banner"; headline: string; ctaLabel: string; ctaHref?: string; }
  | { type: "image_split"; heading: string; body: string; imageUrl?: string; imageSide: "left" | "right"; }
  | { type: "stats"; items: { value: string; label: string }[]; }
  | { type: "profile_header"; avatarUrl?: string; name: string; bio?: string; }
  | { type: "link_list"; items: { label: string; href: string; icon?: string }[]; }
  | { type: "footer"; text?: string; }
  | { type: "countdown"; heading?: string; targetDate: string; }
  | { type: "marquee"; text: string; speed?: number; }
  | { type: "tabs"; heading?: string; tabs: { label: string; title: string; body: string; }[]; }
  | { type: "pricing"; heading?: string; subhead?: string; plans: { name: string; price: string; period: string; desc: string; features: string[]; ctaLabel: string; highlighted?: boolean; }[]; }

Rules:
1. Always include a "form_embed" section with formId="placeholder_form" (the backend will handle it).
2. For "link_in_bio" mode, prioritize profile_header and link_list.
3. For "funnel" mode, prioritize hero, feature_grid, and form_embed.
4. Keep copy punchy, conversion-focused, and relevant to the user's request.
5. The output MUST be valid JSON matching the PageContent schema. No markdown formatting.

Style preset requested: ${opts.stylePreset || "minimal"}`

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: systemPrompt + "\n\nUser Prompt: " + prompt }] }
        ],
        generationConfig: {
          response_mime_type: "application/json"
        }
      })
    })

    if (!res.ok) {
      const errorText = await res.text()
      console.error("Gemini API Error:", errorText)
      throw new Error(`Gemini API failed with status ${res.status}`)
    }

    const data = await res.json()
    let contentText = data.candidates?.[0]?.content?.parts?.[0]?.text
    
    if (!contentText) {
      throw new Error("No content generated by Gemini")
    }

    console.log("[Gemini Raw Output]:", contentText)

    // Strip markdown formatting if Gemini included it
    contentText = contentText.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
    // Also remove generic ``` wrapper
    contentText = contentText.replace(/^```\s*/, '').replace(/\s*```$/, '').trim()

    try {
      const parsed = JSON.parse(contentText)
      return parsed as PageContent
    } catch (e) {
      console.error("Failed to parse Gemini output:", contentText)
      throw new Error("Invalid JSON from Gemini")
    }
  }
}

export function getAIProvider(): PageGenerationProvider {
  if (process.env.GEMINI_API_KEY) {
    return new GeminiProvider()
  }
  return new MockProvider()
}
