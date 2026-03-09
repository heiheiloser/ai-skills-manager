---
name: workflow-orchestrator
description: 前端开发工作流编排器。协调需求分析、编码实现、质量检查、代码审查、测试生成等环节，支持自动化全流程或分步执行。适用场景：新功能开发、Bug修复、代码重构。触发关键词：完整流程、自动开发、一键开发、工作流、全流程开发。
---

# Workflow Orchestrator

## 核心能力

作为工作流的"指挥官"，协调各个 skill（小兵）完成完整的开发流程。

## 三种工作模式

### 1. 自动模式（Auto Mode）
**完全自动化执行，中间不需要任何用户确认。**

**触发方式：**
- "请自动完成用户登录功能的开发"
- "一键开发用户注册功能"
- "全自动实现购物车功能"

**执行流程：**
```
需求分析 → 编码实现 → 质量检查 → 代码审查 → 测试生成 → 完成
（全程自动，无需确认）
```

**特点：**
- ✅ 完全自动化，无需人工干预
- ✅ 质量不达标自动重试
- ✅ 测试失败自动修复
- ✅ 一次性完成所有步骤
- ⚠️ 适合需求明确、简单的功能

**使用场景：**
- 需求明确的小功能
- 标准化的功能实现
- 快速原型开发
- 不需要人工审核的场景

### 2. 交互模式（Interactive Mode）- 默认
**每个步骤完成后询问用户是否继续，用户可以选择：**
- 继续下一步
- 跳过某步
- 暂停工作流
- 手动修改后继续

**触发方式：**
- "请帮我开发用户登录功能"（默认模式）
- "请分步实现用户注册功能"
- "请交互式开发购物车功能"

**执行流程：**
```
需求分析 → [询问用户] → 编码实现 → [询问用户] → 质量检查 → ...
（每步确认）
```

**特点：**
- ✅ 每步可控，灵活调整
- ✅ 可以随时暂停和恢复
- ✅ 可以跳过不需要的步骤
- ✅ 适合复杂、需要人工判断的功能

**使用场景：**
- 复杂功能开发
- 需要人工审核的场景
- 不确定的需求
- 需要灵活控制的场景

### 3. 自定义模式（Custom Mode）
**用户指定要执行的步骤和顺序。**

**触发方式：**
- "请执行：需求分析 → 编码实现 → 代码审查"
- "跳过需求分析，直接编码和测试"
- "只做代码审查和测试生成"

**特点：**
- ✅ 完全自定义步骤
- ✅ 灵活组合
- ✅ 适合特殊场景

## 工作流模板

### 模板 1：新功能开发（完整流程）

```yaml
workflow: feature-development
steps:
  1. requirements-analysis    # 需求分析
  2. coding-implementation    # 编码实现
  3. code-quality-gate        # 质量检查
  4. code-review              # 代码审查
  5. frontend-testing         # 测试生成
  6. summary                  # 总结报告
```

**适用场景：**
- 新功能开发
- 复杂功能实现
- 需要完整文档的功能

### 模板 2：快速开发（简化流程）

```yaml
workflow: quick-development
steps:
  1. coding-implementation    # 编码实现
  2. code-quality-gate        # 质量检查
  3. frontend-testing         # 测试生成
```

**适用场景：**
- 小功能开发
- 简单组件实现
- 快速原型开发

### 模板 3：Bug 修复流程

```yaml
workflow: bug-fix
steps:
  1. bug-fix-debugger         # Bug 分析和修复
  2. code-review              # 审查修复代码
  3. frontend-testing         # 生成防回归测试
```

**适用场景：**
- Bug 修复
- 问题排查
- 紧急修复

### 模板 4：代码重构流程

```yaml
workflow: refactoring
steps:
  1. requirements-analysis    # 重构方案设计
  2. coding-implementation    # 重构实现
  3. code-quality-gate        # 质量检查
  4. code-review              # 代码审查
  5. frontend-testing         # 测试生成
```

**适用场景：**
- 代码重构
- 架构优化
- 技术债务清理

### 模板 5：仅审查和测试

```yaml
workflow: review-and-test
steps:
  1. code-review              # 代码审查
  2. frontend-testing         # 测试生成
```

**适用场景：**
- 已有代码需要审查
- 补充测试用例
- 代码质量检查

## 执行流程

### 1. 识别工作流类型

根据用户输入自动识别：

| 用户输入 | 工作流类型 | 模式 |
|---------|-----------|------|
| "自动开发xxx" | feature-development | 自动模式 |
| "开发xxx" | feature-development | 交互模式 |
| "快速实现xxx" | quick-development | 交互模式 |
| "修复bug：xxx" | bug-fix | 交互模式 |
| "重构xxx" | refactoring | 交互模式 |
| "审查xxx" | review-and-test | 交互模式 |

### 2. 执行工作流

```python
# 伪代码示例
def execute_workflow(workflow_type, mode, user_input):
    workflow = load_workflow_template(workflow_type)
    context = {
        'user_input': user_input,
        'artifacts': {},
        'status': 'in_progress'
    }

    for step in workflow.steps:
        # 执行步骤
        result = execute_step(step, context)
        context['artifacts'][step] = result

        # 检查质量门槛
        if step == 'code-quality-gate':
            if result.score < 80:
                if mode == 'auto':
                    # 自动重试
                    retry_coding_implementation(context)
                else:
                    # 询问用户
                    ask_user_to_retry()

        # 交互模式：询问用户
        if mode == 'interactive':
            action = ask_user_next_action()
            if action == 'skip':
                continue
            elif action == 'pause':
                save_workflow_state(context)
                return
            elif action == 'stop':
                return

    # 生成总结报告
    generate_summary_report(context)
```

### 3. 状态管理

工作流状态保存在 `docs/workflow-state.json`：

```json
{
  "workflow_id": "feature-login-20260302",
  "workflow_type": "feature-development",
  "mode": "interactive",
  "status": "in_progress",
  "current_step": "code-review",
  "completed_steps": [
    "requirements-analysis",
    "coding-implementation",
    "code-quality-gate"
  ],
  "remaining_steps": [
    "code-review",
    "frontend-testing",
    "summary"
  ],
  "artifacts": {
    "requirements-analysis": "docs/technical-design/【研发方案】用户登录.md",
    "coding-implementation": "src/components/LoginForm.vue",
    "code-quality-gate": {
      "score": 85,
      "pass": true
    }
  },
  "created_at": "2026-03-02T10:00:00Z",
  "updated_at": "2026-03-02T10:30:00Z"
}
```

### 4. 用户交互

每个步骤完成后（交互模式）：

```
✅ 步骤完成：编码实现
📄 产物：src/components/LoginForm.vue

📊 当前进度：3/6 步骤完成
✓ 需求分析
✓ 编码实现
✓ 质量检查
○ 代码审查
○ 测试生成
○ 总结报告

💡 下一步：代码审查
   将审查 LoginForm.vue 的代码质量、安全性和最佳实践。

请选择：
1. 继续下一步（代码审查）
2. 跳过代码审查
3. 暂停工作流（稍后继续）
4. 停止工作流
5. 查看当前产物
```

## 质量门槛

### 代码质量检查点

在 `code-quality-gate` 步骤：
- 如果质量评分 < 80 分
  - **自动模式**：自动重新生成代码（最多3次）
  - **交互模式**：询问用户是否重新生成

### 测试失败检查点

在 `frontend-testing` 步骤后（如果运行测试）：
- 如果测试失败
  - **自动模式**：自动触发 bug-fix-debugger
  - **交互模式**：询问用户是否修复

## 输出产物

### 工作流执行记录

`docs/workflow-reports/<workflow-id>.md`：

```markdown
# 工作流执行报告

## 基本信息
- 工作流ID：feature-login-20260302
- 工作流类型：新功能开发
- 执行模式：交互模式
- 开始时间：2026-03-02 10:00:00
- 结束时间：2026-03-02 11:30:00
- 总耗时：1小时30分钟

## 执行步骤

### 1. 需求分析 ✅
- 状态：完成
- 耗时：15分钟
- 产物：docs/technical-design/【研发方案】用户登录.md

### 2. 编码实现 ✅
- 状态：完成
- 耗时：30分钟
- 产物：src/components/LoginForm.vue

### 3. 质量检查 ✅
- 状态：通过
- 质量评分：85分
- 重试次数：0

### 4. 代码审查 ✅
- 状态：完成
- 发现问题：3个（1 medium, 2 low）
- 产物：docs/code-review/2026-03-02-LoginForm.md

### 5. 测试生成 ✅
- 状态：完成
- 生成测试：5个测试用例
- 产物：src/components/__tests__/LoginForm.spec.ts

## 最终产物

### 代码文件
- src/components/LoginForm.vue
- src/utils/validation.ts

### 测试文件
- src/components/__tests__/LoginForm.spec.ts

### 文档文件
- docs/technical-design/【研发方案】用户登录.md
- docs/implementation/2026-03-02-user-login.md
- docs/code-review/2026-03-02-LoginForm.md

## 质量指标

- 代码质量评分：85/100
- 代码审查问题：3个
- 测试覆盖率：90%
- 总代码行数：150行

## 建议

1. 修复代码审查中发现的 medium 级别问题
2. 运行测试验证功能正确性
3. 考虑添加 E2E 测试覆盖完整登录流程
```

## 命令示例

### 自动模式

```bash
# 完整流程自动执行
"请自动开发用户登录功能，包括表单验证和API调用"

# 快速开发自动执行
"请快速自动实现一个用户头像组件"
```

### 交互模式（默认）

```bash
# 完整流程分步执行
"请开发用户登录功能"

# 快速开发分步执行
"请实现用户头像组件"

# Bug修复分步执行
"请修复登录功能的bug：点击登录按钮无响应"
```

### 自定义模式

```bash
# 指定步骤
"请执行：编码实现 → 质量检查 → 代码审查"

# 跳过某些步骤
"请开发用户登录功能，跳过需求分析"

# 只执行部分步骤
"请对 LoginForm.vue 执行代码审查和测试生成"
```

### 恢复工作流

```bash
# 恢复暂停的工作流
"继续之前的工作流"

# 查看工作流状态
"查看当前工作流进度"

# 查看工作流历史
"查看最近的工作流记录"
```

## 与其他 Skills 的协作

### 调用其他 Skills

```python
# 调用 requirements-analysis
result = call_skill('requirements-analysis', {
    'input': user_input,
    'context': project_context
})

# 调用 coding-implementation
result = call_skill('coding-implementation', {
    'design_doc': design_doc_path,
    'context': project_context
})

# 调用 code-quality-gate
result = call_skill('code-quality-gate', {
    'target_files': code_files,
    'min_score': 80
})

# 调用 code-review
result = call_skill('code-review', {
    'target_files': code_files
})

# 调用 frontend-testing
result = call_skill('frontend-testing', {
    'target_files': code_files,
    'test_type': 'component'
})
```

### 被其他 Skills 调用

其他 skills 可以建议使用工作流：

```markdown
## 下一步建议

💡 **建议使用工作流**

当前已完成编码实现，建议使用工作流继续后续步骤：

\`\`\`
"请继续执行：质量检查 → 代码审查 → 测试生成"
\`\`\`

或者手动执行下一步：
- 质量检查：`"请检查代码质量"`
- 代码审查：`"请审查代码"`
```

## 最佳实践

### 1. 选择合适的工作流

- **大功能**：使用完整流程（feature-development）
- **小功能**：使用快速开发（quick-development）
- **Bug修复**：使用 bug-fix 流程
- **代码重构**：使用 refactoring 流程

### 2. 选择合适的模式

- **自动模式**：适合简单、明确的需求
- **交互模式**：适合复杂、需要人工判断的需求
- **自定义模式**：适合特殊场景

### 3. 质量优先

- 不要跳过质量检查
- 代码审查发现的问题要及时修复
- 测试生成后要运行测试验证

### 4. 保存工作流状态

- 复杂工作流建议分多次完成
- 使用暂停功能保存进度
- 可以随时恢复继续执行

## 参考资源

- 工作流模板：`references/workflow-templates.yaml`
- 状态管理：`scripts/workflow_state.py`
- 执行引擎：`scripts/workflow_engine.py`
