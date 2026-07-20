import { normalizeModels } from "./ollama";

type FetchModelsOptions = {
  attempts?: number;
  delayMs?: number;
};

export async function fetchModelsWithRetry(
  fetcher: () => Promise<Response>,
  { attempts = 5, delayMs = 1200 }: FetchModelsOptions = {},
) {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetcher();

      if (!response.ok) {
        throw new Error("Ollama ยังไม่พร้อมใช้งาน");
      }

      return normalizeModels(await response.json());
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("โหลด model ไม่สำเร็จ");

      if (attempt < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError ?? new Error("โหลด model ไม่สำเร็จ");
}
