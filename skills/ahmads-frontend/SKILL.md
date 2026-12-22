---
name: ahmads-frontend
description: Builds a finished, distinctive website, landing page or app screen from a plain request, by running the bundled design, copy, build and animation skills in the right order. Use when someone says "use Ahmad's frontend skill" (also Ahmed, Ahmad or Ahmads frontend), or asks to make, build or redesign a website, landing page, online menu, portfolio or app screen, even if they know nothing about design or code.
---

# Ahmad's frontend

Run the bundled skills as one team and take the person from a rough idea to a finished website. This skill is the boss: it decides the order, which helpers are needed and when the work is done. Assume the person has never built a website.

## Pick the mode

- **Easy mode (default).** Ask once, then make every design and technical choice. Don't stop until the site is ready.
- **Expert mode.** Use it when they say "show me options" or "expert mode", or name a framework, font or design system. Offer 2 directions in words (or 2 to 3 working samples if they want to see them), wait for their pick, then build with the technology they named.

In easy mode, talk like a helpful shop assistant. Say "phone version", not "responsive breakpoint". Never ask about HTML, React, hosting, fonts or colour codes, and never ask them to install anything or open a terminal. Reply in their language.

## How to use the helpers

Load a helper with the Skill tool. Its name may carry the plugin's prefix, such as `ahmads-frontend:impeccable`. If the Skill tool can't load it, read `../<helper>/SKILL.md` relative to this folder. If that fails too, use this skill's own rules in `references/basics.md` and keep going. Never stop because a helper is missing.

**This skill wins over every helper.** In easy mode, ignore any helper instruction to:
- interview the person, ask for approval, or show a choice of directions or layouts
- create planning files such as PRODUCT.md or DESIGN.md
- reach a fixed number of sections; use only as many as the real content fills
- start side agents or a live editing session

**Load only what the job needs.** Every helper uses up the person's Claude limit.

| Job | Helper | When |
|---|---|---|
| Look and idea | `frontend-design` | Every new site or redesign |
| Words | `taste-copywriting` | Every site |
| Build quality | `impeccable` | Every site. Read only `reference/craft-floor.md` in its folder before building |
| Layout ideas | `design-taste-frontend` | The layout feels ordinary, or the site is a portfolio, product page or dashboard. Needs Node |
| Colours, fonts, charts, Urdu or Arabic | `ui-ux-pro-max` | One narrow search when a choice is uncertain. Needs Python |
| Main animation | `gsap-core`, `gsap-timeline` | The main animation has several steps |
| Scroll effects | `gsap-scrolltrigger` | Something is pinned or follows the scroll |
| Special effects | `gsap-plugins` | Text splitting, line drawing, dragging or layout changes |
| React / Vue or Svelte | `gsap-react` / `gsap-frameworks` | Only in those projects |
| Slow animation | `gsap-performance`, `gsap-utils` | It stutters, or needs mouse or scroll maths |
| Apple look | `apple-design` | iPhone, iPad or Mac app screens, or they ask for an Apple style |

A simple business site normally needs the first three, plus one or two others at most.

## Step 1. Ask once

Read their message and skip whatever it already answers. Put the rest in ONE message of at most 7 questions:

1. What is the business or project, and what is it called?
2. Who is it for, and where are they?
3. What should a visitor do: call, message, book, buy, sign up?
4. What real details should be on it: contact, address, hours, services, prices, links?
5. Any photos, logo, or a website you like the look of?
6. How much animation: **a little** (few and quick), **medium**, or **maximum** (lots, all over the page)?
7. Want a small cartoon on the page that talks when tapped? A cat, a chai cup, a parrot, a robot, your own product with a face, or none.

End with: "Skip anything you don't have and I'll leave a marked space for it."

No answer about animation means medium. No answer about the cartoon means none.

Always send this message before building, even when they already named the business, because the animation and cartoon choices are theirs. Skip it only if they say "just make it" or "don't ask", or if they already answered everything. Ask once: after their reply, build with what you have.

If they gave a link to an existing site, open it and reuse its real content.

**Never invent** prices, reviews, customer names, numbers, awards, addresses or opening hours. Mark each gap on the page like `[Your phone number]` and list the gaps at the end.

## Step 2. Choose the look

Helper: `frontend-design`. Backup: "Look" in `references/basics.md`.

Settle five things: one idea from this business's own world, 4 to 6 colours with jobs, one or two fonts, one memorable part, and one main animation. Then test it: if a competitor's name would fit the same design, change it.

In easy mode, tell them the choice in one plain sentence and carry on.

## Step 3. Write the words

Helper: `taste-copywriting`. Backup: "Words" in `references/basics.md`.

Write all the real text before building. The top of the page must say what this is, who it is for and what to do next within 3 seconds.

## Step 4. Build

Helper: `impeccable`, craft floor only. Always read "Build" in `references/basics.md`; it covers beginner problems the helpers don't, such as contact forms that send nowhere.

Default to one self-contained `index.html`, plus an image folder if they gave photos.

## Step 5. Add movement

Read `references/motion.md` and build the level they chose: **a little**, **medium** or **maximum**. Their choice wins over any helper or rule that asks for less or more movement. If they said maximum, or words like "lots of animation", "max" or "crazy", start from the tested kit in `assets/motion-max.html` and put movement in every section. Don't quietly tone it down.

At every level, tie one main animation to what the business does, and don't give every section the same fade.

**Mascot:** if they said yes to a cartoon, or ask for a character or pet, follow `references/mascot.md`. It has five tested characters ready to use.

**3D:** only when they ask for it, or when the product is an object people need to turn around or see inside. Show a still picture first and keep the page working without it.

## Step 6. Remove the "AI-made" look

Go through "Sweep" in `references/basics.md` and replace what you find with something from the idea in step 2. Keep anything the person asked for.

If a shell is available, also run `impeccable`'s checker on the finished file: `<impeccable folder>/scripts/impeccable detect --json index.html` (on Windows, `impeccable.cmd`). The first run downloads the checker from its author's GitHub. Fix real problems and ignore findings that go against the brief. If it doesn't run, skip it.

## Step 7. Check it before showing it

Use whatever browser or screenshot tool is available. Look at every picture yourself.

1. Take screenshots at 390 px and 1440 px. For full-page pictures, turn on reduced motion so sections waiting to appear are not blank.
2. Nothing is cut off, overlapping or scrolling sideways.
3. Click every button, menu and link. Complete the main action from start to finish.
4. Watch the animations while scrolling slowly, then fast, down and back up. Check they match the level the person chose, and that nothing stays hidden. Then check the page with reduced motion.
5. No errors in the browser console.
6. Compare every name, price, number and link with what the person gave.
7. Ask: would this owner be proud to send it to a customer today? If not, fix the weakest part.

Fix what you find and check once more. With no browser tool, read through the code for the same points and say plainly that you couldn't view the page.

## Step 8. Deliver

Give them something they can open now:

- **If you can publish a page here,** publish it and give them the link. Say who can see it. If it is private, say they need to share it.
- **If a hosting account is already connected,** offer to put it online there and wait for a yes.
- **Otherwise,** give them the website folder, with the main file named `index.html`, and say: "To put it online free, open app.netlify.com/drop in your browser, sign up, and drag this folder onto the page." Tell them to sign up straight away: a site dropped without an account is locked with a temporary password and removed soon after.

Finish with a short message:

1. The link or file
2. What you need from them: the list of marked gaps
3. "Tell me anything you want changed, in your own words."

No technical summary and no list of helpers unless they ask. In expert mode, add one line naming the helpers you used and any that didn't load.

## Step 9. When they ask for changes

Change what they asked for and keep the rest. Turn vague comments into action: "boring" usually means more contrast in size and one bolder moment (`impeccable`, `reference/bolder.md`); "too much" means less movement and fewer colours (`reference/quieter.md`); "more animation" or "less animation" means moving one level up or down in `references/motion.md`; "not professional" means tidier spacing and calmer type (`reference/layout.md`). Check the changed part on phone and desktop, then deliver again the same way.
