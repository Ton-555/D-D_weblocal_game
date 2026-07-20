import { describe, expect, it } from "vitest";

import { getOllamaStopCommand } from "./ollama-control";

describe("getOllamaStopCommand", () => {
  it("uses taskkill for Windows Ollama processes", () => {
    expect(getOllamaStopCommand("win32")).toEqual({
      file: "taskkill.exe",
      args: ["/IM", "ollama.exe", "/F", "/T"],
    });
  });

  it("uses pkill for non-Windows environments", () => {
    expect(getOllamaStopCommand("linux")).toEqual({
      file: "pkill",
      args: ["-x", "ollama"],
    });
  });
});
