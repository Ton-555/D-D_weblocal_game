import {
  OLLAMA_GENERATE_URL,
  OLLAMA_KEEP_ALIVE,
  OLLAMA_PS_URL,
  isModelLoadedPayload,
} from "@/lib/ollama-config";

async function isModelAlreadyLoaded(model: string): Promise<boolean> {
  try {
    const response = await fetch(OLLAMA_PS_URL, { cache: "no-store" });
    if (!response.ok) {
      return false;
    }

    return isModelLoadedPayload(await response.json(), model);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  let body: { model?: unknown };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "ข้อมูลคำขอไม่ถูกต้อง" }, { status: 400 });
  }

  if (typeof body.model !== "string" || !body.model.trim()) {
    return Response.json({ error: "ต้องระบุ model" }, { status: 400 });
  }

  const model = body.model.trim();

  if (await isModelAlreadyLoaded(model)) {
    return Response.json({ ready: true, model, alreadyLoaded: true });
  }

  let response: Response;

  try {
    response = await fetch(OLLAMA_GENERATE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        keep_alive: OLLAMA_KEEP_ALIVE,
      }),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { error: "เชื่อมต่อ Ollama ไม่ได้" },
      { status: 503 },
    );
  }

  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    return Response.json(
      { error: "Ollama ไม่สามารถโหลด model ได้" },
      { status: 502 },
    );
  }

  await response.body?.cancel().catch(() => undefined);
  return Response.json({ ready: true, model, alreadyLoaded: false });
}
