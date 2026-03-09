#!/usr/bin/env python3
import argparse
import json
import os
import re
from typing import Dict, List, Tuple


WEIGHTS = {
    "clarity": 20,
    "structure": 20,
    "examples": 15,
    "trigger_detection": 15,
    "best_practices": 15,
    "maintainability": 15,
}

DEFAULT_MUST_PASS_DIMS = ["clarity", "trigger_detection"]


def read_file(path: str) -> str:
    if not os.path.exists(path):
        return ""
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def line_of(content: str, pattern: str) -> int:
    m = re.search(pattern, content, re.IGNORECASE | re.MULTILINE)
    if not m:
        return 1
    return content.count("\n", 0, m.start()) + 1


def has_frontmatter(content: str) -> bool:
    return content.startswith("---\n") and "\n---\n" in content


def has_required_frontmatter_fields(content: str) -> bool:
    if not has_frontmatter(content):
        return False
    front = content.split("\n---\n", 1)[0]
    return "name:" in front and "description:" in front


def score_clarity(content: str) -> Tuple[int, List[dict]]:
    score = 100
    evidence = []
    if len(content.strip()) < 300:
        score -= 25
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "SKILL.md is too short to be actionable."}
        )
    if not re.search(r"\bworkflow\b|\bsteps?\b", content, re.IGNORECASE):
        score -= 20
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "Missing explicit workflow/steps section."}
        )
    if not re.search(r"\binputs?\b", content, re.IGNORECASE):
        score -= 15
        evidence.append({"file": "SKILL.md", "line": 1, "reason": "Missing input specification."})
    if not re.search(r"\boutput\b", content, re.IGNORECASE):
        score -= 15
        evidence.append({"file": "SKILL.md", "line": 1, "reason": "Missing output contract."})
    return max(0, score), evidence


def score_structure(content: str) -> Tuple[int, List[dict]]:
    score = 100
    evidence = []
    headers = re.findall(r"^#{1,3}\s+", content, re.MULTILINE)
    if len(headers) < 4:
        score -= 25
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "Not enough section headers for clear structure."}
        )
    if not has_required_frontmatter_fields(content):
        score -= 35
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "Missing YAML frontmatter fields: name/description."}
        )
    if len(content.splitlines()) > 500:
        score -= 15
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "SKILL.md exceeds 500 lines; context cost risk."}
        )
    return max(0, score), evidence


def score_examples(content: str) -> Tuple[int, List[dict]]:
    score = 100
    evidence = []
    code_fences = len(re.findall(r"```", content))
    if code_fences < 2:
        score -= 35
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "Missing concrete usage examples (code fences < 2)."}
        )
    if not re.search(r"\bexample\b|\bquick start\b", content, re.IGNORECASE):
        score -= 25
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "No explicit examples/quick-start language found."}
        )
    return max(0, score), evidence


def score_trigger_detection(content: str) -> Tuple[int, List[dict]]:
    score = 100
    evidence = []
    if not re.search(r"\bwhen to use\b|\btrigger\b", content, re.IGNORECASE):
        score -= 45
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "Missing trigger/when-to-use guidance."}
        )
    head = "\n".join(content.splitlines()[:20])
    if "description:" not in head:
        score -= 15
        evidence.append(
            {"file": "SKILL.md", "line": 1, "reason": "Frontmatter description not found near top."}
        )
    return max(0, score), evidence


def score_best_practices(content: str, skill_dir: str) -> Tuple[int, List[dict]]:
    score = 100
    evidence = []
    if "references/" in content and not os.path.isdir(os.path.join(skill_dir, "references")):
        score -= 20
        evidence.append(
            {
                "file": "SKILL.md",
                "line": line_of(content, r"references/"),
                "reason": "references/ mentioned but directory does not exist.",
            }
        )
    if "scripts/" in content and not os.path.isdir(os.path.join(skill_dir, "scripts")):
        score -= 20
        evidence.append(
            {
                "file": "SKILL.md",
                "line": line_of(content, r"scripts/"),
                "reason": "scripts/ mentioned but directory does not exist.",
            }
        )
    if re.search(r"README\.md|CHANGELOG\.md|INSTALLATION_GUIDE\.md", content):
        score -= 15
        evidence.append(
            {
                "file": "SKILL.md",
                "line": line_of(content, r"README\.md|CHANGELOG\.md|INSTALLATION_GUIDE\.md"),
                "reason": "Contains discouraged auxiliary documentation references.",
            }
        )
    return max(0, score), evidence


def score_maintainability(content: str, skill_dir: str) -> Tuple[int, List[dict]]:
    score = 100
    evidence = []
    sample_input = os.path.join(skill_dir, "sample_input.json")
    if not os.path.exists(sample_input):
        score -= 25
        evidence.append(
            {"file": "sample_input.json", "line": 1, "reason": "Missing sample_input.json for repeatable tests."}
        )
    elif read_file(sample_input).strip() == "":
        score -= 15
        evidence.append({"file": "sample_input.json", "line": 1, "reason": "sample_input.json is empty."})

    scripts_dir = os.path.join(skill_dir, "scripts")
    if not os.path.isdir(scripts_dir):
        score -= 20
        evidence.append({"file": "scripts", "line": 1, "reason": "Missing scripts/ directory."})
    else:
        script_files = [f for f in os.listdir(scripts_dir) if os.path.isfile(os.path.join(scripts_dir, f))]
        if len(script_files) == 0:
            score -= 15
            evidence.append({"file": "scripts", "line": 1, "reason": "No executable script in scripts/."})
    return max(0, score), evidence


def weighted_overall(scores: Dict[str, int]) -> int:
    total = 0.0
    for dim, weight in WEIGHTS.items():
        total += scores[dim] * (weight / 100.0)
    return int(round(total))


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate skill quality and output gate JSON.")
    parser.add_argument("--target-skill-dir", required=True)
    parser.add_argument("--min-score", type=int, default=80)
    parser.add_argument("--must-pass-dims", default=",".join(DEFAULT_MUST_PASS_DIMS))
    args = parser.parse_args()

    skill_dir = os.path.abspath(args.target_skill_dir)
    skill_md_path = os.path.join(skill_dir, "SKILL.md")
    content = read_file(skill_md_path)

    if not content:
        result = {
            "pass": False,
            "overall_score": 0,
            "gate": {
                "min_score": args.min_score,
                "must_pass_dims": args.must_pass_dims.split(","),
            },
            "scores": {k: 0 for k in WEIGHTS},
            "blocking_issues": [
                {"id": "missing_skill_md", "evidence": f"Missing file: {skill_md_path}"}
            ],
            "fix_instructions": ["Create SKILL.md with required frontmatter and workflow."],
            "evidence": [{"file": "SKILL.md", "line": 1, "reason": "SKILL.md not found."}],
        }
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return

    scoring_funcs = {
        "clarity": lambda: score_clarity(content),
        "structure": lambda: score_structure(content),
        "examples": lambda: score_examples(content),
        "trigger_detection": lambda: score_trigger_detection(content),
        "best_practices": lambda: score_best_practices(content, skill_dir),
        "maintainability": lambda: score_maintainability(content, skill_dir),
    }

    scores: Dict[str, int] = {}
    all_evidence: List[dict] = []
    for dim, fn in scoring_funcs.items():
        score, ev = fn()
        scores[dim] = score
        all_evidence.extend(ev)

    overall = weighted_overall(scores)
    must_pass_dims = [d.strip() for d in args.must_pass_dims.split(",") if d.strip()]

    blocking_issues = []
    for dim in must_pass_dims:
        if dim not in scores:
            blocking_issues.append(
                {"id": "invalid_must_pass_dim", "evidence": f"Unknown dimension: {dim}"}
            )
        elif scores[dim] < args.min_score:
            blocking_issues.append(
                {
                    "id": f"must_pass_dim_failed:{dim}",
                    "evidence": f"{dim}={scores[dim]} < min_score={args.min_score}",
                }
            )

    if overall < args.min_score:
        blocking_issues.append(
            {
                "id": "overall_below_threshold",
                "evidence": f"overall_score={overall} < min_score={args.min_score}",
            }
        )

    top_reasons = [ev["reason"] for ev in all_evidence[:5]]
    fix_instructions = list(dict.fromkeys(top_reasons)) or ["No issues detected."]

    result = {
        "pass": len(blocking_issues) == 0,
        "overall_score": overall,
        "gate": {"min_score": args.min_score, "must_pass_dims": must_pass_dims},
        "scores": scores,
        "blocking_issues": blocking_issues,
        "fix_instructions": fix_instructions,
        "evidence": all_evidence,
    }

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
