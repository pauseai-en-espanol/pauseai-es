#!/usr/bin/env bash
# Every check a push must pass, in the order that fails cheapest first (`pnpm verify`). Stops at the first failure and
# prints the end of its output; the whole log is in $VERIFY_LOG. Each app adds its own steps (database, end-to-end,
# Helm) when it moves in (docs/PLAN.md).
#
# Usage: pnpm verify [base]   (base: what the push goes on top of; origin/main by default)
#
# Budget: the full sequence should take under 5 minutes on a warm machine; it warns past that.
set -uo pipefail

ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT" || exit 1
BASE=${1:-origin/main}
LOG=${VERIFY_LOG:-${TMPDIR:-/tmp}/pauseai-es-verify.log}
BUDGET_SECONDS=300

steps=(
  "node scripts/check-deployables-released.mjs $BASE"
  "pnpm lint"
  "pnpm format:check"
  "pnpm build:check"
  "pnpm test"
  "pnpm build"
)

: > "$LOG"
started=$(date +%s)
for step in "${steps[@]}"; do
  printf '%-55.55s' "$step" | tee -a "$LOG"
  echo >> "$LOG"
  step_started=$(date +%s)
  if ! bash -c "$step" >> "$LOG" 2>&1; then
    echo " FAILED after $(($(date +%s) - step_started))s" | tee -a "$LOG"
    echo "--- last lines of $LOG:"
    tail -40 "$LOG"
    exit 1
  fi
  echo " ok ($(($(date +%s) - step_started))s)" | tee -a "$LOG"
done
total=$(($(date +%s) - started))
echo "All checks passed in ${total}s. Log: $LOG"
if [ "$total" -gt "$BUDGET_SECONDS" ]; then
  echo "Over the ${BUDGET_SECONDS}s budget: look at the slowest step above."
fi
