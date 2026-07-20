# Ollama Chat Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add dynamic Ollama model selection and local chat responses to the existing one-page message app.

**Architecture:** Next.js route handlers proxy model-list and chat requests to Ollama at `http://127.0.0.1:11434`. The client page owns selected model, conversation, loading, and error state, while localStorage persists conversation and model selection.

**Tech Stack:** Next.js App Router route handlers, React, TypeScript, Vitest, Ollama HTTP API.

## Global Constraints

- Default selected model is `gemma4:e4b`.
- Load installed models from Ollama `/api/tags`.
- Send chat requests through Ollama `/api/chat` with `stream: false`.
- Display user and assistant messages together.
- Persist conversation messages and selected model in browser `localStorage`.
- No authentication, cloud Ollama, tools, file uploads, or database.

---

### Task 1: Add tested Ollama API normalization

**Files:**
- Create: `lib/ollama.ts`
- Create: `lib/ollama.test.ts`

**Interfaces:**
- `type ChatMessage = { role: "user" | "assistant"; content: string }`
- `normalizeModels(payload: unknown): string[]`
- `normalizeChatResponse(payload: unknown): { model: string; message: ChatMessage }`

- [ ] **Step 1: Write failing normalization tests**

Test that model payloads keep only non-empty model names and chat payloads return the assistant message/model, while malformed chat payloads throw.

- [ ] **Step 2: Run focused tests to verify RED**

Run: `npm test -- lib/ollama.test.ts`
Expected: FAIL because `lib/ollama.ts` does not exist.

- [ ] **Step 3: Implement minimal normalization helpers**

Implement strict runtime checks for the expected Ollama response shapes and export the two functions/types.

- [ ] **Step 4: Run focused tests to verify GREEN**

Run: `npm test -- lib/ollama.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add lib/ollama.ts lib/ollama.test.ts; git commit -m "feat: add ollama response normalization"`

### Task 2: Add Next.js Ollama route handlers

**Files:**
- Create: `app/api/models/route.ts`
- Create: `app/api/chat/route.ts`

**Interfaces:**
- `GET /api/models` returns `{ models: string[] }` or `{ error: string }`.
- `POST /api/chat` accepts `{ model: string; messages: ChatMessage[] }` and returns `{ model: string; message: ChatMessage }` or `{ error: string }`.

- [ ] **Step 1: Implement GET `/api/models`**

Fetch `http://127.0.0.1:11434/api/tags`, parse with `normalizeModels`, and return status 200. Return status 503 with `{"error":"เชื่อมต่อ Ollama ไม่ได้"}` on fetch failure and status 502 with `{"error":"Ollama ส่งข้อมูล model ไม่ถูกต้อง"}` on malformed data.

- [ ] **Step 2: Implement POST `/api/chat`**

Validate a non-empty model and non-empty messages array, fetch Ollama `/api/chat` with JSON `{ model, messages, stream: false }`, normalize the response, and return it. Return status 400 for invalid request data, 503 for connection failure, and 502 for malformed/error Ollama responses.

- [ ] **Step 3: Verify the routes against the local Ollama instance**

Start the app with `npm run dev` through the lowercase junction path `D:\Code\dndlocal`, then request `GET http://127.0.0.1:3000/api/models` and `POST http://127.0.0.1:3000/api/chat` using model `gemma4:e4b` and one user message. Expected: models include `gemma4:e4b`; chat returns an assistant message.

- [ ] **Step 4: Commit route handlers**

Run: `git add app/api; git commit -m "feat: proxy chat requests to ollama"`

### Task 3: Add model selection and conversation UI

**Files:**
- Create: `components/ModelSelector.tsx`
- Modify: `components/MessageComposer.tsx`, `components/MessageList.tsx`, `app/page.tsx`, `app/globals.css`

**Interfaces:**
- `ModelSelector` accepts `models`, `value`, `onChange`, and `disabled`.
- Message records become `{ id, role, text, createdAt, model? }`.
- Page sends `{ role, content }` history to `/api/chat`.

- [ ] **Step 1: Extend storage types and helpers**

Add `role` and optional `model` to stored conversation records; accept existing user-only records as user messages for backward compatibility.

- [ ] **Step 2: Add model loading and selection state**

On mount, fetch `/api/models`, select `gemma4:e4b` when available, otherwise select the first model, and restore the stored model only when it still exists. Persist the selected model.

- [ ] **Step 3: Add chat submit flow**

On valid submit, append the user message, clear the composer, call `/api/chat` with the conversation history, append the assistant reply on success, save the full conversation, and show a loading state. On failure, keep the user message and show the returned error.

- [ ] **Step 4: Render model selector and role-aware messages**

Render the model dropdown above the textarea, disable controls while loading, label user/assistant messages distinctly, show the model on assistant replies, and preserve multiline text.

- [ ] **Step 5: Apply matching grayscale styles**

Style the selector, loading state, error alert, and user/assistant message variants using the existing palette and responsive layout.

- [ ] **Step 6: Run lint, tests, and build**

Run: `npm test; npm run lint; npm run build`
Expected: all commands exit 0.

- [ ] **Step 7: Commit the UI integration**

Run: `git add app components lib; git commit -m "feat: add ollama model chat UI"`

### Task 4: Perform end-to-end acceptance verification

**Files:**
- Modify: none unless verification finds a defect.

- [ ] **Step 1: Verify model selection**

Confirm the dropdown lists `qwen3.6:27b` and `gemma4:e4b`, with `gemma4:e4b` selected initially.

- [ ] **Step 2: Verify chat behavior**

Send a Thai test message and confirm the user message appears first, an assistant response follows, the selected model is shown, and the composer is re-enabled after completion.

- [ ] **Step 3: Verify persistence**

Refresh the page and confirm the conversation and selected model remain.

- [ ] **Step 4: Run final verification**

Run: `npm test; npm run lint; npm run build; git status --short`
Expected: all checks exit 0 and only intentional committed state remains.
