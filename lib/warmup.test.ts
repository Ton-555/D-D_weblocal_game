import { describe, expect, it } from "vitest";

import { warmupModel } from "./warmup";

describe("warmupModel", () => {
  it("returns the ready model name", async () => {
    const model = await warmupModel(
      async () =>
        new Response(JSON.stringify({ ready: true, model: "qwen3.5:4b" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      "qwen3.5:4b",
    );

    expect(model).toBe("qwen3.5:4b");
  });

  it("throws the API error message when warmup fails", async () => {
    await expect(
      warmupModel(
        async () =>
          new Response(JSON.stringify({ error: "เชื่อมต่อ Ollama ไม่ได้" }), {
            status: 503,
            headers: { "Content-Type": "application/json" },
          }),
        "qwen3.5:4b",
      ),
    ).rejects.toThrow("เชื่อมต่อ Ollama ไม่ได้");
  });
});
