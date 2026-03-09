# Bug 修复报告模板

## 基本信息

- **报告日期**: YYYY-MM-DD
- **Bug ID**: [如果有]
- **严重程度**: Critical / High / Medium / Low
- **影响范围**: [描述影响的功能/用户]

---

## 问题描述

### 用户报告
[用户描述的问题现象]

### 复现步骤
1. [步骤 1]
2. [步骤 2]
3. [步骤 3]

### 预期行为
[应该发生什么]

### 实际行为
[实际发生了什么]

---

## 错误信息

### 错误类型
[TypeError / ReferenceError / Network Error / ...]

### 错误消息
```
[完整的错误消息]
```

### 堆栈追踪
```
[完整的堆栈追踪]
```

### 关键位置
- **文件**: `path/to/file.ts`
- **行号**: 123
- **函数**: `functionName`

---

## 根因分析

### 问题根源
[问题的真正原因，而不是表面现象]

### 为什么会发生
[解释导致问题的机制]

### 触发条件
[什么情况下会触发这个问题]

### 相关代码
```typescript
// 问题代码
[有问题的代码片段]
```

---

## 修复方案

### 修复策略
[选择的修复方式：防御性编程/逻辑修正/重构/...]

### 代码修改

#### 文件: `path/to/file.ts:123`
```typescript
// ❌ 修改前
[原代码]

// ✅ 修改后
[新代码]
```

#### 文件: `path/to/another.ts:45`
```typescript
// ❌ 修改前
[原代码]

// ✅ 修改后
[新代码]
```

### 修改说明
[解释为什么这样修改，修改的原理]

### 风险评估
- **影响范围**: [这个修改会影响哪些功能]
- **向后兼容**: [是否兼容旧版本]
- **性能影响**: [是否有性能影响]
- **其他风险**: [其他需要注意的风险]

---

## 验证方法

### 手动测试
1. [测试步骤 1]
2. [测试步骤 2]
3. [测试步骤 3]

### 测试场景
- [ ] 正常场景
- [ ] 边界条件
- [ ] 错误场景
- [ ] 相关功能

### 预期结果
[修复后应该看到的结果]

---

## 防回归措施

### 测试用例

#### 单元测试
```typescript
describe('functionName', () => {
  it('should handle null value', () => {
    // 测试空值情况
    expect(functionName(null)).toBe(expected);
  });

  it('should handle edge case', () => {
    // 测试边界条件
    expect(functionName(edgeCase)).toBe(expected);
  });
});
```

#### 集成测试
```typescript
describe('Feature', () => {
  it('should work correctly after fix', () => {
    // 测试完整流程
  });
});
```

### 代码改进建议

1. **类型安全**
   ```typescript
   // 添加类型注解
   function foo(param: string | null): string {
     return param ?? 'default';
   }
   ```

2. **输入验证**
   ```typescript
   // 添加参数校验
   if (!isValid(input)) {
     throw new Error('Invalid input');
   }
   ```

3. **错误处理**
   ```typescript
   // 添加错误处理
   try {
     riskyOperation();
   } catch (error) {
     handleError(error);
   }
   ```

### 相关风险点
[列出代码中类似的风险点，建议一并检查]

---

## 总结

### 关键要点
- [要点 1]
- [要点 2]
- [要点 3]

### 经验教训
[从这个 bug 中学到的经验]

### 后续行动
- [ ] [行动项 1]
- [ ] [行动项 2]
- [ ] [行动项 3]

---

## 附录

### 相关链接
- Issue: [链接]
- PR: [链接]
- 文档: [链接]

### 参考资料
- [相关文档或讨论]

### 环境信息
- **浏览器**: Chrome 120 / Firefox 121 / Safari 17
- **Node 版本**: v18.17.0
- **框架版本**: Vue 3.4.0 / React 18.2.0
- **依赖版本**: [关键依赖的版本]
