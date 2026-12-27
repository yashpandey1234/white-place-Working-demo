# Project memory

## Product intent & audience

- **White Palace Booking Platform** — luxury wedding venue website + SaaS management platform.
- Two audiences: prospective couples/clients (public booking site) and venue owners/staff (management dashboard).
- Feature set: smart availability calendars, budget calculators, AI concierge, CRM, owner analytics dashboards.

## Brand personality & voice

- Luxury/premium positioning; tone expected to be elegant and polished, not generic or template-like.

## Visual design & UX direction

- Owner dashboard and public site coexist in one app; dashboard-style views (e.g., visits/analytics, offer panels with data props) are core patterns.
- JS/TSX should remain cleanly structured: components as self-contained, properly closed functions to avoid parser/build errors in the Vite preview.

## Decisions, constraints & rationale

- Stack: Vite + React (vite-react template), TypeScript checking in the build pipeline.
- Recent fix: an unclosed `VisitsView` dashboard function caused a parser error cascade (later components and the export appeared nested); also corrected an offer panel's data prop. Verified via type check + production build passing before confirming the fix.
- Verification habit: after fixes, confirm both type checking and the production bundle compile — not just that the preview loads.

## Open questions & assumptions

- Exact branding (colors, typography, imagery) not yet specified — assume luxury wedding aesthetics pending direction.
- Authentication/security model for the owner dashboard not yet defined; any credentials handled must go in secure storage, never in code or memory.
- AI concierge implementation details (backend vs. client-side) unresolved.