---
name: skill-quality-analyzer
description: Evaluate a skill package with a 6-dimension score, enforce a quality gate, and output machine-readable JSON for auto-retry loops.
---

# Skill Quality Analyzer

Use this skill when users ask to evaluate, score, gate, or stabilize a skill package.

## When To Use

- The user wants repeatable quality checks for a skill.
- The user wants automatic retry when quality is below threshold.
- The user wants JSON output for CI or agent loops.

## Inputs

- `target_skill_dir`: directory containing a candidate skill (must include `SKILL.md`).
- Optional `min_score`: default `80`.
- Optional `must_pass_dims`: default `["clarity", "trigger_detection"]`.

## Workflow

1. Run evaluator:

```bash
python3 scripts/evaluate.py --target-skill-dir ../some-skill
```

2. Parse JSON output:
- If `pass=true`, accept result.
- If `pass=false`, use `fix_instructions` to regenerate and retry.

3. Optional auto-retry loop:

```bash
GEN_CMD='bash scripts/generate_candidate.sh' \
TARGET_SKILL_DIR='../some-skill' \
bash scripts/auto_retry.sh
```

## Output Contract

The evaluator returns JSON only:

- `pass`
- `overall_score`
- `gate`
- `scores`
- `blocking_issues`
- `fix_instructions`
- `evidence`

Do not rely on markdown reports in automation paths. Markdown can be generated only for final human review if all retries fail.

## Scoring Dimensions

- `clarity` (20%)
- `structure` (20%)
- `examples` (15%)
- `trigger_detection` (15%)
- `best_practices` (15%)
- `maintainability` (15%)

## Non-Negotiable Rules

- Every deduction must have evidence (`file`, optional `line`, short reason).
- Gate decision must happen before any narrative summary.
- If `overall_score < min_score`, mark `pass=false`.
- If any `must_pass_dims` score is below `min_score`, mark `pass=false`.
