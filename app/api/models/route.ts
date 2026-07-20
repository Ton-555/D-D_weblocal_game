import { normalizeModels } from "@/lib/ollama";

const OLLAMA_TAGS_URL = "http://127.0.0.1:11434/api/tags";

export async function GET() {
  let response: Response;

  try {
    response = await fetch(OLLAMA_TAGS_URL, { cache: "no-store" });
  } catch {
    return Response.json(
      { error: "เชื่อมต่อ Ollama ไม่ได้" },
      { status: 503 },
    );
  }

  if (!response.ok) {
    return Response.json(
      { error: "Ollama ไม่สามารถส่งรายการ model ได้" },
      { status: 502 },
    );
  }

  try {
    const models = normalizeModels(await response.json());
    return Response.json({ models });
  } catch {
    return Response.json(
      { error: "Ollama ส่งข้อมูล model ไม่ถูกต้อง" },
      { status: 502 },
    );
  }
}
