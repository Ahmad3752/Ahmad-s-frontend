---
name: bannus-frontend
description: Use when the user says "use Bannu's frontend skill" (or bannu frontend), or asks for a distinctive website, landing page, app screen or UI redesign that must not look AI-generated. Chains frontend-design, ui-ux-pro-max, taste-copywriting, impeccable, apple-design and helpers in a fixed order with two approval stops.
---

# Bannu's frontend

One workflow that runs the best open design skills in order, to produce a distinctive, finished frontend instead of generic AI-looking UI.

## Before you start: check the companion skills
This skill orchestrates other skills. If one of these is not installed, tell the user to run the installer from this skill's repository (`install.sh` on macOS/Linux, `install.ps1` on Windows) and continue with the ones you have:
`frontend-design`, `ui-ux-pro-max`, `taste-copywriting`, `impeccable`, `apple-design`, optional `design-taste-frontend` and `21st-ui`.

## 0. Collect the brief
Get these from the message or the conversation; ask ONE short question only for what is missing and essential:
- Product (one line), audience, the one action visitors should take
- Pages or screens needed
- Real facts to include (prices, features, links, names). Never invent stats or claims: use [PLACEHOLDER] for missing facts
- Vibe or reference sites, and things to avoid
- Output: static HTML/CSS, React, or a design mockup only
If a live site or app exists, open it first and list what is broken or generic.

## 1. Direction: frontend-design
Load `frontend-design`. Propose 2 clearly different directions, each with: 4-6 named hex colours with roles, fonts and their roles, a layout sketch (ASCII), the ONE memorable element, and motion (one moment or none). Critique each against generic AI defaults and revise. **STOP and let the user pick** (if they are away, pick the stronger one and say why).

## 2. Back it with data: ui-ux-pro-max
Load `ui-ux-pro-max`. Search it for the product type: matching palette, font pairing, UX rules and chart types. Adjust the chosen direction only where the data shows a real problem (contrast, legibility, convention).

## 3. Words: taste-copywriting
Load `taste-copywriting`. Write all copy: a hero readable in 3 seconds, buttons naming action + object, errors with the smallest fix, empty states that invite the next step. Match the reader's language.

## 4. Build: impeccable
Load `impeccable` and read its craft floor before writing UI. Build at desktop 1440 px and phone 390 px in the requested output. Then run impeccable's critique, polish and audit passes: contrast, spacing rhythm, focus states, responsive layout, and real states (empty, loading, error).

## 5. Platform check: apple-design
Load `apple-design` and review the build through its five lenses (accessibility, conventions, craft, interaction, writing). Use native iOS/macOS style only when it fits the product. Fix every Critical and High finding.

## 6. Extras, only where they help
- `21st-ui`: ready-made components (pricing tables, navbars, forms) or brand logos as SVG.
- `design-taste-frontend` (Taste Skill): layout suggestions and browser checks for full marketing websites.
- Any charting / dataviz skill you have: read it before the first chart.

## 7. Look before showing
Render every page at 1440 and 390 px (browser screenshot, Playwright, or your environment's preview), look at the screenshots yourself and fix what is off in one pass. **STOP and show the user** with a short note on what was built and what was assumed.

## 8. Hand-off (optional)
If the user builds with an AI app builder, turn the approved design into step-by-step prompts: exact tokens, layout, behaviour, and a "Check when done" list per step. Send one step at a time and check the result before the next.

## Rules
- No AI slop: no gradient washes, identical icon-card grids, eyebrow labels, left-border cards, emoji icons, pulsing gimmicks, fake numbers, or the navy-sidebar + teal + soft-shadow card kit.
- Spend boldness in one place; keep everything else quiet.
- Colour carries meaning, not decoration. Text contrast at least 4.5:1, touch targets at least 44 px.
- Keep replies short; put rationale in the reply, not in the design.
