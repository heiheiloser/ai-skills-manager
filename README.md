# AI Skills Manager

> 跨 AI 工具的 skills 管理器，一次安装，多处使用

AI Skills Manager 是一个命令行工具，帮助你在多个 AI 编程助手（Claude Code、Cursor、Cline、Windsurf 等）之间共享和管理 skills。

## ✨ 特性

- 🚀 **一键初始化** - 自动创建 `~/.agents/skills` 目录并复制所有 skills
- 🔍 **自动检测** - 智能检测已安装的 AI 工具
- 🎯 **交互式选择** - 友好的命令行交互界面，让你选择要注册的工具
- 🔗 **软链接管理** - 使用软链接实现 skills 共享，节省磁盘空间
- 🛡️ **保护本地 skills** - 自动跳过本地自定义的 skills，不会覆盖
- 📦 **批量操作** - 一次性注册所有 skills，无需逐个确认
- 🌐 **多工具支持** - 支持 Claude Code、Cursor、Cline、Windsurf 等

## 📦 安装

### 全局安装（推荐）

```bash
npm install -g ai-skills-manager
```

### 本地安装

```bash
npm install ai-skills-manager
npx ai-skills
```

## 🚀 快速开始

### 1. 初始化

首次使用需要初始化，这会在 `~/.agents/skills` 创建 skills 目录：

```bash
ai-skills init
```

### 2. 注册 skills

自动检测已安装的 AI 工具并注册 skills：

```bash
ai-skills register
```

交互式界面会让你选择要注册到哪些工具：

```
🔍 正在检测已安装的 AI 工具...

✓ 检测到 3 个 AI 工具:
  1. Claude Code (~/.claude/skills)
  2. Cursor (~/.cursor/skills)
  3. Cline (~/.cline/skills)

? 选择要注册 skills 的工具:
  ◉ Claude Code
  ◉ Cursor
  ◯ Cline

📦 准备注册 10 个 skills:
  - code-review
  - requirements-analysis
  - coding-implementation
  ...

? 确认注册这些 skills? (Y/n)
```

### 3. 查看状态

查看当前注册状态：

```bash
ai-skills status
```

## 📖 命令详解

### `ai-skills init`

初始化 `~/.agents/skills` 目录并复制所有 skills。

```bash
ai-skills init
```

**智能合并功能：**
- 自动识别 CLI 自带的 skills 和用户自定义的 skills
- 提供选项：更新 CLI skills（保留用户自定义）或完全覆盖
- 保护用户数据不被意外删除

详见：[Init 智能合并说明](docs/INIT_SMART_MERGE.md)

### `ai-skills register`

注册 skills 到 AI 工具。

```bash
# 交互式选择工具
ai-skills register

# 注册到所有检测到的工具
ai-skills register --all

# 注册到指定工具
ai-skills register --tools claude,cursor

# 只注册部分 skills
ai-skills register --skills code-review,vue,pptx

# 跳过确认提示
ai-skills register --all --yes

# 预览模式（不实际执行）
ai-skills register --dry-run

# 强制覆盖已存在的软链接
ai-skills register --force
```

**选项：**

- `-a, --all` - 注册到所有检测到的 AI 工具
- `-t, --tools <tools>` - 指定要注册的工具（逗号分隔）
- `-s, --skills <skills>` - 指定要注册的 skills（逗号分隔）
- `-y, --yes` - 跳过确认提示
- `--dry-run` - 预览操作但不实际执行
- `--force` - 强制覆盖已存在的软链接

### `ai-skills unregister`

取消注册 skills。

```bash
# 交互式选择工具
ai-skills unregister

# 从所有工具取消注册
ai-skills unregister --all

# 从指定工具取消注册
ai-skills unregister --tools claude
```

**选项：**

- `-a, --all` - 从所有工具取消注册
- `-t, --tools <tools>` - 指定要取消注册的工具（逗号分隔）

### `ai-skills list`

列出所有可用的 skills。

```bash
# 简洁模式（默认）
ai-skills list

# 详细模式（显示所有 skills）
ai-skills list --verbose
```

**输出示例：**

```
📦 可用的 Skills (14 个):

  核心 Skills:

  1. workflow-orchestrator
     前端开发工作流编排器，协调需求分析、编码实现、质量检查等环节

  2. coding-implementation
     基于需求分析执行实际编码实现，支持自动识别技术栈

  3. code-quality-gate
     业务代码质量评估工具，6维度质量评分，自动重试机制

  ... (更多)

  其他 Skills:

  6. pptx
     Presentation creation, editing, and analysis

     ... 还有 6 个

💡 使用 ai-skills list --verbose 查看完整列表
💡 使用 ai-skills info <skill-name> 查看详细信息
```

**选项：**

- `-v, --verbose` - 显示完整列表和详细信息

### `ai-skills update`

更新已注册的 skills（当 skills 有更新时使用）。

```bash
# 交互式选择要更新的工具
ai-skills update

# 更新所有已注册的工具
ai-skills update --all

# 更新指定工具
ai-skills update --tools claude,cursor

# 跳过确认提示
ai-skills update --all --yes

# 只检查更新，不实际执行
ai-skills update --check-only
```

**选项：**

- `-a, --all` - 更新所有已注册的工具
- `-t, --tools <tools>` - 指定要更新的工具（逗号分隔）
- `-y, --yes` - 跳过确认提示
- `--check-only` - 只检查更新，不实际执行

**使用场景：**
- Skills 有更新时，一键更新所有已注册的工具
- 无需手动 unregister 再 register
- 自动重新创建软链接

### `ai-skills status`

查看当前注册状态。

```bash
ai-skills status
```

输出示例：

```
📊 AI Skills Manager 状态

✓ Skills 源目录: ~/.agents/skills
  可用 skills: 10 个

🤖 已检测到的 AI 工具:

  • Claude Code
    路径: ~/.claude/skills
    已注册: 10 个 skills
      - code-review
      - requirements-analysis
      - coding-implementation
      ...
    本地 skills: 2 个

  • Cursor
    路径: ~/.cursor/skills
    已注册: 0 个 skills
```

## 📚 包含的 Skills

本工具包含以下 skills，构建完整的前端开发 AI 范式：

### 🎯 工作流编排
1. **workflow-orchestrator** - 工作流编排器，协调各个 skill 完成完整开发流程
   - 支持自动模式（一键全流程）
   - 支持交互模式（分步执行）
   - 支持自定义模式（灵活组合）

### 📋 需求与设计
2. **requirements-analysis** - 基于 PRD 产出前端详细设计方案
3. **web-design-guidelines** - Web 界面规范合规性审查

### 💻 开发实现
4. **coding-implementation** - 基于需求分析执行实际编码实现
5. **vue** - Vue 3 Composition API 和最佳实践
6. **vercel-react-best-practices** - React 和 Next.js 性能优化

### ✅ 质量保证
7. **code-quality-gate** - 业务代码质量评估，6维度评分，质量门槛控制
8. **code-review** - 静态代码审查，输出结构化报告
9. **code-review-multi-model** - 使用多模型进行代码审查
10. **frontend-testing** - 生成单元测试、组件测试和 E2E 测试，并自动运行
11. **simplify** - 代码优化、重构、简化

### 🐛 问题修复
12. **bug-fix-debugger** - Bug 排查与修复，分析错误日志和堆栈

### 🛠️ 工具支持
13. **skill-creator** - 创建或更新 skill 的指南
14. **skill-quality-analyzer** - 评估 skill 包的质量
15. **humanizer** - 移除 AI 生成文本的特征，使文本更自然、更有人情味

## 📖 完整文档

### 快速开始
- [快速参考指南](docs/QUICK_REFERENCE.md) - 常用命令和场景速查
- [使用示例](docs/WORKFLOW_EXAMPLES.md) - 7个实际使用案例

### 核心文档
- [完整使用手册](docs/USER_MANUAL.md) - 📘 **推荐阅读** - 项目完整使用文档
- [完整工作流程](docs/AI_DEVELOPMENT_WORKFLOW.md) - 详细的工作流程说明
- [质量门户集成](docs/QUALITY_GATE_INTEGRATION.md) - 代码质量保证体系

### 进阶文档
- [优化实施方案](docs/OPTIMIZATION_PLAN.md) - 未来优化方向
- [优化完成总结](docs/OPTIMIZATION_SUMMARY.md) - 已完成的优化内容

## 🔧 工作原理

1. **初始化阶段**：将 skills 复制到 `~/.agents/skills/` 作为统一的源目录
2. **注册阶段**：在各 AI 工具的 skills 目录创建软链接，指向 `~/.agents/skills/`
3. **使用阶段**：各 AI 工具通过软链接访问 skills，实现共享

## 🚀 工作流使用

### 完整开发流程（推荐）

```bash
# 自动模式：一键完成全流程
"请自动开发用户登录功能"

# 交互模式：分步执行，每步确认
"请开发用户登录功能"

# 自定义模式：指定步骤
"请执行：编码实现 → 质量检查 → 代码审查"
```

### 工作流模板

#### 1. 新功能开发
```
需求分析 → 编码实现 → 质量检查 → 代码审查 → 测试生成
```

#### 2. 快速开发
```
编码实现 → 质量检查 → 测试生成
```

#### 3. Bug 修复
```
Bug 分析修复 → 代码审查 → 防回归测试
```

#### 4. 代码重构
```
重构方案 → 编码实现 → 质量检查 → 代码审查 → 测试生成
```

### 详细文档

- [完整工作流程说明](docs/AI_DEVELOPMENT_WORKFLOW.md)
- [快速参考指南](docs/QUICK_REFERENCE.md)
- [优化实施方案](docs/OPTIMIZATION_PLAN.md)

### 目录结构

```
~/.agents/
└── skills/                    # Skills 源目录
    ├── code-review/
    ├── vue/
    └── ...

~/.claude/
└── skills/                    # Claude Code skills 目录
    ├── code-review -> ~/.agents/skills/code-review  # 软链接
    ├── my-custom-skill/       # 本地自定义 skill
    └── ...

~/.cursor/
└── skills/                    # Cursor skills 目录
    ├── code-review -> ~/.agents/skills/code-review  # 软链接
    └── ...
```

## 🛡️ 本地 Skills 保护

AI Skills Manager 会自动保护你的本地自定义 skills：

- 如果检测到目标位置已存在真实文件夹（非软链接），会自动跳过
- 只有软链接会被管理，本地 skills 不会被覆盖
- 使用 `--force` 选项可以强制覆盖已存在的软链接

## 🤝 支持的 AI 工具

- ✅ Claude Code
- ✅ Cursor
- ✅ CodeX
- ✅ OpenCode
- ✅ Gemini Code
- ✅ GLM (智谱AI)
- ✅ Cline
- ✅ Windsurf
- ✅ Aider
- ✅ Continue
- ✅ GitHub Copilot
- ✅ Tabnine
- 🔜 更多工具持续添加中...

## 📝 常见问题

### Q: 为什么使用软链接而不是复制文件？

A: 软链接的优势：
- 节省磁盘空间
- 更新一次，所有工具同步
- 不会产生多个副本导致版本不一致

### Q: 如何添加自己的 skill？

A: 直接在对应 AI 工具的 skills 目录创建文件夹即可，AI Skills Manager 会自动跳过本地 skills。

### Q: 如何更新 skills？

A: 重新运行 `ai-skills init` 会覆盖 `~/.agents/skills/` 中的 skills，所有软链接会自动指向新版本。

### Q: 卸载后如何清理？

A:
```bash
# 取消所有注册
ai-skills unregister --all

# 删除源目录（可选）
rm -rf ~/.agents/skills
```

## 📄 许可证

MIT

## 🙏 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，请提交 Issue。
