#!/usr/bin/env python3
"""Create docs/implementation/<date>-<slug>.md scaffold in current project."""

from __future__ import annotations

import argparse
from datetime import date
from pathlib import Path
import re

TEMPLATE = """# {title} 编码实施记录

## 1. 需求输入
- 来源文档：
- 实施范围：
- 非目标：

## 2. 技术栈模式
- 识别结果：
- 依据：
- 本次采用规范：

## 3. 改动概览
- 涉及模块：
- 新增文件：
- 修改文件：
- 删除文件：

## 4. 关键实现说明
- 数据流与状态管理：
- 组件/页面实现：
- 接口对接与异常处理：
- 边界条件处理：

## 5. 验证记录
- 构建：
- 测试：
- 人工验证：

## 6. 风险与待办
- 当前风险：
- 未完成项：
- 后续建议：
"""


def slugify(value: str) -> str:
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "-", value)
    return value.strip("-") or "feature"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("title", help="feature title")
    parser.add_argument("--root", default=".", help="project root")
    args = parser.parse_args()

    today = date.today().isoformat()
    slug = slugify(args.title)
    root = Path(args.root).resolve()
    out_dir = root / "docs" / "implementation"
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
