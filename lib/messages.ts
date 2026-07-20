export type Message = {
  id: string;
  text: string;
  createdAt: string;
};

export const MESSAGE_STORAGE_KEY = "single-message-page:messages";

function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.text === "string" &&
    typeof candidate.createdAt === "string"
  );
}

export function loadMessages(storage: Storage): Message[] {
  try {
    const stored = storage.getItem(MESSAGE_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];

    return Array.isArray(parsed) && parsed.every(isMessage) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMessages(storage: Storage, messages: Message[]): void {
  storage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(messages));
}
