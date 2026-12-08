import { useRef, useEffect } from "react";
import {
  Home,
  X,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
} from "lucide-react";

/**
 * Sleek Chrome-Style Workspace Tab Strip
 * Keeps open weddings accessible without duplicating profile or menu controls.
 */
export default function ChromeTabBar({
  tabs = [],
  activeTabId,
  onSelectTab,
  onCloseTab,
  onNewTab,
  isSidebarCollapsed = false,
  onToggleSidebar,
  unopenedWeddings = [],
  onOpenMobileNav,
}) {
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    if (!scrollContainerRef.current) return;
    const activeEl = scrollContainerRef.current.querySelector(
      `[data-tab-id="${activeTabId}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  }, [activeTabId]);

  return (
    <div className="w-full bg-slate-100/90 border-b border-slate-200/90 px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 select-none shrink-0 z-30 text-slate-800">
      <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
        {/* Mobile Navigation Trigger (Only hamburger in layout) */}
        {onOpenMobileNav && (
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="md:hidden w-8 h-8 rounded-lg bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center cursor-pointer shrink-0 border border-slate-200/90 active:scale-95 transition-all"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectTab("all")}
          className="flex items-center gap-2 group cursor-pointer shrink-0 pr-1"
          title="RSVP.CO — Return to Overview"
        >
          <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-colors shrink-0">
            <Home className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#1E3A8A] hidden sm:inline-block">
            RSVP<span className="text-rose-500">.CO</span>
          </span>
        </button>

        {/* Desktop Sidebar Collapse Toggle */}
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded-lg hover:bg-white text-slate-500 hover:text-slate-900 transition-colors shrink-0 cursor-pointer"
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}

        <div className="hidden md:block h-4 w-px bg-slate-300/70 shrink-0" />

        {/* Scrollable Workspace Tabs */}
        <div
          ref={scrollContainerRef}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth flex-1 min-w-0 py-0.5"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                data-tab-id={tab.id}
                onClick={() => onSelectTab(tab.id)}
                title={tab.title}
                className={`group relative flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer shrink-0 max-w-[160px] sm:max-w-[230px] ${
                  isActive
                    ? "bg-white text-slate-900 font-semibold shadow-2xs border border-slate-200/90"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium border border-transparent"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isActive ? "bg-rose-500" : "bg-slate-300 group-hover:bg-slate-400"
                  }`}
                />
                <span className="truncate leading-tight text-xs">{tab.title}</span>

                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none shrink-0 tabular-nums ${
                      isActive
                        ? "bg-rose-50 text-rose-600 border border-rose-200/70"
                        : "bg-slate-200/70 text-slate-600"
                    }`}
                  >
                    {tab.count > 99 ? "99+" : tab.count}
                  </span>
                )}

                {!tab.isFixed && !tab.isHub && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseTab(tab.id);
                    }}
                    aria-label={`Close ${tab.title}`}
                    title={`Close ${tab.title}`}
                    className="w-4 h-4 rounded-md flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          {onNewTab && (
            <button
              type="button"
              onClick={onNewTab}
              aria-label="Open weddings hub"
              title={
                unopenedWeddings.length > 0
                  ? `Open another wedding (${unopenedWeddings.length} available)`
                  : "All Marriages Hub"
              }
              className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/80 transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
