import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { getOllamaStopCommand } from "@/lib/ollama-control";

const execFileAsync = promisify(execFile);

export async function POST() {
  const command = getOllamaStopCommand(process.platform);

  try {
    await execFileAsync(command.file, command.args);
    return Response.json({ stopped: true });
  } catch {
    return Response.json(
      { error: "ไม่สามารถหยุด Ollama ได้ หรือ Ollama ไม่ได้กำลังทำงานอยู่" },
      { status: 409 },
    );
  }
}
