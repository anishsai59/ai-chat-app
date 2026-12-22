export default function Tooltip({ label, side = "top", children, className = "" }) {
  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-1.5",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-1.5",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
  };

  return (
    <span className={`group/tooltip relative inline-flex ${className}`}>
      {children}
      {label && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-(--border-default) bg-(--bg-surface) px-2 py-1 text-[11px] font-medium text-(--text-primary) opacity-0 shadow-md transition-opacity duration-150 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100 ${positionClasses[side] || positionClasses.top}`}
        >
          {label}
        </span>
      )}
    </span>
  );
}
