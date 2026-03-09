---
name: code-review-multi-model（已弃用）
description: 使用多模型（优先 Gemini 2.0 Flash + DeepSeek）进行代码审查，重点发现缺陷、回归风险和测试缺口。适用场景：PR审查、发布前检查、重构后风险评估。触发关键词：代码审查、code review、评审、找问题、风险检查。
---

# Code Review Multi-Model

## 何时使用

当用户希望做严谨代码审查，且不只依赖单一模型判断时使用。

## 核心原则

- 审查结论以“问题发现”为主，不以“总结表扬”为主。
- 默认外部模型组合：Gemini 2.0 Flash + DeepSeek。
- 未经验证的主观看法不得作为高严重级别结论。

## 外部模型配置

- Gemini Key: `GEMINI_API_KEY`
- DeepSeek Key: `DEEPSEEK_API_KEY`
- 运行前可用 `scripts/check_model_env.py` 检查可用性。

## 执行流程

1. 确定审查范围（变更文件、提交范围、模块边界）。
2. 先做本地静态审查，按严重性分级列问题。
3. 生成外部模型评审提示词，见 `scripts/build_external_review_prompt.py`。
4. 用 `scripts/run_external_reviews.py` 调用 Gemini/DeepSeek（可先 dry-run）。
5. 汇总多模型结果并去重，按证据强度定级。
6. 输出统一审查报告，见 `references/output-template.md`。
7. 用 `scripts/quick_validate.py` 校验报告结构。

## 降级策略

- 若仅一个外部模型可用：继续审查，并在报告中标注“单外部模型”。
- 若两个都不可用：允许继续输出，但必须标注“外部评测缺失风险”。
