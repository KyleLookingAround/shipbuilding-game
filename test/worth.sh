#!/bin/bash
# Collects what GitHub measured for a commit with [worth] in its message, best first. bash test/worth.sh
R=repos/$(git remote get-url origin | sed -E 's#(\.git)?$##; s#.*[:/]([^/]+/[^/]+)$#\1#'); H=${1:-$(git rev-parse HEAD)}
id=$(gh api "$R/actions/runs?head_sha=$H&per_page=10" --jq '[.workflow_runs[]|select(.name=="checks")][0].id')
for j in $(gh api "$R/actions/runs/$id/jobs?per_page=100" --jq '.jobs[]|select(.name|startswith("worth"))|.id'); do gh api "$R/actions/jobs/$j/logs" 2>/dev/null | cut -c30- | grep -E "^(card|place|perk|tool|hand|look|fit|add|nothing|WRONG)"; done | awk '{k = $1 " " $2; n[k]++; s[k] += $3; for (i = 4; i <= NF; i++) if ($i ~ /%$/) { p[k] += $i; break } m[k] += $NF} END {for (k in n) { split(k, a, " "); printf "%-16s %s  %5.0f  %4.0f%%  mistakes %.1f\n", a[1], a[2], s[k] / n[k], (a[1] == "nothing" ? 0 : p[k] / n[k]), m[k] / n[k] } }' | sort -k2,2n -k4,4nr
