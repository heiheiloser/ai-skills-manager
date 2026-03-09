---
name: code-review
description: 对指定代码文件或模块进行静态代码审查，输出结构化 Markdown 报告并存入项目 docs/code-review/ 目录。支持多语言/框架，重点关注 SOLID 原则、安全性、性能、错误处理、边界条件。适用场景：单文件/模块审查、PR 前检查、重构风险评估。触发关键词：代码审查、code review、审查代码、评审、找问题、风险检查、检查代码。
---

# Code Review Skill

## 核心原则

- **以问题发现为主**：结论以"问题发现"为主，不做无依据的表扬
- **可定位**：每条问题须可定位（文件 + 行号），并给出修复建议
- **区分确定性**：区分"确定性问题"（代码逻辑可直接证明）和"猜测性问题"（需结合运行时才能确认）
- **严重级别**：`critical`（阻断功能）/ `high`（影响部分用户或数据）/ `medium`（潜在 bug / 可维护性差）/ `low`（风格 / 命名 / 冗余）

## 审查重点（参考 SOLID + 安全 + 性能 + 错误处理 + 边界条件）

### 1. SOLID 原则
- 单一职责：函数/类是否职责单一？
- 开闭原则：是否易于扩展而无需修改？
- 里氏替换：继承关系是否合理？
- 接口隔离：接口是否精简？
- 依赖倒置：是否依赖抽象而非具体实现？

### 2. 安全性
- 输入验证：用户输入是否验证？
- XSS 防护：是否转义 HTML？
- SQL 注入：是否使用参数化查询？
- 认证授权：权限检查是否完善？
- 敏感信息：是否泄露敏感数据？

### 3. 性能
- 算法效率：时间/空间复杂度是否合理？
- 重复计算：是否缓存结果？
- 内存泄漏：是否清理资源？
- 大数据处理：是否分页/分批？

### 4. 错误处理
- 异常捕获：是否有 try-catch？
- 用户反馈：错误提示是否友好？
- 容错处理：是否有降级方案？
- 防重复提交：是否防止重复操作？

### 5. 边界条件
- 空值处理：是否检查 null/undefined？
- 数组越界：是否检查索引范围？
- 数值边界：是否处理除零、溢出？
- 并发竞态：是否存在竞态条件？

## 执行流程

1. **确定范围**：读取目标文件，若涉及多文件则一并读取直接依赖
2. **识别技术栈**：自动识别代码语言和框架（Vue/React/Node.js/Python 等）
3. **选择检查清单**：
   - 通用检查：`references/universal-code-quality-checklist.md`（必读，适用所有语言）
   - Vue3 + TypeScript：`references/vue3-ts-checklist.md`
   - React + TypeScript：`references/react-ts-checklist.md`（如有）
   - 其他框架：优先使用通用检查清单
4. **静态审查**：按检查清单逐项检查，重点关注：
   - SOLID 原则
   - 安全性（输入验证、XSS、SQL 注入等）
   - 性能（算法效率、内存泄漏等）
   - 错误处理（异常捕获、用户反馈等）
   - 边界条件（空值、数组越界、并发竞态等）
5. **写报告**：按 `references/output-template.md` 格式输出
6. **保存报告**：在项目根目录 `docs/code-review/` 下创建报告文件（目录不存在则先创建）

## 报告路径约定

```
docs/code-review/
└── YYYY-MM-DD-<文件名去掉扩展名>.md
```

示例：审查 `SimilarTable.vue` → `docs/code-review/2026-02-27-SimilarTable.md`

## 参考资源

- **通用检查清单**：`references/universal-code-quality-checklist.md`（必读，适用所有语言）
  - SOLID 原则
  - 安全性（输入验证、XSS、SQL 注入、认证授权等）
  - 性能（算法效率、内存泄漏、大数据处理等）
  - 错误处理（异常捕获、用户反馈、容错处理等）
  - 边界条件（空值、数组越界、数值边界、并发竞态等）
  - 代码可读性与可维护性
- **Vue3 + TypeScript 检查清单**：`references/vue3-ts-checklist.md`（Vue 项目必读）
- **报告模板**：`references/output-template.md`（必读，输出前加载）

## 使用示例

### 基本使用
```bash
# 审查单个文件
"请审查 src/components/LoginForm.vue"

# 审查多个文件
"请审查 src/utils/request.ts 和 src/api/user.ts"

# 审查整个模块
"请审查 src/modules/user-management 模块"
```

### 指定审查重点
```bash
# 重点关注安全性
"请审查 src/api/auth.ts，重点关注安全性"

# 重点关注性能
"请审查 src/components/DataTable.vue，重点关注性能"

# 重点关注边界条件
"请审查 src/utils/calculate.ts，重点关注边界条件处理"
```

### 指定严重级别
```bash
# 只报告 high 及以上问题
"请审查代码，只报告 high 和 critical 问题"

# 报告所有问题
"请审查代码，报告所有问题包括 low 级别"
```

## 与工作流集成

### 被 workflow-orchestrator 调用

当在工作流中使用时，支持以下配置：

```yaml
code-review:
  input: code_files
  config:
    severity_threshold: medium    # 只报告 medium 及以上问题
    auto_fix: false              # 是否自动修复问题
  output: review_report
```

### 输出格式增强

完成审查后，输出包含：

```markdown
## 审查完成

✅ 代码审查已完成

📄 审查报告：docs/code-review/2026-03-02-LoginForm.md

📊 问题统计：
  - Critical: 0
  - High: 0
  - Medium: 1
  - Low: 2

---

## 下一步建议

💡 **问题修复**

发现 3 个问题，建议处理：

1. **Medium 问题（1个）**
   - 缺少边界条件测试
   建议：添加空值和异常输入的测试用例

2. **Low 问题（2个）**
   - 函数命名不规范
   - 缺少注释

💡 **后续步骤**

1. **修复问题**（推荐）
   ```
   "请根据审查报告优化代码"
   ```

2. **生成测试**
   ```
   "请为审查的代码生成测试"
   ```

3. **继续工作流**
   ```
   "请继续执行：代码优化 → 测试生成"
   ```

💡 **如果问题较少或不重要**

可以直接进入测试阶段：
```
"跳过优化，直接生成测试"
```
```
