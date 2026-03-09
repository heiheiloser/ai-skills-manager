#!/usr/bin/env python3
"""Validate whether a detailed design markdown output has required sections."""

from __future__ import annotations

import sys
from pathlib import Path

REQUIRED_HEADERS = [
    "## 1. 文档信息",
    "## 2. 背景与目标",
    "## 3. 范围与约束",
    "## 4. 现状分析",
    "## 5. 方案概览",
    "## 6. 页面与交互设计",
    "## 7. 数据与接口设计",
    "## 8. 技术选型与依据",
    "## 9. 风险与质量保障",
    "## 10. 实施计划",
    "## 11. 待确认项",
]


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: quick_validate.py <markdown_file>")
        return 2

    path = Path(sys.argv[1])
    if not path.is_file():
        print(f"File not found: {path}")
        return 2

    content = path.read_text(encoding="utf-8", errors="ignore")
    missing = [h for h in REQUIRED_HEADERS if h not in content]

    if missing:
        print("FAIL: missing required sections:")
        for item in missing:
            print(f"- {item}")
        return 1

    print("PASS: all required sections are present.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
