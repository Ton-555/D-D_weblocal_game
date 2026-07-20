import { describe, expect, it } from "vitest";

import { fetchModelsWithRetry } from "./models";

describe("fetchModelsWithRetry", () => {
  it("retries until Ollama becomes available", async () => {
    const responses = [
      new Response(null, { status: 503 }),
      new Response(JSON.stringify({ models: [{ name: "gemma4:e4b" }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ];
    let attempts = 0;

    const models = await fetchModelsWithRetry(
      async () => {
        attempts += 1;
        return responses.shift()!;
      },
      { attempts: 2, delayMs: 0 },
    );

    expect(models).toEqual(["gemma4:e4b"]);
    expect(attempts).toBe(2);
  });
});
