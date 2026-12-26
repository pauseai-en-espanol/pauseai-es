#!/usr/bin/env bash
# Every check a push must pass, in the order that fails cheapest first (`pnpm verify`). Stops at the first failure and
# prints the end of its output; the whole log is in $VERIFY_LOG. Each app adds its own steps (database, end-to-end,
# Helm) when it moves in (docs/PLAN.md).
#
# The backoffice's steps need its local database up and its .env (apps/backoffice: `pnpm db:up`, CONTRIBUTING.md).
# Any pending migration is applied to that database first, as `pnpm db:migrate` would without rewriting
# db/schema.sql: the E2E servers run on it, and a migration not applied there failed them as if the code were wrong.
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

BACKOFFICE=apps/backoffice

# Playwright's leftovers aren't ours to lint or format.
clean_e2e_output() { rm -rf "$BACKOFFICE/e2e/test-results" "$BACKOFFICE/e2e/playwright-report"; }

steps=(
  "node scripts/check-deployables-released.mjs $BASE"
  "cd $BACKOFFICE && scripts/check-migrations-append-only.sh $BASE"
  "cd $BACKOFFICE && pnpm exec dbmate --migrations-dir db/migrations --no-dump-schema up"
  "pnpm lint"
  "pnpm format:check"
  "pnpm build:check"
  "pnpm test"
  "pnpm test:db"
  "pnpm build"
  "cd $BACKOFFICE && helm dependency build helm-charts/backoffice >/dev/null && helm lint --strict helm-charts/backoffice --values helm-charts/backoffice/ci/example-values.yaml && node scripts/check-network-policies.mjs"
  "pnpm test:e2e"
  "helm lint --strict apps/merchandise/charts/static"
  "helm lint --strict apps/presentaciones/charts/static"
  "helm lint --strict apps/site/helm-chart --values apps/site/helm-chart/ci/example-values.yaml"
)

: > "$LOG"
started=$(date +%s)
for step in "${steps[@]}"; do
  clean_e2e_output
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
clean_e2e_output
total=$(($(date +%s) - started))
echo "All checks passed in ${total}s. Log: $LOG"
if [ "$total" -gt "$BUDGET_SECONDS" ]; then
  echo "Over the ${BUDGET_SECONDS}s budget: look at the slowest step above."
fi
