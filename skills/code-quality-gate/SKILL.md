---
name: code-quality-gate
description: 业务代码质量评估工具。对新增/修改的代码进行6维度质量评分（规范性、可维护性、性能、安全性、测试覆盖、文档），设置质量门槛，低于门槛自动触发重新生成。适用场景：编码完成后的质量检查、PR前检查、代码交付前验证。触发关键词：质量检查、代码质量、质量评估、质量门槛。
---

# Code Quality Gate

## 核心能力

作为代码质量的"门卫"，确保生成的代码达到质量标准。

## 评估维度（6维度）

### 1. 代码规范性（20%）
- 命名规范（变量、函数、类名）
- 代码格式（缩进、空格、换行）
- 注释质量（必要性、清晰度）
- ESLint/Prettier 规则遵循

**评分标准：**
- 90-100分：完全符合规范，命名清晰，注释恰当
- 70-89分：基本符合规范，有少量不规范之处
- 50-69分：部分不符合规范，需要改进
- <50分：严重不符合规范，必须重写

### 2. 可维护性（20%）
- 代码复杂度（圈复杂度 < 10）
- 函数长度（< 50行）
- 文件长度（< 300行）
- 耦合度（低耦合）
- 可读性（易于理解）

**评分标准：**
- 90-100分：低复杂度，高内聚低耦合，易于维护
- 70-89分：复杂度适中，耦合度可接受
- 50-69分：复杂度较高，耦合度偏高
- <50分：复杂度过高，难以维护

### 3. 性能优化（15%）
- 算法效率（时间复杂度）
- 资源使用（内存、CPU）
- 不必要的重复计算
- 合理的缓存使用
- 避免内存泄漏

**评分标准：**
- 90-100分：算法高效，资源使用合理
- 70-89分：性能可接受，无明显瓶颈
- 50-69分：存在性能问题，需要优化
- <50分：严重性能问题，必须优化

### 4. 安全性（10%）
- XSS 防护（仅用户输入处理）
- CSRF 防护（仅表单提交）
- SQL 注入防护（仅数据库操作）
- 敏感信息保护（仅涉及密码/token）
- 输入验证（仅外部数据）
- 权限检查（仅权限相关逻辑）

**评分标准：**
- 90-100分：无安全漏洞，防护措施完善
- 70-89分：基本安全，有少量潜在风险
- 50-69分：存在安全隐患，需要修复
- <50分：严重安全漏洞，必须修复

**适用范围：**
- ✅ API 接口、后端逻辑、数据处理
- ✅ 用户输入处理、表单提交
- ✅ 认证授权、敏感数据操作
- ⚠️ 纯 UI 组件、工具函数、配置文件（降低权重或跳过）

### 5. 测试覆盖（20%）
- 关键路径覆盖
- 边界条件覆盖
- 错误场景覆盖
- 测试用例质量
- 可测试性设计

**评分标准：**
- 90-100分：测试覆盖完整，用例质量高
- 70-89分：主要路径有测试，覆盖基本场景
- 50-69分：测试覆盖不足，缺少边界测试
- <50分：缺少测试或测试质量差

### 6. 文档完整性（15%）
- 类型定义（TypeScript）
- 函数注释（JSDoc）
- 复杂逻辑说明
- API 文档
- 使用示例

**评分标准：**
- 90-100分：文档完整，类型定义清晰
- 70-89分：主要部分有文档，类型基本完整
- 50-69分：文档不足，类型定义缺失
- <50分：缺少文档和类型定义

## 质量门槛

### 默认门槛
- **最低总分**：80分
- **必须通过维度**：代码规范性
- **单维度最低分**：60分

### 自定义门槛

可以根据项目需求调整：

```yaml
quality_gate:
  min_overall_score: 80        # 总分最低要求
  min_dimension_score: 60      # 单维度最低要求
  must_pass_dimensions:        # 必须通过的维度
    - code_standards
  auto_retry: true             # 不通过时自动重试
  max_retries: 3               # 最大重试次数
```

### 场景化质量配置

根据代码类型自动调整评估策略：

#### 1. 后端/API 代码（高安全要求）
```yaml
quality_profile: backend
weights:
  code_standards: 20%
  maintainability: 20%
  performance: 15%
  security: 15%          # 保持高权重
  test_coverage: 20%
  documentation: 10%
must_pass_dimensions:
  - code_standards
  - security            # 必须通过
```

#### 2. 前端 UI 组件（低安全要求）
```yaml
quality_profile: frontend_ui
weights:
  code_standards: 25%
  maintainability: 25%
  performance: 15%
  security: 5%           # 降低权重
  test_coverage: 20%
  documentation: 10%
must_pass_dimensions:
  - code_standards
```

#### 3. 工具函数/配置（最低安全要求）
```yaml
quality_profile: utility
weights:
  code_standards: 30%
  maintainability: 30%
  performance: 10%
  security: 0%           # 跳过安全检查
  test_coverage: 20%
  documentation: 10%
must_pass_dimensions:
  - code_standards
```

#### 4. 数据处理/表单（中等安全要求）
```yaml
quality_profile: data_handling
weights:
  code_standards: 20%
  maintainability: 20%
  performance: 15%
  security: 10%          # 中等权重
  test_coverage: 25%
  documentation: 10%
must_pass_dimensions:
  - code_standards
```

## 执行流程

### 1. 识别目标代码

```python
# 自动识别最近修改的文件
target_files = get_recently_modified_files()

# 或手动指定
target_files = [
    'src/components/LoginForm.vue',
    'src/utils/validation.ts'
]
```

### 2. 执行质量评估

```python
# 评估代码质量（默认配置）
result = evaluate_code_quality(
    target_files=target_files,
    min_score=80,
    must_pass_dims=['code_standards']
)

# 或使用场景化配置
result = evaluate_code_quality(
    target_files=target_files,
    profile='frontend_ui',  # 自动应用前端UI配置
    min_score=80
)

# 或完全自定义
result = evaluate_code_quality(
    target_files=target_files,
    weights={
        'code_standards': 25,
        'maintainability': 25,
        'performance': 15,
        'security': 5,
        'test_coverage': 20,
        'documentation': 10
    },
    must_pass_dims=['code_standards']
)
```

### 3. 生成评估报告

输出 JSON 格式报告：

```json
{
  "pass": true,
  "overall_score": 85,
  "gate": {
    "min_score": 80,
    "min_dimension_score": 60,
    "must_pass_dims": ["code_standards"]
  },
  "scores": {
    "code_standards": 90,
    "maintainability": 85,
    "performance": 80,
    "security": 95,
    "test_coverage": 70,
    "documentation": 80
  },
  "dimension_details": {
    "code_standards": {
      "score": 90,
      "pass": true,
      "issues": [
        {
          "severity": "low",
          "file": "src/components/LoginForm.vue",
          "line": 45,
          "reason": "函数名建议使用驼峰命名",
          "suggestion": "将 handle_submit 改为 handleSubmit"
        }
      ]
    },
    "security": {
      "score": 95,
      "pass": true,
      "issues": []
    },
    "test_coverage": {
      "score": 70,
      "pass": true,
      "issues": [
        {
          "severity": "medium",
          "file": "src/components/LoginForm.vue",
          "line": 60,
          "reason": "缺少边界条件测试",
          "suggestion": "添加空值和异常输入的测试用例"
        }
      ]
    }
  },
  "blocking_issues": [],
  "fix_instructions": [
    "建议添加边界条件测试用例",
    "优化函数命名规范"
  ],
  "summary": {
    "total_files": 2,
    "total_lines": 150,
    "total_issues": 2,
    "critical_issues": 0,
    "high_issues": 0,
    "medium_issues": 1,
    "low_issues": 1
  }
}
```

### 4. 判断是否通过并自动处理

```python
if result['pass']:
    print("✅ 质量检查通过")
    proceed_to_next_step()
else:
    print("❌ 质量检查未通过")
    if retry_count < max_retries:
        # 自动重新生成代码
        regenerate_code_with_feedback()
    else:
        # 达到最大重试次数，仍然继续（但标注质量问题）
        print(f"⚠️ 已达到最大重试次数，当前质量：{result['overall_score']}/100")
        proceed_with_quality_warning(result)
```

**重要说明：**
- ✅ 质量不达标会自动重试，不需要询问用户
- ✅ 达到最大重试次数后，会继续执行但标注质量问题
- ❌ 不会因为质量问题而中断工作流
- ❌ 不会询问用户是否需要修复

## 自动重试机制

### 重试策略（完全自动化）

```python
def auto_retry_quality_gate(target_files, max_retries=3):
    retry_count = 0

    while retry_count < max_retries:
        # 评估代码质量
        result = evaluate_code_quality(target_files)

        if result['pass']:
            return result

        # 未通过，自动重新生成代码（不询问用户）
        print(f"⚠️ 质量检查未通过（第 {retry_count + 1} 次），自动重新生成...")
        print(f"📊 当前得分：{result['overall_score']}/100")
        print(f"🎯 目标得分：{result['gate']['min_score']}/100")
        print(f"💡 改进建议：")
        for instruction in result['fix_instructions']:
            print(f"   - {instruction}")

        # 自动重新生成代码（带上改进反馈）
        regenerate_code_with_feedback(
            target_files=target_files,
            feedback=result['fix_instructions']
        )

        retry_count += 1

    # 达到最大重试次数，返回最后一次结果
    print(f"⚠️ 已达到最大重试次数（{max_retries}次）")
    print(f"📊 最终得分：{result['overall_score']}/100")
    print(f"💡 建议：虽然未达到目标分数，但代码已经过{max_retries}次优化，可以继续使用")
    return result
```

**关键特性：**
- ✅ **完全自动化** - 不会询问用户是否需要修复
- ✅ **自动重试** - 质量不达标自动重新生成（最多3次）
- ✅ **带反馈优化** - 每次重试都会根据上次的问题进行针对性改进
- ✅ **不阻塞流程** - 即使达到最大重试次数，也会继续执行（但会标注质量问题）
- ✅ **透明展示** - 展示每次重试的改进过程
            target_files=target_files,
            feedback=result['fix_instructions']
        )

        retry_count += 1

    # 达到最大重试次数
    print(f"❌ 已达到最大重试次数（{max_retries}次）")
    print(f"📊 最终得分：{result['overall_score']}/100")
    return result
```

### 重试反馈

每次重试时，将评估结果作为反馈传递给代码生成：

```python
feedback = {
    'previous_score': 75,
    'target_score': 80,
    'issues': [
        '代码复杂度过高，建议拆分函数',
        '缺少输入验证，存在安全风险',
        '缺少边界条件测试'
    ],
    'focus_areas': [
        'maintainability',
        'security',
        'test_coverage'
    ]
}

# 重新生成代码时考虑反馈
regenerate_code_with_feedback(feedback)
```

## 输出格式

### 1. 控制台输出

```
🔍 代码质量评估

📁 评估文件：
  - src/components/LoginForm.vue (120 行)
  - src/utils/validation.ts (30 行)

📊 质量评分：

  代码规范性    ████████████████████ 90/100 ✅
  可维护性      ████████████████░░░░ 85/100 ✅
  性能优化      ████████████████░░░░ 80/100 ✅
  安全性        ███████████████████░ 95/100 ✅
  测试覆盖      ██████████████░░░░░░ 70/100 ✅
  文档完整性    ████████████████░░░░ 80/100 ✅

  总分：85/100 ✅ 通过

🎯 质量门槛：
  ✅ 总分 ≥ 80
  ✅ 代码规范性 ≥ 60

📋 发现问题：2个
  🟡 Medium (1)
    - src/components/LoginForm.vue:60
      缺少边界条件测试
      建议：添加空值和异常输入的测试用例

  🟢 Low (1)
    - src/components/LoginForm.vue:45
      函数名建议使用驼峰命名
      建议：将 handle_submit 改为 handleSubmit

💡 改进建议：
  1. 添加边界条件测试用例
  2. 优化函数命名规范

✅ 质量检查通过，可以继续下一步
```

### 2. JSON 报告

保存到 `docs/quality-reports/<timestamp>-<file-slug>.json`

### 3. Markdown 报告（可选）

保存到 `docs/quality-reports/<timestamp>-<file-slug>.md`

```markdown
# 代码质量评估报告

## 基本信息
- 评估时间：2026-03-02 10:30:00
- 评估文件：2个
- 总代码行数：150行

## 质量评分

| 维度 | 得分 | 状态 |
|------|------|------|
| 代码规范性 | 90/100 | ✅ 通过 |
| 可维护性 | 85/100 | ✅ 通过 |
| 性能优化 | 80/100 | ✅ 通过 |
| 安全性 | 95/100 | ✅ 通过 |
| 测试覆盖 | 70/100 | ✅ 通过 |
| 文档完整性 | 80/100 | ✅ 通过 |
| **总分** | **85/100** | **✅ 通过** |

## 发现问题

### Medium (1)
- **文件**: src/components/LoginForm.vue:60
- **问题**: 缺少边界条件测试
- **建议**: 添加空值和异常输入的测试用例

### Low (1)
- **文件**: src/components/LoginForm.vue:45
- **问题**: 函数名建议使用驼峰命名
- **建议**: 将 handle_submit 改为 handleSubmit

## 改进建议

1. 添加边界条件测试用例
2. 优化函数命名规范

## 结论

✅ 代码质量达到标准，可以继续下一步。
```

## 与 workflow-orchestrator 集成

### 在工作流中使用

```yaml
# workflow-orchestrator 调用
steps:
  - name: coding-implementation
    output: code_files

  - name: code-quality-gate
    input: code_files
    config:
      min_score: 80
      auto_retry: true
      max_retries: 3
    on_fail:
      action: retry
      target: coding-implementation
```

### 质量检查失败处理

```python
# 在 workflow-orchestrator 中
result = call_skill('code-quality-gate', {
    'target_files': code_files,
    'min_score': 80
})

if not result['pass']:
    if mode == 'auto' and retry_count < max_retries:
        # 自动重试
        print("⚠️ 质量检查未通过，自动重新生成代码...")
        regenerate_code(feedback=result['fix_instructions'])
    else:
        # 询问用户
        action = ask_user(
            "质量检查未通过，是否重新生成代码？",
            options=['重新生成', '手动修复', '继续下一步', '停止']
        )
```

## 命令示例

### 基本使用

```bash
# 评估最近修改的文件
"请检查代码质量"

# 评估指定文件
"请检查 LoginForm.vue 的代码质量"

# 评估多个文件
"请检查以下文件的代码质量：
- src/components/LoginForm.vue
- src/utils/validation.ts"
```

### 自定义门槛

```bash
# 提高质量要求
"请检查代码质量，要求总分不低于90分"

# 指定必须通过的维度
"请检查代码质量，安全性和性能必须达到90分以上"
```

### 自动重试

```bash
# 启用自动重试
"请检查代码质量，如果不通过自动重新生成"

# 指定重试次数
"请检查代码质量，最多重试5次"
```

## 最佳实践

### 1. 何时使用

- ✅ 编码完成后立即检查
- ✅ 代码审查前检查
- ✅ 提交 PR 前检查
- ✅ 代码交付前检查

### 2. 质量门槛设置

- **严格项目**：总分 ≥ 90，单维度 ≥ 80
- **标准项目**：总分 ≥ 80，单维度 ≥ 60
- **快速原型**：总分 ≥ 70，单维度 ≥ 50

### 3. 自动重试策略

- **简单功能**：启用自动重试，最多3次
- **复杂功能**：手动修复，不启用自动重试
- **关键功能**：严格门槛 + 手动审核

### 4. 问题处理

- **Critical/High**：必须修复
- **Medium**：建议修复
- **Low**：可选修复

## 参考资源

- 评估脚本：`scripts/evaluate_code_quality.py`
- 评估规则：`references/quality-evaluation-rules.md`
- 自动重试：`scripts/auto_retry_quality.sh`
- 输出模板：`references/quality-report-template.md`
