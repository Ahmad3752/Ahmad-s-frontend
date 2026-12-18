#!/usr/bin/env bash
# Installs Bannu's frontend skill and every skill it uses.
# Usage: bash install.sh          (installs into this project)
#        bash install.sh -g       (installs for your user, all projects)
# Needs Node.js 18+ (for npx). Uses the open "skills" CLI: https://github.com/vercel-labs/skills
set -euo pipefail

SCOPE=("$@")

if ! command -v npx >/dev/null 2>&1; then
  echo "npx not found. Install Node.js 18+ from https://nodejs.org and run this again." >&2
  exit 1
fi

add() { # repo skill
  echo ""
  echo "==> $2  (from $1)"
  if ! npx -y skills@latest add "https://github.com/$1" --skill "$2" -y "${SCOPE[@]}"; then
    echo "    !! could not install $2 - skipping (you can retry later)" >&2
  fi
}

add Ahmad3752/Ahmad-s-frontend          bannus-frontend
add anthropics/skills                  frontend-design
add nextlevelbuilder/ui-ux-pro-max-skill ui-ux-pro-max
add Leonxlnx/taste-skill               taste-copywriting
add pbakaus/impeccable                 impeccable
add dickwu/apple-design-skill          apple-design

if [[ "${WITH_EXTRAS:-1}" == "1" ]]; then
  add Leonxlnx/taste-skill             design-taste-frontend
  add 21st-dev/magic-mcp               21st-ui
fi

echo ""
echo "Done. Restart your agent, then say: use Bannu's frontend skill"
