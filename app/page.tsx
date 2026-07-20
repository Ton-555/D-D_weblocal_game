"use client";

import { useEffect, useRef, useState } from "react";
import { MessageComposer } from "@/components/MessageComposer";
import { MessageList } from "@/components/MessageList";
import { fetchModelsWithRetry } from "@/lib/models";
import {
  loadMessages,
  saveMessages,
  type Message,
} from "@/lib/messages";
import type { ChatMessage } from "@/lib/ollama";
import { parseOllamaStreamLine } from "@/lib/ollama-stream";
import { warmupModel } from "@/lib/warmup";

const DEFAULT_MODEL = "qwen3.5:4b";
const MODEL_STORAGE_KEY = "single-message-page:model:v3";

function createMessageId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Home() {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isWarming, setIsWarming] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [isStoppingOllama, setIsStoppingOllama] = useState(false);
  const [controlMessage, setControlMessage] = useState("");
  const [error, setError] = useState("");
  const conversationRef = useRef<HTMLDivElement>(null);
  const warmupRequestIdRef = useRef(0);

  useEffect(() => {
    // Hydrate client-only state from browser storage and the local Ollama API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(loadMessages(window.localStorage));

    void fetchModelsWithRetry(() => fetch("/api/models"))
      .then((availableModels) => {
        const savedModel = window.localStorage.getItem(MODEL_STORAGE_KEY);
        const nextModel = availableModels.includes(DEFAULT_MODEL)
          ? DEFAULT_MODEL
          : savedModel && availableModels.includes(savedModel)
            ? savedModel
            : availableModels[0] || "";

        setModels(availableModels);
        setSelectedModel(nextModel);
        if (nextModel) {
          window.localStorage.setItem(MODEL_STORAGE_KEY, nextModel);
        }
      })
      .catch((requestError: Error) => {
        setError(`${requestError.message} กรุณาเปิด Ollama แล้วรีเฟรชหน้าเว็บ`);
      });
  }, []);

  useEffect(() => {
    if (!selectedModel) {
      setIsWarming(false);
      setIsModelReady(false);
      return;
    }

    const requestId = warmupRequestIdRef.current + 1;
    warmupRequestIdRef.current = requestId;

    setIsWarming(true);
    setIsModelReady(false);
    setError("");
    setControlMessage(`กำลังโหลด ${selectedModel} เข้าหน่วยความจำ...`);

    void warmupModel(
      (model) =>
        fetch("/api/warmup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model }),
        }),
      selectedModel,
    )
      .then(() => {
        if (warmupRequestIdRef.current !== requestId) {
          return;
        }

        setIsModelReady(true);
        setControlMessage(`${selectedModel} พร้อมใช้งาน`);
      })
      .catch((requestError: Error) => {
        if (warmupRequestIdRef.current !== requestId) {
          return;
        }

        setIsModelReady(false);
        setControlMessage("");
        setError(
          `${requestError.message} กรุณาเปิด Ollama แล้วเลือกรุ่น model อีกครั้ง`,
        );
      })
      .finally(() => {
        if (warmupRequestIdRef.current === requestId) {
          setIsWarming(false);
        }
      });
  }, [selectedModel]);

  useEffect(() => {
    conversationRef.current?.scrollTo({
      top: conversationRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length]);

  function handleModelChange(model: string) {
    setSelectedModel(model);
    window.localStorage.setItem(MODEL_STORAGE_KEY, model);
  }

  async function handleStopOllama() {
    if (isLoading || isStoppingOllama) {
      return;
    }

    warmupRequestIdRef.current += 1;
    setIsStoppingOllama(true);
    setError("");
    setControlMessage("");
    setIsWarming(false);
    setIsModelReady(false);

    try {
      const response = await fetch("/api/ollama/stop", { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "หยุด Ollama ไม่สำเร็จ");
      }

      setModels([]);
      setSelectedModel("");
      setControlMessage("หยุด Ollama แล้ว เปิด Ollama ใหม่เมื่อต้องการใช้งาน");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "หยุด Ollama ไม่สำเร็จ",
      );
    } finally {
      setIsStoppingOllama(false);
    }
  }

  async function handleSubmit() {
    const text = draft.trim();

    if (!text || !selectedModel || isLoading || isWarming || !isModelReady) {
      return;
    }

    const userMessage: Message = {
      id: createMessageId(),
      role: "user",
      text,
      createdAt: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    saveMessages(window.localStorage, nextMessages);
    setDraft("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          messages: nextMessages.map<ChatMessage>((message) => ({
            role: message.role,
            content: message.text,
          })),
        }),
      });
      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error || "ไม่สามารถรับคำตอบจาก Ollama ได้");
      }

      const assistantMessage: Message = {
        id: createMessageId(),
        role: "assistant",
        text: "",
        model: selectedModel,
        createdAt: new Date().toISOString(),
      };
      let streamedMessages = [...nextMessages, assistantMessage];
      setMessages(streamedMessages);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const chunk = parseOllamaStreamLine(line);

          if (!chunk) {
            continue;
          }

          assistantMessage.model = chunk.model;
          assistantMessage.text += chunk.content;
          streamedMessages = [...nextMessages, { ...assistantMessage }];
          setMessages(streamedMessages);
          saveMessages(window.localStorage, streamedMessages);
        }

        if (done) {
          break;
        }
      }

      const finalLine = parseOllamaStreamLine(buffer);
      if (finalLine) {
        assistantMessage.model = finalLine.model;
        assistantMessage.text += finalLine.content;
        streamedMessages = [...nextMessages, { ...assistantMessage }];
        setMessages(streamedMessages);
        saveMessages(window.localStorage, streamedMessages);
      }
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="message-card" aria-labelledby="page-title">
        <header className="chat-header">
          <div>
            <h1 id="page-title">D&amp;D Local</h1>
          </div>
        </header>

        <div className="conversation-scroll" ref={conversationRef}>
          <p className="intro">
            เลือกโมเดลในเครื่อง แล้วพิมพ์ข้อความเพื่อเริ่มบทสนทนา
          </p>
          <MessageList messages={messages} />
        </div>

        <div className="composer-dock">
          {error ? (
            <div className="error-message" role="alert">
              {error}
            </div>
          ) : null}
          {controlMessage ? (
            <div className="control-message" role="status">
              {controlMessage}
            </div>
          ) : null}
          {isWarming ? (
            <div className="ai-status" role="status" aria-live="polite">
              <span className="ai-status-dot" aria-hidden="true" />
              กำลังโหลด model เข้าหน่วยความจำ...
            </div>
          ) : null}
          {isLoading ? (
            <div className="ai-status" role="status" aria-live="polite">
              <span className="ai-status-dot" aria-hidden="true" />
              Ollama กำลังสร้างคำตอบ...
            </div>
          ) : null}
          <MessageComposer
            value={draft}
            onChange={setDraft}
            onSubmit={handleSubmit}
            disabled={isLoading || isWarming || !isModelReady}
            modelSelectDisabled={isLoading}
            submitLabel={
              isLoading
                ? "กำลังคิด..."
                : isWarming
                  ? "กำลังโหลด model..."
                  : !isModelReady
                    ? "รอ model..."
                    : "ส่ง"
            }
            models={models}
            selectedModel={selectedModel}
            onModelChange={handleModelChange}
            onStopOllama={handleStopOllama}
            isStoppingOllama={isStoppingOllama}
          />
        </div>
      </section>
    </main>
  );
}
