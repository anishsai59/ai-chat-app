import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { loginSchema } from "../schemas/authSchemas.js";
import api from "../api.js";
import { useAuthStore } from "../store/useAuthStore.js";
import { useChatStore } from "../store/useChatStore.js";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import ThemeToggle from "../components/ui/ThemeToggle.jsx";

export default function Login() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);
  const clearChats = useChatStore((state) => state.clearChats);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(formData) {
    setServerError("");

    try {
      const response = await api.post("/user/login", formData);
      const { name, age, email } = response.data;
      clearChats();
      setUser({ name, age, email });
      navigate("/chat", { replace: true });
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Login failed. Please try again."
      );
    }
  }

  return (
    <div className="theme-transition flex min-h-dvh flex-col bg-(--bg-app) text-(--text-primary)">
      <header className="flex h-16 items-center justify-between px-5 sm:px-8">
        <BrandLogo size="md" showText />
        <ThemeToggle tooltipSide="bottom" />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <div
          className="animate-message-in w-full max-w-100 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-6 sm:p-8"
          style={{ boxShadow: "var(--shadow-composer)" }}
        >
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-(--text-primary)">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-(--text-secondary)">
              Sign in to continue your conversations
            </p>
          </div>

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-(--text-primary)"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-(--border-default) bg-(--bg-app) px-3.5 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition-colors focus:border-(--border-strong) focus:outline-none"
                {...register("email")}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-(--danger)">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-(--text-primary)"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-(--border-default) bg-(--bg-app) pr-10 pl-3.5 text-sm text-(--text-primary) placeholder:text-(--text-muted) transition-colors focus:border-(--border-strong) focus:outline-none"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-(--text-muted) hover:text-(--text-primary)"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-(--danger)">{errors.password.message}</p>
              )}
            </div>

            {serverError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-(--danger)/20 bg-(--danger-soft) px-3 py-2.5 text-xs text-(--danger)"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-(--accent) text-sm font-medium text-(--accent-fg) transition-colors hover:bg-(--accent-hover) disabled:opacity-55"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-(--text-secondary)">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="font-medium text-(--text-primary) underline underline-offset-4 hover:opacity-80"
            >
              Create account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
