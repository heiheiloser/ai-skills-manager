# 测试最佳实践

## 1. 测试命名

### 清晰描述测试内容

**❌ 不好的命名**：
```typescript
it('test 1', () => {});
it('works', () => {});
it('should work correctly', () => {});
```

**✅ 好的命名**：
```typescript
it('should return formatted price with dollar sign', () => {});
it('should throw error when input is negative', () => {});
it('should emit change event when button is clicked', () => {});
```

### 命名模式

**推荐模式**：`should [expected behavior] when [condition]`

```typescript
describe('UserProfile', () => {
  it('should display user name when user is logged in', () => {});
  it('should show login button when user is not logged in', () => {});
  it('should disable submit button when form is invalid', () => {});
});
```

## 2. AAA 模式

### Arrange, Act, Assert

```typescript
it('should calculate total price', () => {
  // Arrange - 准备测试数据
  const items = [
    { price: 10, quantity: 2 },
    { price: 5, quantity: 3 }
  ];

  // Act - 执行被测试的操作
  const total = calculateTotal(items);

  // Assert - 验证结果
  expect(total).toBe(35);
});
```

### 保持清晰分离

```typescript
// ✅ 好的实践
it('should add item to cart', () => {
  // Arrange
  const cart = new Cart();
  const item = { id: 1, name: 'Book', price: 10 };

  // Act
  cart.addItem(item);

  // Assert
  expect(cart.items).toHaveLength(1);
  expect(cart.items[0]).toEqual(item);
});

// ❌ 不好的实践 - 混在一起
it('should add item to cart', () => {
  const cart = new Cart();
  cart.addItem({ id: 1, name: 'Book', price: 10 });
  expect(cart.items).toHaveLength(1);
  const item = cart.items[0];
  expect(item.id).toBe(1);
});
```

## 3. 测试独立性

### 每个测试应该独立

**❌ 不好的实践 - 测试相互依赖**：
```typescript
describe('Counter', () => {
  let counter: Counter;

  it('should initialize to 0', () => {
    counter = new Counter();
    expect(counter.value).toBe(0);
  });

  it('should increment', () => {
    // 依赖上一个测试
    counter.increment();
    expect(counter.value).toBe(1);
  });
});
```

**✅ 好的实践 - 测试独立**：
```typescript
describe('Counter', () => {
  let counter: Counter;

  beforeEach(() => {
    counter = new Counter();
  });

  it('should initialize to 0', () => {
    expect(counter.value).toBe(0);
  });

  it('should increment', () => {
    counter.increment();
    expect(counter.value).toBe(1);
  });
});
```

### 使用 beforeEach/afterEach

```typescript
describe('Database', () => {
  let db: Database;

  beforeEach(async () => {
    // 每个测试前准备
    db = new Database();
    await db.connect();
  });

  afterEach(async () => {
    // 每个测试后清理
    await db.disconnect();
  });

  it('should insert record', async () => {
    await db.insert({ name: 'John' });
    const records = await db.findAll();
    expect(records).toHaveLength(1);
  });
});
```

## 4. 一个测试一个断言（建议）

### 关注单一职责

**✅ 推荐 - 每个测试关注一个方面**：
```typescript
describe('formatPrice', () => {
  it('should add dollar sign', () => {
    expect(formatPrice(10)).toContain('$');
  });

  it('should format to 2 decimal places', () => {
    expect(formatPrice(10)).toBe('$10.00');
  });

  it('should handle decimal input', () => {
    expect(formatPrice(10.5)).toBe('$10.50');
  });
});
```

**⚠️ 可接受 - 相关的多个断言**：
```typescript
it('should create user with correct properties', () => {
  const user = createUser({ name: 'John', age: 30 });

  // 这些断言都在验证同一个对象的不同属性
  expect(user.name).toBe('John');
  expect(user.age).toBe(30);
  expect(user.id).toBeDefined();
});
```

## 5. Mock 和 Stub

### 只 Mock 必要的依赖

**✅ 好的实践**：
```typescript
it('should fetch user data', async () => {
  // 只 Mock 外部 API
  const mockFetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ id: 1, name: 'John' })
  });
  global.fetch = mockFetch;

  const user = await fetchUser('1');

  expect(user).toEqual({ id: 1, name: 'John' });
  expect(mockFetch).toHaveBeenCalledWith('/api/users/1');
});
```

### 避免过度 Mock

**❌ 不好的实践 - Mock 太多**：
```typescript
// Mock 了所有依赖，测试失去意义
it('should process data', () => {
  const mockParser = vi.fn().mockReturnValue('parsed');
  const mockValidator = vi.fn().mockReturnValue(true);
  const mockFormatter = vi.fn().mockReturnValue('formatted');

  // 实际上没有测试任何真实逻辑
  const result = processData('data', mockParser, mockValidator, mockFormatter);
  expect(result).toBe('formatted');
});
```

## 6. 测试边界条件

### 覆盖边界情况

```typescript
describe('divide', () => {
  it('should divide two numbers', () => {
    expect(divide(10, 2)).toBe(5);
  });

  // 边界条件
  it('should handle division by zero', () => {
    expect(() => divide(10, 0)).toThrow('Division by zero');
  });

  it('should handle negative numbers', () => {
    expect(divide(-10, 2)).toBe(-5);
  });

  it('should handle decimal results', () => {
    expect(divide(10, 3)).toBeCloseTo(3.33, 2);
  });

  it('should handle zero dividend', () => {
    expect(divide(0, 5)).toBe(0);
  });
});
```

### 常见边界条件

- **数字**: 0, -1, Infinity, NaN, 最大值/最小值
- **字符串**: '', 空格, 特殊字符, 超长字符串
- **数组**: [], 单元素, 大数组
- **对象**: {}, null, undefined
- **日期**: 过去, 未来, 无效日期

## 7. 异步测试

### 正确处理异步操作

**✅ 使用 async/await**：
```typescript
it('should fetch data', async () => {
  const data = await fetchData();
  expect(data).toBeDefined();
});
```

**✅ 使用 done 回调**：
```typescript
it('should call callback', (done) => {
  asyncOperation((result) => {
    expect(result).toBe('success');
    done();
  });
});
```

**❌ 忘记等待异步操作**：
```typescript
// 错误 - 测试会在异步操作完成前结束
it('should fetch data', () => {
  fetchData().then(data => {
    expect(data).toBeDefined(); // 可能不会执行
  });
});
```

## 8. 测试可读性

### 使用辅助函数

**✅ 提取重复的设置代码**：
```typescript
function createTestUser(overrides = {}) {
  return {
    id: '1',
    name: 'John',
    email: 'john@example.com',
    ...overrides
  };
}

it('should update user name', () => {
  const user = createTestUser({ name: 'Jane' });
  // ...
});
```

### 使用描述性变量名

**❌ 不好的命名**：
```typescript
it('test', () => {
  const a = 10;
  const b = 5;
  const c = a + b;
  expect(c).toBe(15);
});
```

**✅ 好的命名**：
```typescript
it('should calculate total price', () => {
  const itemPrice = 10;
  const shippingCost = 5;
  const totalPrice = itemPrice + shippingCost;
  expect(totalPrice).toBe(15);
});
```

## 9. 避免测试实现细节

### 测试行为，不是实现

**❌ 测试实现细节**：
```typescript
it('should call internal method', () => {
  const component = new Component();
  const spy = vi.spyOn(component, '_internalMethod');

  component.doSomething();

  expect(spy).toHaveBeenCalled(); // 脆弱的测试
});
```

**✅ 测试公共行为**：
```typescript
it('should update display when button is clicked', () => {
  const component = mount(Component);

  component.find('button').trigger('click');

  expect(component.text()).toContain('Updated');
});
```

## 10. 测试错误场景

### 不只测试成功路径

```typescript
describe('login', () => {
  // 成功场景
  it('should login with valid credentials', async () => {
    const result = await login('user@example.com', 'password');
    expect(result.success).toBe(true);
  });

  // 错误场景
  it('should reject invalid email', async () => {
    await expect(login('invalid', 'password'))
      .rejects.toThrow('Invalid email');
  });

  it('should reject wrong password', async () => {
    await expect(login('user@example.com', 'wrong'))
      .rejects.toThrow('Invalid credentials');
  });

  it('should handle network error', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'));
    await expect(login('user@example.com', 'password'))
      .rejects.toThrow('Network error');
  });
});
```

## 11. 测试性能

### 保持测试快速

- 避免真实的网络请求
- 避免真实的数据库操作
- 避免不必要的等待
- 使用并行执行

```typescript
// ✅ 快速测试
it('should format date', () => {
  expect(formatDate(new Date('2024-01-01'))).toBe('2024-01-01');
});

// ❌ 慢速测试
it('should wait for animation', async () => {
  await new Promise(resolve => setTimeout(resolve, 1000)); // 避免
});
```

## 12. 测试组织

### 合理的测试结构

```typescript
describe('UserService', () => {
  describe('createUser', () => {
    it('should create user with valid data', () => {});
    it('should validate email format', () => {});
    it('should hash password', () => {});
  });

  describe('updateUser', () => {
    it('should update user properties', () => {});
    it('should not update immutable fields', () => {});
  });

  describe('deleteUser', () => {
    it('should soft delete user', () => {});
    it('should require admin permission', () => {});
  });
});
```

## 测试反模式

### 避免这些常见错误

1. **测试过于脆弱** - 依赖实现细节
2. **测试过于宽泛** - 一个测试测太多东西
3. **测试相互依赖** - 测试顺序影响结果
4. **过度 Mock** - Mock 了所有依赖
5. **忽略边界条件** - 只测试正常情况
6. **测试命名不清** - 看不懂测试在测什么
7. **重复的测试代码** - 没有提取公共逻辑
8. **忽略异步** - 异步操作没有正确等待

## 测试检查清单

写完测试后，检查：

- [ ] 测试命名清晰描述了测试内容
- [ ] 使用了 AAA 模式
- [ ] 测试是独立的
- [ ] 只 Mock 了必要的依赖
- [ ] 覆盖了边界条件
- [ ] 正确处理了异步操作
- [ ] 测试代码易于理解
- [ ] 测试的是行为而不是实现
- [ ] 包含了错误场景
- [ ] 测试运行快速
