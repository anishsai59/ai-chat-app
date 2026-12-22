import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  Check,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { groupChatsByDate } from "../../utils/groupChats.js";
import Dropdown from "../ui/Dropdown.jsx";

export default function ConversationList({
  chats,
  activeChatId,
  customTitles,
  searchQuery,
  busy,
  deletingId,
  onSelectChat,
  onRenameChat,
  onRequestDelete,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const enrichedChats = useMemo(
    () =>
      chats.map((chat) => ({
        ...chat,
        displayTitle: customTitles[chat._id] || chat.topic || "Untitled chat",
      })),
    [chats, customTitles]
  );

  const filteredChats = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return enrichedChats;
    return enrichedChats.filter((chat) =>
      chat.displayTitle.toLowerCase().includes(query)
    );
  }, [enrichedChats, searchQuery]);

  const grouped = useMemo(() => groupChatsByDate(filteredChats), [filteredChats]);

  function startRename(chat) {
    setEditingId(chat._id);
    setDraftTitle(chat.displayTitle);
  }

  function cancelRename() {
    setEditingId(null);
    setDraftTitle("");
  }

  function commitRename(chatId) {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onRenameChat(chatId, trimmed);
    }
    setEditingId(null);
    setDraftTitle("");
  }

  if (filteredChats.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
        <MessageSquare className="mb-2 h-5 w-5 text-(--text-muted) opacity-60" />
        <p className="text-xs text-(--text-muted)">
          {searchQuery.trim()
            ? "No conversations match your search."
            : "No conversations yet. Start a new chat!"}
        </p>
      </div>
    );
  }

  return (
    <nav aria-label="Chat history" className="space-y-4">
      {grouped.map((group) => (
        <section key={group.key} aria-labelledby={`chat-group-${group.key}`}>
          <h3
            id={`chat-group-${group.key}`}
            className="mb-1 px-2.5 text-[11px] font-medium tracking-wide text-(--text-muted)"
          >
            {group.label}
          </h3>
          <ul className="space-y-0.5">
            {group.items.map((chat) => {
              const isActive = activeChatId === chat._id;
              const isEditing = editingId === chat._id;
              const isDeleting = deletingId === chat._id;

              if (isEditing) {
                return (
                  <li key={chat._id} className="px-1">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitRename(chat._id);
                      }}
                      className="flex items-center gap-1 rounded-lg border border-(--border-strong) bg-(--bg-surface) px-2 py-1"
                    >
                      <input
                        ref={inputRef}
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") cancelRename();
                        }}
                        aria-label="Rename conversation"
                        maxLength={80}
                        className="min-w-0 flex-1 bg-transparent text-sm text-(--text-primary) focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Save name"
                        className="rounded p-1 text-(--success) hover:bg-(--bg-surface-hover)"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelRename}
                        aria-label="Cancel rename"
                        className="rounded p-1 text-(--text-muted) hover:bg-(--bg-surface-hover)"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </li>
                );
              }

              return (
                <li
                  key={chat._id}
                  className={`group relative flex items-center rounded-lg transition-colors ${
                    isActive
                      ? "bg-(--bg-surface-active) text-(--text-primary)"
                      : "text-(--text-secondary) hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
                  } ${isDeleting ? "opacity-50" : ""}`}
                >
                  <Link
                    to={`/chat/${chat._id}`}
                    onClick={(event) => {
                      if (busy) {
                        event.preventDefault();
                        return;
                      }
                      onSelectChat?.();
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className="min-w-0 flex-1 truncate px-2.5 py-2 pr-8 text-[13.5px] font-medium"
                    title={chat.displayTitle}
                  >
                    {chat.displayTitle}
                  </Link>

                  <div
                    className={`absolute right-1 flex items-center transition-opacity ${
                      isActive
                        ? "opacity-100"
                        : "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100"
                    }`}
                  >
                    <Dropdown
                      align="right"
                      trigger={
                        <button
                          type="button"
                          disabled={busy || Boolean(deletingId)}
                          aria-label={`Actions for ${chat.displayTitle}`}
                          className="flex h-7 w-7 items-center justify-center rounded-md text-(--text-muted) transition-colors hover:bg-(--bg-surface) hover:text-(--text-primary) disabled:opacity-40"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      }
                      items={[
                        {
                          label: "Rename",
                          icon: Pencil,
                          onClick: () => startRename(chat),
                        },
                        { divider: true },
                        {
                          label: "Delete",
                          icon: Trash2,
                          danger: true,
                          onClick: () => onRequestDelete(chat),
                        },
                      ]}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
