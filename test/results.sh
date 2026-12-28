#!/bin/bash
# Waits for GitHub's checks of the commit you're on, then says how each went. bash test/results.sh
# Stops at the first failure and says why. ALL=1 waits for everything whatever happens
R=repos/$(git remote get-url origin | sed -E 's#(\.git)?$##; s#.*[:/]([^/]+/[^/]+)$#\1#'); H=$(git rev-parse HEAD)
why() { gh api "$R/actions/jobs/$1/logs" 2>/dev/null | cut -c30- | grep -E "WRONG|Error|STUCK|assert|errors \[|to look at|already declared|not defined" | head -8 | cut -c1-260 | sed 's/^/    /'; }
for i in $(seq 90); do
  read -r id st < <(gh api "$R/actions/runs?head_sha=$H&per_page=10" --jq '[.workflow_runs[]|select(.name=="checks")][0]|"\(.id) \(.status)"'); [ "$st" = completed ] && break
  # the first thing that fails is said straight away, while the rest carry on. Nothing's gained by waiting to hear it
  bad=$(gh api "$R/actions/runs/$id/jobs?per_page=50" --jq '.jobs[]|select(.conclusion=="failure")|"\(.id) \(.name)"' 2>/dev/null); if [ -n "$bad" ]; then echo "$bad" | while read -r j n; do echo "failure $n"; why "$j"; done; echo "stopped waiting: fix this first. bash test/results.sh again shows the rest"; [ -n "$ALL" ] || exit 1; fi; sleep 10
done
[ "$st" = completed ] || { echo "not finished: $st"; exit 2; }
gh api "$R/actions/runs/$id/jobs?per_page=50" --jq '.jobs[]|"\(.id) \(.conclusion) \(((.completed_at|fromdate)-(.started_at|fromdate)))s \(.name)"' | while read -r j c t n; do
  [ "$c" = skipped ] && continue
  echo "$c $t $n"; gh api "$R/check-runs/$j/annotations" --jq '.[]|select((.title//"")|test("^(game|live) ")|not)|select(.message|test("Node.js 20")|not)|select(.message|test("exit code")|not)|"    \(.title // ""): \(.message)"' | cut -c1-260
  [ "$c" = success ] || why "$j"
done
# this version's bot games against the live one's: ships launched in three hours, and minutes to the liner and the container ship. The middle game of each
for v in game live; do for j in $(gh api "$R/actions/runs/$id/jobs?per_page=50" --jq '.jobs[]|select(.name|startswith("games"))|.id'); do gh api "$R/check-runs/$j/annotations" --jq '.[]|select((.title//"")|startswith("'$v'"))|.message'; done | python3 -c "
import re,sys,statistics as t
L=sys.stdin.read().split('\n'); g=lambda p:[int(m.group(1)) if (m:=re.search(p,l)) else 999 for l in L if l]
c=g(r'container ship (\d+)m'); print('$v'.ljust(5), len(g('x')), 'games. Ships', t.median(g(r'ships (\d+)')), ' liner', t.median(g(r'liner (\d+)m')), ' container ship', (lambda m: m if m < 999 else 'later')(t.median(c)), 'reached by', sum(x < 999 for x in c))" ; done
gh api "$R/actions/runs/$id" --jq '"\(.conclusion) in \(((.updated_at|fromdate)-(.run_started_at|fromdate)))s"'
