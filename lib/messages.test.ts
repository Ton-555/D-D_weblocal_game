import { describe, expect, it } from "vitest";
import { loadMessages, saveMessages } from "./messages";

function createStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));

  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  } as unknown as Storage;
}

describe("message storage", () => {
  it("round-trips messages through browser storage", () => {
    const storage = createStorage();
    const messages = [
      { id: "1", text: "Hello", createdAt: "2026-07-21T00:00:00.000Z" },
    ];

    saveMessages(storage, messages);

    expect(loadMessages(storage)).toEqual(messages);
  });

  it("returns an empty list for malformed stored data", () => {
    const storage = createStorage({
      "single-message-page:messages": "not-json",
    });

    expect(loadMessages(storage)).toEqual([]);
  });
});
