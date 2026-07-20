export const OLLAMA_BASE_URL = "http://127.0.0.1:11434";
export const OLLAMA_TAGS_URL = `${OLLAMA_BASE_URL}/api/tags`;
export const OLLAMA_CHAT_URL = `${OLLAMA_BASE_URL}/api/chat`;
export const OLLAMA_GENERATE_URL = `${OLLAMA_BASE_URL}/api/generate`;
export const OLLAMA_PS_URL = `${OLLAMA_BASE_URL}/api/ps`;

/** Keep the model loaded until it is unloaded or Ollama stops. */
export const OLLAMA_KEEP_ALIVE = -1;

export function isModelLoadedPayload(payload: unknown, model: string): boolean {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const models = (payload as { models?: unknown }).models;
  if (!Array.isArray(models)) {
    return false;
  }

  return models.some((entry) => {
    if (!entry || typeof entry !== "object") {
      return false;
    }

    const name = (entry as { name?: unknown; model?: unknown }).name;
    const modelName = (entry as { model?: unknown }).model;
    return name === model || modelName === model;
  });
}

