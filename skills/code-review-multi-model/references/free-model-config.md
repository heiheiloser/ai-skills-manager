# Free Model Config

目标：优先使用免费或低成本模型做交叉 code review。

## 默认模型

- Gemini: `gemini-2.0-flash`
- DeepSeek: `deepseek-chat`

## 环境变量

- `GEMINI_API_KEY`
- `DEEPSEEK_API_KEY`

## 接口默认值

- Gemini API Base: `https://generativelanguage.googleapis.com`
- DeepSeek API Base: `https://api.deepseek.com`

## 结果存储

建议将原始输出保存到：`docs/code-review/raw/`

- `gemini-<timestamp>.md`
- `deepseek-<timestamp>.md`

## 安全建议

- Key 仅放环境变量，不写入仓库。
- 日志中禁止打印完整 key。
- 共享报告前先脱敏业务敏感信息。
