import { describe, expect, it } from "vitest";

import { getTextareaHeight } from "./textarea";

describe("getTextareaHeight", () => {
  it("clamps textarea height between the minimum and maximum", () => {
    expect(getTextareaHeight(48, 120, 360)).toBe(120);
    expect(getTextareaHeight(220, 120, 360)).toBe(220);
    expect(getTextareaHeight(520, 120, 360)).toBe(360);
  });
});
