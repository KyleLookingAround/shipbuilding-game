#!/bin/bash
# Collects how many ships each point in the game launches, live and new, for a commit with [pace] in its message. bash test/pace.sh
R=repos/$(git remote get-url origin | sed -E 's#(\.git)?$##; s#.*[:/]([^/]+/[^/]+)$#\1#'); H=${1:-$(git rev-parse HEAD)}
id=$(gh api "$R/actions/runs?head_sha=$H&per_page=10" --jq '[.workflow_runs[]|select(.name=="checks")][0].id')
for j in $(gh api "$R/actions/runs/$id/jobs?per_page=100" --jq '.jobs[]|select(.name|startswith("pace"))|.id'); do gh api "$R/actions/jobs/$j/logs" 2>/dev/null | cut -c30- | grep -E "^(new|live) +(min|age)"; done | awk '{v[$2, $1] = $3; t[$2, $1] = $8; k[$2] = 1} END {for (p in k) printf "%-6s live %5.1f (%s)   new %5.1f (%s)\n", p, v[p, "live"], t[p, "live"], v[p, "new"], t[p, "new"]}' | sort -V
