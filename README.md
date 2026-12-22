# Ahmad's Frontend

A frontend harness for websites. Describe what you want in plain words, and one lead skill runs the important frontend skills as a team, keeps them on one plan, and checks the result in a real browser before you get it. You don't need to know design or code.

## Four jobs

| Say something like | What happens |
|---|---|
| "Use Ahmad's frontend skill and **make** a website for my bakery." | Asks once, then designs, writes, builds, animates, checks and delivers |
| "**Redesign** my website." | Keeps your facts, pages and links, and gives them a better look |
| "**Review** my website." | Tells you what matters most, worst first. Changes nothing |
| "The menu button is broken, **fix** it." | Repairs that one thing and leaves the rest alone |

It helps to have your phone number, address, opening hours, prices and a few photos ready. Skip anything you don't have, and the site will show a marked space for it.

Want to choose between designs? Add "show me options".

You can also choose how much animation you want: **a little**, **medium** or **maximum**.

Want a cartoon that sits in the corner and talks when tapped? Ask for a **cat**, a **chai cup**, a **parrot**, a **robot**, or **your own product with a face**. You can also describe your own character. Visitors can hide it.

## What the harness does

1. **Picks the skills.** It loads only the ones your site needs, to save your Claude usage, and settles it when two of them disagree.
2. **Keeps one plan.** The facts you gave, the colours, fonts and decisions live in one notes file, so every skill follows them and a new chat can carry on. The notes stay out of the folder that goes online.
3. **Checks the result.** A script opens every page at phone and desktop size, scrolls it, presses every button, tries every link, and compares prices, phone numbers and hours with what you gave. The site isn't finished until this passes, or you are told plainly what is still wrong.

## Add it to Claude

You need a paid Claude plan (Pro, Max, Team or Enterprise).

1. Open **Plugins** in Claude, from the sidebar or under **Customize**.
2. Choose **Add**, then **Add marketplace**, and paste this link:

   ```
   https://github.com/Ahmad3752/Ahmad-s-frontend
   ```
3. Add **Ahmad's Frontend** from the list, then start a new chat.

**In Claude Code**, run these two commands instead:

```
/plugin marketplace add Ahmad3752/Ahmad-s-frontend
/plugin install ahmads-frontend@ahmads-frontend
```

**If you added an earlier version**, remove it first, then add this one.

## What's inside

| Job | Skills |
|---|---|
| Lead | `ahmads-frontend` |
| Look | `frontend-design`, `design-taste-frontend`, `ui-ux-pro-max` |
| Words | `taste-copywriting` |
| Build and polish | `impeccable` |
| Animation | eight `gsap-*` skills |

You can also call any of them directly.

## What it runs and sends

- The plugin has no accounts, no tracking of its own and no background hooks.
- The checker needs Node 22 or newer and Chrome, Edge or Chromium. Without them the site is still built, and you are told it wasn't fully checked.
- The checker runs on your own files. It blocks anything a button tries to send, and it visits the links on your page once to see that they exist.
- Some helpers include small scripts that run where Claude is working. `impeccable` downloads its checking program from its author's GitHub the first time it is used, and may contact its author's site to look for updates.
- Finished sites may load fonts and the GSAP animation library from public servers.

## For developers

Run the checker yourself, or its tests:

```
node skills/ahmads-frontend/scripts/check.mjs path/to/site
node --test tests/
```

## Licence

The lead skill is MIT. The other skills belong to their authors and keep their own licences. See `CREDITS.md`, and `CHANGELOG.md` for what changed.
