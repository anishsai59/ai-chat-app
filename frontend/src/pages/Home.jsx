import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { AlertCircle } from "lucide-react";
import api from "../api.js";
import MainLayout from "../components/layout/MainLayout.jsx";
import Sidebar from "../components/layout/Sidebar.jsx";
import Header from "../components/layout/Header.jsx";
import ChatWindow from "../components/chat/ChatWindow.jsx";
import SettingsModal from "../components/ui/SettingsModal.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import { useAuthStore } from "../store/useAuthStore.js";
import { useChatStore } from "../store/useChatStore.js";

function Home() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearChats = useChatStore((state) => state.clearChats);
  const customTitles = useChatStore((state) => state.customTitles);

  const [status, setStatus] = useState(user ? "ready" : "loading");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [refreshChats, setRefreshChats] = useState(0);
  const [chatBusy, setChatBusy] = useState(false);
  const [usage, setUsage] = useState(null);
  const [usageError, setUsageError] = useState("");
  const [loadedChats, setLoadedChats] = useState([]);

  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Restore session on refresh and fetch current token usage window
  useEffect(() => {
    async function loadHome() {
      if (!user) {
        try {
          const response = await api.get("/user/profile");
          const { name, age, email } = response.data;
          setUser({ name, age, email });
          setStatus("ready");
        } catch (error) {
          setStatus(error.response?.status === 401 ? "logged-out" : "error");
          return;
        }
      }

      try {
        const response = await api.get("/user/usage");
        setUsage(response.data);
      } catch (error) {
        if (error.response?.status === 401) {
          setStatus("logged-out");
        } else {
          setUsageError("Usage unavailable");
        }
      }
    }

    loadHome();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshSidebar = useCallback(() => {
    setRefreshChats((count) => count + 1);
  }, []);

  const handleChatsLoaded = useCallback((list) => {
    setLoadedChats(list);
  }, []);

  const activeTitle = useMemo(() => {
    if (!chatId) return "";
    if (customTitles[chatId]) return customTitles[chatId];
    const match = loadedChats.find((c) => c._id === chatId);
    return match?.topic || "";
  }, [chatId, customTitles, loadedChats]);

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await api.post("/user/logout");
    } catch (error) {
      if (error.response?.status !== 401) {
        setLogoutError("Could not log out. Please try again.");
        setIsLoggingOut(false);
        return;
      }
    }

    setStatus("logging-out");
    clearChats();
    setUser(null);
    navigate("/login", { replace: true });
  }

  if (status === "loading" || status === "logging-out") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-(--bg-app) p-6 text-(--text-secondary)">
        <BrandLogo size="lg" showText={false} />
        <p className="text-sm font-medium">
          {status === "logging-out" ? "Logging out..." : "Loading your workspace..."}
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-(--bg-app) p-6 text-center">
        <div className="flex items-center gap-2 rounded-xl border border-(--danger)/20 bg-(--danger-soft) px-4 py-3 text-sm text-(--danger)">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>Could not verify your session. Please check your connection and refresh.</span>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-(--accent) px-4 py-2 text-sm font-medium text-(--accent-fg) hover:bg-(--accent-hover)"
        >
          Retry
        </button>
      </div>
    );
  }

  if (status === "logged-out" || !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <MainLayout
        desktopCollapsed={desktopCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        sidebar={
          <Sidebar
            chatId={chatId}
            refreshChats={refreshChats}
            onChatsChanged={refreshSidebar}
            onChatsLoaded={handleChatsLoaded}
            busy={chatBusy}
            onBusyChange={setChatBusy}
            onCollapseDesktop={() => setDesktopCollapsed(true)}
            onCloseMobile={() => setMobileOpen(false)}
            onOpenSettings={() => {
              setMobileOpen(false);
              setSettingsOpen(true);
            }}
            onLogout={handleLogout}
            isLoggingOut={isLoggingOut}
          />
        }
        header={
          <Header
            activeTitle={activeTitle}
            desktopCollapsed={desktopCollapsed}
            onToggleDesktop={() => setDesktopCollapsed((prev) => !prev)}
            onOpenMobile={() => setMobileOpen(true)}
            usage={usage}
            usageError={usageError}
            onOpenSettings={() => setSettingsOpen(true)}
            busy={chatBusy}
          />
        }
      >
        {logoutError && (
          <div
            role="alert"
            className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-(--danger)/20 bg-(--danger-soft) px-3.5 py-2.5 text-sm text-(--danger)"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{logoutError}</span>
          </div>
        )}

        <ChatWindow
          key={chatId || "new"}
          chatId={chatId}
          onChatsChanged={refreshSidebar}
          onBusyChange={setChatBusy}
          onUsageChange={setUsage}
        />
      </MainLayout>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        user={user}
        usage={usage}
        usageError={usageError}
      />
    </>
  );
}

export default Home;
