export type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
  model?: string;
};

export const MESSAGE_STORAGE_KEY = "single-message-page:messages";

function migrateMessage(value: unknown): Message | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Record<string, unknown>;

  if (
    typeof candidate.id !== "string" ||
    typeof candidate.text !== "string" ||
    typeof candidate.createdAt !== "string"
  ) {
    return null;
  }

  return {
    id: candidate.id,
    role: candidate.role === "assistant" ? "assistant" : "user",
    text: candidate.text,
    createdAt: candidate.createdAt,
    ...(typeof candidate.model === "string" ? { model: candidate.model } : {}),
  };
}

export function loadMessages(storage: Storage): Message[] {
  try {
    const stored = storage.getItem(MESSAGE_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    const migrated = parsed.map(migrateMessage);
    return migrated.every((message): message is Message => message !== null)
      ? migrated
      : [];
  } catch {
    return [];
  }
}

export function saveMessages(storage: Storage, messages: Message[]): void {
  storage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(messages));
}
