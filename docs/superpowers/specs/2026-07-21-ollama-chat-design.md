# Ollama Chat Integration Design

## Goal

Connect the single-page message app to the local Ollama server so users can choose an installed model and receive an assistant response for each submitted message.

## Scope

- Add a Next.js API route that proxies requests to local Ollama.
- Add a Next.js API route that lists installed Ollama models.
- Load the available model names dynamically from Ollama.
- Default the selected model to `gemma4:e4b`.
- Send the current conversation history to Ollama chat.
- Display user and assistant messages together in the conversation.
- Persist conversation messages and selected model in browser `localStorage`.
- Use non-streaming responses for the first implementation.
- No authentication, cloud Ollama, tools, file uploads, or database.

## API design

- `GET /api/models` calls `http://127.0.0.1:11434/api/tags` and returns `{ models: string[] }`.
- `POST /api/chat` accepts `{ model: string, messages: { role: "user" | "assistant"; content: string }[] }`.
- The chat route calls Ollama `/api/chat` with `stream: false` and returns `{ message: { role: "assistant"; content: string }, model: string }`.
- Ollama connection failures and invalid responses return a concise JSON error with an appropriate HTTP status.

## UI behavior

- A model select control appears above the composer.
- The model list is loaded on mount; `gemma4:e4b` is selected when available, otherwise the first installed model is selected.
- Submitting whitespace does nothing.
- Submitting adds the user message immediately, disables the composer while waiting, then appends the assistant response.
- A failed request keeps the user message and shows an inline error without adding a fake assistant response.
- Conversation history is sent in order on every chat request.

## Verification

- Unit-test conversation storage and API response normalization.
- Run lint, all tests, and production build.
- Verify against the local Ollama instance with installed models `qwen3.6:27b` and `gemma4:e4b`.
