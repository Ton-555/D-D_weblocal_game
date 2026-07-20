import { describe, expect, it } from "vitest";

import { shouldSubmitOnEnter } from "./composer";

describe("shouldSubmitOnEnter", () => {
  it("submits on Enter without Shift", () => {
    expect(shouldSubmitOnEnter({ key: "Enter", shiftKey: false })).toBe(true);
  });

  it("keeps a newline for Shift+Enter", () => {
    expect(shouldSubmitOnEnter({ key: "Enter", shiftKey: true })).toBe(false);
  });

  it("ignores other keys", () => {
    expect(shouldSubmitOnEnter({ key: "Escape", shiftKey: false })).toBe(false);
  });
});
