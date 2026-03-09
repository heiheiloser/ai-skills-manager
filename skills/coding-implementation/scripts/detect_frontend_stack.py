#!/usr/bin/env python3
"""Detect whether a project is primarily Vue, React, or unknown."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


VUE_MARKERS = {
    "vue",
    "nuxt",
    "pinia",
    "vue-router",
    "@vitejs/plugin-vue",
}

REACT_MARKERS = {
    "react",
    "react-dom",
    "next",
    "@vitejs/plugin-react",
    "@vitejs/plugin-react-swc",
}


def load_package_json(path: Path) -> dict:
    if not path.is_file():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def score_stack(pkg: dict) -> tuple[int, int, list[str]]:
    deps = {}
    if isinstance(pkg, dict):
        deps.update(pkg.get("dependencies", {}) or {})
        deps.update(pkg.get("devDependencies", {}) or {})

    vue_hits = sorted([k for k in deps if k in VUE_MARKERS])
    react_hits = sorted([k for k in deps if k in REACT_MARKERS])
    return len(vue_hits), len(react_hits), vue_hits + react_hits


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=".", help="project root")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    pkg = load_package_json(root / "package.json")
    vue_score, react_score, hits = score_stack(pkg)

    if vue_score > react_score and vue_score > 0:
        mode = "vue"
    elif react_score > vue_score and react_score > 0:
        mode = "react"
    else:
        mode = "unknown"

    print(f"mode={mode}")
    print(f"vue_score={vue_score}")
    print(f"react_score={react_score}")
    print("hits=" + (", ".join(hits) if hits else "none"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
