export type OllamaStopCommand = {
  file: string;
  args: string[];
};

export function getOllamaStopCommand(platform: string): OllamaStopCommand {
  if (platform === "win32") {
    return {
      file: "taskkill.exe",
      args: ["/IM", "ollama.exe", "/F", "/T"],
    };
  }

  return {
    file: "pkill",
    args: ["-x", "ollama"],
  };
}
