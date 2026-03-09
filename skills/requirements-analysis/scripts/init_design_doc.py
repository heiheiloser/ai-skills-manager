#!/usr/bin/env python3
"""Create docs/technical-design/<date>-<slug>.md scaffold in current project."""

from __future__ import annotations

import argparse
from datetime import date
from pathlib import Path
import re

TEMPLATE = """# {title} 前端详细设计

## 1. 文档信息
- 版本：v0.1
- 状态：Draft
- 作者：
- 日期：{today}
- 关联需求：

## 2. 背景与目标
- 业务背景：
- 目标与价值：
- 非目标（Out of Scope）：

## 3. 范围与约束
- 本次范围：
- 依赖与前置条件：
- 项目规范约束（技术栈/目录/命名/代码规范）：

## 4. 现状分析
- 当前实现与痛点：
- 可复用模块：
- 差距分析（现状 vs 目标）：

## 5. 方案概览
- 架构影响面：
- 核心流程：
- 关键技术决策摘要：

## 6. 页面与交互设计
- 页面结构与路由变更：
- 组件拆分与职责：
- 状态流转：
- 可访问性与易用性要点：

## 7. 数据与接口设计
- 前端数据模型与类型定义：
- 接口清单：
- 字段映射与兼容策略：

## 8. 技术选型与依据
- 选型点：
- 备选方案对比：
- 最终选择与理由：
- 依据来源（MCP/官方文档链接）：

## 9. 风险与质量保障
- 技术风险与回滚策略：
- 安全与权限考虑：
- 性能考虑：
- 测试策略：

## 10. 实施计划
- 任务拆解：
- 里程碑与交付物：
- 人天估算与并行建议：

## 11. 待确认项
- [ ] 待产品确认：
- [ ] 待后端确认：
- [ ] 待设计确认：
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
    out_dir = root / "docs" / "technical-design"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / f"{today}-{slug}.md"

    if out_file.exists():
        print(f"File already exists: {out_file}")
        return 1

    out_file.write_text(TEMPLATE.format(title=args.title, today=today), encoding="utf-8")
    print(out_file)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
