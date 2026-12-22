import { useEffect, useRef, useState } from "react";

export default function Dropdown({
  trigger,
  items = [],
  align = "right",
  side = "bottom",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const alignClass = align === "left" ? "left-0" : "right-0";
  const sideClass = side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5";

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline-flex w-full"
      >
        {trigger}
      </div>

      {open && (
        <div
          role="menu"
          className={`animate-fade-in absolute z-40 min-w-[160px] rounded-xl border border-(--border-default) bg-(--bg-surface) p-1 ${alignClass} ${sideClass}`}
          style={{ boxShadow: "var(--shadow-popover)" }}
        >
          {items.map((item, idx) => {
            if (item.divider) {
              return (
                <div
                  key={`divider-${idx}`}
                  className="my-1 border-t border-(--border-subtle)"
                  role="separator"
                />
              );
            }

            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  item.onClick?.();
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors disabled:opacity-45 ${
                  item.danger
                    ? "text-(--danger) hover:bg-(--danger-soft)"
                    : "text-(--text-primary) hover:bg-(--bg-surface-hover)"
                }`}
              >
                {Icon && <Icon className="h-4 w-4 shrink-0 opacity-80" />}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
