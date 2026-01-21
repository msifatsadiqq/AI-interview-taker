# Codebase Report: AI Voice Agent Interview Platform

## 🎨 **DESIGN UPDATE** - Light Theme Transformation

### **Status: In Progress (40% Complete)**

The application is being transformed from a dark theme to a professional, industry-grade light theme inspired by Linear, Stripe, and Vercel.

#### ✅ Completed
- Root layout (removed dark mode)
- Global CSS color system (modern light palette)
- Main dashboard page (clean white cards, blue accents)
- Hero section (soft gradients, professional design)
- Body background (subtle grid pattern on gray-50)

#### 🚧 In Progress
- Campaign components
- Candidate management UI
- Interview components
- Form components
- Analytics dashboards

**See `DESIGN_TRANSFORMATION.md` for detailed progress and implementation guide.**

---

## Overview

This is a **Next.js 15** application for AI-powered voice interviews targeting HR/recruitment teams. It uses **Firebase** for auth/database, **VAPI** for voice AI, and **Google Gemini** for question generation.

---

## ✅ What's Working

### Core Infrastructure
- **Next.js App Router** structure with `app/`, `components/`, `lib/`, `hooks/`, `types/`
- **Firebase Admin SDK** configured ([firebase/admin.ts](firebase/admin.ts))
- **Tailwind CSS v4** with shadcn/ui components ([components/ui/](components/ui/))
- **TypeScript** setup with path aliases

### Authentication & Users
- Firebase Auth integration ([lib/actions/auth.action.ts](lib/actions/auth.action.ts))
- Sign-in/Sign-up pages ([app/(auth)/](app/(auth)/))
- User session management via cookies

### Multi-Tenant Company System
- Company creation/management ([lib/actions/company.action.ts](lib/actions/company.action.ts))
- Company context provider ([contexts/CompanyContext.tsx](contexts/CompanyContext.tsx))
- Team management page ([app/(root)/team/page.tsx](app/(root)/team/page.tsx))
- Company dashboard ([app/(root)/company/[slug]/page.tsx](app/(root)/company/[slug]/page.tsx))

### Campaign Management
- Campaign CRUD ([lib/actions/campaign.action.ts](lib/actions/campaign.action.ts))
- Campaign dashboard with filtering ([components/CampaignsDashboard.tsx](components/CampaignsDashboard.tsx))
- Campaign details page ([components/CampaignDetailsClient.tsx](components/CampaignDetailsClient.tsx))

### Interview System
- AI question generation via Gemini ([app/api/vapi/generate/route.ts](app/api/vapi/generate/route.ts))
- VAPI voice assistant config ([constants/index.ts](constants/index.ts) - `interviewer` object)
- Candidate interview flow ([app/interview/candidate/[token]/page.tsx](app/interview/candidate/[token]/page.tsx))
- Interview feedback display ([components/FeedbackPageClient.tsx](components/FeedbackPageClient.tsx))
- Practice interview mode ([components/PracticeInterviewClient.tsx](components/PracticeInterviewClient.tsx))

### Candidate Management
- Candidate listing ([app/(root)/candidates/page.tsx](app/(root)/candidates/page.tsx))
- Candidate detail view with tabs ([components/CandidateDetailClient.tsx](components/CandidateDetailClient.tsx))
- HR notes panel ([components/HRNotesPanel.tsx](components/HRNotesPanel.tsx))
- Activity timeline tracking

### Question Library
- 120+ pre-built questions:
  - Software Engineering ([constants/questions/software-engineering.ts](constants/questions/software-engineering.ts))
  - Behavioral ([constants/questions/behavioral.ts](constants/questions/behavioral.ts))
- Role/difficulty/skill filtering

### Onboarding
- 4-step wizard ([components/onboarding/OnboardingWizard.tsx](components/onboarding/OnboardingWizard.tsx))
- Steps: Welcome → Role → Campaign → Tour
- Progress persistence ([lib/actions/onboarding.action.ts](lib/actions/onboarding.action.ts))

### UI/UX
- Responsive design with dark mode
- Framer Motion animations throughout
- Charts: Radar, Progress, Breakdown ([components/SkillRadarChart.tsx](components/SkillRadarChart.tsx), [components/CircularProgress.tsx](components/CircularProgress.tsx))
- Confetti effects for high scores ([components/ConfettiEffect.tsx](components/ConfettiEffect.tsx))

### Admin Portal
- Super admin dashboard ([app/admin/page.tsx](app/admin/page.tsx))
- Company management ([app/admin/companies/page.tsx](app/admin/companies/page.tsx))

---

## ⚠️ Needs Work / Missing

### Critical

| Issue | Location | Action Needed |
|-------|----------|---------------|
| No payment integration | [components/SubscriptionCard.tsx](components/SubscriptionCard.tsx) | Implement Stripe/payment gateway |
| Subscription limits not enforced | [lib/actions/subscription.action.ts](lib/actions/subscription.action.ts) | Add usage limit checks |
| VAPI webhook handling incomplete | `app/api/vapi/` | Complete call end & transcript webhooks |
| Email service not configured | Uses Resend SDK but no templates | Create email templates for invitations |

### Security

| Issue | Location | Action Needed |
|-------|----------|---------------|
| Proctoring features incomplete | [components/SecurityGuidelines.tsx](components/SecurityGuidelines.tsx) | Implement actual webcam/screen monitoring |
| Admin auth not verified | [app/admin/](app/admin/) | Add admin role check middleware |
| API routes missing rate limiting | All `/api/` routes | Add rate limiting |

### Features (Partially Done)

| Feature | Status | Location |
|---------|--------|----------|
| Pipeline board (Kanban) | Skeleton only | [components/PipelineBoard.tsx](components/PipelineBoard.tsx) |
| Queue monitor | UI exists, backend incomplete | [components/QueueMonitor.tsx](components/QueueMonitor.tsx) |
| Notification center | UI done, no real-time | [components/NotificationCenter.tsx](components/NotificationCenter.tsx) |
| Hiring pipeline logic | Types defined, not implemented | [constants/pipeline.ts](constants/pipeline.ts), [types/hiring-pipeline.ts](types/hiring-pipeline.ts) |

### Code Quality

| Issue | Files Affected | Fix |
|-------|----------------|-----|
| `any` types | Multiple components | Add proper TypeScript types |
| Console.log statements | Throughout | Remove or replace with logger |
| Error handling inconsistent | API routes | Standardize error responses |
| No unit tests | Entire codebase | Add Jest/Vitest tests |

---

## File Structure Summary

```
app/
├── (auth)/          # Sign-in, Sign-up
├── (root)/          # Main app pages (dashboard, campaigns, candidates, team, settings)
├── admin/           # Super admin pages
├── api/             # API routes (vapi, company, campaign, etc.)
├── interview/       # Candidate interview flow
components/
├── ui/              # shadcn components
├── onboarding/      # Wizard steps
├── *.tsx            # Feature components
lib/
├── actions/         # Server actions (Firebase operations)
├── utils.ts         # Utility functions
constants/
├── index.ts         # Tech stack mappings, VAPI config
├── pipeline.ts      # Hiring pipeline stages
├── questions/       # Question bank
types/               # TypeScript definitions
contexts/            # React contexts (Company)
hooks/               # Custom hooks
firebase/            # Firebase config
```

---

## Priority TODO List

1. **Complete VAPI integration** - webhook handlers for call completion
2. **Add payment system** - Stripe integration for subscriptions
3. **Enforce usage limits** - check quotas before allowing actions
4. **Implement email invitations** - Resend templates for candidates
5. **Add admin auth middleware** - protect admin routes
6. **Complete pipeline board** - drag-drop candidate stages
7. **Add real-time notifications** - Firebase listeners or websockets
8. **Write tests** - at minimum for critical server actions
9. **Remove debug pages** - [app/(root)/debug-companies/page.tsx](app/(root)/debug-companies/page.tsx)
10. **Production hardening** - error boundaries, logging, rate limits

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) |
| Auth/DB | Firebase (Firestore) |
| Voice AI | VAPI |
| AI/LLM | Google Gemini |
| Styling | Tailwind CSS v4, shadcn/ui |
| Animation | Framer Motion |
| Charts | Recharts |
| Email | Resend |
| Deployment | Vercel |