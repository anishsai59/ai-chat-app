import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "../../store/useThemeStore.js";
import Button from "./Button.jsx";
import Tooltip from "./Tooltip.jsx";

export default function ThemeToggle({ showLabel = false, tooltipSide = "bottom" }) {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && prefersDark);

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  const button = (
    <Button
      variant="ghost"
      size={showLabel ? "sm" : "icon"}
      onClick={toggleTheme}
      aria-label={label}
      className={showLabel ? "w-full justify-start" : ""}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0" />
      ) : (
        <Moon className="h-4 w-4 shrink-0" />
      )}
      {showLabel && <span>{isDark ? "Light mode" : "Dark mode"}</span>}
    </Button>
  );

  if (showLabel) return button;

  return (
    <Tooltip label={isDark ? "Light mode" : "Dark mode"} side={tooltipSide}>
      {button}
    </Tooltip>
  );
}
