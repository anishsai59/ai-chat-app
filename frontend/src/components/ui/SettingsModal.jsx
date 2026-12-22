import { Laptop, Moon, RotateCcw, Sun } from "lucide-react";
import { useThemeStore } from "../../store/useThemeStore.js";
import { useChatStore } from "../../store/useChatStore.js";
import { formatNumber, getUsagePercent } from "../../utils/formatters.js";
import Modal from "./Modal.jsx";
import Button from "./Button.jsx";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
];

export default function SettingsModal({ open, onClose, user, usage, usageError }) {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const clearLocalPreferences = useChatStore((state) => state.clearLocalPreferences);
  const usagePercent = getUsagePercent(usage?.tokenUsed, usage?.tokenLimit);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Settings"
      description="Manage appearance, account details, and token usage."
      maxWidth="max-w-lg"
      footer={
        <Button variant="primary" size="sm" onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Theme selector */}
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
            Appearance
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = theme === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  aria-pressed={active}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-medium transition-colors ${
                    active
                      ? "border-(--accent) bg-(--accent-soft) text-(--text-primary)"
                      : "border-(--border-default) bg-transparent text-(--text-secondary) hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Account details */}
        {user && (
          <section className="rounded-xl border border-(--border-subtle) bg-(--bg-app) p-3.5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Account
            </h3>
            <dl className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-(--text-secondary)">Name</dt>
                <dd className="truncate font-medium text-(--text-primary)">{user.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-(--text-secondary)">Email</dt>
                <dd className="truncate font-medium text-(--text-primary)">{user.email}</dd>
              </div>
              {user.age !== undefined && user.age !== null && user.age !== "" && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-(--text-secondary)">Age</dt>
                  <dd className="font-medium text-(--text-primary)">{user.age}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {/* Token Usage */}
        <section className="rounded-xl border border-(--border-subtle) bg-(--bg-app) p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Token Usage
            </h3>
            {usage && (
              <span className="text-xs font-medium text-(--text-secondary)">
                {usagePercent}%
              </span>
            )}
          </div>
          {usage ? (
            <>
              <div className="h-2 w-full overflow-hidden rounded-full bg-(--bg-surface-active)">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    usagePercent >= 90 ? "bg-(--danger)" : "bg-(--brand)"
                  }`}
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-(--text-secondary)">
                {formatNumber(usage.tokenUsed)} of {formatNumber(usage.tokenLimit)} tokens used
              </p>
            </>
          ) : (
            <p className="text-xs text-(--text-muted)">
              {usageError || "Loading token usage..."}
            </p>
          )}
        </section>

        {/* Local preferences */}
        <section className="flex items-center justify-between gap-3 border-t border-(--border-subtle) pt-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-(--text-primary)">Reset local UI data</p>
            <p className="text-xs text-(--text-muted)">
              Clears custom chat titles and message feedback stored in this browser.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={clearLocalPreferences}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </section>
      </div>
    </Modal>
  );
}
