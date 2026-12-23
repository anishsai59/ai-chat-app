export default function BrandLogo({ size = "md", showText = true }) {
  const dims = size === "sm" ? "h-6 w-6 rounded-lg" : size === "lg" ? "h-10 w-10 rounded-xl" : "h-7 w-7 rounded-lg";
  const svgDims = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-5 w-5" : "h-4 w-4";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex shrink-0 items-center justify-center bg-(--accent) text-(--accent-fg) ${dims}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" className={svgDims}>
          <path
            d="M12 2.5C12.8 7.5 16.5 11.2 21.5 12C16.5 12.8 12.8 16.5 12 21.5C11.2 16.5 7.5 12.8 2.5 12C7.5 11.2 11.2 7.5 12 2.5Z"
            fill="currentColor"
          />
        </svg>
      </span>
      {showText && (
        <span className="text-[15px] font-semibold tracking-tight text-(--text-primary)">
          Ai Chat App
        </span>
      )}
    </span>
  );
}
