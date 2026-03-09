#!/usr/bin/env python3
"""Validate whether an implementation report markdown has required sections."""

from __future__ import annotations

import sys
from pathlib import Path

REQUIRED_HEADERS = [
    "## 1. 需求输入",
    "## 2. 技术栈模式",
    "## 3. 改动概览",
    "## 4. 关键实现说明",
    "## 5. 验证记录",
    "## 6. 风险与待办",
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
