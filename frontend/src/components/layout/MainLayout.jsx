import { useEffect } from "react";

export default function MainLayout({
  sidebar,
  header,
  children,
  mobileOpen,
  onCloseMobile,
  desktopCollapsed,
}) {
  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onCloseMobile?.();
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <div className="theme-transition flex h-dvh w-full overflow-hidden bg-(--bg-app) text-(--text-primary)">
      {/* Desktop collapsible sidebar */}
      <div
        className={`hidden h-full shrink-0 overflow-hidden transition-[width] duration-200 ease-out md:block ${
          desktopCollapsed ? "w-0" : "w-[268px]"
        }`}
        aria-hidden={desktopCollapsed}
      >
        <div className="h-full w-[268px]">{sidebar}</div>
      </div>

      {/* Mobile slide-in sidebar drawer */}
      <div
        className={`fixed inset-0 z-40 md:hidden ${
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={onCloseMobile}
          className={`absolute inset-0 bg-(--bg-backdrop) backdrop-blur-[2px] transition-opacity duration-200 ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`absolute inset-y-0 left-0 flex h-full w-[280px] max-w-[85vw] flex-col transition-transform duration-200 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebar}
        </div>
      </div>

      {/* Main chat column */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {header}
        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}
