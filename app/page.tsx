"use client";

import { useEffect, useRef, useState } from "react";
import { MessageComposer } from "@/components/MessageComposer";
import { MessageList } from "@/components/MessageList";
import { ModelSelector } from "@/components/ModelSelector";
import {
  loadMessages,
  saveMessages,
  type Message,
} from "@/lib/messages";
import type { ChatMessage } from "@/lib/ollama";

const DEFAULT_MODEL = "gemma4:e4b";
const MODEL_STORAGE_KEY = "single-message-page:model";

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
  const [error, setError] = useState("");
  const conversationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hydrate client-only state from browser storage and the local Ollama API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(loadMessages(window.localStorage));

    void fetch("/api/models")
      .then(async (response) => {
        const data = (await response.json()) as {
          models?: string[];
          error?: string;
        };

        if (!response.ok || !data.models) {
          throw new Error(data.error || "โหลด model ไม่สำเร็จ");
        }

        const savedModel = window.localStorage.getItem(MODEL_STORAGE_KEY);
        const nextModel = savedModel && data.models.includes(savedModel)
          ? savedModel
          : data.models.includes(DEFAULT_MODEL)
            ? DEFAULT_MODEL
            : data.models[0] || "";

        setModels(data.models);
        setSelectedModel(nextModel);
        if (nextModel) {
          window.localStorage.setItem(MODEL_STORAGE_KEY, nextModel);
        }
      })
      .catch((requestError: Error) => {
        setError(requestError.message);
      });
  }, []);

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

  async function handleSubmit() {
    const text = draft.trim();

    if (!text || !selectedModel || isLoading) {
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
      const data = (await response.json()) as {
        model?: string;
        message?: ChatMessage;
        error?: string;
      };

      if (!response.ok || !data.message || !data.model) {
        throw new Error(data.error || "ไม่สามารถรับคำตอบจาก Ollama ได้");
      }

      const assistantMessage: Message = {
        id: createMessageId(),
        role: "assistant",
        text: data.message.content,
        model: data.model,
        createdAt: new Date().toISOString(),
      };
      const completedMessages = [...nextMessages, assistantMessage];

      setMessages(completedMessages);
      saveMessages(window.localStorage, completedMessages);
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
            <div className="eyebrow">พื้นที่สนทนาส่วนตัว</div>
            <h1 id="page-title">คุยกับ Ollama</h1>
          </div>
          <ModelSelector
            models={models}
            value={selectedModel}
            onChange={handleModelChange}
            disabled={isLoading}
          />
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
          <MessageComposer
            value={draft}
            onChange={setDraft}
            onSubmit={handleSubmit}
            disabled={isLoading}
          />
        </div>
      </section>
    </main>
  );
}
