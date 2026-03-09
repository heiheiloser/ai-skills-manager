---
name: coding-implementation
description: 基于需求分析或详细设计文档执行实际编码实现。支持自动识别 Vue/React 技术栈并套用对应实现规范。适用场景：用户要求按 PRD/技术方案落地代码、补全模块、重构实现、联调接口并验证可运行性。触发关键词：编码实现、代码落地、按方案开发、实现功能、开发任务。
---

# Coding Implementation

## 何时使用

当用户已经有需求描述、PRD、技术方案文档，希望直接进入编码实现阶段时使用。

## 输入优先级

1. `docs/technical-design/*.md` 详细设计文档
2. PRD 或需求文本
3. 当前项目代码与规范（`AGENTS.md`、`policies/`、现有目录结构）

## 默认产物

- 代码改动（按项目结构落地）
- 实施记录文档：`docs/implementation/<YYYY-MM-DD>-<feature-slug>.md`

## 执行流程

### 第一步：项目技术栈分析（必须）

**在编写任何代码之前，必须先分析项目现有技术栈和依赖：**

1. **读取 package.json**
   - 识别 UI 组件库（Ant Design、Element Plus、Material-UI、Chakra UI 等）
   - 识别工具库（axios、lodash、dayjs、moment 等）
   - 识别状态管理（Vuex、Pinia、Redux、Zustand、MobX 等）
   - 识别路由库（Vue Router、React Router 等）
   - 识别表单库（VeeValidate、Formik、React Hook Form 等）

2. **分析现有代码结构**
   - 查看 `src/` 目录结构
   - 识别已有的工具函数（`src/utils/`）
   - 识别已有的 API 封装（`src/api/`）
   - 识别已有的组件（`src/components/`）
   - 识别代码风格和命名规范

3. **识别项目框架**
   - Vue 2 / Vue 3 (Composition API / Options API)
   - React (Class Components / Hooks)
   - Next.js / Nuxt.js
   - TypeScript / JavaScript

4. **生成技术栈清单**
   ```markdown
   ## 项目技术栈分析

   ### 框架
   - Vue 3.3.4 (Composition API)
   - TypeScript 5.0.2

   ### UI 组件库
   - Ant Design Vue 4.0.0 ✅ 优先使用

   ### 工具库
   - axios 1.4.0 ✅ 用于 API 请求
   - dayjs 1.11.9 ✅ 用于日期处理
   - lodash-es 4.17.21 ✅ 用于工具函数

   ### 状态管理
   - Pinia 2.1.6 ✅ 用于全局状态

   ### 已有工具函数
   - src/utils/request.ts ✅ 封装的 axios 实例
   - src/utils/validate.ts ✅ 表单验证函数
   - src/utils/format.ts ✅ 格式化函数

   ### 代码规范
   - 使用 Composition API + script setup
   - 使用 TypeScript 严格模式
   - 组件命名：PascalCase
   - 文件命名：kebab-case
   ```

### 第二步：实现策略制定

**基于技术栈分析，制定实现策略：**

1. **优先使用现有依赖**
   - ✅ 使用项目已安装的组件库（不要手写基础组件）
   - ✅ 使用项目已有的工具函数（不要重复造轮子）
   - ✅ 使用项目已有的 API 封装（不要直接用 fetch/axios）
   - ✅ 遵循项目现有的代码风格和目录结构

2. **避免的做法**
   - ❌ 手写已有组件库中的组件（如按钮、表单、弹窗等）
   - ❌ 引入新的依赖（除非确实必要且征得用户同意）
   - ❌ 使用与项目不一致的代码风格
   - ❌ 创建与现有工具函数重复的代码

3. **实现示例对比**

   **❌ 错误做法（手写所有代码）：**
   ```vue
   <template>
     <div class="login-form">
       <div class="form-item">
         <label>用户名</label>
         <input v-model="username" />
       </div>
       <div class="form-item">
         <label>密码</label>
         <input type="password" v-model="password" />
       </div>
       <button @click="handleLogin">登录</button>
     </div>
   </template>
   ```

   **✅ 正确做法（使用 Ant Design Vue）：**
   ```vue
   <template>
     <a-form :model="form" @finish="handleLogin">
       <a-form-item label="用户名" name="username">
         <a-input v-model:value="form.username" />
       </a-form-item>
       <a-form-item label="密码" name="password">
         <a-input-password v-model:value="form.password" />
       </a-form-item>
       <a-form-item>
         <a-button type="primary" html-type="submit">登录</a-button>
       </a-form-item>
     </a-form>
   </template>
   ```

### 第三步：编码实现

1. 读取需求与设计上下文，抽取可执行任务。
2. 运行 `scripts/detect_frontend_stack.py` 识别项目模式（Vue/React/Unknown）。
3. 对齐通用实现约束，见 `references/project-implementation-rules.md`。
4. 按模式加载专用规范：
   - Vue: `references/vue-implementation-profile.md`
   - React: `references/react-implementation-profile.md`
5. **基于技术栈分析结果编写代码**
   - 优先使用已安装的组件库
   - 优先使用已有的工具函数
   - 遵循项目现有代码风格
6. 对关键技术点尽力做最新文档校验（优先 MCP，如 Context7）；若未检索到则继续实现并在记录中标注。
7. 分步实现：先骨架、再核心逻辑、再边界处理。
8. 每步后进行可运行验证（构建、测试、关键路径自检）。
9. **自动运行代码质量检查（默认启用，可通过指令关闭）**
   - 默认行为：编码完成后自动调用 `code-quality-gate` 进行质量评估
   - 质量不达标（< 80分）：自动重新生成代码（最多3次）
   - 关闭方式：用户明确指令"跳过质量检查"或"快速实现"
10. 输出实施记录，见 `references/output-template.md`。
11. 用 `scripts/quick_validate.py` 校验实施记录结构。
12. **提供下一步建议**

## 质量门槛

- **必须先分析项目技术栈，再开始编码**
- **优先使用项目已有的组件库和工具库**
- 不得偏离项目既有风格与分层
- 必须给出”已完成/未完成/风险项”明确状态
- 涉及第三方库关键用法时，优先参考最新官方文档或 MCP 文档源；未检索到时需标注
- 若技术栈识别为 `unknown`，必须在文档中标注假设与待确认项

## 常见技术栈使用指南

### Vue 3 + Ant Design Vue

**组件使用：**
```vue
<!-- ✅ 使用 Ant Design Vue 组件 -->
<a-button type=”primary”>按钮</a-button>
<a-input v-model:value=”value” placeholder=”请输入” />
<a-select v-model:value=”selected” :options=”options” />
<a-modal v-model:open=”visible” title=”标题”>内容</a-modal>
<a-table :columns=”columns” :data-source=”data” />
<a-form :model=”form” :rules=”rules”>
  <a-form-item label=”用户名” name=”username”>
    <a-input v-model:value=”form.username” />
  </a-form-item>
</a-form>

<!-- ❌ 不要手写这些组件 -->
<div class=”custom-button”>...</div>
<input class=”custom-input” />
```

### Vue 3 + Element Plus

**组件使用：**
```vue
<!-- ✅ 使用 Element Plus 组件 -->
<el-button type=”primary”>按钮</el-button>
<el-input v-model=”value” placeholder=”请输入” />
<el-select v-model=”selected”>
  <el-option v-for=”item in options” :key=”item.value” :value=”item.value” />
</el-select>
<el-dialog v-model=”visible” title=”标题”>内容</el-dialog>
<el-table :data=”tableData”>
  <el-table-column prop=”name” label=”姓名” />
</el-table>
```

### React + Ant Design

**组件使用：**
```tsx
// ✅ 使用 Ant Design 组件
import { Button, Input, Select, Modal, Table, Form } from 'antd';

<Button type=”primary”>按钮</Button>
<Input placeholder=”请输入” value={value} onChange={e => setValue(e.target.value)} />
<Select options={options} value={selected} onChange={setSelected} />
<Modal open={visible} title=”标题” onOk={handleOk} onCancel={handleCancel}>
  内容
</Modal>
<Table columns={columns} dataSource={data} />
<Form form={form} onFinish={onFinish}>
  <Form.Item label=”用户名” name=”username”>
    <Input />
  </Form.Item>
</Form>
```

### React + Material-UI

**组件使用：**
```tsx
// ✅ 使用 Material-UI 组件
import { Button, TextField, Select, Dialog, Table } from '@mui/material';

<Button variant=”contained”>按钮</Button>
<TextField label=”请输入” value={value} onChange={e => setValue(e.target.value)} />
<Select value={selected} onChange={e => setSelected(e.target.value)}>
  {options.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
</Select>
<Dialog open={visible} onClose={handleClose}>
  <DialogTitle>标题</DialogTitle>
  <DialogContent>内容</DialogContent>
</Dialog>
```

### API 请求封装

**如果项目有 axios 封装（src/utils/request.ts）：**
```typescript
// ✅ 使用项目封装的 request
import request from '@/utils/request';

const getUserInfo = () => {
  return request.get('/api/user/info');
};

const login = (data: LoginParams) => {
  return request.post('/api/auth/login', data);
};

// ❌ 不要直接使用 axios 或 fetch
import axios from 'axios';
axios.get('/api/user/info'); // 错误：绕过了项目的请求拦截器
```

### 工具函数复用

**如果项目有工具函数（src/utils/）：**
```typescript
// ✅ 使用项目已有的工具函数
import { formatDate, formatMoney, validateEmail } from '@/utils/format';
import { debounce, throttle } from '@/utils/performance';

const formattedDate = formatDate(new Date(), 'YYYY-MM-DD');
const formattedMoney = formatMoney(1234.56);
const isValid = validateEmail('test@example.com');

// ❌ 不要重复实现已有的工具函数
const formatDate = (date: Date) => { // 错误：重复造轮子
  // ...
};
```

### 状态管理

**如果项目使用 Pinia：**
```typescript
// ✅ 使用 Pinia store
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();
const username = userStore.username;
userStore.setUser(userData);

// ❌ 不要使用其他状态管理方案
import { reactive } from 'vue';
const globalState = reactive({}); // 错误：不一致的状态管理
```

**如果项目使用 Redux：**
```typescript
// ✅ 使用 Redux
import { useSelector, useDispatch } from 'react-redux';
import { setUser } from '@/store/userSlice';

const username = useSelector(state => state.user.username);
const dispatch = useDispatch();
dispatch(setUser(userData));
```

### 路由使用

**如果项目使用 Vue Router：**
```typescript
// ✅ 使用 Vue Router
import { useRouter } from 'vue-router';

const router = useRouter();
router.push('/login');
router.push({ name: 'UserDetail', params: { id: 123 } });

// ❌ 不要使用 window.location
window.location.href = '/login'; // 错误：破坏了 SPA 体验
```

**如果项目使用 React Router：**
```typescript
// ✅ 使用 React Router
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();
navigate('/login');
navigate('/user/123');
```

## 与工作流集成

### 质量检查行为

**默认行为（推荐）：**
```bash
# 直接使用，自动启用质量检查
"请实现用户登录功能"

执行流程：
1. 编码实现
2. 自动质量检查（code-quality-gate）
3. 如果质量 < 80分，自动重新生成（最多3次）
4. 输出结果 + 下一步建议
```

**跳过质量检查：**
```bash
# 明确指令跳过质量检查
"请快速实现用户登录功能，跳过质量检查"
"请实现用户登录功能，不需要质量检查"

执行流程：
1. 编码实现
2. 跳过质量检查
3. 输出结果 + 下一步建议（会提示建议进行质量检查）
```

**自定义质量门槛：**
```bash
# 提高质量要求
"请实现用户登录功能，质量要求90分以上"

# 降低质量要求（不推荐）
"请实现用户登录功能，质量要求70分以上"
```

### 被 workflow-orchestrator 调用

当在工作流中使用时，支持以下配置：

```yaml
coding-implementation:
  input: design_doc
  config:
    enable_quality_check: true    # 是否启用质量检查（默认 true）
    quality_min_score: 80         # 质量最低分数（默认 80）
    auto_retry: true              # 质量不达标时自动重试（默认 true）
    max_retries: 3                # 最大重试次数（默认 3）
  output: code_files
```

### 输出格式增强

完成编码后，输出包含：

```markdown
## 实施完成

✅ 已完成代码实现

📁 新增/修改文件：
  - src/components/LoginForm.vue (120 行)
  - src/utils/validation.ts (30 行)

📄 实施记录：docs/implementation/2026-03-02-user-login.md

---

## 质量检查结果

✅ 代码质量评估通过

📊 质量评分：85/100

| 维度 | 得分 | 状态 |
|------|------|------|
| 代码规范性 | 90/100 | ✅ |
| 可维护性 | 85/100 | ✅ |
| 性能优化 | 80/100 | ✅ |
| 安全性 | 95/100 | ✅ |
| 测试覆盖 | 70/100 | ✅ |
| 文档完整性 | 80/100 | ✅ |

💡 改进建议：
  - 建议添加边界条件测试用例
  - 优化函数命名规范

---

## 下一步建议

💡 **推荐工作流**

代码已完成并通过质量检查，建议继续以下步骤：

1. **代码审查**（推荐）
   ```
   “请审查刚才实现的代码”
   ```

2. **测试生成**
   ```
   “请为新增代码生成测试”
   ```

3. **使用工作流自动执行**
   ```
   “请继续执行：代码审查 → 测试生成”
   ```

💡 **快速命令**

如果想一次性完成后续步骤：
```
“请自动执行后续质量保证流程”
```
```

**如果质量检查未通过（自动重试）：**

```markdown
## 实施完成

✅ 已完成代码实现

📁 新增/修改文件：
  - src/components/LoginForm.vue (120 行)
  - src/utils/validation.ts (30 行)

---

## 质量检查结果

⚠️ 初次质量检查未通过，已自动重试

📊 质量改进过程：

| 尝试 | 得分 | 状态 | 主要问题 |
|------|------|------|---------|
| 第1次 | 72/100 | ❌ | 代码复杂度过高、缺少输入验证 |
| 第2次 | 85/100 | ✅ | 通过 |

✅ 最终质量评分：85/100

💡 改进内容：
  - 降低了函数复杂度（圈复杂度从 15 降到 8）
  - 添加了输入验证逻辑
  - 优化了错误处理

---

## 下一步建议

（同上）
```

**如果跳过了质量检查：**

```markdown
## 实施完成

✅ 已完成代码实现

📁 新增/修改文件：
  - src/components/LoginForm.vue (120 行)
  - src/utils/validation.ts (30 行)

📄 实施记录：docs/implementation/2026-03-02-user-login.md

---

⚠️ **已跳过质量检查**

根据你的要求，已跳过代码质量检查。

💡 **建议**：为确保代码质量，建议手动进行质量检查：
```
“请检查代码质量”
```

---

## 下一步建议

（同上）
```
