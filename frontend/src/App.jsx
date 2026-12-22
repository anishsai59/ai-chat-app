import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router";
import BrandLogo from "./components/ui/BrandLogo.jsx";
import { useThemeStore } from "./store/useThemeStore.js";

const Home = lazy(() => import("./pages/Home.jsx"));
const Signup = lazy(() => import("./pages/Signup.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));

function PageFallback() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-(--bg-app) p-6 text-(--text-secondary)">
      <BrandLogo size="lg" showText={false} />
    </div>
  );
}

const App = () => {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  // Keep DOM theme in sync with OS changes when "system" mode is selected
  useEffect(() => {
    setTheme(theme);
    if (theme !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      document.documentElement.classList.toggle("dark", media.matches);
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [theme, setTheme]);

  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Default route */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Authentication routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Chat routes */}
        <Route path="/chat" element={<Home />} />
        <Route path="/chat/:chatId" element={<Home />} />

        {/* Invalid routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
};

export default App;
