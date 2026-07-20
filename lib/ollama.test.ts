import { describe, expect, it } from "vitest";
import { normalizeChatResponse, normalizeModels } from "./ollama";

describe("Ollama response normalization", () => {
  it("returns non-empty model names", () => {
    expect(
      normalizeModels({ models: [{ name: "gemma4:e4b" }, { name: "" }, {}] }),
    ).toEqual(["gemma4:e4b"]);
  });

  it("accepts already-normalized model name strings", () => {
    expect(
      normalizeModels({ models: ["qwen3.5:4b", "", "gemma4:e4b"] }),
    ).toEqual(["qwen3.5:4b", "gemma4:e4b"]);
  });

  it("returns the assistant message and model", () => {
    expect(
      normalizeChatResponse({
        model: "gemma4:e4b",
        message: { role: "assistant", content: "สวัสดีครับ" },
      }),
    ).toEqual({
      model: "gemma4:e4b",
      message: { role: "assistant", content: "สวัสดีครับ" },
    });
  });

  it("rejects malformed chat responses", () => {
    expect(() => normalizeChatResponse({ model: "gemma4:e4b" })).toThrow();
  });
});
