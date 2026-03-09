# Project Context Discovery

目标：保证详细设计方案与“当前项目真实实现”一致。

## 强制输入

- `docs/technical-design/_project-context.md`（由脚本生成）

## 建议采集顺序

1. 工程与依赖
- `package.json`、lockfile：框架版本、核心库、脚本命令。
- `tsconfig.*`、`vite.config.*`、`webpack*`：编译与别名约束。

2. 代码组织
- 页面、组件、状态、服务层、公共工具目录结构。
- 复用模块与已有实现范式。

3. 规范来源
- 优先：`AGENTS.md`、`policies/`、`docs/` 内团队规则。
- 次选：lint/format 配置与已有代码风格。

4. 缺失回退
- 若未找到 `policies/` 或规范文档：
  - 明确标记为“规范缺失”
  - 按当前代码主流实现总结“事实规范”

## 输出要求

- 所有技术建议要么“沿用现有模式”，要么“给出偏离理由”。
- 对路径、命名、错误处理、状态流转提供可直接编码的约束。
