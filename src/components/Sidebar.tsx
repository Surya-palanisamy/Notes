"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type ManifestRoot,
  type ManifestNode,
  getAllEntries,
} from "@/lib/manifest";

interface SidebarProps {
  manifest: ManifestRoot;
}

const MIN_SIDEBAR_WIDTH = 220;
const MAX_SIDEBAR_WIDTH = 280;
const SIDEBAR_WIDTH_KEY = "sidebar-width";

export function Sidebar({ manifest }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [isResizing, setIsResizing] = useState(false);

  const resizeStartX = useRef(0);
  const resizeStartWidth = useRef(280);
  const pathname = usePathname();

  useEffect(() => {
    const savedWidth = Number(localStorage.getItem(SIDEBAR_WIDTH_KEY));
    if (!Number.isNaN(savedWidth) && savedWidth > 0) {
      const clamped = Math.min(
        MAX_SIDEBAR_WIDTH,
        Math.max(MIN_SIDEBAR_WIDTH, savedWidth),
      );
      setSidebarWidth(clamped);
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--sidebar-width",
      `${sidebarWidth}px`,
    );
    localStorage.setItem(SIDEBAR_WIDTH_KEY, String(sidebarWidth));
  }, [sidebarWidth]);

  useEffect(() => {
    if (!isResizing) return;
    const previousCursor = document.body.style.cursor;
    const previousUserSelect = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousUserSelect;
    };
  }, [isResizing]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Handle swipe gestures for mobile
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    };
    const handleTouchEnd = (e: TouchEvent) => {
      const touchEndX = e.changedTouches[0].screenX;
      const touchEndY = e.changedTouches[0].screenY;
      const swipeDistanceX = touchEndX - touchStartX;
      const swipeDistanceY = Math.abs(touchEndY - touchStartY);
      if (swipeDistanceY > Math.abs(swipeDistanceX) * 0.5) return;
      if (swipeDistanceX > 50 && touchStartX < 30 && !isOpen) {
        setIsOpen(true);
      }
      if (swipeDistanceX < -50 && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isOpen]);

  const startResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    resizeStartX.current = event.clientX;
    resizeStartWidth.current = sidebarWidth;
    setIsResizing(true);
    const handlePointerMove = (moveEvent: PointerEvent) => {
      const delta = moveEvent.clientX - resizeStartX.current;
      const nextWidth = resizeStartWidth.current + delta;
      const clamped = Math.min(
        MAX_SIDEBAR_WIDTH,
        Math.max(MIN_SIDEBAR_WIDTH, nextWidth),
      );
      setSidebarWidth(clamped);
    };
    const handlePointerUp = () => {
      setIsResizing(false);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  };

  const currentRootTopic = pathname.startsWith("/docs/")
    ? decodeURIComponent(pathname.split("/")[2] || "")
    : "";

  const allEntries = useMemo(() => {
    const activeRoots = manifest.children.filter(
      (child) => !currentRootTopic || child.name === currentRootTopic,
    );
    return activeRoots.flatMap((root) =>
      getAllEntries({ name: "temp", children: [root] }),
    );
  }, [manifest.children, currentRootTopic]);

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-[calc(var(--header-height)+16px)] left-4 z-40 p-2.5 bg-dark-secondary/80 dark:bg-dark-secondary/80 light:bg-light-secondary/80 backdrop-blur-md border border-dark-border/50 dark:border-dark-border/50 light:border-light-border/50 rounded-xl hover:bg-dark-panel-strong transition-colors shadow-lg"
        title="Open navigation"
      >
        <svg
          className="w-5 h-5 text-neutral-300 light:text-black"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 top-[var(--header-height)] bg-black/60 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
      {/* Sidebar */}
      <aside
        className={`sidebar-toc fixed top-[var(--header-height)] left-0 h-[calc(100vh-var(--header-height))] bg-dark-bg dark:bg-dark-bg light:bg-light-bg backdrop-blur-md border-r border-dark-border/50 dark:border-dark-border/50 light:border-light-border/50 overflow-y-auto z-50 transition-transform lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          width: `${sidebarWidth}px`,
          minWidth: 220,
          maxWidth: 280,
        }}
      >
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          onPointerDown={startResize}
          className={`absolute right-0 top-0 h-full w-3 cursor-col-resize group ${
            isResizing ? "bg-accent/10" : "bg-transparent"
          }`}
        >
          <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-accent opacity-70 transition-opacity group-hover:opacity-100" />
        </div>
        {/* Navigation */}
        <nav className="py-2">
          {allEntries.map(
            (entry: { name: string; path: string; parentPath: string }) => {
              const href = `/docs/${entry.path.replace(".md", "").split("/").join("/")}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={entry.path}
                  href={href}
                  className={`block pl-8 pr-4 py-2.5 text-sm transition-colors truncate ${
                    isActive
                      ? "text-accent bg-accent-soft font-medium"
                      : "text-neutral-400 light:text-black hover:text-neutral-200 light:hover:text-black hover:bg-dark-panel-strong dark:hover:bg-dark-panel-strong light:hover:bg-light-panel-strong"
                  }`}
                  title={entry.name}
                >
                  {entry.name}
                </Link>
              );
            },
          )}
        </nav>
        {/* Footer */}
      </aside>
    </>
  );
}
