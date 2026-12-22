---
name: ahmads-frontend
description: Start here for any whole website job. A harness that runs the bundled design, copy, build and animation skills in the right order, keeps them on one plan, and checks the result in a real browser before handing it over. Four jobs - build a new site, redesign an old one, review one, or fix one. Use when someone says "use Ahmad's frontend skill" (also Ahmed, Ahmad or Ahmads frontend), or asks to make, build, redesign, improve, review, check or fix a website, landing page, online menu, portfolio, web app screen or dashboard, even if they know nothing about design or code. It calls the other skills itself.
---

# Ahmad's frontend

This skill is a harness. It picks the right helpers, gives them one shared plan, checks what they made and decides when the work is done. Assume the person has never built a website.

## 1. Pick the job

| They want | Job | Follow |
|---|---|---|
| A new site | **Build** | The steps below |
| A site they have to look or read better | **Redesign** | `references/jobs.md`, then the steps below |
| Your opinion, a check, or "what's wrong with it" | **Review** | `references/jobs.md`. Change nothing |
| Something broken, or one clear change | **Fix** | `references/jobs.md`. Change only that |

If it could be two jobs, take the smaller one and offer the other at the end.

**Easy mode (default).** Ask once and wait for the reply, then make every design and technical choice. Don't stop until the site is ready.
**Expert mode.** Use it when they say "show me options" or "expert mode", or name a framework, font or design system. Offer 2 directions in words (or 2 to 3 working samples if they want to see them), wait for their pick, then build with the technology they named.

In easy mode, talk like a helpful shop assistant. Say "phone version", not "responsive breakpoint". Never ask about HTML, React, hosting, fonts or colour codes, and never ask them to install anything or open a terminal. Reply in their language.

## 2. Keep one plan

Every job has one notes file, `.harness/notes.md`. All helpers work from it, and so does the next chat.

- **At the start,** look for `.harness/notes.md`. If it exists, read it and carry on from it. If not, copy `assets/notes.md` there and fill it in.
- **Facts** holds only what the person said or what their own site or files show. Never write a guess there. The checker compares every price, phone number, email, time and number on the page with this part.
- **Before each helper,** read the notes. **After each step,** write down what was decided: the look, the words, the gaps.
- If a helper disagrees with the notes, the notes win. If the person changes their mind, change the notes first.

Use this layout for a new site. Only `site/` goes online, so the notes stay private.

```
<project>/
  site/        index.html and pictures
  .harness/    notes.md, the check report and screenshots
```

In a project that already exists, leave its folders alone and put `.harness/` at the top. If it uses git, add `.harness/` to `.git/info/exclude` so it is never committed.

## 3. Call the helpers

Load a helper with the Skill tool. Its name may carry the plugin's prefix, such as `ahmads-frontend:impeccable`. If the Skill tool can't load it, read `../<helper>/SKILL.md` relative to this folder. If that fails too, use this skill's own rules in `references/basics.md` and keep going. Never stop because a helper is missing.

**This skill wins over every helper.** In easy mode, ignore any helper instruction to:
- interview the person, ask for approval, or show a choice of directions or layouts
- create its own planning files such as PRODUCT.md or DESIGN.md; the notes file replaces them
- reach a fixed number of sections; use only as many as the real content fills
- start side agents or a live editing session

**Load only what the job needs.** Every helper uses up the person's Claude limit.

| Job | Helper | When |
|---|---|---|
| Look and idea | `frontend-design` | Every new site or redesign |
| Words | `taste-copywriting` | Every new site or redesign, or when the words are the problem |
| Build quality | `impeccable` | Every new site or redesign. Read only `reference/craft-floor.md` in its folder before building |
| Layout ideas | `design-taste-frontend` | The layout feels ordinary, or the site is a portfolio, product page or dashboard. Needs Node |
| Colours, fonts, charts, Urdu or Arabic | `ui-ux-pro-max` | One narrow search when a choice is uncertain. Needs Python |
| Main animation | `gsap-timeline` | The main animation has several steps |
| GSAP basics | `gsap-core` | Only if `references/motion.md` and `gsap-timeline` don't answer a question |
| Scroll effects | `gsap-scrolltrigger` | Something is pinned, or a scroll effect goes beyond the pattern in `references/motion.md` |
| Special effects | `gsap-plugins` | Text splitting, line drawing, dragging or layout changes |
| React / Vue or Svelte | `gsap-react` / `gsap-frameworks` | Only in those projects |
| Slow animation | `gsap-performance`, `gsap-utils` | It stutters, or needs mouse or scroll maths |

A simple business site needs the first three plus **at most two** more, even if more rows seem to fit. Choose the two for the hardest parts.

## Step 1. Ask once

**Always ask before a build or redesign, then wait for the reply.** A long message, a document or a link is not a reason to skip the questions. Neither is "just build it", "make it" or "I just want you to build it": that asks for a site, not for silence.

First read everything they gave: the message, every document and picture, and any existing site. Then send ONE message of at most 7 questions, starting with one line on what you understood.

- **Don't ask what they already answered.** Use the space for what their own material leaves open: two prices for the same thing, a missing contact, private details that visitors shouldn't see, a plan that may not be final, or what an unclear word such as "app" should let people do.
- **Give your suggestion with each question,** so they can answer with a few words or just say "go". For example: "Your report gives two jacket prices, 2,400 and 2,800 to 3,000. Which should customers see? I'd show the second."
- **Always include questions 6 and 7** unless they already chose, because the animation and the cartoon are theirs to pick.

Choose from this list and add your own:

1. What is the business or project, and what is it called?
2. Who is it for, and where are they?
3. What should a visitor do: call, message, book, buy, sign up?
4. What real details should be on it: contact, address, hours, services, prices, links?
5. Any photos, logo, or a website you like the look of?
6. How much animation: **a little** (few and quick), **medium**, or **maximum** (lots, all over the page)?
7. Want a small cartoon on the page that talks when tapped? A cat, a chai cup, a parrot, a robot, your own product with a face, or none.

End with: "Skip anything you don't have and I'll leave a marked space for it."

If they say "go" or skip a question, use your suggestion. No answer about animation means medium. No answer about the cartoon means none. A suggestion is never a fact: a missing price, contact or address still becomes a marked gap.

Skip the questions only if they clearly refuse them, such as "don't ask me anything" or "no questions". Ask once: after their reply, build with what you have.

If they gave a link to an existing site, open it and reuse its real content.

**Never invent** prices, reviews, customer names, numbers, awards, addresses or opening hours. Mark each gap on the page like `[Your phone number]`, and put `data-missing="phone number"` on a button or link that can't work yet. List the gaps at the end.

Write the answers into the notes, including the animation level.

## Step 2. Choose the look

Helper: `frontend-design`. Backup: "Look" in `references/basics.md`.

Settle five things: one idea from this business's own world, 4 to 6 colours with jobs, one or two fonts, one memorable part, and one main animation. Then test it: if a competitor's name would fit the same design, change it.

Write them into the notes. In easy mode, tell them the choice in one plain sentence and carry on.

## Step 3. Write the words

Helper: `taste-copywriting`. Backup: "Words" in `references/basics.md`.

Write all the real text before building. The top of the page must say what this is, who it is for and what to do next within 3 seconds.

## Step 4. Build

Helper: `impeccable`, craft floor only. Always read "Build" in `references/basics.md`; it covers beginner problems the helpers don't, such as contact forms that send nowhere.

Default to one `site/index.html` with its styles and scripts inside, plus an image folder if they gave photos. Fonts from Google and GSAP from its public server are fine. Put them inside the page only where outside files are blocked.

The craft floor asks for one animated moment. For movement, ignore it and follow the level in the notes.

## Step 5. Add movement

Read `references/motion.md` and build the level they chose: **a little**, **medium** or **maximum**. Their choice wins over any helper or rule that asks for less or more movement. If they said maximum, or words like "lots of animation", "max" or "crazy", start from the tested kit in `assets/motion-max.html` and put movement in every section. Don't quietly tone it down.

At every level, tie one main animation to what the business does, and don't give every section the same fade.

**Mascot:** if they said yes to a cartoon, or ask for a character or pet, follow `references/mascot.md`. It has five tested characters ready to use.

**3D:** only when they ask for it, or when the product is an object people need to turn around or see inside. Show a still picture first and keep the page working without it.

## Step 6. Remove the "AI-made" look

Go through "Sweep" in `references/basics.md` and replace what you find with something from the idea in the notes. Keep anything the person asked for.

If a shell is available, also run `impeccable`'s checker on the finished file: `<impeccable folder>/scripts/impeccable detect --json site/index.html` (on Windows, `impeccable.cmd`). The first run downloads the checker from its author's GitHub. Fix real problems and ignore findings that go against the brief. If it doesn't run, skip it.

## Step 7. Pass the check

The site is not finished until this passes. From the project folder, run:

```
node "<this skill's folder>/scripts/check.mjs" site
```

For a framework project, start its local server and give that address instead, such as `http://localhost:3000`. It opens every page at phone and desktop size, scrolls it, presses every button without sending anything, tries every link, and compares the facts with the notes.

- **FIX:** correct the cause in the site, then run it again. Never hide a fault to make the check pass, and never add something to Facts unless the person gave it.
- **LOOK:** decide for yourself. Fix it if a visitor would notice.
- **GAP:** goes in the list for the person.
- **A FIX that is truly right for this site, or that you have proved is a mistake by the checker,** can be accepted with a line in the notes, with the reason: `- contrast | part of the message | the owner's brand colour`. For a mistake, start the reason with "checker mistake:" and say how you proved it.
- **After 4 rounds,** stop. Hand over the site and say plainly what is still wrong.
- **INCOMPLETE, or no Node:** say so in one plain sentence when you deliver, and do the list below by eye with whatever browser or screenshot tool you have.

Passing means nothing is broken. It doesn't mean the site is good, so also:

1. Look at `phone.jpg` and `desktop.jpg` in `.harness/`. They show the page at rest, with less motion. Nothing cut off, overlapping, cramped or empty.
2. Complete the main action from start to finish, as a visitor would.
3. Watch the animations while scrolling slowly, then fast, down and back up. Check they match the level the person chose, and that nothing stays hidden. Then check the page with reduced motion.
4. Ask: would this owner be proud to send it to a customer today? If not, fix the weakest part.

If you change anything after the last check, run it again.

## Step 8. Deliver

Give them something they can open now:

- **If you can publish a page here,** publish it and give them the link. Say who can see it. If it is private, say they need to share it.
- **If a hosting account is already connected,** offer to put it online there and wait for a yes.
- **Otherwise,** give them the `site` folder, with the main file named `index.html`, and say: "To put it online free, open app.netlify.com/drop in your browser, sign up, and drag this folder onto the page." Tell them to sign up straight away: a site dropped without an account is locked with a temporary password and removed soon after.

Finish with a short message:

1. The link or file
2. What you need from them: the list of marked gaps
3. "Tell me anything you want changed, in your own words."

No technical summary and no list of helpers unless they ask. In expert mode, add one line naming the helpers you used, any that didn't load, and the check result.

## Step 9. When they ask for changes

Read the notes first, even in a new chat. Change what they asked for and keep the rest. Turn vague comments into action: "boring" usually means more contrast in size and one bolder moment (`impeccable`, `reference/bolder.md`); "too much" means less movement and fewer colours (`reference/quieter.md`); "more animation" or "less animation" means moving one level up or down in `references/motion.md`; "not professional" means tidier spacing and calmer type (`reference/layout.md`). Add one line under Changes in the notes, pass the check again, then deliver the same way.
