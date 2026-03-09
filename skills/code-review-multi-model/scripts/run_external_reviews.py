#!/usr/bin/env python3
"""Run external model reviews (Gemini + DeepSeek) with best-effort fallback.

Default mode is dry-run so users can verify commands before real calls.
"""

from __future__ import annotations

import argparse
import json
import os
from datetime import datetime
from pathlib import Path
from urllib import request


def call_gemini(api_key: str, model: str, prompt: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [
            {"parts": [{"text": prompt}]}
        ]
    }
    req = request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with request.urlopen(req, timeout=60) as resp:
        raw = json.loads(resp.read().decode("utf-8", errors="ignore"))
    candidates = raw.get("candidates", [])
    if candidates:
        parts = candidates[0].get("content", {}).get("parts", [])
        texts = [p.get("text", "") for p in parts if isinstance(p, dict)]
        return "\n".join([t for t in texts if t]).strip()
    return json.dumps(raw, ensure_ascii=False, indent=2)


def call_deepseek(api_key: str, model: str, prompt: str) -> str:
    url = "https://api.deepseek.com/chat/completions"
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": "你是严格的代码审查助手。"},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.1,
    }
    req = request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
        method="POST",
    )
    with request.urlopen(req, timeout=60) as resp:
        raw = json.loads(resp.read().decode("utf-8", errors="ignore"))
    choices = raw.get("choices", [])
    if choices:
        return choices[0].get("message", {}).get("content", "").strip()
    return json.dumps(raw, ensure_ascii=False, indent=2)


def save_output(out_dir: Path, provider: str, content: str) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    path = out_dir / f"{provider}-{ts}.md"
    path.write_text(content or "", encoding="utf-8")
    return path


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--prompt-file", required=True, help="path to external review prompt file")
    parser.add_argument("--out-dir", default="docs/code-review/raw", help="output directory")
    parser.add_argument("--gemini-model", default="gemini-2.0-flash")
    parser.add_argument("--deepseek-model", default="deepseek-chat")
    parser.add_argument("--execute", action="store_true", help="actually call APIs")
    args = parser.parse_args()

    prompt_path = Path(args.prompt_file)
    if not prompt_path.is_file():
        print(f"Prompt file not found: {prompt_path}")
        return 2
    prompt = prompt_path.read_text(encoding="utf-8", errors="ignore")

    gemini_key = os.getenv("GEMINI_API_KEY", "")
    deepseek_key = os.getenv("DEEPSEEK_API_KEY", "")

    print("Gemini:", "enabled" if gemini_key else "disabled")
    print("DeepSeek:", "enabled" if deepseek_key else "disabled")

    if not args.execute:
        print("Dry-run only. Add --execute to call external APIs.")
        return 0

    out_dir = Path(args.out_dir)

    if gemini_key:
        try:
            text = call_gemini(gemini_key, args.gemini_model, prompt)
            path = save_output(out_dir, "gemini", text)
            print(f"saved: {path}")
        except Exception as e:
            print(f"gemini_error: {e}")

    if deepseek_key:
        try:
            text = call_deepseek(deepseek_key, args.deepseek_model, prompt)
            path = save_output(out_dir, "deepseek", text)
            print(f"saved: {path}")
        except Exception as e:
            print(f"deepseek_error: {e}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
