import { forwardRef } from "react";

const VARIANTS = {
  primary:
    "bg-(--accent) text-(--accent-fg) hover:bg-(--accent-hover) border border-transparent",
  secondary:
    "bg-(--bg-surface) text-(--text-primary) hover:bg-(--bg-surface-hover) border border-(--border-default)",
  ghost:
    "bg-transparent text-(--text-secondary) hover:bg-(--bg-surface-hover) hover:text-(--text-primary) border border-transparent",
  danger:
    "bg-(--danger) text-white hover:opacity-90 border border-transparent",
  dangerGhost:
    "bg-transparent text-(--text-secondary) hover:bg-(--danger-soft) hover:text-(--danger) border border-transparent",
};

const SIZES = {
  xs: "h-7 px-2.5 text-xs rounded-lg gap-1.5",
  sm: "h-8 px-3 text-sm rounded-lg gap-1.5",
  md: "h-9 px-3.5 text-sm rounded-xl gap-2",
  lg: "h-11 px-5 text-sm rounded-xl gap-2",
  icon: "h-8 w-8 rounded-lg p-0",
  iconSm: "h-7 w-7 rounded-lg p-0",
  iconLg: "h-9 w-9 rounded-xl p-0",
};

const Button = forwardRef(function Button(
  {
    type = "button",
    variant = "ghost",
    size = "md",
    className = "",
    disabled = false,
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={`inline-flex shrink-0 items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand) disabled:pointer-events-none disabled:opacity-45 ${VARIANTS[variant] || VARIANTS.ghost} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

export default Button;
