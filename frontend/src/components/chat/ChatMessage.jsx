import { memo, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {
  Check,
  Copy,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import CodeBlock from "./CodeBlock.jsx";
import Tooltip from "../ui/Tooltip.jsx";
import { formatNumber } from "../../utils/formatters.js";

const REMARK_PLUGINS = [remarkGfm];
const REHYPE_PLUGINS = [rehypeHighlight];

function MarkdownContent({ content }) {
  const components = useMemo(
    () => ({
      pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
      table: ({ children }) => (
        <div className="table-wrapper">
          <table>{children}</table>
        </div>
      ),
      a: ({ href, children }) => (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      ),
    }),
    []
  );

  return (
    <div className="chat-markdown">
      <ReactMarkdown
        remarkPlugins={REMARK_PLUGINS}
        rehypePlugins={REHYPE_PLUGINS}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function ChatMessage({
  message,
  isLatestAssistant = false,
  feedback,
  onFeedback,
  onRegenerate,
  onRequestDelete,
  disableActions = false,
  isStreaming = false,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(message.content || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  if (isUser) {
    return (
      <article className="animate-message-in group flex w-full flex-col items-end">
        <div className="max-w-[88%] rounded-3xl rounded-br-lg bg-(--bg-user-bubble) px-4 py-3 text-[15px] leading-relaxed text-(--text-primary) whitespace-pre-wrap break-words sm:max-w-[78%]">
          {message.content}
        </div>

        {!isStreaming && (
          <div className="mt-1 flex items-center gap-0.5 pr-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
            <Tooltip label={copied ? "Copied!" : "Copy message"} side="bottom">
              <button
                type="button"
                onClick={handleCopyMessage}
                aria-label="Copy message"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-(--success)" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </Tooltip>
            {onRequestDelete && (
              <Tooltip label="Delete message" side="bottom">
                <button
                  type="button"
                  onClick={() => onRequestDelete(message)}
                  disabled={disableActions}
                  aria-label="Delete user message"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--danger-soft) hover:text-(--danger) disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            )}
          </div>
        )}
      </article>
    );
  }

  return (
    <article className="animate-message-in group flex w-full gap-3 sm:gap-4">
      <div
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
          <path
            d="M12 2.5C12.8 7.5 16.5 11.2 21.5 12C16.5 12.8 12.8 16.5 12 21.5C11.2 16.5 7.5 12.8 2.5 12C7.5 11.2 11.2 7.5 12 2.5Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        <div className="min-w-0">
          <MarkdownContent content={message.content || ""} />
          {isStreaming && (
            <span
              className="ml-0.5 inline-block h-4 w-2 animate-pulse rounded-xs bg-(--text-primary) align-middle opacity-75"
              aria-hidden="true"
            />
          )}
        </div>

        {!isStreaming && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-0.5">
              <Tooltip label={copied ? "Copied!" : "Copy response"} side="bottom">
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  aria-label="Copy response"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-(--success)" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </Tooltip>

              {onFeedback && (
                <>
                  <Tooltip label="Good response" side="bottom">
                    <button
                      type="button"
                      onClick={() => onFeedback(message._id, "up")}
                      aria-label="Good response"
                      aria-pressed={feedback === "up"}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-(--bg-surface-hover) ${
                        feedback === "up"
                          ? "text-(--success)"
                          : "text-(--text-muted) hover:text-(--text-primary)"
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                  </Tooltip>
                  <Tooltip label="Bad response" side="bottom">
                    <button
                      type="button"
                      onClick={() => onFeedback(message._id, "down")}
                      aria-label="Bad response"
                      aria-pressed={feedback === "down"}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-(--bg-surface-hover) ${
                        feedback === "down"
                          ? "text-(--danger)"
                          : "text-(--text-muted) hover:text-(--text-primary)"
                      }`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                  </Tooltip>
                </>
              )}

              {isLatestAssistant && onRegenerate && (
                <Tooltip label="Regenerate response" side="bottom">
                  <button
                    type="button"
                    onClick={onRegenerate}
                    disabled={disableActions}
                    aria-label="Regenerate response"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--bg-surface-hover) hover:text-(--text-primary) disabled:opacity-40"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </Tooltip>
              )}

              {onRequestDelete && (
                <Tooltip label="Delete message" side="bottom">
                  <button
                    type="button"
                    onClick={() => onRequestDelete(message)}
                    disabled={disableActions}
                    aria-label="Delete assistant message"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--danger-soft) hover:text-(--danger) disabled:opacity-40 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </Tooltip>
              )}
            </div>

            {message.usage?.totalTokens > 0 && (
              <span className="text-[11px] tabular-nums text-(--text-muted)">
                {formatNumber(message.usage.totalTokens)} tokens
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default memo(ChatMessage);
