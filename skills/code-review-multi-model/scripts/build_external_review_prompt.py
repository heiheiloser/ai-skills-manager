#!/usr/bin/env python3
"""Generate a standardized prompt for external model code review."""

from __future__ import annotations

import argparse
from pathlib import Path

PROMPT_TMPL = """你是代码审查助手。请仅输出问题，不要输出表扬或摘要。

审查目标：{scope}
背景约束：
{constraints}

请按以下规则输出：
1. 仅输出可定位的问题（尽量包含 文件:行号）。
2. 每条问题包含：严重级别(critical/high/medium/low)、问题描述、触发条件、修复建议。
3. 区分“确定性问题”和“猜测性问题”。
4. 优先关注：功能正确性、回归风险、异常处理、并发时序、安全、性能、测试缺口。
5. 输出格式使用 Markdown 表格，列为：严重级别 | 文件 | 位置 | 问题描述 | 风险 | 建议修复 | 证据强度。
"""


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--scope", required=True, help="PR/commit/files scope")
    parser.add_argument(
        "--constraints-file",
        default="",
        help="optional text file containing project constraints",
    )
    args = parser.parse_args()

    constraints = "- 无额外约束"
    if args.constraints_file:
        path = Path(args.constraints_file)
        if path.is_file():
            constraints = path.read_text(encoding="utf-8", errors="ignore").strip() or constraints

    print(PROMPT_TMPL.format(scope=args.scope, constraints=constraints))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
