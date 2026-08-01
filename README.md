# FormFlow

**Turn any static website into a lead machine with one line of code.**

FormFlow is a modern form backend and builder for developers and agencies. Create forms, embed them anywhere, collect leads, automate workflows — no backend needed.

## Features

- 🎨 **Drag & Drop Builder** — 16+ field types, conditional logic, custom branding
- ⚡ **One-Line Embed** — Works on any HTML site (Netlify, Vercel, GitHub Pages, Webflow, Framer, Carrd)
- 📥 **Submission Dashboard** — Star, tag, archive, reply. Export to CSV. Search & filter.
- ⚙️ **Automation Rules** — Auto-tag, route, and prioritize submissions
- 🔗 **15+ Integrations** — Slack, Discord, Zapier, Google Sheets, Notion, HubSpot, Webhooks
- 📊 **Real-time Analytics** — Views, conversions, bounce rate, top countries, device breakdown
- 🔐 **Multi-Tenant** — Team workspaces, role-based permissions, white-label (Agency plan)
- 🚀 **REST API** — Full programmatic access with API keys
- 🛡️ **Spam Protection** — Honeypot, rate limiting, optional CAPTCHA

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Database:** PostgreSQL (Supabase) via Prisma 7 with driver adapter
- **Auth:** NextAuth v5 (email/password + Google OAuth)
- **Styling:** Tailwind CSS 4
- **Payments:** Stripe (checkout + webhook handling)
- **Email:** Resend
- **Storage:** Cloudflare R2 / AWS S3 (file uploads)
- **Rate Limiting:** Upstash Redis

## Getting Started

### 1. Prerequisites

- Node.js 20+
- A Supabase account (free tier works)
- Resend account (optional, for email notifications)
- Stripe account (optional, for billing)

### 2. Clone & Install

\`\`\`bash
git clone <your-repo-url>
cd formflow-app
npm install
\`\`\`

### 3. Environment Setup

Copy `.env.example` to `.env`:

\`\`\`bash
cp .env.example .env
\`\`\`

**Required Variables:**

\`\`\`env
# Database (from Supabase dashboard → Project Settings → Database → Connection Pooling)
DATABASE_URL="postgresql://postgres.xxx:[PASSWORD]@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxx:[PASSWORD]@aws-0-region.pooler.supabase.com:5432/postgres"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<run: openssl rand -base64 32>"

# Resend (optional — for email notifications)
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="FormFlow <notifications@yourdomain.com>"
\`\`\`

**Optional Variables:**

- **Google OAuth:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- **Stripe:** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, price IDs
- **Redis:** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (for rate limiting)
- **S3/R2:** File upload storage

### 4. Database Setup

Push the Prisma schema to your database:

\`\`\`bash
npx prisma db push
\`\`\`

Generate Prisma Client:

\`\`\`bash
npx prisma generate
\`\`\`

Seed sample data (optional):

\`\`\`bash
npx prisma db seed
\`\`\`

This creates:
- Demo tenant: `acme-corp`
- Demo user: `admin@acme.com` / `password123`
- Sample contact form with 3 submissions

### 5. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel (Recommended)

1. Push your repo to GitHub
2. Import to Vercel
3. Add all environment variables
4. Deploy

### Stripe Webhook Setup

For local development:
\`\`\`bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
\`\`\`

For production, add this webhook URL in Stripe dashboard:
\`\`\`
https://yourdomain.com/api/webhooks/stripe
\`\`\`

Events to listen for:
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

## Project Structure

\`\`\`
src/
├── actions/          # Server actions (auth, forms, submissions, etc.)
├── app/
│   ├── (auth)/      # Login/signup pages
│   ├── (dashboard)/ # Main dashboard pages
│   ├── api/         # API routes (submit, webhooks, embed)
│   └── f/[id]/      # Direct script embed route
├── components/
│   └── ui/          # Reusable UI components
└── lib/             # Utilities (auth, prisma, stripe, email)
\`\`\`

## Embed Patterns

### Pattern 1: Script Init (Most Common)

\`\`\`html
<div id="formflow-YOUR_FORM_ID"></div>
<script src="https://formflow.app/embed.js"></script>
<script>
  FormFlow.init({ formId: "YOUR_FORM_ID" });
</script>
\`\`\`

### Pattern 2: Custom Element

\`\`\`html
<script src="https://formflow.app/embed.js"></script>
<form-flow form="YOUR_FORM_ID"></form-flow>
\`\`\`

### Pattern 3: Direct Script Tag

\`\`\`html
<script src="https://formflow.app/f/YOUR_FORM_ID.js"></script>
\`\`\`

## API Usage

Get all forms:
\`\`\`bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  https://formflow.app/api/v1/forms
\`\`\`

Get form submissions:
\`\`\`bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  "https://formflow.app/api/v1/forms/FORM_ID/submissions?limit=20&page=1"
\`\`\`

See full API docs at `/api-docs` after login.

## Common Issues

### Database connection fails

- Use **Connection Pooling** URLs from Supabase (not direct connection)
- Port 5432 often blocked by ISPs — use Transaction pooler (port 6543)
- For migrations, use Session pooler via `DIRECT_URL`

### Email notifications not sending

- Add `RESEND_API_KEY` to `.env`
- Verify sender domain in Resend dashboard
- For testing, use `onboarding@resend.dev` as `RESEND_FROM_EMAIL`

### Stripe checkout not working

- Add all 6 Stripe env variables (keys + 3 price IDs)
- Create products in Stripe dashboard first
- Test with Stripe CLI webhook forwarding locally

## License

MIT

## Support

For issues and feature requests, open an issue on GitHub.

---

Built with ❤️ using Next.js, Prisma, and Supabase.
