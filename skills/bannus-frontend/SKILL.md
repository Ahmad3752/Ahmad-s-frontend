---
name: bannus-frontend
description: Use when the user says "use Bannu's frontend skill" (or bannu frontend), or asks for a distinctive website, landing page, app screen or UI redesign that must not look AI-generated. Chains frontend-design, ui-ux-pro-max, taste-copywriting, impeccable, apple-design and helpers in a fixed order with two approval stops.
---

# Bannu's frontend

One workflow that runs the best open design skills in order, to produce a distinctive, finished frontend with real motion instead of generic AI-looking UI.

## Before you start: check the companion skills
This skill orchestrates other skills. If one of these is not installed, tell the user to run the installer from this skill's repository (`install.sh` on macOS/Linux, `install.ps1` on Windows) and continue with the ones you have:
`frontend-design`, `ui-ux-pro-max`, `taste-copywriting`, `impeccable`, `apple-design`, optional `design-taste-frontend` and `21st-ui`.
Say in one line which ones you used and which were missing, so the user knows what ran.

## 0. Collect the brief
Get these from the message or the conversation; ask ONE short question only for what is missing and essential:
- Product (one line), audience, the one action visitors should take
- Pages or screens needed
- Real facts to include (prices, features, links, names). Never invent stats or claims: use [PLACEHOLDER] for missing facts
- Vibe or reference sites, and things to avoid
- Output: static HTML/CSS, React, or a design mockup only
If a live site or app exists, open it first: list what is broken or generic, and copy its REAL content and data (one real record, one real report) to design with. Real data beats lorem ipsum and exposes layout problems early.

## 1. Direction: frontend-design
Load `frontend-design`. Root each direction in a real object or ritual from the product's world (a receipt printer for an itemized audit, a sea chart for "being found"), not in the category's usual look. For each: 4-6 named hex colours with roles, fonts and their roles, a layout sketch (ASCII), the ONE memorable element, and the ONE signature motion. Critique each against generic AI defaults and revise.
- Default: propose 2 directions in words and **STOP and let the user pick**.
- If the user asks to see options, "crazy" UI, or several directions to choose from: build 2-3 directions as **working, clickable prototypes** (same real data in each, the main flow working end to end, the signature motion in place) and **STOP and let the user pick**.
If they are away, pick the stronger one and say why.

## 2. Back it with data: ui-ux-pro-max
Load `ui-ux-pro-max`. Search it for the product type: matching palette, font pairing, UX rules and chart types. Adjust the chosen direction only where the data shows a real problem (contrast, legibility, convention).

## 3. Words: taste-copywriting
Load `taste-copywriting`. Write all copy: a hero readable in 3 seconds, buttons naming action + object ("Print audit", not "Submit"), errors with the smallest fix, empty states that invite the next step. Keep one name per action through the whole flow. Match the reader's language.

## 4. Build: impeccable
Load `impeccable` and read its craft floor before writing UI. Build at desktop 1440 px and phone 390 px in the requested output. Then run impeccable's critique, polish and audit passes: contrast, spacing rhythm, focus states, responsive layout, and real states (empty, loading, error).
If impeccable's helper script won't run (permission denied, no shell), don't stop: read its `reference/new-work.md`, `reference/craft-floor.md` and `reference/animate.md` directly and follow them, and do the screenshot checks yourself (step 7).

## 5. Slop sweep
Go through the build and replace anything that reads as a template, using the chosen world's own materials:
- Big number + small label "hero metric" cards → an element from the world (a stamp, a gauge, a dial).
- Green / amber / red traffic-light status → the palette's own inks, plus a shape or icon so status never depends on colour alone.
- Identical rounded cards with soft shadows, eyebrow labels, 01/02/03 numbering, gradient text, glass, emoji or text glyphs as icons, monospace used as a "techy" costume.
- Fonts from the overused list (Inter as display, Space Grotesk, DM Sans, Syne, Fraunces, Playfair...) unless the brief asks for them.
Say in the reply what you replaced.

## 6. Motion pass
Load impeccable's `animate` reference (and `design-taste-frontend` if installed). Motion must explain the product, not decorate it:
- **One authored focal sequence** tied to the product's main action (e.g. a receipt printing line by line, then stamps landing). Tie it to real progress; never show fake percentages.
- **State feedback**: button press, disabled/working labels ("Printing…"), small live details (a display that mirrors what the user types).
- **Scroll-in once**: items that enter the screen animate one time with IntersectionObserver; stagger lists by 30-140 ms; bars fill from 0.
- **Smooth open/close** for accordions and details (`interpolate-size: allow-keywords` + height transition).
- **Hover moves a child, never the hovered box itself** (no flicker at the edges).
- Exponential ease-out (`cubic-bezier(.16,1,.3,1)`) for arrivals; exits faster than entrances; 100-150 ms feedback, 300-500 ms layout, 500-800 ms for the focal moment.
- Content is visible by default; animations only play over it. Under `prefers-reduced-motion`, show the final state at once.

## 7. Platform check: apple-design
Load `apple-design` and review the build through its five lenses (accessibility, conventions, craft, interaction, writing). Use native iOS/macOS style only when it fits the product. Fix every Critical and High finding.

## 8. Extras, only where they help
- `21st-ui`: ready-made components (pricing tables, navbars, forms) or brand logos as SVG.
- `design-taste-frontend` (Taste Skill): layout suggestions and browser checks for full marketing websites.
- Any charting / dataviz skill you have: read it before the first chart.

## 9. Look before showing
Render every page at 1440 and 390 px (browser screenshot, Playwright, or your environment's preview). Then drive the main flow: click the main button, screenshot mid-animation and at rest. Look at every screenshot yourself and check fonts loaded, nothing overlaps or clips, numbers and counters settle on the right values, and there are no console errors. Fix what is off in one pass. **STOP and show the user** with a short note on what was built, what was assumed, and which skills ran.

## 10. Hand-off to an AI app builder (optional)
AI app builders usually can't open your mockup links or zip files, so the prompt itself must carry the design:
- Exact colour tokens, fonts, sizes, and copy.
- Component specs with the tricky CSS pasted in (SVG filters, masks, notches, keyframes) and every motion with its trigger, duration and easing.
- What must NOT change (data, scoring, auth, limits) and a numbered "Check when done" list.
- "Your own tests must not use real users' quotas or data."
Send one step at a time. After each, open the result and check the usual translation bugs: button text the same colour as its background, tight letter-spacing or line-height on big display numbers, decorative lines (dot leaders, dividers) floating out of place, "busy" states (LEDs, spinners) showing while idle. Send one short fixes prompt with exact values before the next step.
If the UI shows scores or numbers, check a few against their source before calling it done.

## Rules
- No AI slop: no gradient washes, identical icon-card grids, eyebrow labels, left-border cards, emoji icons, pulsing gimmicks, fake numbers, or the navy-sidebar + teal + soft-shadow card kit.
- Spend boldness in one place; keep everything else quiet.
- Colour carries meaning, not decoration. Text contrast at least 4.5:1, touch targets at least 44 px.
- Keep replies short; put rationale in the reply, not in the design.
