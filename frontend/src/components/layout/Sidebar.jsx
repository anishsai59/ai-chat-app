import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ChevronsUpDown,
  LogOut,
  Moon,
  PanelLeftClose,
  Search,
  Settings,
  SquarePen,
  Sun,
  X,
} from "lucide-react";
import api from "../../api.js";
import { useAuthStore } from "../../store/useAuthStore.js";
import { useChatStore } from "../../store/useChatStore.js";
import { useThemeStore } from "../../store/useThemeStore.js";
import { getInitials } from "../../utils/formatters.js";
import BrandLogo from "../ui/BrandLogo.jsx";
import Button from "../ui/Button.jsx";
import Dropdown from "../ui/Dropdown.jsx";
import Modal from "../ui/Modal.jsx";
import Tooltip from "../ui/Tooltip.jsx";
import ConversationList from "../chat/ConversationList.jsx";

export default function Sidebar({
  chatId,
  refreshChats,
  onChatsChanged,
  onChatsLoaded,
  busy,
  onBusyChange,
  onCollapseDesktop,
  onCloseMobile,
  onOpenSettings,
  onLogout,
  isLoggingOut,
}) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const removeChat = useChatStore((state) => state.removeChat);
  const customTitles = useChatStore((state) => state.customTitles);
  const renameChat = useChatStore((state) => state.renameChat);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [chatToDelete, setChatToDelete] = useState(null);

  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && prefersDark);

  // Fetch recent chat titles only; messages are fetched lazily by ChatWindow.
  useEffect(() => {
    let active = true;

    async function loadChats() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/chat/getRecentChat");
        if (active) {
          const list = Array.isArray(response.data.chats) ? response.data.chats : [];
          setChats(list);
          onChatsLoaded?.(list);
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          setUser(null);
        } else {
          setError("Could not load recent chats.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadChats();
    return () => {
      active = false;
    };
  }, [refreshChats, setUser, onChatsLoaded]);

  async function handleConfirmDelete() {
    const target = chatToDelete;
    if (!target || busy) return;

    setDeletingId(target._id);
    onBusyChange(true);
    setError("");
    setChatToDelete(null);

    try {
      await api.delete(`/chat/${target._id}`);
      removeChat(target._id);
      setChats((current) => {
        const next = current.filter((chat) => chat._id !== target._id);
        onChatsLoaded?.(next);
        return next;
      });
      onChatsChanged();
      if (chatId === target._id) navigate("/chat");
    } catch (err) {
      if (err.response?.status === 401) {
        setUser(null);
      } else {
        setError(err.response?.data?.message || "Could not delete chat.");
      }
    } finally {
      setDeletingId(null);
      onBusyChange(false);
    }
  }

  return (
    <aside
      aria-label="Sidebar navigation"
      className="flex h-full w-full flex-col border-r border-(--border-subtle) bg-(--bg-sidebar) text-(--text-primary)"
    >
      {/* Top branding + collapse controls */}
      <div className="flex h-14 shrink-0 items-center justify-between px-3">
        <Link
          to="/chat"
          onClick={(event) => {
            if (busy) {
              event.preventDefault();
              return;
            }
            onCloseMobile?.();
          }}
          className="rounded-lg px-1.5 py-1 transition-opacity hover:opacity-80"
        >
          <BrandLogo size="md" showText />
        </Link>

        <div className="flex items-center gap-1">
          <Tooltip label="Collapse sidebar" side="bottom">
            <Button
              variant="ghost"
              size="icon"
              onClick={onCollapseDesktop}
              aria-label="Collapse sidebar"
              className="hidden md:inline-flex"
            >
              <PanelLeftClose className="h-[18px] w-[18px]" />
            </Button>
          </Tooltip>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="md:hidden"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* New Chat + Search */}
      <div className="shrink-0 space-y-2.5 px-3 pb-3">
        <Link
          to="/chat"
          onClick={(event) => {
            if (busy) {
              event.preventDefault();
              return;
            }
            onCloseMobile?.();
          }}
          className={`flex h-10 w-full items-center gap-2.5 rounded-xl border border-(--border-default) bg-(--bg-surface) px-3 text-sm font-medium text-(--text-primary) transition-colors hover:bg-(--bg-surface-hover) ${
            busy ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <SquarePen className="h-4 w-4 text-(--text-secondary)" />
          <span>New chat</span>
        </Link>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-(--text-muted)"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="h-9 w-full rounded-xl border border-transparent bg-(--bg-surface-hover)/70 py-1.5 pr-7 pl-8 text-xs text-(--text-primary) placeholder:text-(--text-muted) transition-colors focus:border-(--border-default) focus:bg-(--bg-surface) focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-(--text-muted) hover:text-(--text-primary)"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable conversation history */}
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {loading && chats.length === 0 ? (
          <div className="space-y-2 px-2 py-2" aria-label="Loading conversations">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-8 animate-pulse rounded-lg bg-(--bg-surface-hover)"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mx-2 rounded-xl border border-(--danger)/20 bg-(--danger-soft) p-3 text-xs text-(--danger)" role="alert">
            {error}
          </div>
        ) : (
          <ConversationList
            chats={chats}
            activeChatId={chatId}
            customTitles={customTitles}
            searchQuery={searchQuery}
            busy={busy}
            deletingId={deletingId}
            onSelectChat={onCloseMobile}
            onRenameChat={renameChat}
            onRequestDelete={(chat) => setChatToDelete(chat)}
          />
        )}
      </div>

      {/* Bottom User Profile & Settings */}
      <div className="shrink-0 border-t border-(--border-subtle) p-2">
        <Dropdown
          align="left"
          side="top"
          className="w-full"
          trigger={
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-(--bg-surface-hover)"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--accent) text-xs font-semibold text-(--accent-fg)"
                aria-hidden="true"
              >
                {getInitials(user?.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-(--text-primary)">
                  {user?.name || "Account"}
                </p>
                {user?.email && (
                  <p className="truncate text-[11px] text-(--text-muted)">
                    {user.email}
                  </p>
                )}
              </div>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-(--text-muted)" />
            </button>
          }
          items={[
            {
              label: isDark ? "Light mode" : "Dark mode",
              icon: isDark ? Sun : Moon,
              onClick: toggleTheme,
            },
            {
              label: "Settings",
              icon: Settings,
              onClick: onOpenSettings,
            },
            { divider: true },
            {
              label: isLoggingOut ? "Logging out..." : "Log out",
              icon: LogOut,
              danger: true,
              disabled: isLoggingOut || busy,
              onClick: onLogout,
            },
          ]}
        />
      </div>

      {/* Delete conversation confirmation modal */}
      <Modal
        open={Boolean(chatToDelete)}
        onClose={() => setChatToDelete(null)}
        title="Delete conversation?"
        description={
          chatToDelete
            ? `"${chatToDelete.displayTitle || chatToDelete.topic}" and all its messages will be permanently deleted.`
            : ""
        }
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setChatToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </>
        }
      />
    </aside>
  );
}
