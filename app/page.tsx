"use client";

import { useEffect, useState } from "react";
import { MessageComposer } from "@/components/MessageComposer";
import { MessageList } from "@/components/MessageList";
import {
  loadMessages,
  saveMessages,
  type Message,
} from "@/lib/messages";

function createMessageId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Home() {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    // Hydrate the client-only message list from browser storage after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(loadMessages(window.localStorage));
  }, []);

  function handleSubmit() {
    const text = draft.trim();

    if (!text) {
      return;
    }

    const nextMessages = [
      {
        id: createMessageId(),
        text,
        createdAt: new Date().toISOString(),
      },
      ...messages,
    ];

    setMessages(nextMessages);
    saveMessages(window.localStorage, nextMessages);
    setDraft("");
  }

  return (
    <main className="page-shell">
      <section className="message-card" aria-labelledby="page-title">
        <div className="eyebrow">พื้นที่ข้อความส่วนตัว</div>
        <h1 id="page-title">เขียนสิ่งที่อยู่ในใจ</h1>
        <p className="intro">
          พิมพ์ข้อความสั้น ๆ แล้วบันทึกไว้ดูได้ทุกเมื่อจากเบราว์เซอร์นี้
        </p>

        <MessageComposer
          value={draft}
          onChange={setDraft}
          onSubmit={handleSubmit}
        />

        <MessageList messages={messages} />
      </section>
    </main>
  );
}
