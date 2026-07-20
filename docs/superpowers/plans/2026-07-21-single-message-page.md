# Single Message Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a responsive one-page Next.js message board with local browser persistence.

**Architecture:** Use the Next.js App Router with one client page. Keep UI state in the page, isolate localStorage serialization in a small helper, and split composer/list rendering into focused components.

**Tech Stack:** Next.js, React, TypeScript, CSS Modules or global CSS, Vitest + Testing Library for storage behavior.

## Global Constraints

- Use a new Next.js App Router project using TypeScript.
- Keep the product to one responsive page.
- Persist messages in browser `localStorage`; do not add authentication, API routes, database, or multi-user synchronization.
- Use the supplied grayscale palette: `#f8f9fa`, `#e9ecef`, `#dee2e6`, `#ced4da`, `#adb5bd`, `#6c757d`, `#495057`, `#343a40`, `#212529`.
- Ignore whitespace-only submissions.
- Add new messages to the top, clear the textarea, and support `Ctrl+Enter`/`Cmd+Enter` submission.

---

### Task 1: Scaffold the Next.js application

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`
- Create: `public/` if required by the scaffold

**Interfaces:**
- Produces a runnable Next.js App Router TypeScript project with `npm run dev`, `npm run lint`, and `npm run build` scripts.

- [ ] **Step 1: Scaffold the project**

Run `npx create-next-app@latest . --ts --eslint --app --src-dir=false --use-npm --import-alias "@/*" --no-tailwind` from `D:\Code\D&D_Local`, accepting overwrite only for files not containing the approved design spec.

- [ ] **Step 2: Verify the scaffold**

Run: `npm run lint`
Expected: exit code 0 with no ESLint errors.

- [ ] **Step 3: Commit the scaffold**

Run: `git add package.json package-lock.json tsconfig.json next.config.ts app public; git commit -m "chore: scaffold next app"`

### Task 2: Add tested message storage behavior

**Files:**
- Create: `lib/messages.ts`
- Create: `lib/messages.test.ts`
- Modify: `package.json`

**Interfaces:**
- `type Message = { id: string; text: string; createdAt: string }`
- `const MESSAGE_STORAGE_KEY = "single-message-page:messages"`
- `loadMessages(storage: Storage): Message[]`
- `saveMessages(storage: Storage, messages: Message[]): void`

- [ ] **Step 1: Add test tooling**

Run: `npm install -D vitest jsdom`

Add the `test` script: `"test": "vitest run"`.

- [ ] **Step 2: Write failing storage tests**

Create tests covering valid JSON round-trip and malformed/invalid JSON returning `[]`:

```ts
import { describe, expect, it } from "vitest";
import { loadMessages, saveMessages } from "./messages";

describe("message storage", () => {
  it("round-trips messages through browser storage", () => {
    const storage = new Map<string, string>() as unknown as Storage;
    storage.setItem = (key, value) => Map.prototype.set.call(storage as never, key, value);
    storage.getItem = (key) => Map.prototype.get.call(storage as never, key) ?? null;
    const messages = [{ id: "1", text: "Hello", createdAt: "2026-07-21T00:00:00.000Z" }];
    saveMessages(storage, messages);
    expect(loadMessages(storage)).toEqual(messages);
  });

  it("returns an empty list for malformed stored data", () => {
    const storage = { getItem: () => "not-json" } as Storage;
    expect(loadMessages(storage)).toEqual([]);
  });
});
```

- [ ] **Step 3: Run the focused test and verify RED**

Run: `npm test -- lib/messages.test.ts`
Expected: FAIL because `lib/messages.ts` does not exist yet.

- [ ] **Step 4: Implement the minimal helper**

Implement `loadMessages` with `try/catch`, validate that parsed data is an array of objects with string `id`, `text`, and `createdAt`, and implement `saveMessages` with `storage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(messages))`.

- [ ] **Step 5: Run the focused test and verify GREEN**

Run: `npm test -- lib/messages.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit storage behavior**

Run: `git add package.json package-lock.json lib; git commit -m "feat: add persistent message storage"`

### Task 3: Build the page UI and interaction

**Files:**
- Create: `components/MessageComposer.tsx`
- Create: `components/MessageList.tsx`
- Modify: `app/page.tsx`, `app/globals.css`, `app/layout.tsx`

**Interfaces:**
- `MessageComposer` accepts `value`, `onChange`, and `onSubmit` props.
- `MessageList` accepts `messages: Message[]`.
- The page owns `draft` and `messages`, loads from localStorage in `useEffect`, and prepends new messages.

- [ ] **Step 1: Implement the client page state**

Make `app/page.tsx` a client component. On mount, call `loadMessages(window.localStorage)`. On submit, trim the draft, ignore empty values, create an ISO timestamp and unique id, prepend the message, save it, and clear the draft. Handle `Ctrl+Enter`/`Cmd+Enter` in the composer.

- [ ] **Step 2: Implement the composer and list components**

Render a labeled textarea, Thai submit button, character-friendly focus state, and a list with an empty state. Render each message using `white-space: pre-wrap` and a readable timestamp.

- [ ] **Step 3: Apply the grayscale visual system**

Use the supplied hex values as CSS custom properties. Create a centered card layout with a soft page background, high-contrast Carbon Black text, Slate Grey supporting text, restrained borders, rounded controls, visible keyboard focus, and mobile-friendly widths/padding. Add Thai page title and supporting copy.

- [ ] **Step 4: Verify lint and build**

Run: `npm run lint`
Expected: exit code 0.

Run: `npm run build`
Expected: exit code 0 and a successful production build.

- [ ] **Step 5: Commit the UI**

Run: `git add app components lib; git commit -m "feat: build single message page"`

### Task 4: Perform manual acceptance verification

**Files:**
- Modify: none unless verification finds a defect.

- [ ] **Step 1: Start the app**

Run: `npm run dev` and open the local URL.

- [ ] **Step 2: Verify acceptance cases**

Check that typing works, whitespace-only submission does nothing, normal submission clears the textarea and displays the newest item first, multiline text preserves line breaks, `Ctrl+Enter`/`Cmd+Enter` submits, refresh restores messages from localStorage, and narrow viewport layout has no horizontal scroll.

- [ ] **Step 3: Re-run final verification**

Run: `npm test; npm run lint; npm run build`
Expected: all commands exit 0.
