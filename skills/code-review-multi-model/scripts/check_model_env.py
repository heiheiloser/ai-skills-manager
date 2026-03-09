#!/usr/bin/env python3
"""Check external model API key availability for code-review-multi-model."""

from __future__ import annotations

import os


def mask(value: str) -> str:
    if len(value) <= 8:
        return "***"
    return value[:4] + "..." + value[-4:]


def main() -> int:
    gemini = os.getenv("GEMINI_API_KEY", "")
    deepseek = os.getenv("DEEPSEEK_API_KEY", "")

    print("Gemini:", "available" if gemini else "missing", f"({mask(gemini)})" if gemini else "")
    print("DeepSeek:", "available" if deepseek else "missing", f"({mask(deepseek)})" if deepseek else "")

    if gemini and deepseek:
        print("mode=dual")
    elif gemini or deepseek:
        print("mode=single")
    else:
        print("mode=none")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
