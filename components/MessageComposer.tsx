"use client";

import { useLayoutEffect, useRef } from "react";

import { ModelSelector } from "@/components/ModelSelector";
import { getTextareaHeight } from "@/lib/textarea";

type MessageComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  models: string[];
  selectedModel: string;
  onModelChange: (value: string) => void;
};

export function MessageComposer({
  value,
  onChange,
  onSubmit,
  disabled = false,
  models,
  selectedModel,
  onModelChange,
}: MessageComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${getTextareaHeight(textarea.scrollHeight, 86, 240)}px`;
  }, [value]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onSubmit();
    }
  }

  return (
    <div className="composer">
      <label htmlFor="message">ข้อความของคุณ</label>
      <textarea
        id="message"
        ref={textareaRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="เริ่มพิมพ์ข้อความที่นี่..."
        rows={1}
        disabled={disabled}
      />
      <div className="composer-footer">
        <button className="composer-add" type="button" aria-label="เพิ่มไฟล์">
          +
        </button>
        <div className="composer-actions">
          <ModelSelector
            models={models}
            value={selectedModel}
            onChange={onModelChange}
            disabled={disabled}
          />
          <button type="button" onClick={onSubmit} disabled={disabled}>
            {disabled ? "กำลังคิด..." : "ส่ง"}
          </button>
        </div>
      </div>
    </div>
  );
}
