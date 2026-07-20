export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export function normalizeModels(payload: unknown): string[] {
  if (!payload || typeof payload !== "object") {
    throw new Error("Invalid models response");
  }

  const models = (payload as { models?: unknown }).models;

  if (!Array.isArray(models)) {
    throw new Error("Invalid models response");
  }

  return models.flatMap((model) => {
    if (typeof model === "string" && model.trim()) {
      return [model.trim()];
    }

    if (!model || typeof model !== "object") {
      return [];
    }

    const name = (model as { name?: unknown }).name;
    return typeof name === "string" && name.trim() ? [name.trim()] : [];
  });
}

export function normalizeChatResponse(payload: unknown): {
  model: string;
  message: ChatMessage;
} {
  if (!payload || typeof payload !== "object") {
    throw new Error("Invalid chat response");
  }

  const data = payload as {
    model?: unknown;
    message?: { role?: unknown; content?: unknown };
  };

  if (
    typeof data.model !== "string" ||
    !data.model.trim() ||
    data.message?.role !== "assistant" ||
    typeof data.message.content !== "string"
  ) {
    throw new Error("Invalid chat response");
  }

  return {
    model: data.model,
    message: {
      role: "assistant",
      content: data.message.content,
    },
  };
}
