#!/usr/bin/env python3
"""Extract project context summary for requirements-analysis skill."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Iterable


def read_text(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except Exception:
        return ""


def find_files(root: Path, patterns: Iterable[str]) -> list[Path]:
    found: list[Path] = []
    for pattern in patterns:
        found.extend(root.glob(pattern))
    return sorted({p for p in found if p.is_file()})


def rel(path: Path, root: Path) -> str:
    try:
        return str(path.relative_to(root))
    except Exception:
        return str(path)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=".", help="project root")
    parser.add_argument(
        "--out",
        default="docs/technical-design/_project-context.md",
        help="output markdown path relative to root",
    )
    args = parser.parse_args()

    root = Path(args.root).resolve()
    out = root / args.out

    pkg = root / "package.json"
    tsconfigs = find_files(root, ["tsconfig*.json"])
    build_configs = find_files(
        root,
        ["vite.config.*", "webpack.config.*", "rollup.config.*", "next.config.*"],
    )
    policy_files = find_files(root, ["AGENTS.md", "policies/**/*", "docs/**/*policy*", "docs/**/*规范*"])
    src_dirs = [p for p in (root / "src").glob("*") if p.is_dir()] if (root / "src").exists() else []

    pkg_data = {}
    if pkg.is_file():
        try:
            pkg_data = json.loads(read_text(pkg))
        except Exception:
            pkg_data = {}

    deps = pkg_data.get("dependencies", {}) if isinstance(pkg_data, dict) else {}
    dev_deps = pkg_data.get("devDependencies", {}) if isinstance(pkg_data, dict) else {}
    scripts = pkg_data.get("scripts", {}) if isinstance(pkg_data, dict) else {}

    lines: list[str] = []
    lines.append("# Project Context Snapshot")
    lines.append("")
    lines.append("## 1. 工程概览")
    lines.append(f"- Root: `{root}`")
    lines.append(f"- package.json: {'yes' if pkg.is_file() else 'no'}")
    lines.append(f"- src/: {'yes' if (root / 'src').is_dir() else 'no'}")
    lines.append("")

    lines.append("## 2. 依赖与脚本")
    if scripts:
        lines.append("- Scripts:")
        for k, v in sorted(scripts.items()):
            lines.append(f"  - `{k}`: `{v}`")
    else:
        lines.append("- Scripts: 未发现")

    if deps or dev_deps:
        lines.append("- Key dependencies:")
        for k, v in sorted({**deps, **dev_deps}.items()):
            lines.append(f"  - `{k}`: `{v}`")
    else:
        lines.append("- Dependencies: 未发现")
    lines.append("")

    lines.append("## 3. 配置文件")
    lines.append("- TypeScript configs:")
    if tsconfigs:
        for p in tsconfigs:
            lines.append(f"  - `{rel(p, root)}`")
    else:
        lines.append("  - 未发现")

    lines.append("- Build configs:")
    if build_configs:
        for p in build_configs:
            lines.append(f"  - `{rel(p, root)}`")
    else:
        lines.append("  - 未发现")
    lines.append("")

    lines.append("## 4. 目录结构线索")
    if src_dirs:
        lines.append("- src subdirectories:")
        for p in sorted(src_dirs):
            lines.append(f"  - `{rel(p, root)}`")
    else:
        lines.append("- 未发现 src 子目录")
    lines.append("")

    lines.append("## 5. 规范文档")
    if policy_files:
        for p in policy_files[:80]:
            lines.append(f"- `{rel(p, root)}`")
    else:
        lines.append("- 未发现 AGENTS.md/policies/docs 规范文件")
        lines.append("- 需要在详细设计文档“待确认项”补充规范缺失说明")
    lines.append("")

    lines.append("## 6. 方案约束建议（供详细设计引用）")
    lines.append("- 优先沿用现有目录与命名模式，避免引入新分层。")
    lines.append("- 新增技术选型需标注依据来源和兼容策略。")
    lines.append("- 未找到明确规范时，以现有实现中的主流模式为准并标注假设。")

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
