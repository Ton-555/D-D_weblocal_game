# Chat Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the page into a dark chat layout with scrollable history above and a bottom composer.

**Architecture:** Keep the existing React chat state and Ollama API unchanged. Move page structure into a viewport-height flex shell, use a scrollable conversation region, and style role-specific messages plus a bottom composer.

**Tech Stack:** Next.js App Router, React, TypeScript, global CSS.

## Global Constraints

- Keep existing Ollama model loading, model selection, loading state, errors, localStorage persistence, and chat API behavior unchanged.
- Full viewport dark background using the existing grayscale palette.
- Conversation history uses `flex: 1` and `overflow-y: auto`.
- Composer stays at the bottom of the shell.
- User messages align right; Ollama messages align left.

---

### Task 1: Restructure the page shell

**Files:**
- Modify: `app/page.tsx`
- Modify: `components/MessageList.tsx`

**Interfaces:**
- `MessageList` continues accepting `messages: Message[]`.
- Page state, API calls, and persistence remain unchanged.

- [ ] **Step 1: Add a conversation scroll region**

Wrap `MessageList` in a `.conversation-scroll` container and add a `useEffect` ref that scrolls to the bottom when `messages.length` changes.

- [ ] **Step 2: Separate header, history, and composer regions**

Render a compact `.chat-header`, the scrollable history region, and `.composer-dock` in that order. Keep the model selector in the header and keep error output visible above the composer.

- [ ] **Step 3: Verify TypeScript and behavior**

Run: `npm run build`
Expected: production build exits 0.

### Task 2: Implement the dark chat visual system

**Files:**
- Modify: `app/globals.css`

**Interfaces:**
- Preserve existing class names needed by components; add layout-specific classes only where needed.

- [ ] **Step 1: Style viewport flex layout**

Set `.page-shell` to a full-height dark layout, `.message-card` to a flex column shell, `.conversation-scroll` to `flex: 1` with vertical scrolling, and `.composer-dock` to the bottom surface.

- [ ] **Step 2: Style chat roles**

Align `.message-user` to the right with a dark accent bubble and `.message-assistant` to the left with a neutral surface. Keep multiline text and readable metadata.

- [ ] **Step 3: Style the composer**

Use a rounded dark composer surface, large textarea with no visible light background, compact plus/action affordance, model selector integrated into the footer, and visible focus states.

- [ ] **Step 4: Add responsive behavior**

At narrow widths remove the outer card frame, reduce padding, stack composer controls as needed, and preserve a usable bottom composer without horizontal overflow.

### Task 3: Verify the layout

**Files:**
- Modify: none unless verification finds a defect.

- [ ] **Step 1: Run automated checks**

Run: `npm test; npm run lint; npm run build`
Expected: all commands exit 0.

- [ ] **Step 2: Verify visual acceptance**

Open `http://127.0.0.1:3000`, confirm history is above, composer is at the bottom, newest messages remain visible, user bubbles are right-aligned, Ollama bubbles are left-aligned, and narrow viewport layout has no horizontal scroll.

- [ ] **Step 3: Commit the layout**

Run: `git add app components; git commit -m "feat: redesign chat layout"`
