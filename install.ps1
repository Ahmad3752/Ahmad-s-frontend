# Installs Bannu's frontend skill and every skill it uses (Windows PowerShell).
# Usage:  .\install.ps1            (installs into this project)
#         .\install.ps1 -Global    (installs for your user, all projects)
#         .\install.ps1 -NoExtras  (skip Taste Skill and 21st-ui)
# Needs Node.js 18+ (for npx). Uses the open "skills" CLI: https://github.com/vercel-labs/skills
param([switch]$Global, [switch]$NoExtras)

if (-not (Get-Command npx -ErrorAction SilentlyContinue)) {
  Write-Error "npx not found. Install Node.js 18+ from https://nodejs.org and run this again."
  exit 1
}

$scope = @()
if ($Global) { $scope += "-g" }

function Add-Skill($repo, $skill) {
  Write-Host ""
  Write-Host "==> $skill  (from $repo)"
  & npx -y skills@latest add "https://github.com/$repo" --skill $skill -y @scope
  if ($LASTEXITCODE -ne 0) { Write-Warning "could not install $skill - skipping (you can retry later)" }
}

Add-Skill "Ahmad3752/Ahmad-s-frontend"            "bannus-frontend"
Add-Skill "anthropics/skills"                    "frontend-design"
Add-Skill "nextlevelbuilder/ui-ux-pro-max-skill" "ui-ux-pro-max"
Add-Skill "Leonxlnx/taste-skill"                 "taste-copywriting"
Add-Skill "pbakaus/impeccable"                   "impeccable"
Add-Skill "dickwu/apple-design-skill"            "apple-design"

if (-not $NoExtras) {
  Add-Skill "Leonxlnx/taste-skill"               "design-taste-frontend"
  Add-Skill "21st-dev/magic-mcp"                 "21st-ui"
}

Write-Host ""
Write-Host "Done. Restart your agent, then say: use Bannu's frontend skill"
