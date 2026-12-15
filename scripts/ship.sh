#!/bin/sh
# Publishes the checked-out branch: master goes to production, staging to the staging site.
# Any other branch is for development: test it locally with `npm test` and `npm start`.
# Usage: npm run ship            (or: sh scripts/ship.sh staging, to make sure of the branch)
set -e
cd "$(dirname "$0")/.."

branch=$(git rev-parse --abbrev-ref HEAD)
if [ -n "$1" ] && [ "$1" != "$branch" ]; then
  echo "You are on '$branch', not '$1'. Switch first: git switch $1"; exit 1
fi
case "$branch" in
  master)  env=production; site=nopeless ;;
  staging) env=staging; site=nopeless-staging ;;
  *) echo "'$branch' is a development branch. Test it here with: npm test && npm start"
     echo "To publish it, merge it into staging (then master) and run this again from there."; exit 1 ;;
esac

major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
if [ "$major" -lt 20 ]; then
  echo "Wrangler needs Node 20 or newer, and this is $(node -v 2>/dev/null || echo 'no Node')."
  echo 'Run first: export PATH=$HOME/.nvm/versions/node/v22.24.0/bin:$PATH'; exit 1
fi

# Publish only what is saved and on GitHub, so every version can be found again.
if [ -n "$(git status --porcelain)" ]; then
  echo "There are unsaved changes. Commit or stash them first:"; git status --short; exit 1
fi
git fetch -q origin "$branch"
if [ "$(git rev-parse HEAD)" != "$(git rev-parse "origin/$branch")" ]; then
  echo "'$branch' here and on GitHub are different. Run 'git pull' or 'git push' first."; exit 1
fi

echo "== Testing"
npm test --silent

if [ "$env" = production ]; then
  printf "Publish %s (%s) to PRODUCTION? Type yes: " "$(git log -1 --format='%h %s')" "$branch"
  read -r answer < /dev/tty
  [ "$answer" = yes ] || { echo "Nothing was published."; exit 1; }
  echo "== Backing up the production database"
  mkdir -p backups
  npx wrangler d1 export nopeless --remote --env="" --output "backups/nopeless-$(date +%Y%m%d-%H%M%S).sql"
  echo "== Updating the tables"
  npx wrangler d1 migrations apply nopeless --remote --env=""
  echo "== Publishing"
  npx wrangler deploy --env=""
  # Mark this version, so it can be found and compared later.
  if ! git describe --exact-match --tags HEAD >/dev/null 2>&1; then
    tag=$(sh scripts/next-tag.sh)
    git tag "$tag" && git push -q origin "$tag" && echo "Tagged $tag"
  fi
else
  echo "== Updating the tables"
  npx wrangler d1 migrations apply "$site" --remote --env staging
  echo "== Publishing"
  npx wrangler deploy --env staging
fi
echo "Done: $branch is live on $env."
