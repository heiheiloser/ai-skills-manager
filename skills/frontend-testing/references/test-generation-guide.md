# 测试生成指南

## 测试生成流程

### 1. 分析目标代码

#### 识别代码类型
- **纯函数** → 单元测试
- **类/对象** → 单元测试 + 集成测试
- **组件** → 组件测试
- **页面** → E2E 测试

#### 提取关键信息
- 函数签名（参数、返回值）
- 依赖关系（导入的模块）
- 副作用（API 调用、状态修改）
- 边界条件（空值、极值、异常）

### 2. 设计测试用例

#### 测试用例分类

**正常场景（Happy Path）**
- 典型输入输出
- 常见使用场景
- 预期的正常流程

**边界条件（Edge Cases）**
- 空值：null, undefined, '', [], {}
- 极值：0, -1, Infinity, 最大值
- 特殊值：NaN, 负数、小数

**错误场景（Error Cases）**
- 无效输入
- 异常抛出
- 网络错误
- 权限错误

#### 测试用例优先级

**P0 - 必须测试**
- 核心功能
- 关键业务逻辑
- 数据安全相关

**P1 - 应该测试**
- 常用功能
- 用户交互
- 状态管理

**P2 - 可以测试**
- 边缘功能
- 样式相关
- 辅助功能

### 3. 生成测试代码

## 单元测试生成模板

### 纯函数测试

```typescript
// 目标函数
export function add(a: number, b: number): number {
  return a + b;
}

// 生成的测试
import { describe, it, expect } from 'vitest';
import { add } from '../math';

describe('add', () => {
  // 正常场景
  it('should add two positive numbers', () => {
    expect(add(1, 2)).toBe(3);
  });

  it('should add negative numbers', () => {
    expect(add(-1, -2)).toBe(-3);
  });

  // 边界条件
  it('should handle zero', () => {
    expect(add(0, 5)).toBe(5);
    expect(add(5, 0)).toBe(5);
  });

  it('should handle decimal numbers', () => {
    expect(add(0.1, 0.2)).toBeCloseTo(0.3);
  });
});
```

### 异步函数测试

```typescript
// 目标函数
export async function fetchUser(id: string): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  return response.json();
}

// 生成的测试
import { describe, it, expect, vi } from 'vitest';
import { fetchUser } from '../api';

describe('fetchUser', () => {
  it('should fetch user successfully', async () => {
    // Mock fetch
    global.fetch = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ id: '1', name: 'John' })
    });

    const user = await fetchUser('1');
    expect(user).toEqual({ id: '1', name: 'John' });
    expect(fetch).toHaveBeenCalledWith('/api/users/1');
  });

  it('should handle fetch error', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

    await expect(fetchUser('1')).rejects.toThrow('Network error');
  });
});
```

### 类方法测试

```typescript
// 目标类
export class Calculator {
  private result = 0;

  add(n: number): this {
    this.result += n;
    return this;
  }

  getResult(): number {
    return this.result;
  }
}

// 生成的测试
import { describe, it, expect, beforeEach } from 'vitest';
import { Calculator } from '../Calculator';

describe('Calculator', () => {
  let calculator: Calculator;

  beforeEach(() => {
    calculator = new Calculator();
  });

  describe('add', () => {
    it('should add number to result', () => {
      calculator.add(5);
      expect(calculator.getResult()).toBe(5);
    });

    it('should support chaining', () => {
      calculator.add(5).add(3);
      expect(calculator.getResult()).toBe(8);
    });
  });

  describe('getResult', () => {
    it('should return initial result as 0', () => {
      expect(calculator.getResult()).toBe(0);
    });
  });
});
```

## 组件测试生成模板

### Vue 组件测试

```typescript
// 目标组件: Button.vue
<template>
  <button
    :class="variant"
    :disabled="disabled"
    @click="handleClick"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
const props = defineProps<{
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}>();

const emit = defineEmits<{
  click: [];
}>();

const handleClick = () => {
  if (!props.disabled) {
    emit('click');
  }
};
</script>

// 生成的测试
import { mount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import Button from '../Button.vue';

describe('Button', () => {
  describe('Rendering', () => {
    it('should render slot content', () => {
      const wrapper = mount(Button, {
        slots: { default: 'Click me' }
      });
      expect(wrapper.text()).toBe('Click me');
    });

    it('should apply variant class', () => {
      const wrapper = mount(Button, {
        props: { variant: 'primary' }
      });
      expect(wrapper.classes()).toContain('primary');
    });

    it('should be disabled when disabled prop is true', () => {
      const wrapper = mount(Button, {
        props: { disabled: true }
      });
      expect(wrapper.attributes('disabled')).toBeDefined();
    });
  });

  describe('Interaction', () => {
    it('should emit click event on click', async () => {
      const wrapper = mount(Button);
      await wrapper.trigger('click');
      expect(wrapper.emitted('click')).toBeTruthy();
      expect(wrapper.emitted('click')).toHaveLength(1);
    });

    it('should not emit click when disabled', async () => {
      const wrapper = mount(Button, {
        props: { disabled: true }
      });
      await wrapper.trigger('click');
      expect(wrapper.emitted('click')).toBeFalsy();
    });
  });
});
```

### React 组件测试

```typescript
// 目标组件: Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  disabled,
  onClick,
  children
}: ButtonProps) {
  return (
    <button
      className={variant}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

// 生成的测试
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from '../Button';

describe('Button', () => {
  describe('Rendering', () => {
    it('should render children', () => {
      render(<Button>Click me</Button>);
      expect(screen.getByText('Click me')).toBeInTheDocument();
    });

    it('should apply variant class', () => {
      render(<Button variant="primary">Click</Button>);
      expect(screen.getByRole('button')).toHaveClass('primary');
    });

    it('should be disabled when disabled prop is true', () => {
      render(<Button disabled>Click</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
    });
  });

  describe('Interaction', () => {
    it('should call onClick when clicked', () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick}>Click</Button>);

      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should not call onClick when disabled', () => {
      const handleClick = vi.fn();
      render(<Button disabled onClick={handleClick}>Click</Button>);

      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).not.toHaveBeenCalled();
    });
  });
});
```

## E2E 测试生成模板

### 用户流程测试

```typescript
// 场景：用户登录流程
import { test, expect } from '@playwright/test';

test.describe('User Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should login with valid credentials', async ({ page }) => {
    // 填写表单
    await page.fill('[name="email"]', 'user@example.com');
    await page.fill('[name="password"]', 'password123');

    // 提交表单
    await page.click('button[type="submit"]');

    // 验证跳转
    await expect(page).toHaveURL('/dashboard');

    // 验证用户信息显示
    await expect(page.locator('.user-name')).toContainText('John Doe');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.fill('[name="email"]', 'wrong@example.com');
    await page.fill('[name="password"]', 'wrong');
    await page.click('button[type="submit"]');

    // 验证错误提示
    await expect(page.locator('.error-message')).toBeVisible();
    await expect(page.locator('.error-message')).toContainText('Invalid credentials');

    // 验证仍在登录页
    await expect(page).toHaveURL('/login');
  });

  test('should validate required fields', async ({ page }) => {
    // 不填写直接提交
    await page.click('button[type="submit"]');

    // 验证表单验证
    await expect(page.locator('[name="email"]:invalid')).toBeVisible();
    await expect(page.locator('[name="password"]:invalid')).toBeVisible();
  });

  test('should navigate to register page', async ({ page }) => {
    await page.click('text=Create account');
    await expect(page).toHaveURL('/register');
  });
});
```

## 测试数据准备

### Mock 数据

```typescript
// test/fixtures/users.ts
export const mockUser = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  role: 'user'
};

export const mockUsers = [
  mockUser,
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'admin' }
];
```

### Mock API

```typescript
// test/mocks/api.ts
import { vi } from 'vitest';
import { mockUser } from '../fixtures/users';

export const mockApi = {
  getUser: vi.fn().mockResolvedValue(mockUser),
  updateUser: vi.fn().mockResolvedValue({ success: true }),
  deleteUser: vi.fn().mockResolvedValue({ success: true })
};
```

## 测试生成检查清单

生成测试后，确保：

- [ ] 测试文件命名正确（`.test.ts` 或 `.spec.ts`）
- [ ] 测试描述清晰（describe 和 it 的描述）
- [ ] 覆盖正常场景
- [ ] 覆盖边界条件
- [ ] 覆盖错误场景
- [ ] Mock 外部依赖
- [ ] 测试独立性（不依赖其他测试）
- [ ] 测试可读性（代码清晰易懂）
- [ ] 添加必要的注释
- [ ] 提供运行说明
