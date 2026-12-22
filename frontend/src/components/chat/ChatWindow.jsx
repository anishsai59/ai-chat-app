import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { AlertCircle, ArrowDown } from "lucide-react";
import api from "../../api.js";
import { useAuthStore } from "../../store/useAuthStore.js";
import { useChatStore } from "../../store/useChatStore.js";
import BrandLogo from "../ui/BrandLogo.jsx";
import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import ChatMessage from "./ChatMessage.jsx";
import MessageInput from "./MessageInput.jsx";
import PromptSuggestions from "./PromptSuggestions.jsx";
import TypingIndicator from "./TypingIndicator.jsx";

const MODEL = "openai/gpt-4.1-mini";

// Reveal completed server reply smoothly, cancellable via stopRef.
function revealReply(text, onChange, stopRef) {
  const characters = Array.from(text || "");
  const step = Math.max(2, Math.ceil(characters.length / 180));

  return new Promise((resolve) => {
    if (characters.length === 0) {
      resolve();
      return;
    }

    let shown = 0;
    const timer = setInterval(() => {
      if (stopRef.current) {
        clearInterval(timer);
        onChange(text);
        resolve();
        return;
      }

      shown = Math.min(shown + step, characters.length);
      onChange(characters.slice(0, shown).join(""));

      if (shown === characters.length) {
        clearInterval(timer);
        resolve();
      }
    }, 18);
  });
}

export default function ChatWindow({
  chatId,
  onChatsChanged,
  onBusyChange,
  onUsageChange,
}) {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const abortControllerRef = useRef(null);
  const stopRevealRef = useRef(false);

  const setUser = useAuthStore((state) => state.setUser);
  const messages = useChatStore((state) => state.messagesByChatId[chatId]);
  const setChatMessages = useChatStore((state) => state.setChatMessages);
  const messageFeedback = useChatStore((state) => state.messageFeedback);
  const setMessageFeedback = useChatStore((state) => state.setMessageFeedback);

  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [messageToDelete, setMessageToDelete] = useState(null);
  const [error, setError] = useState("");
  const [pendingQuestion, setPendingQuestion] = useState(null);
  const [visibleReply, setVisibleReply] = useState(null);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollToBottom = useCallback((behavior = "auto") => {
    requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      container.scrollTo({ top: container.scrollHeight, behavior });
    });
  }, []);

  function handleScroll() {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const nearBottom = distanceFromBottom < 120;
    stickToBottomRef.current = nearBottom;
    setShowScrollButton(!nearBottom);
  }

  // Cancel any pending request when switching chats or unmounting
  useEffect(() => {
    return () => {
      stopRevealRef.current = true;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Load messages lazily for the selected chat
  useEffect(() => {
    if (!chatId || messages !== undefined) return;
    let active = true;

    async function loadMessages() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/msg/${chatId}`);
        if (active) {
          setChatMessages(chatId, response.data.msg);
          stickToBottomRef.current = true;
          scrollToBottom("auto");
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          setUser(null);
        } else {
          setError("Could not load this conversation. Please refresh.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMessages();
    return () => {
      active = false;
    };
  }, [chatId, messages, setChatMessages, setUser, scrollToBottom]);

  const sendMessageContent = useCallback(
    async (rawContent, { restoreDraftOnError = true } = {}) => {
      const content = rawContent.trim();
      if (!content || sending || deletingId || (chatId && messages === undefined)) {
        return;
      }

      stopRevealRef.current = false;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setSending(true);
      onBusyChange(true);
      setError("");
      setPendingQuestion(content);
      setVisibleReply(null);
      if (restoreDraftOnError) setDraft("");
      stickToBottomRef.current = true;
      scrollToBottom("smooth");

      try {
        const url = chatId ? `/msg/${chatId}` : "/msg";
        const body = chatId ? { content } : { content, model: MODEL };
        const response = await api.post(url, body, { signal: controller.signal });
        const savedChatId = response.data.chatId;

        onUsageChange({
          tokenUsed: response.data.tokenUsed,
          tokenLimit: response.data.tokenLimit,
        });

        setVisibleReply("");
        await revealReply(
          response.data.assistantMessage.content,
          (text) => {
            setVisibleReply(text);
            if (stickToBottomRef.current) {
              scrollToBottom("auto");
            }
          },
          stopRevealRef
        );

        const existing = useChatStore.getState().messagesByChatId[savedChatId] || messages || [];
        setChatMessages(savedChatId, [
          ...existing,
          response.data.userMessage,
          response.data.assistantMessage,
        ]);
        setPendingQuestion(null);
        setVisibleReply(null);
        onChatsChanged();

        if (!chatId) {
          navigate(`/chat/${savedChatId}`);
        }
      } catch (err) {
        setPendingQuestion(null);
        setVisibleReply(null);

        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          if (restoreDraftOnError) setDraft(content);
          return;
        }

        if (restoreDraftOnError) setDraft(content);
        if (err.response?.status === 401) {
          setUser(null);
        } else {
          setError(
            err.response?.data?.message || "Message could not be sent. Please try again."
          );
        }
      } finally {
        abortControllerRef.current = null;
        setSending(false);
        onBusyChange(false);
      }
    },
    [
      chatId,
      deletingId,
      messages,
      navigate,
      onBusyChange,
      onChatsChanged,
      onUsageChange,
      scrollToBottom,
      sending,
      setChatMessages,
      setUser,
    ]
  );

  function handleStopGenerating() {
    stopRevealRef.current = true;
    if (visibleReply === null && abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }

  function handleRegenerate() {
    if (!messages || messages.length === 0 || sending) return;
    // Find the most recent user message content to re-ask using the existing API
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "user" && messages[i].content?.trim()) {
        sendMessageContent(messages[i].content, { restoreDraftOnError: false });
        return;
      }
    }
  }

  async function handleConfirmDeleteMessage() {
    const target = messageToDelete;
    if (!target || !chatId || !messages || sending) return;

    setMessageToDelete(null);
    setDeletingId(target._id);
    onBusyChange(true);
    setError("");

    try {
      await api.delete(`/msg/${chatId}/${target._id}`);
      setChatMessages(
        chatId,
        messages.filter((msg) => msg._id !== target._id)
      );
      onChatsChanged();
    } catch (err) {
      if (err.response?.status === 401) {
        setUser(null);
      } else {
        setError(err.response?.data?.message || "Could not delete message.");
      }
    } finally {
      setDeletingId(null);
      onBusyChange(false);
    }
  }

  const isEmptyNewChat = !chatId && !pendingQuestion && !sending;
  const inputDisabled = Boolean(deletingId) || (Boolean(chatId) && messages === undefined);

  // Identify last assistant message index for showing Regenerate button
  let lastAssistantIndex = -1;
  if (Array.isArray(messages)) {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "assistant") {
        lastAssistantIndex = i;
        break;
      }
    }
  }

  // Empty new conversation view (centered hero + composer + suggestions)
  if (isEmptyNewChat) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8 sm:px-6">
        <div className="animate-message-in flex w-full max-w-3xl flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <BrandLogo size="lg" showText={false} />
            <h2 className="text-2xl font-semibold tracking-tight text-(--text-primary) sm:text-4xl">
              What can I help you with?
            </h2>
            <p className="max-w-md text-sm text-(--text-secondary)">
              Ask a question, debug code, draft ideas, or explore something new.
            </p>
          </div>

          <div className="w-full">
            <MessageInput
              value={draft}
              onChange={setDraft}
              onSubmit={() => sendMessageContent(draft)}
              onStop={handleStopGenerating}
              isGenerating={sending}
              disabled={inputDisabled}
              autoFocus
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex w-full items-center gap-2 rounded-xl border border-(--danger)/20 bg-(--danger-soft) px-3.5 py-2.5 text-sm text-(--danger)"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <PromptSuggestions
            onSelect={(prompt) => sendMessageContent(prompt)}
            disabled={inputDisabled || sending}
          />
        </div>
      </div>
    );
  }

  // Active conversation view
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto scroll-smooth"
        aria-label="Conversation"
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 pb-8 sm:px-6 sm:py-8">
          {loading && (
            <div className="space-y-4 py-4" aria-label="Loading messages">
              <div className="ml-auto h-12 w-2/3 animate-pulse rounded-2xl bg-(--bg-surface-hover)" />
              <div className="h-20 w-5/6 animate-pulse rounded-2xl bg-(--bg-surface-hover)" />
              <div className="ml-auto h-10 w-1/2 animate-pulse rounded-2xl bg-(--bg-surface-hover)" />
            </div>
          )}

          {chatId &&
            messages?.map((message, index) => (
              <ChatMessage
                key={message._id}
                message={message}
                isLatestAssistant={index === lastAssistantIndex}
                feedback={messageFeedback[message._id]}
                onFeedback={setMessageFeedback}
                onRegenerate={handleRegenerate}
                onRequestDelete={setMessageToDelete}
                disableActions={sending || Boolean(deletingId)}
              />
            ))}

          {pendingQuestion && (
            <ChatMessage
              message={{
                _id: "pending-user",
                role: "user",
                content: pendingQuestion,
              }}
              isStreaming
            />
          )}

          {pendingQuestion && visibleReply === null && (
            <div className="animate-message-in flex items-start gap-3 sm:gap-4">
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
                  <path
                    d="M12 2.5C12.8 7.5 16.5 11.2 21.5 12C16.5 12.8 12.8 16.5 12 21.5C11.2 16.5 7.5 12.8 2.5 12C7.5 11.2 11.2 7.5 12 2.5Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <TypingIndicator />
            </div>
          )}

          {visibleReply !== null && (
            <ChatMessage
              message={{
                _id: "pending-assistant",
                role: "assistant",
                content: visibleReply,
              }}
              isStreaming
            />
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-(--danger)/20 bg-(--danger-soft) px-4 py-3 text-sm text-(--danger)"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>

      {/* Scroll to bottom button */}
      {showScrollButton && (
        <button
          type="button"
          onClick={() => {
            stickToBottomRef.current = true;
            scrollToBottom("smooth");
          }}
          aria-label="Scroll to bottom"
          className="animate-fade-in absolute bottom-36 left-1/2 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-(--border-default) bg-(--bg-surface) text-(--text-secondary) shadow-md transition-colors hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      )}

      {/* Docked bottom composer */}
      <div className="shrink-0 bg-gradient-to-t from-(--bg-app) via-(--bg-app) to-transparent px-4 pt-2 pb-3 sm:px-6 sm:pb-4">
        <div className="mx-auto w-full max-w-3xl">
          <MessageInput
            value={draft}
            onChange={setDraft}
            onSubmit={() => sendMessageContent(draft)}
            onStop={handleStopGenerating}
            isGenerating={sending}
            disabled={inputDisabled}
          />
        </div>
      </div>

      {/* Delete message confirmation modal */}
      <Modal
        open={Boolean(messageToDelete)}
        onClose={() => setMessageToDelete(null)}
        title="Delete message?"
        description="This message will be permanently removed from the conversation."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setMessageToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmDeleteMessage}>
              Delete
            </Button>
          </>
        }
      />
    </div>
  );
}
