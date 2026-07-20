export type OllamaStreamChunk = {
  model: string;
  content: string;
  done: boolean;
};

export function parseOllamaStreamLine(line: string): OllamaStreamChunk | null {
  if (!line.trim()) {
    return null;
  }

  const payload = JSON.parse(line) as {
    model?: unknown;
    message?: { content?: unknown };
    done?: unknown;
  };

  if (
    typeof payload.model !== "string" ||
    typeof payload.message?.content !== "string" ||
    typeof payload.done !== "boolean"
  ) {
    throw new Error("Ollama ส่งข้อมูล streaming ไม่ถูกต้อง");
  }

  return {
    model: payload.model,
    content: payload.message.content,
    done: payload.done,
  };
}
