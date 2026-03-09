# Tech Stack Constraints

输出技术方案时遵守以下约束：

- 框架：Vue 3.4+ Composition API，`<script setup lang="ts">`
- UI 组件库：Element Plus 2+
- 样式：优先 Tailwind CSS 工具类，必要时补充 scoped SCSS
- 状态管理：Pinia 2+
- 请求：统一使用 `services` 模块，包含 try/catch 错误处理
- 路径：使用 `@/` 别名
- 命名：组件 PascalCase，工具/类型 camelCase，目录 camelCase

额外注意：

- 不考虑国际化和 loading 状态（按项目规范）
- 页面级组件放 `views/`，可复用组件放 `components/`
- 复杂交互在技术决策中标注实现难点与备选方案
- 接口字段优先使用 API 文档中的真实字段名
