# Vue3 + TypeScript 代码审查检查清单

> 每次审查须逐节扫描，有问题则记入报告。

---

## A. 功能正确性（优先级最高）

- [ ] **逻辑分支完整性**：所有 `if/else`、三元表达式的每个分支是否产生正确结果？（警惕两侧值相同的无效三元）
- [ ] **边界值处理**：数组越界、空对象访问、除以零、极大/极小数值
- [ ] **异步竞态**：多个并发请求是否存在结果覆盖（后发先至）问题？
- [ ] **副作用顺序**：`watch` 的 `immediate` + 异步操作是否会在组件 unmount 后继续修改状态？
- [ ] **DOM 操作时序**：`nextTick` 是否在必要处使用？`ref` 绑定元素在 `onMounted` 前是否被访问？

---

## B. TypeScript 类型安全

- [ ] **禁止裸 `any`**：函数参数、返回值、`ref<T>` 是否显式标注类型？
- [ ] **`as` 强转**：是否存在不安全的类型断言？是否应改用类型守卫？
- [ ] **索引访问安全**：对象用变量做 key 索引时（如 `obj[id]`），`id` 是否已限定为合法 key 类型？
- [ ] **可选链使用一致性**：同一字段在模板中有时用 `?.`，有时不用，是否存在疏漏？
- [ ] **`PropType` 声明**：复杂 props 类型是否使用 `PropType<T>` 或 `defineProps<T>()`？
- [ ] **枚举/常量引用**：`keyof typeof`、`as const` 等是否正确使用，避免 magic number？

---

## C. Vue 3 最佳实践

- [ ] **`<script setup>`**：是否使用 Composition API setup 语法而非 Options API？
- [ ] **响应式数据**：`ref` vs `reactive` 选择是否合理？是否直接解构了 `reactive` 对象导致失去响应性？
- [ ] **`watch` 深度监听**：`{ deep: true }` 是否必要？过度 deep watch 大对象会有性能问题
- [ ] **`computed` 纯度**：computed 内部是否存在副作用（修改外部 ref、触发请求）？
- [ ] **`v-for` key**：key 是否稳定唯一？禁止使用 index 作 key（列表有增删时）
- [ ] **`defineExpose` 最小化**：只暴露必要的方法，避免过度暴露内部状态
- [ ] **组件通信**：是否越过父子关系直接操作深层子组件？应优先用 props/emit/provide-inject

---

## D. 空值安全与防崩溃

- [ ] **模板访问链**：`scope.row.xxx.yyy` 中每个节点是否可能为 null/undefined？
- [ ] **数组方法前置检查**：`.slice()` `.map()` `.filter()` 前是否确认数组存在？
- [ ] **可选链与空值合并**：`a?.b ?? fallback` 模式是否一致运用？
- [ ] **后端数据容错**：接口字段缺失时，UI 是否会崩溃还是优雅降级？

---

## E. 安全

- [ ] **XSS 风险**：`v-html` 是否使用？若有，是否对内容做了净化（DOMPurify 等）？
- [ ] **URL 校验**：动态拼接 href 或 `window.open` 的 URL 是否校验协议头（防 `javascript:` 注入）？
- [ ] **`target="_blank"` 安全**：`<a target="_blank">` 是否加了 `rel="noopener noreferrer"`？
- [ ] **敏感信息**：是否将 token、密钥等直接打印到 console 或存入 localStorage 明文？
- [ ] **权限控制**：操作按钮是否依赖前端隐藏做权限控制（应结合后端鉴权）？

---

## F. 性能

- [ ] **计算重复**：模板内是否对同一数据多次调用纯函数（应提取为 computed 或模板变量）？
- [ ] **大列表**：超过 100 条的列表是否使用虚拟滚动？
- [ ] **`watch` + 深拷贝**：`{ deep: true }` 监听大数组是否可用 `watchEffect` + 精确依赖替代？
- [ ] **图片/资源**：图片是否指定宽高避免 Layout Shift？是否做了懒加载？
- [ ] **不必要的 `immediate`**：watch 的 `immediate: true` 是否真的需要（和 `onMounted` 是否重复）？

---

## G. 可维护性与代码质量

- [ ] **死代码**：注释掉的代码块是否应彻底删除？
- [ ] **重复逻辑**：相似函数是否应抽取为共用函数或 composable？
- [ ] **魔法字符串/数字**：硬编码的字符串/数字是否应提取为常量或枚举？
- [ ] **函数职责单一**：单个函数是否承担过多职责（超过 30 行需检查）？
- [ ] **导入顺序**：是否遵循"第三方库 → 组件 → 类型 → 工具 → 服务 → 配置"顺序？
- [ ] **文件长度**：单文件超过 400 行是否应拆分组件？

---

## H. 错误处理

- [ ] **API 调用**：所有异步请求是否有 `try/catch` 或 `.catch()`？
- [ ] **用户反馈**：错误时是否展示用户可理解的提示（而非仅 console.error）？
- [ ] **loading 状态**：请求期间是否防止重复提交？
- [ ] **网络错误容错**：断网、超时、4xx、5xx 各自如何处理？

---

## I. 浏览器兼容与 DOM 操作

- [ ] **手动创建 `<a>` 跳转**：`document.createElement('a')` + `click()` 是否可以改为 `window.open()` 简化？
- [ ] **`target` 属性**：`a.target` 是否正确写为 `'_blank'`（含下划线）？
- [ ] **事件监听清理**：手动 `addEventListener` 是否在 `onUnmounted` 中 `removeEventListener`？
- [ ] **定时器清理**：`setInterval` / `setTimeout` 是否在组件卸载时 `clearInterval` / `clearTimeout`？
