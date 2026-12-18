# Bannu's frontend

One agent skill that runs the best open design skills **in order**, so your AI builds a distinctive, finished frontend instead of generic AI-looking UI.

Say **"use Bannu's frontend skill"** with your brief, and the agent will:

| Step | Skill | What happens |
|---|---|---|
| 1 | [frontend-design](https://github.com/anthropics/skills) (Anthropic) | Proposes 2 distinct visual directions. **You pick one.** |
| 2 | [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Backs it with a real palette, font pairing and UX rules |
| 3 | [taste-copywriting](https://github.com/Leonxlnx/taste-skill) | Writes plain, clear copy: headlines, buttons, errors |
| 4 | [impeccable](https://github.com/pbakaus/impeccable) | Builds desktop + phone, then critiques, polishes and audits |
| 5 | [apple-design](https://github.com/dickwu/apple-design-skill) | Reviews it against Apple's design principles |
| 6 | [design-taste-frontend](https://github.com/Leonxlnx/taste-skill), [21st-ui](https://github.com/21st-dev/magic-mcp) | Extra layouts and ready components, only where they help |
| 7 | — | Screenshots the result, fixes what's off. **You approve.** |
| 8 | — | Optional: step-by-step prompts for an AI app builder |

## Install (everything at once)

Needs [Node.js 18+](https://nodejs.org). Works with Claude Code, Cursor, Codex and other agents that read `SKILL.md`.

**Windows (PowerShell)**
```powershell
git clone https://github.com/Ahmad3752/Ahmad-s-frontend.git
cd Ahmad-s-frontend
.\install.ps1 -Global
```
If PowerShell blocks the script, run `powershell -ExecutionPolicy Bypass -File .\install.ps1 -Global` once.

**macOS / Linux**
```sh
git clone https://github.com/Ahmad3752/Ahmad-s-frontend.git
cd Ahmad-s-frontend
bash install.sh -g
```

Leave out `-Global` / `-g` to install into the current project only. Add `-NoExtras` (Windows) or `WITH_EXTRAS=0` (macOS/Linux) to skip Taste Skill and 21st-ui.

**Only this skill:** `npx skills add https://github.com/Ahmad3752/Ahmad-s-frontend --skill bannus-frontend`

**Claude.ai:** download `skills/bannus-frontend` as a zip and upload it under Settings → Capabilities → Skills. Add the companion skills the same way if your plan allows it.

## Use it

```
Use Bannu's frontend skill.
Product: <one line>. Audience: <who>. Main action: <sign up / book / buy>.
Pages: <landing + pricing + sign-in>. Facts: <prices, features, links>.
Vibe: <2-3 sites or words>. Avoid: <what you hate>. Output: <HTML / React / mockup>.
```

Tips: real facts beat adjectives; say what you dislike; keep the two approval stops.

## What gets installed

The installer pulls each skill from its original author's repository using the open [skills CLI](https://github.com/vercel-labs/skills). Those skills keep their own licences and may run their own scripts; read them before installing. This repository only contains the `bannus-frontend` orchestration skill and the install scripts.

## License

MIT for the files in this repository. Companion skills are licensed by their authors.
