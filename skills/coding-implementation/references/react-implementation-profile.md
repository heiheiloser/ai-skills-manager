# React Implementation Profile

适用于 React 项目（函数组件 + hooks）。

## 实施偏好

- 使用函数组件与 hooks，避免 class 组件。
- 将 UI 与业务逻辑分离，复杂逻辑抽到 hooks/service。
- 关注渲染边界，避免不必要重渲染。

## 状态与数据

- 优先沿用项目既有状态方案（Context、Redux、Zustand、React Query 等）。
- 异步状态显式建模（loading/success/error/empty）。
- 通过 selector/memo 化降低派生计算重复开销。

## 交互与性能

- 谨慎使用 `useEffect`，避免把可推导状态放入 effect。
- 事件处理和依赖数组需保持稳定与可解释。
- 列表渲染使用稳定 key，避免索引 key。

## 代码评审关注点

- 是否出现 effect 滥用和依赖不完整问题。
- 是否在渲染路径里有高成本计算。
- 是否遵循既有组件分层与测试策略。
