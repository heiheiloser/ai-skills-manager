#!/usr/bin/env python3
"""Validate whether a code review report markdown has required sections."""

from __future__ import annotations

import sys
from pathlib import Path

REQUIRED_HEADERS = [
    "## 1. 审查范围",
    "## 2. 审查结论",
    "## 3. 问题清单（按严重性排序）",
    "## 4. 外部模型评测",
    "## 5. 测试与验证缺口",
    "## 6. 风险接受与后续",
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
