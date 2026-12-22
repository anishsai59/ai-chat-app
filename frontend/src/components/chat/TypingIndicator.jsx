export default function TypingIndicator() {
  return (
    <div
      role="status"
      aria-label="Assistant is thinking"
      className="inline-flex items-center gap-1.5 py-2"
    >
      <span className="typing-dot h-2 w-2 rounded-full bg-(--text-muted)" style={{ animationDelay: "0ms" }} />
      <span className="typing-dot h-2 w-2 rounded-full bg-(--text-muted)" style={{ animationDelay: "160ms" }} />
      <span className="typing-dot h-2 w-2 rounded-full bg-(--text-muted)" style={{ animationDelay: "320ms" }} />
      <span className="sr-only">Thinking...</span>
    </div>
  );
}
