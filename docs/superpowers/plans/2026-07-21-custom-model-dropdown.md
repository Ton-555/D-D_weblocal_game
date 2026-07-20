# Custom Model Dropdown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an accessible custom dark model dropdown next to the composer send button.

**Architecture:** Keep model state in the page and pass it into the composer. Make `ModelSelector` a focused client component that owns only menu-open, keyboard, and outside-click behavior.

**Tech Stack:** Next.js, React, TypeScript, global CSS.

## Global Constraints

- Keep the existing `/api/models`, `/api/chat`, model persistence, and default `gemma4:e4b` behavior unchanged.
- Remove the model selector from the header.
- Place the model selector beside the send button in the composer.
- Use a custom dark menu instead of native `<select>`.

---

### Task 1: Implement the accessible custom selector

**Files:**
- Modify: `components/ModelSelector.tsx`

- [ ] **Step 1: Replace native select with trigger/listbox markup**

Use a client component with a trigger button, `role="listbox"`, option buttons, selected state, Escape handling, and an outside pointer listener. Keep the existing `models`, `value`, `onChange`, and `disabled` props.

- [ ] **Step 2: Verify TypeScript**

Run: `npm run build`
Expected: exit 0.

### Task 2: Move selector into the composer

**Files:**
- Modify: `app/page.tsx`, `components/MessageComposer.tsx`

- [ ] **Step 1: Pass selector props into composer**

Add `models`, `selectedModel`, `onModelChange`, and `isModelLoading` props to `MessageComposer`; render `ModelSelector` inside `.composer-actions` before the send button.

- [ ] **Step 2: Remove header selector**

Remove the `ModelSelector` JSX from `.chat-header` while keeping the header title.

### Task 3: Style the custom dropdown

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Add trigger and menu styles**

Style the trigger as a compact dark pill, position the menu above the composer, add hover/selected states, checkmark, chevron, focus ring, and mobile-safe sizing.

- [ ] **Step 2: Update composer alignment**

Keep model selector and send button on the right side of the composer footer; hide only the shortcut hint on narrow screens.

### Task 4: Verify and commit

**Files:**
- Modify: none unless verification finds a defect.

- [ ] **Step 1: Run automated checks**

Run: `npm test; npm run lint; npm run build`
Expected: all commands exit 0.

- [ ] **Step 2: Verify in browser**

Open `http://127.0.0.1:3000`, open the model menu, select each installed model, press Escape, click outside, and confirm the menu is dark and beside the send button.

- [ ] **Step 3: Commit**

Run: `git add app components; git commit -m "feat: add custom model dropdown"`
