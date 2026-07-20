import { describe, expect, it } from "vitest";

import { isModelLoadedPayload } from "./ollama-config";

describe("isModelLoadedPayload", () => {
  it("detects a loaded model by name", () => {
    expect(
      isModelLoadedPayload(
        { models: [{ name: "qwen3.5:4b", model: "qwen3.5:4b" }] },
        "qwen3.5:4b",
      ),
    ).toBe(true);
  });

  it("returns false when the model is not loaded", () => {
    expect(
      isModelLoadedPayload({ models: [{ name: "gemma4:e4b" }] }, "qwen3.5:4b"),
    ).toBe(false);
  });
});
