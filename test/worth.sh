#!/bin/bash
# Collects what GitHub measured for a commit with [worth] in its message, best first. bash test/worth.sh
R=repos/$(git remote get-url origin | sed -E 's#(\.git)?$##; s#.*[:/]([^/]+/[^/]+)$#\1#'); H=${1:-$(git rev-parse HEAD)}
id=$(gh api "$R/actions/runs?head_sha=$H&per_page=10" --jq '[.workflow_runs[]|select(.name=="checks")][0].id')
for j in $(gh api "$R/actions/runs/$id/jobs?per_page=100" --jq '.jobs[]|select(.name|startswith("worth"))|.id'); do gh api "$R/actions/jobs/$j/logs" 2>/dev/null | cut -c30- | grep -E "^(card|place|tool|hand|nothing|WRONG)"; done | sort -u | sort -k2,2n -k4,4nr
