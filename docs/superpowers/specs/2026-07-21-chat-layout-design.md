# Chat Layout Design

## Goal

Rework the existing Ollama page into a dark, chat-first layout with conversation history above and a composer anchored below inside a responsive flex column.

## Layout

- Full viewport dark background using the existing grayscale palette.
- A centered chat shell with a maximum width and full viewport height.
- Header area contains a compact title and model selector.
- The conversation area uses `flex: 1`, `overflow-y: auto`, and bottom padding so the latest messages remain visible above the composer.
- The composer stays at the bottom of the shell with a rounded dark surface, textarea, attachment-style plus button, model selector, and send action.
- User messages align right; Ollama messages align left.
- Mobile screens use edge-to-edge shell padding and keep the composer usable without horizontal scrolling.

## Behavior

- Keep existing Ollama model loading, model selection, loading state, errors, localStorage persistence, and chat API behavior unchanged.
- Scroll the conversation area to the newest message after a user or assistant message is added.
- Empty state remains centered in the conversation area.

## Verification

- Run tests, lint, and production build.
- Verify the page at desktop and narrow viewport sizes.
- Confirm both user and assistant messages render in the correct alignment and the composer remains at the bottom.
