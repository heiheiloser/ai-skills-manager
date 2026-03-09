#!/usr/bin/env bash
set -euo pipefail

# Required env:
# GEN_CMD: command to regenerate candidate skill.
# TARGET_SKILL_DIR: candidate skill directory containing SKILL.md.
#
# Optional env:
# MAX_RETRIES (default: 3)
# MIN_SCORE (default: 80)
# MUST_PASS_DIMS (default: clarity,trigger_detection)
# EVALUATOR (default: scripts/evaluate.py)

GEN_CMD="${GEN_CMD:-}"
TARGET_SKILL_DIR="${TARGET_SKILL_DIR:-}"
MAX_RETRIES="${MAX_RETRIES:-3}"
MIN_SCORE="${MIN_SCORE:-80}"
MUST_PASS_DIMS="${MUST_PASS_DIMS:-clarity,trigger_detection}"
EVALUATOR="${EVALUATOR:-scripts/evaluate.py}"

if [[ -z "${GEN_CMD}" ]]; then
  echo "GEN_CMD is required" >&2
  exit 2
fi

if [[ -z "${TARGET_SKILL_DIR}" ]]; then
  echo "TARGET_SKILL_DIR is required" >&2
  exit 2
fi

attempt=1
while [[ "${attempt}" -le "${MAX_RETRIES}" ]]; do
  echo "[auto-retry] attempt ${attempt}/${MAX_RETRIES}"

  # Regenerate candidate skill content.
  eval "${GEN_CMD}"

  result_json="$(python3 "${EVALUATOR}" \
    --target-skill-dir "${TARGET_SKILL_DIR}" \
    --min-score "${MIN_SCORE}" \
    --must-pass-dims "${MUST_PASS_DIMS}")"

  echo "${result_json}"

  pass="$(printf '%s' "${result_json}" | python3 -c 'import json,sys; print(str(json.load(sys.stdin)["pass"]).lower())')"
  if [[ "${pass}" == "true" ]]; then
    echo "[auto-retry] quality gate passed on attempt ${attempt}"
    exit 0
  fi

  attempt=$((attempt + 1))
done

echo "[auto-retry] quality gate failed after ${MAX_RETRIES} attempts" >&2
exit 1
