import type { Message } from "@/lib/messages";

type MessageListProps = {
  messages: Message[];
};

export function MessageList({ messages }: MessageListProps) {
  return (
    <section className="message-list" aria-labelledby="saved-messages-title">
      <div className="list-heading">
        <h2 id="saved-messages-title">ข้อความที่บันทึกไว้</h2>
        <span>{messages.length} รายการ</span>
      </div>

      {messages.length === 0 ? (
        <div className="empty-state">ยังไม่มีข้อความ ลองเขียนข้อความแรกของคุณ</div>
      ) : (
        <div className="message-items">
          {messages.map((message) => (
            <article
              className={`message-item message-${message.role}`}
              key={message.id}
            >
              <div className="message-meta">
                <strong>{message.role === "user" ? "คุณ" : "Ollama"}</strong>
                {message.model ? <span>{message.model}</span> : null}
              </div>
              <p>{message.text}</p>
              <time dateTime={message.createdAt}>
                {new Date(message.createdAt).toLocaleString("th-TH", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
