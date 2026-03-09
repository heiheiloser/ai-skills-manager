# Vue Implementation Profile

适用于 Vue 3 项目（优先 Composition API）。

## 实施偏好

- 使用 `<script setup lang="ts">`。
- 页面与组件职责清晰拆分，避免大组件。
- 组合式逻辑优先抽成 composables，减少模板逻辑堆积。

## 状态与数据

- 优先沿用项目既有状态方案（如 Pinia）。
- 副作用放在明确生命周期或 watch 中，避免隐式耦合。
- API 字段映射写在服务层或 adapter 层，组件内只消费稳定结构。

## 交互与性能

- 列表渲染保证稳定 key。
- 谨慎深层响应式，必要时使用浅层响应式/只读视图。
- 动画与过渡优先使用 Vue 内建能力（Transition 等）。

## 代码评审关注点

- 是否存在与模板耦合过深的业务逻辑。
- 是否误用 watch 导致不必要重渲染。
- 是否复用已有组件/组合函数。
