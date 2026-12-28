# 12 — Bring-your-own-AI: backends, keys and rules (checked December 2026)

**Bottom line.** Accentio can support **all four** routes the user asked for: (1) an API key for OpenAI / Anthropic / Gemini, (2) OpenRouter (one key, many models, free tier), (3) the user's own installed and logged-in CLI tools (Claude Code, Codex, OpenCode, Antigravity), and (4) any OpenAI-compatible endpoint (Ollama, LM Studio, vLLM, llama.cpp, OpenCode gateway). Use **one thin adapter** with four backends. Follow the rules: never collect or copy users' subscription tokens; only call the user's own unmodified CLI; label clearly which plan or key is being used.

## 1. The four routes

| Route | Who pays | How the app calls it | Best for |
|---|---|---|---|
| **A. Cloud API key** | User's API account | HTTPS to Anthropic / OpenAI / Google with `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY` | Reliable, simple |
| **B. OpenRouter** | User's OpenRouter credits (free models exist) | `https://openrouter.ai/api/v1` with `OPENROUTER_API_KEY`; OAuth PKCE so users connect their account | One key for hundreds of models; free tier |
| **C. CLI bridge** | User's existing subscription | Run the user's own installed CLI as a subprocess and read JSON output | "Use my Claude / ChatGPT plan" |
| **D. Local / OpenAI-compatible** | User's hardware or another gateway | `OPENAI_BASE_URL` + `OPENAI_API_KEY=ollama` etc. | Privacy, offline |

## 2. Claude Code / Claude Agent SDK

- **Headless call:** `claude -p "prompt" --output-format json` (also `stream-json`, `--json-schema`, `--allowedTools`). Docs: https://code.claude.com/docs/en/headless
- **Auth order:** cloud credentials -> `ANTHROPIC_AUTH_TOKEN` -> `ANTHROPIC_API_KEY` (always wins in `-p` mode) -> `apiKeyHelper` -> `CLAUDE_CODE_OAUTH_TOKEN` -> subscription login from `claude auth login`.
- **Important:** `--bare` does **not** use subscription login. If we want the user's plan, do **not** set an API key in the child process environment.
- **Status:** in October 2026, Anthropic confirmed that when signed in with a plan, the Agent SDK and `claude -p` draw from the user's subscription limits. https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan
- **Terms (https://code.claude.com/docs/en/legal-and-compliance):** developers should use API keys. A third-party app may **not** offer "Sign in with Claude" or route requests through users' plan credentials on their behalf, and may not collect or store OAuth tokens. However, a user running the **unmodified official Claude Code** on their own machine, signed in with their own plan, is fine. So Accentio's rule: **call the user's local `claude` binary; never ask for or store Claude credentials.**

## 3. OpenAI Codex CLI (ChatGPT plans)

- **Headless:** `codex exec "task" --json`, `--output-schema`, `--output-last-message`, `--sandbox`, `--ephemeral`, `codex exec resume --last`. Per-run key: `CODEX_API_KEY=... codex exec --json`. Docs: https://developers.openai.com/codex/non-interactive-mode
- **Sign-in:** ChatGPT subscription or API key; saved in `~/.codex/auth.json` (treat as a password; never read or copy it).
- **Terms:** the **Sign in with ChatGPT Terms** (effective 4 Nov 2026) explicitly let third-party apps use users' ChatGPT plans, with conditions: tokens stored locally under the user's control, requests from the user's own runtime, only for the connected app, no pooling or reselling, and use OpenAI's supported flow. https://openai.com/policies/sign-in-with-chatgpt-terms
- **Rule for Accentio:** prefer the Codex CLI subprocess bridge for now (no token handling). If we build a real "Sign in with ChatGPT" button, use OpenAI's official flow.

## 4. OpenCode

- `opencode auth login` (interactive provider picker; stores keys in `~/.local/share/opencode/auth.json`); `opencode run "prompt"` for scripts. Docs: https://opencode.ai/docs/cli/
- **Providers (current):** OpenAI via "Sign in with ChatGPT" (Plus/Pro); **Claude Agent** (runs Claude Code locally, needs `claude auth login`); Google via Google AI Ultra sign-in or Gemini API key; GitHub Copilot; **OpenRouter**; LiteLLM; custom OpenAI-compatible providers in `opencode.jsonc`; Ollama/LM Studio/vLLM discovery. https://opencode.ai/docs/providers
- **OpenCode gateway (OpenAI-compatible):** `https://opencode.ai/inference/openai/v1` (pay-as-you-go) and `.../inference/go/openai/v1` (Go plan). Free-tier console models only work inside OpenCode. https://opencode.ai/docs/console/gateways
- **Rule:** the CLI bridge can simply run `opencode run` if installed; or the user can paste an OpenRouter / OpenAI-compatible key.

## 5. Google: Antigravity CLI and Gemini CLI

- **Gemini CLI** stopped serving free, Google AI Pro and Ultra individual accounts on **18 June 2026**. It still works with Code Assist Enterprise/Standard licences and paid Gemini API or Vertex keys (`gemini -p`). https://github.com/google-gemini/gemini-cli
- **Antigravity CLI (`agy`)** is the successor for individual users: `agy -p "prompt" --output-format json|stream-json`, `--json-schema`, `--model`, `--continue`, `--sandbox`. It uses cached interactive login (run `agy` once) or a Gemini API key. https://antigravity.google/docs/cli/headless
- **Terms (https://antigravity.google/docs/faq):** running the unmodified `agy -p` from another tool is permitted; using Antigravity tokens inside third-party software, raw proxying, or pooling is not. Google AI Ultra users can also use Gemini in participating third-party apps (for example OpenCode) via Google sign-in.
- **Rule:** try `agy` if installed; otherwise accept a Gemini API key.

## 6. OpenRouter

- **OpenAI-compatible:** base `https://openrouter.ai/api/v1`, header `Authorization: Bearer $OPENROUTER_API_KEY`, model IDs like `anthropic/claude-sonnet-4`, `openai/gpt-...`, `google/gemini-...`. Also supports Anthropic Messages format. https://openrouter.ai/docs/guides/features/compatibility
- **Free models:** IDs ending in `:free`, or the router `openrouter/free`. Limits: 20 requests/min, 50/day (or 1,000/day after a one-time $10 credit purchase). https://openrouter.ai/docs/guides/routing/model-variants/free
- **OAuth PKCE for open-source apps:** send the user to `https://openrouter.ai/auth?callback_url=...&code_challenge=...&code_challenge_method=S256`, then exchange the code at `POST /api/v1/auth/keys`. The user keeps control of their key. https://openrouter.ai/docs/guides/overview/auth/oauth
- **BYOK:** user-supplied provider keys with fallback; 5% fee above allowance. https://openrouter.ai/docs/guides/overview/auth/byok

## 7. Local and OpenAI-compatible endpoints

| Runtime | Default base URL | Note |
|---|---|---|
| Ollama | `http://localhost:11434/v1` | API key ignored; pass `"ollama"` |
| LM Studio | `http://localhost:1234/v1` | `lms server start --port 1234 --cors` |
| vLLM | `http://localhost:8000/v1` | `vllm serve MODEL --api-key ...` |
| llama.cpp | `llama-server -m model.gguf --port 8080` (docs also show `/v1` on 9931) | Check version |

"OpenAI-compatible" usually means chat and streaming work. **Tools and structured output may not.** The adapter should test capabilities and downgrade to plain chat.

## 8. Recommended architecture

```
Accentio  ->  ProviderAdapter  ->  A. Anthropic / OpenAI / Gemini API key (keychain)
                               ->  B. OpenRouter (OAuth PKCE or key)
                               ->  C. CLI bridge (claude | codex exec | opencode run | agy)
                               ->  D. OpenAI-compatible base URL (Ollama, LM Studio, vLLM, gateway)
```

**Adapter rules**

1. **Never touch credential files** (`~/.codex/auth.json`, `~/.local/share/opencode/auth.json`, `~/.claude/`). Let each CLI handle its own login.
2. **Probe binaries:** `claude --version`, `codex --version`, `opencode --version`, `agy --version`.
3. **Clean the child environment** for CLI bridges: remove `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` so a stray key does not silently override the user's plan.
4. **Label the mode in the UI:** "Uses your Claude plan through your local Claude Code" vs "Billed to your API key" vs "Free OpenRouter model".
5. **Store keys only in the OS keychain or a local encrypted store**, never on a server, never in logs.
6. **No "Sign in with Claude / Google" buttons in our app.** "Sign in with ChatGPT" only through OpenAI's official flow.
7. **Structured output:** ask every backend for JSON (coach reply + drill list) and validate with a schema; retry once on invalid JSON.
8. **Graceful fallback:** if a provider fails, show the error and let the user switch provider; never block practice on the AI. The daily session should work without any LLM.

**System prompt sketch for the coach (to refine when coding):** give the model (a) the learner profile (first language, goals, targets), (b) the computed scores and error list, (c) the allowed drill catalogue, (d) rules: never invent scores, never diagnose, never promise a native accent, keep replies short, end with one concrete "repeat after me" instruction.

## 9. What is not verified

- Whether Anthropic allows any exceptions to the "no claude.ai login in third-party apps" rule.
- Whether Codex CLI's own ChatGPT login reused by an external app is explicitly allowed (use the Sign in with ChatGPT flow for plan usage).
- OpenCode paid tiers (Go, Console) — summarised from docs and a third-party page.
- Antigravity install commands; llama.cpp's default port (docs disagree).

## Key links

- Claude Code headless: https://code.claude.com/docs/en/headless
- Claude Code legal: https://code.claude.com/docs/en/legal-and-compliance
- Codex non-interactive: https://developers.openai.com/codex/non-interactive-mode
- Sign in with ChatGPT terms: https://openai.com/policies/sign-in-with-chatgpt-terms
- OpenCode CLI: https://opencode.ai/docs/cli/
- OpenCode providers: https://opencode.ai/docs/providers
- Antigravity CLI: https://antigravity.google/docs/cli/headless
- OpenRouter compatibility: https://openrouter.ai/docs/guides/features/compatibility
- OpenRouter OAuth: https://openrouter.ai/docs/guides/overview/auth/oauth
