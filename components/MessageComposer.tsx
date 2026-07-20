import { ModelSelector } from "@/components/ModelSelector";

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
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="เริ่มพิมพ์ข้อความที่นี่..."
        rows={5}
        disabled={disabled}
      />
      <div className="composer-footer">
        <button className="composer-add" type="button" aria-label="เพิ่มไฟล์">
          +
        </button>
        <span className="hint">กด Ctrl + Enter เพื่อส่ง</span>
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
