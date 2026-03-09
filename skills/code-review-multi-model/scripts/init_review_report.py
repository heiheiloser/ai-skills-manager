#!/usr/bin/env python3
"""Create docs/code-review/<date>-<slug>.md scaffold in current project."""

from __future__ import annotations

import argparse
from datetime import date
from pathlib import Path
import re

TEMPLATE = """# {title} 代码审查报告

## 1. 审查范围
- 变更来源（PR/commit/目录）：
- 审查时间：
- 审查基线（需求/方案/规范）：

## 2. 审查结论
- 阻断发布：
- critical 数量：
- high 数量：
- medium 数量：
- low 数量：

## 3. 问题清单（按严重性排序）
| 严重级别 | 文件 | 位置 | 问题描述 | 风险 | 建议修复 |
|---|---|---|---|---|---|

## 4. 外部模型评测
- 使用模型：
- 共识问题：
- 分歧问题：
- 采信说明：

## 5. 测试与验证缺口
- 缺失测试用例：
- 建议补充测试：

## 6. 风险接受与后续
- 可接受风险：
- 需跟踪事项：
- 建议修复优先级：
"""


def slugify(value: str) -> str:
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "-", value)
    return value.strip("-") or "review"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("title", help="review title")
    parser.add_argument("--root", default=".", help="project root")
    args = parser.parse_args()

    today = date.today().isoformat()
    slug = slugify(args.title)
    root = Path(args.root).resolve()
    out_dir = root / "docs" / "code-review"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / f"{today}-{slug}.md"

    if out_file.exists():
        print(f"File already exists: {out_file}")
        return 1

    out_file.write_text(TEMPLATE.format(title=args.title), encoding="utf-8")
    print(out_file)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
