import { Menu, PanelLeft, SquarePen, Zap } from "lucide-react";
import { Link } from "react-router";
import Button from "../ui/Button.jsx";
import ThemeToggle from "../ui/ThemeToggle.jsx";
import Tooltip from "../ui/Tooltip.jsx";
import BrandLogo from "../ui/BrandLogo.jsx";
import { formatNumber, getUsagePercent } from "../../utils/formatters.js";

export default function Header({
  activeTitle,
  desktopCollapsed,
  onToggleDesktop,
  onOpenMobile,
  usage,
  usageError,
  onOpenSettings,
  busy,
}) {
  const usagePercent = getUsagePercent(usage?.tokenUsed, usage?.tokenLimit);
  const isNearLimit = usagePercent >= 85;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-(--border-subtle) bg-(--bg-app)/90 px-3 backdrop-blur-md sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        {/* Mobile drawer toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobile}
          aria-label="Open sidebar"
          className="md:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Desktop expand toggle (shown when collapsed) */}
        {desktopCollapsed && (
          <div className="hidden items-center gap-1 md:flex">
            <Tooltip label="Open sidebar" side="bottom">
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleDesktop}
                aria-label="Open sidebar"
              >
                <PanelLeft className="h-[18px] w-[18px]" />
              </Button>
            </Tooltip>
            <Tooltip label="New chat" side="bottom">
              <Link
                to="/chat"
                onClick={(event) => {
                  if (busy) event.preventDefault();
                }}
                aria-label="New chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-(--text-secondary) transition-colors hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
              >
                <SquarePen className="h-[18px] w-[18px]" />
              </Link>
            </Tooltip>
          </div>
        )}

        {/* Active conversation title or compact logo */}
        <div className="flex min-w-0 items-center gap-2 pl-1">
          {!activeTitle ? (
            <div className="flex items-center md:hidden">
              <BrandLogo size="sm" showText />
            </div>
          ) : (
            <h1 className="truncate text-sm font-medium text-(--text-primary) sm:text-[15px]">
              {activeTitle}
            </h1>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {/* Token usage pill (click to open Settings) */}
        <Tooltip
          label={
            usage
              ? `${formatNumber(usage.tokenUsed)} / ${formatNumber(usage.tokenLimit)} tokens (${usagePercent}%)`
              : usageError || "Loading usage"
          }
          side="bottom"
        >
          <button
            type="button"
            onClick={onOpenSettings}
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors sm:inline-flex ${
              isNearLimit
                ? "border-(--danger)/30 bg-(--danger-soft) text-(--danger)"
                : "border-(--border-subtle) bg-(--bg-surface) text-(--text-secondary) hover:bg-(--bg-surface-hover) hover:text-(--text-primary)"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {usage ? (
              <span className="tabular-nums">
                {formatNumber(usage.tokenUsed)} / {formatNumber(usage.tokenLimit)}
              </span>
            ) : (
              <span>{usageError || "Usage..."}</span>
            )}
          </button>
        </Tooltip>

        <ThemeToggle tooltipSide="bottom" />
      </div>
    </header>
  );
}
