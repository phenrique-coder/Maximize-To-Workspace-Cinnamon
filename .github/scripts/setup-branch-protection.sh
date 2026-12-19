#!/usr/bin/env bash
set -euo pipefail

# Applies a strict GitHub Repository Ruleset on the `main` branch.
# Usage:
#   ./.github/scripts/setup-branch-protection.sh [owner/repo]

REPO="${1:-phenrique-coder/Maximize-To-Workspace-Cinnamon}"

if ! command -v gh >/dev/null 2>&1; then
    echo "Error: GitHub CLI (gh) is required. Install it and run 'gh auth login'."
    exit 1
fi

echo "Applying strict branch protection ruleset to ${REPO} (main)..."

gh api \
    --method POST \
    -H "Accept: application/vnd.github+json" \
    "/repos/${REPO}/rulesets" \
    --input - <<'EOF'
{
  "name": "Protect main branch",
  "target": "branch",
  "enforcement": "active",
  "conditions": {
    "ref_name": {
      "include": ["refs/heads/main"],
      "exclude": []
    }
  },
  "bypass_actors": [
    {
      "actor_id": 5,
      "actor_type": "RepositoryRole",
      "bypass_mode": "pull_request"
    }
  ],
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": true,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "validate" }
        ]
      }
    }
  ]
}
EOF

echo "Done! Branch 'main' on ${REPO} is now strictly protected."
