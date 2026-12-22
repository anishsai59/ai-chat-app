import { useEffect, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";

const MAX_TEXTAREA_HEIGHT = 200;

export default function MessageInput({
  value,
  onChange,
  onSubmit,
  onStop,
  isGenerating = false,
  disabled = false,
  placeholder = "Message Chat App...",
  autoFocus = false,
}) {
  const textareaRef = useRef(null);
  const [focused, setFocused] = useState(false);

  // Auto-resize textarea height based on content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, [value]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!disabled && !isGenerating && value.trim()) {
        onSubmit();
      }
    }
  }

  const canSend = !disabled && !isGenerating && value.trim().length > 0;
  const charCount = value.length;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSubmit();
      }}
      className="w-full"
    >
      <div
        className="flex flex-col rounded-[24px] bg-(--bg-input) p-2.5 transition-shadow duration-150 sm:p-3"
        style={{
          boxShadow: focused ? "var(--shadow-composer-focus)" : "var(--shadow-composer)",
        }}
      >
        <label htmlFor="chat-message-input" className="sr-only">
          Your message
        </label>
        <textarea
          ref={textareaRef}
          id="chat-message-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          rows={1}
          disabled={disabled}
          className="min-h-[44px] w-full resize-none bg-transparent px-2 py-1.5 text-[15px] leading-relaxed text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none disabled:opacity-50"
        />

        <div className="mt-1 flex items-center justify-between gap-2 pl-2">
          <div className="flex items-center gap-2 text-[11px] text-(--text-muted)">
            <span className="hidden sm:inline">
              Enter to send · Shift + Enter for new line
            </span>
            {charCount > 400 && (
              <span className="tabular-nums">{charCount.toLocaleString()} chars</span>
            )}
          </div>

          {isGenerating ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              title="Stop generating"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--accent) text-(--accent-fg) transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand)"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              title="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--accent) text-(--accent-fg) transition-all duration-150 hover:bg-(--accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand) disabled:bg-(--bg-surface-active) disabled:text-(--text-muted) disabled:opacity-70"
            >
              <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </button>
          )}
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-(--text-muted)">
        AI can make mistakes. Verify important information.
      </p>
    </form>
  );
}
