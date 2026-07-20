# Single Message Page Design

## Goal

Create a single-page Next.js website where a user can type a message, submit it, and see submitted messages on the same page.

## Scope

- New Next.js App Router project using TypeScript.
- One responsive page only.
- A textarea for message input.
- A submit button labeled in Thai.
- Submitted messages displayed in reverse chronological order.
- Messages persisted in browser `localStorage`.
- No authentication, server API, database, or multi-user synchronization.

## Visual design

- Bright, neutral grayscale palette supplied by the user.
- Background: Bright Snow `#f8f9fa`.
- Surfaces: white/Platinum `#e9ecef`.
- Borders: Alabaster Grey `#dee2e6` and Pale Slate `#ced4da`.
- Primary text: Carbon Black `#212529`.
- Secondary text: Iron Grey `#495057` and Slate Grey `#6c757d`.
- Centered content card with generous spacing, restrained border radius, and clear focus states.
- Mobile layout stacks naturally without horizontal scrolling.

## Behavior

- Empty or whitespace-only submissions are ignored and do not create an item.
- Submitting clears the textarea and adds the message to the top of the list.
- Pressing `Ctrl+Enter` or `Cmd+Enter` submits the message; plain Enter creates a new line.
- Existing messages are loaded from `localStorage` on the client.
- Malformed stored data is ignored safely and the page starts with an empty list.

## Components and data flow

- `MessagePage` owns the input and message list state.
- `MessageComposer` renders the textarea and submit action.
- `MessageList` renders empty state or submitted message cards.
- A small client-side storage helper serializes and parses the message array.
- No network requests are made.

## Verification

- Run the project linter.
- Run a production build.
- Manually verify typing, submission, empty-input handling, persistence after refresh, and responsive layout.
