import { describe, expect, it } from "vitest";

import { parseOllamaStreamLine } from "./ollama-stream";

describe("parseOllamaStreamLine", () => {
  it("extracts content from a streamed assistant chunk", () => {
    expect(
      parseOllamaStreamLine(
        JSON.stringify({
          model: "gemma4:e4b",
          message: { role: "assistant", content: "สวัสดี" },
          done: false,
        }),
      ),
    ).toEqual({ model: "gemma4:e4b", content: "สวัสดี", done: false });
  });

  it("recognizes the final streamed chunk", () => {
    expect(
      parseOllamaStreamLine(
        JSON.stringify({ model: "gemma4:e4b", message: { content: "" }, done: true }),
      ),
    ).toEqual({ model: "gemma4:e4b", content: "", done: true });
  });
});
