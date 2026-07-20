type MessageComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function MessageComposer({
  value,
  onChange,
  onSubmit,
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
      />
      <div className="composer-footer">
        <span className="hint">กด Ctrl + Enter เพื่อส่ง</span>
        <button type="button" onClick={onSubmit}>
          บันทึกข้อความ
        </button>
      </div>
    </div>
  );
}
