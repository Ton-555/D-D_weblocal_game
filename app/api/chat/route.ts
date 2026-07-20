import type { ChatMessage } from "@/lib/ollama";
import { OLLAMA_CHAT_URL, OLLAMA_KEEP_ALIVE } from "@/lib/ollama-config";


function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const message = value as { role?: unknown; content?: unknown };
  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    Boolean(message.content.trim())
  );
}

export async function POST(request: Request) {
  let body: { model?: unknown; messages?: unknown };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "ข้อมูลคำขอไม่ถูกต้อง" }, { status: 400 });
  }

  if (
    typeof body.model !== "string" ||
    !body.model.trim() ||
    !Array.isArray(body.messages) ||
    body.messages.length === 0 ||
    !body.messages.every(isChatMessage)
  ) {
    return Response.json(
      { error: "ต้องระบุ model และข้อความสนทนาที่ถูกต้อง" },
      { status: 400 },
    );
  }

  let response: Response;

  try {
    response = await fetch(OLLAMA_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: body.model,
        messages: body.messages,
        stream: true,
        keep_alive: OLLAMA_KEEP_ALIVE,
        think: false,
      }),
    });
  } catch {
    return Response.json(
      { error: "เชื่อมต่อ Ollama ไม่ได้" },
      { status: 503 },
    );
  }

  if (!response.ok) {
    return Response.json(
      { error: "Ollama ไม่สามารถสร้างคำตอบได้" },
      { status: 502 },
    );
  }

  if (!response.body) {
    return Response.json(
      { error: "Ollama ไม่ได้ส่งข้อมูล streaming กลับมา" },
      { status: 502 },
    );
  }

  return new Response(response.body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
