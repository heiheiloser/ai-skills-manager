---
name: requirements-analysis
description: 基于 PRD 或文本需求，结合当前项目技术原型与规范，产出可落地的前端详细设计方案（Markdown）。适用场景：需求分析、技术方案设计、从产品需求到开发任务拆解。触发关键词：PRD分析、需求分析、前端详细设计、技术方案、拆解需求、出设计文档。
---

# Requirements Analysis

## 何时使用

当用户希望将 PRD/文本需求转成可执行的前端详细设计方案时使用本技能。

## 默认产物

- 在当前项目创建目录：`docs/technical-design/`
- 设计文档：`docs/technical-design/【研发方案】<主题>.md`
- 项目上下文快照：`docs/technical-design/_project-context.md`

## 执行流程

1. 解析需求输入（PRD、文本、设计稿、API）。
2. 采集项目上下文（技术栈、目录约定、工程规范），见 `references/project-context-discovery.md`。
3. 先运行 `scripts/extract_project_context.py` 生成 `_project-context.md`，再将其作为约束输入方案。
4. 优先通过 MCP/官方文档校验关键技术点的最新实践（如 Context7），见 `references/latest-docs-validation.md`。
5. 若未检索到外部文档，不阻塞方案输出；改为沿用项目稳定实践并显式标注“未检索到”。
6. 按现代详细设计模板输出，见 `references/output-template.md`。
7. 用 `scripts/init_design_doc.py` 初始化文档路径，用 `scripts/quick_validate.py` 校验章节完整性。

## 质量门槛

- 必须显式区分：已确认事实、推断结论、待确认项。
- 方案必须覆盖：范围、架构影响、数据与接口、组件设计、风险与测试、任务拆解。
- 涉及框架/库关键能力时，优先标注”依据来源”（MCP 文档或官方文档链接）。
- 若未找到项目规范文件，需在”待确认项”中列出缺失清单。

## 与工作流集成

### 被 workflow-orchestrator 调用

当在工作流中使用时，支持以下配置：

```yaml
requirements-analysis:
  input: prd_or_requirements
  config:
    detail_level: standard      # 详细程度：simple/standard/detailed
    include_tasks: true         # 是否包含任务拆解
    validate_docs: true         # 是否验证最新文档
  output: design_doc
```

### 输出格式增强

完成需求分析后，输出包含：

```markdown
## 需求分析完成

✅ 详细设计方案已生成

📄 设计文档：
  - docs/technical-design/【研发方案】用户登录.md
  - docs/technical-design/_project-context.md

📊 方案概要：
  - 功能范围：用户登录、记住密码、忘记密码
  - 技术栈：Vue 3 + TypeScript + Pinia
  - 预计工作量：2-3天
  - 风险点：2个

---

## 下一步建议

💡 **开始编码**（推荐）

设计方案已完成，可以开始编码实现：

```
“请按照设计方案实现代码”
```

或使用工作流自动执行：

```
“请自动执行：编码实现 → 质量检查 → 代码审查 → 测试生成”
```

💡 **方案确认**

如果需要确认方案细节：

1. **查看设计文档**
   ```
   打开 docs/technical-design/【研发方案】用户登录.md
   ```

2. **修改方案**
   ```
   “请修改设计方案：添加第三方登录支持”
   ```

3. **补充细节**
   ```
   “请补充 API 接口的详细定义”
   ```

💡 **待确认项**

⚠️ 以下事项需要确认：

1. 登录失败次数限制策略
2. Token 过期时间设置
3. 是否需要图形验证码

确认后可以更新设计方案：

```
“请更新设计方案：登录失败5次后锁定账号30分钟”
```
```
