---
name: frontend-testing
description: 前端测试生成助手。为组件、函数、页面生成单元测试、组件测试和 E2E 测试。支持 Jest/Vitest + Testing Library + Playwright/Cypress。适用场景：新功能测试、重构后验证、提升测试覆盖率。触发关键词：写测试、添加测试、单元测试、组件测试、E2E测试、test、testing、测试覆盖率。
---

# Frontend Testing Skill

## 核心能力

1. **单元测试** - 为函数、工具类生成单元测试
2. **组件测试** - 为 Vue/React 组件生成测试
3. **E2E 测试** - 为用户流程生成端到端测试
4. **测试覆盖** - 分析并提升测试覆盖率

## 触发方式

### 1. 用户主动请求（主要方式）
- "帮我写测试"
- "给这个组件添加单元测试"
- "生成 E2E 测试"
- "提升测试覆盖率"

### 2. 编码完成后的轻量提示（可选）
当 `coding-implementation` 完成后，在响应末尾添加：

> 💡 **提示**：代码已完成，可以使用 "写测试" 命令为新增代码生成测试用例。

## 支持的测试框架

### 单元测试
- **Jest** - React 项目常用
- **Vitest** - Vite 项目推荐

### 组件测试
- **@testing-library/vue** - Vue 组件测试
- **@testing-library/react** - React 组件测试

### E2E 测试
- **Playwright** - 现代化 E2E 测试（推荐）
- **Cypress** - 流行的 E2E 测试框架

## 执行流程

### 1. 识别测试类型

根据用户请求和代码类型判断：

| 代码类型 | 测试类型 | 测试框架 |
|---------|---------|---------|
| 纯函数/工具类 | 单元测试 | Jest/Vitest |
| Vue/React 组件 | 组件测试 | Testing Library |
| 用户流程 | E2E 测试 | Playwright/Cypress |

### 2. 分析目标代码

- 读取目标文件
- 识别导出的函数/组件
- 分析输入输出
- 识别边界条件
- 检查依赖关系

### 3. 生成测试用例

按照 `references/test-generation-guide.md` 生成测试：

- **单元测试**: 覆盖正常场景、边界条件、错误场景
- **组件测试**: 覆盖渲染、交互、状态变化
- **E2E 测试**: 覆盖完整用户流程

### 4. 输出测试文件

测试文件命名规范：
```
src/utils/format.ts
  → src/utils/__tests__/format.test.ts

src/components/UserProfile.vue
  → src/components/__tests__/UserProfile.spec.ts

e2e/
  → e2e/user-login.spec.ts
```

### 5. **[新增] 自动运行测试（默认启用）**

- 测试文件生成后自动运行测试
- 收集测试结果和覆盖率
- 测试失败时自动触发 `bug-fix-debugger`
- 可通过指令关闭："只生成测试，不要运行"

## 测试类型详解

### 单元测试（Unit Test）

**适用场景：**
- 纯函数
- 工具类
- 业务逻辑函数
- API 封装

**测试要点：**
- 正常输入输出
- 边界条件（空值、极值）
- 错误处理
- 异步操作

**示例：**
```typescript
// src/utils/format.ts
export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

// src/utils/__tests__/format.test.ts
import { describe, it, expect } from 'vitest';
import { formatPrice } from '../format';

describe('formatPrice', () => {
  it('should format positive number', () => {
    expect(formatPrice(10)).toBe('$10.00');
  });

  it('should format decimal number', () => {
    expect(formatPrice(10.5)).toBe('$10.50');
  });

  it('should handle zero', () => {
    expect(formatPrice(0)).toBe('$0.00');
  });
});
```

### 组件测试（Component Test）

**适用场景：**
- Vue/React 组件
- 组件交互
- 状态管理
- Props 验证

**测试要点：**
- 组件渲染
- 用户交互（点击、输入）
- Props 传递
- 事件触发
- 条件渲染

**Vue 示例：**
```typescript
// src/components/__tests__/Counter.spec.ts
import { mount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import Counter from '../Counter.vue';

describe('Counter', () => {
  it('should render initial count', () => {
    const wrapper = mount(Counter, {
      props: { initialCount: 5 }
    });
    expect(wrapper.text()).toContain('5');
  });

  it('should increment on button click', async () => {
    const wrapper = mount(Counter);
    await wrapper.find('button').trigger('click');
    expect(wrapper.text()).toContain('1');
  });

  it('should emit event on increment', async () => {
    const wrapper = mount(Counter);
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('change')).toBeTruthy();
  });
});
```

**React 示例：**
```typescript
// src/components/__tests__/Counter.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Counter from '../Counter';

describe('Counter', () => {
  it('should render initial count', () => {
    render(<Counter initialCount={5} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('should increment on button click', () => {
    render(<Counter />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});
```

### E2E 测试（End-to-End Test）

**适用场景：**
- 用户完整流程
- 多页面交互
- 表单提交
- 登录注册
- 购物流程

**测试要点：**
- 页面导航
- 表单填写
- 按钮点击
- 数据验证
- 错误处理

**Playwright 示例：**
```typescript
// e2e/user-login.spec.ts
import { test, expect } from '@playwright/test';

test.describe('User Login', () => {
  test('should login successfully', async ({ page }) => {
    // 访问登录页
    await page.goto('/login');

    // 填写表单
    await page.fill('[name="email"]', 'user@example.com');
    await page.fill('[name="password"]', 'password123');

    // 点击登录
    await page.click('button[type="submit"]');

    // 验证跳转
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'wrong@example.com');
    await page.fill('[name="password"]', 'wrong');
    await page.click('button[type="submit"]');

    // 验证错误提示
    await expect(page.locator('.error')).toContainText('Invalid credentials');
  });
});
```

## 测试覆盖策略

参考 `references/test-coverage-strategy.md`：

### 优先级 1：核心业务逻辑
- 支付流程
- 用户认证
- 数据处理
- 关键计算

### 优先级 2：常用组件
- 表单组件
- 列表组件
- 弹窗组件
- 导航组件

### 优先级 3：工具函数
- 格式化函数
- 验证函数
- 转换函数

## 测试最佳实践

参考 `references/testing-best-practices.md`：

1. **测试命名** - 清晰描述测试内容
2. **AAA 模式** - Arrange, Act, Assert
3. **独立性** - 测试之间互不影响
4. **可读性** - 测试代码易于理解
5. **覆盖率** - 关注关键路径，不追求 100%

## 输出格式

### 测试文件结构
```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ComponentToTest } from '../ComponentToTest';

describe('ComponentToTest', () => {
  // 测试前准备
  beforeEach(() => {
    // setup
  });

  // 测试后清理
  afterEach(() => {
    // cleanup
  });

  describe('Feature 1', () => {
    it('should do something', () => {
      // Arrange
      const input = 'test';

      // Act
      const result = doSomething(input);

      // Assert
      expect(result).toBe('expected');
    });
  });

  describe('Feature 2', () => {
    it('should handle edge case', () => {
      // test code
    });
  });
});
```

### 测试说明
生成测试后，提供简短说明：

```markdown
## 生成的测试

### 文件: `src/utils/__tests__/format.test.ts`
- ✅ 正常场景测试
- ✅ 边界条件测试
- ✅ 错误处理测试

### 运行测试
\`\`\`bash
npm run test
# 或
npm run test:watch
\`\`\`

### 测试覆盖率
\`\`\`bash
npm run test:coverage
\`\`\`
```

## 参考资源

- 测试生成指南：`references/test-generation-guide.md`
- 测试覆盖策略：`references/test-coverage-strategy.md`
- 测试最佳实践：`references/testing-best-practices.md`

## 与工作流集成

### 测试执行行为

**默认行为（推荐）：**
```bash
# 直接使用，自动生成并运行测试
"请为 LoginForm 组件生成测试"

执行流程：
1. 分析目标代码
2. 生成测试用例
3. 自动运行测试
4. 收集测试结果和覆盖率
5. 如果测试失败，自动触发 bug-fix-debugger
6. 输出测试结果 + 覆盖率报告
```

**只生成不运行：**
```bash
# 明确指令跳过测试运行
"请为 LoginForm 组件生成测试，不要运行"
"只生成测试文件，我自己运行"

执行流程：
1. 分析目标代码
2. 生成测试用例
3. 跳过测试运行
4. 输出测试文件（会提示建议运行测试）
```

### 被 workflow-orchestrator 调用

当在工作流中使用时，支持以下配置：

```yaml
frontend-testing:
  input: code_files
  config:
    test_types: ['unit', 'component']  # 测试类型
    coverage_target: 80                # 目标覆盖率
    auto_run: true                     # 是否自动运行测试（默认 true）
    auto_fix_on_fail: true             # 测试失败时自动修复（默认 true）
  output: test_files
```

### 输出格式增强

完成测试生成和运行后，输出包含：

```markdown
## 测试完成

✅ 测试文件已生成并运行

📁 生成的测试文件：
  - src/components/__tests__/LoginForm.spec.ts (5个测试用例)
  - src/utils/__tests__/validation.test.ts (8个测试用例)

---

## 测试结果

✅ 所有测试通过

📊 测试统计：
  - 总测试数：13
  - 通过：13 ✅
  - 失败：0
  - 跳过：0

📈 测试覆盖率：
  - 语句覆盖率：92%
  - 分支覆盖率：88%
  - 函数覆盖率：95%
  - 行覆盖率：91%

⏱️ 执行时间：2.5s

---

## 下一步建议

💡 **继续工作流**

测试已通过，可以：

1. **代码审查**
   ```
   "请审查代码"
   ```

2. **提交代码**
   ```bash
   git add .
   git commit -m "feat: 实现用户登录功能"
   ```

3. **生成工作流总结**
   ```
   "请生成工作流总结报告"
   ```
```

**如果测试失败（自动修复）：**

```markdown
## 测试完成

✅ 测试文件已生成并运行

📁 生成的测试文件：
  - src/components/__tests__/LoginForm.spec.ts (5个测试用例)

---

## 测试结果

❌ 部分测试失败

📊 测试统计：
  - 总测试数：5
  - 通过：3 ✅
  - 失败：2 ❌
  - 跳过：0

❌ 失败的测试：

1. **LoginForm should validate email**
   - 文件：src/components/__tests__/LoginForm.spec.ts:25
   - 错误：Expected 'invalid email' but got 'undefined'
   - 原因：formData 未初始化

2. **LoginForm should handle submit**
   - 文件：src/components/__tests__/LoginForm.spec.ts:35
   - 错误：TypeError: Cannot read property 'email' of undefined
   - 原因：空值访问

---

## 自动修复中...

🔧 已触发 bug-fix-debugger 自动修复测试失败问题

修复内容：
1. 初始化 formData 对象
2. 添加空值检查

✅ 修复完成，重新运行测试...

---

## 测试结果（修复后）

✅ 所有测试通过

📊 测试统计：
  - 总测试数：5
  - 通过：5 ✅
  - 失败：0

---

## 下一步建议

（同上）
```

**如果跳过了测试运行：**

```markdown
## 测试生成完成

✅ 测试文件已生成

📁 生成的测试文件：
  - src/components/__tests__/LoginForm.spec.ts (5个测试用例)
  - src/utils/__tests__/validation.test.ts (8个测试用例)

---

⚠️ **已跳过测试运行**

根据你的要求，已跳过自动运行测试。

💡 **建议**：手动运行测试验证功能：

```bash
# 运行所有测试
npm run test

# 运行特定测试
npm run test LoginForm.spec.ts

# 查看覆盖率
npm run test:coverage
```

---

## 下一步建议

运行测试后，可以：

1. **如果测试失败**
   ```
   "测试失败了，错误信息是：[错误信息]"
   ```

2. **如果测试通过**
   ```
   "测试已通过，请继续工作流"
   ```
```
