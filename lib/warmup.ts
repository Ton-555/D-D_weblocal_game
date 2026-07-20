type WarmupPayload = {
  ready?: unknown;
  model?: unknown;
  error?: unknown;
};

export async function warmupModel(
  fetcher: (model: string) => Promise<Response>,
  model: string,
): Promise<string> {
  const response = await fetcher(model);
  const data = (await response.json().catch(() => ({}))) as WarmupPayload;

  if (!response.ok) {
    throw new Error(
      typeof data.error === "string" && data.error.trim()
        ? data.error
        : "โหลด model ไม่สำเร็จ",
    );
  }

  if (data.ready !== true) {
    throw new Error("โหลด model ไม่สำเร็จ");
  }

  return typeof data.model === "string" && data.model.trim()
    ? data.model
    : model;
}
