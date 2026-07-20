type MessageComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
};

export function MessageComposer({
  value,
  onChange,
  onSubmit,
  disabled = false,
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
          <span className="selected-model-label">Ollama</span>
          <button type="button" onClick={onSubmit} disabled={disabled}>
            {disabled ? "กำลังคิด..." : "ส่ง"}
          </button>
        </div>
      </div>
    </div>
  );
}
