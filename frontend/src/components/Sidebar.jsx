import { useState, useEffect, useRef } from "react";
import {
  LayoutGrid,
  MapPin,
  Users,
  Home,
  PhoneCall,
  MessageCircle,
  BarChart3,
  ChevronDown,
  ChevronsUpDown,
  Headphones,
  MessageSquare,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({
  totalCount = 0,
  totalWeddingsCount = 0,
  activeTab = "weddings",
  setActiveTab,
  selectedWedding = null,
  weddings = [],
  onSelectWedding,
  isMobileNavOpen = false,
  setIsMobileNavOpen,
  onOpenChat,
  onOpenCallCenterModal,
  isCollapsed = false,
}) {
  const {
    user,
    isAdmin,
    isCallCenter,
    isMarriageClient,
    isViewOnly,
    canSendWhatsApp,
    setIsLoginModalOpen,
  } = useAuth();

  const isScopedCaller = isCallCenter && user?.wedding_id && user.wedding_id !== "all";
  const [isWorkspaceDropdownOpen, setIsWorkspaceDropdownOpen] = useState(false);
  const workspaceRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (workspaceRef.current && !workspaceRef.current.contains(e.target)) {
        setIsWorkspaceDropdownOpen(false);
      }
    };
    if (isWorkspaceDropdownOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isWorkspaceDropdownOpen]);

  const closeMobile = () => {
    if (setIsMobileNavOpen) setIsMobileNavOpen(false);
  };

  const navigateScopedTab = (tabKey) => {
    if (!selectedWedding && weddings.length > 0 && tabKey !== "weddings" && tabKey !== "venues") {
      onSelectWedding(weddings[0], tabKey);
    } else {
      setActiveTab(tabKey);
    }
    closeMobile();
  };

  const navItemClass = (isActive) => {
    if (isCollapsed) {
      return `w-10 h-10 mx-auto rounded-xl flex items-center justify-center transition-all cursor-pointer ${
        isActive
          ? "bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 shadow-2xs"
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      }`;
    }
    return `w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
      isActive
        ? "bg-rose-50 text-rose-600 font-semibold ring-1 ring-rose-200/70"
        : "text-slate-600 font-medium hover:bg-slate-100/80 hover:text-slate-900"
    }`;
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden animate-fadeIn"
          onClick={closeMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white text-slate-800 flex flex-col justify-between border-r border-slate-200/90 shrink-0 transition-all duration-300 ease-in-out md:static md:translate-x-0 md:z-auto md:h-full md:min-h-0 overflow-y-auto no-scrollbar ${
          isCollapsed ? "p-3 md:w-[72px]" : "p-4 md:w-60 lg:w-64"
        } ${
          isMobileNavOpen
            ? "w-72 max-w-[85vw] translate-x-0 shadow-2xl"
            : "-translate-x-full md:translate-x-0 shadow-none"
        }`}
      >
        <div className="space-y-5">
          {/* Mobile Drawer Header */}
          {isMobileNavOpen && (
            <div className="md:hidden flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-base font-extrabold tracking-tight text-[#1E3A8A]">
                RSVP<span className="text-rose-500">.CO</span>
              </span>
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer transition-colors border border-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Workspace Selector */}
          <div className="relative" ref={workspaceRef}>
            {isCollapsed ? (
              <button
                type="button"
                onClick={() => {
                  if (!isMarriageClient && !isScopedCaller) {
                    setIsWorkspaceDropdownOpen(!isWorkspaceDropdownOpen);
                  }
                }}
                title={
                  selectedWedding
                    ? `${selectedWedding.groom_name} & ${selectedWedding.bride_name}`
                    : `All Marriages (${totalWeddingsCount})`
                }
                className="w-10 h-10 mx-auto rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors"
              >
                <Home className="w-4 h-4 text-rose-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!isMarriageClient && !isScopedCaller) {
                    setIsWorkspaceDropdownOpen(!isWorkspaceDropdownOpen);
                  }
                }}
                className={`w-full bg-slate-50/80 border border-slate-200/90 rounded-xl px-3 py-2.5 flex items-center justify-between transition-all text-left ${
                  isMarriageClient || isScopedCaller
                    ? "cursor-default"
                    : "cursor-pointer hover:bg-slate-100/70 hover:border-slate-300"
                }`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block leading-none mb-1">
                    Workspace
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {selectedWedding
                        ? `${selectedWedding.groom_name} & ${selectedWedding.bride_name}`
                        : "All Marriages Hub"}
                    </span>
                  </div>
                </div>
                {!isMarriageClient && !isScopedCaller && (
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
                      isWorkspaceDropdownOpen ? "rotate-180 text-slate-700" : ""
                    }`}
                  />
                )}
              </button>
            )}

            {/* Workspace Switcher Dropdown */}
            {!isMarriageClient && !isScopedCaller && isWorkspaceDropdownOpen && (
              <div
                className={`absolute ${
                  isCollapsed ? "left-full ml-2.5 top-0 w-64" : "top-full left-0 right-0 mt-1.5"
                } bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-30 space-y-0.5 animate-fadeInDown`}
              >
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2.5 py-1">
                  Switch Wedding
                </p>

                <button
                  type="button"
                  onClick={() => {
                    onSelectWedding(null);
                    setActiveTab("weddings");
                    setIsWorkspaceDropdownOpen(false);
                    closeMobile();
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                    !selectedWedding
                      ? "bg-[#1E3A8A] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span>All Marriage Cards</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      !selectedWedding ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {weddings.length}
                  </span>
                </button>

                <div className="max-h-56 overflow-y-auto space-y-0.5 pt-0.5">
                  {weddings.map((w) => {
                    const isSelected = selectedWedding?.id === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          onSelectWedding(w, "directory");
                          setIsWorkspaceDropdownOpen(false);
                          closeMobile();
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#1E3A8A] text-white font-semibold"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="truncate pr-2">
                          {w.groom_name} &amp; {w.bride_name}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0 ${
                            isSelected ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {w.total_guests || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-5">
            {/* Workspace Section */}
            <div className="space-y-1">
              {!isCollapsed && (
                <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Workspace
                </p>
              )}

              {!isMarriageClient && !isScopedCaller && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectWedding(null);
                    setActiveTab("weddings");
                    closeMobile();
                  }}
                  title={isCollapsed ? "All Marriages" : undefined}
                  className={navItemClass(activeTab === "weddings")}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <LayoutGrid className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">All Marriages</span>}
                  </div>
                  {!isCollapsed && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 tabular-nums">
                      {totalWeddingsCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => navigateScopedTab("directory")}
                title={isCollapsed ? `Guest Directory (${totalCount})` : undefined}
                className={navItemClass(activeTab === "directory")}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Users className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">Guest Directory</span>}
                </div>
                {!isCollapsed && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 tabular-nums">
                    {totalCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("venues");
                  closeMobile();
                }}
                title={isCollapsed ? "Venues Map" : undefined}
                className={navItemClass(activeTab === "venues")}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">Venues Map</span>}
                </div>
              </button>
            </div>

            {/* Analytics & Outreach Section */}
            <div className="space-y-1">
              {!isCollapsed && (
                <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Insights &amp; Desk
                </p>
              )}

              <button
                type="button"
                onClick={() => navigateScopedTab("analytics")}
                title={isCollapsed ? "Travel & Analytics" : undefined}
                className={navItemClass(activeTab === "analytics")}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">Travel &amp; Analytics</span>}
                </div>
              </button>

              {!isMarriageClient && (
                <button
                  type="button"
                  onClick={() => navigateScopedTab("call_logs")}
                  title={isCollapsed ? "Call Desk Logs" : undefined}
                  className={navItemClass(activeTab === "call_logs")}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PhoneCall className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">Call Desk Logs</span>}
                  </div>
                </button>
              )}

              {canSendWhatsApp && (
                <button
                  type="button"
                  onClick={() => navigateScopedTab("whatsapp_overview")}
                  title={isCollapsed ? "WhatsApp Outreach" : undefined}
                  className={navItemClass(activeTab === "whatsapp_overview")}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">WhatsApp Outreach</span>}
                  </div>
                </button>
              )}
            </div>

            {/* Quick Tools */}
            {(isAdmin || isMarriageClient) && (
              <div className="space-y-1">
                {!isCollapsed && (
                  <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Communication
                  </p>
                )}

                {onOpenChat && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChat();
                      closeMobile();
                    }}
                    title={isCollapsed ? "Concierge Chat" : undefined}
                    className={navItemClass(false)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      {!isCollapsed && <span className="truncate">Concierge Chat</span>}
                    </div>
                  </button>
                )}

                {isAdmin && onOpenCallCenterModal && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenCallCenterModal();
                      closeMobile();
                    }}
                    title={isCollapsed ? "Call Center Team" : undefined}
                    className={navItemClass(false)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Headphones className="w-4 h-4 shrink-0" />
                      {!isCollapsed && <span className="truncate">Call Desk Team</span>}
                    </div>
                  </button>
                )}
              </div>
            )}
          </nav>
        </div>

        {/* Bottom User Profile Card */}
        <div className="pt-3 border-t border-slate-100 mt-4">
          <button
            type="button"
            disabled={isMarriageClient || isViewOnly}
            onClick={() => {
              if (!isMarriageClient && !isViewOnly) setIsLoginModalOpen(true);
            }}
            className={`w-full flex items-center ${
              isCollapsed ? "justify-center p-1" : "justify-between p-2"
            } rounded-xl transition-colors ${
              isMarriageClient || isViewOnly
                ? "cursor-default"
                : "hover:bg-slate-100 cursor-pointer"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] text-white font-bold text-xs flex items-center justify-center shrink-0">
                {user?.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
              {!isCollapsed && (
                <div className="text-left leading-tight min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate max-w-[125px]">
                    {user?.name || "Account"}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isAdmin ? "Super Admin" : isCallCenter ? "Call Desk" : "Family View"}
                  </p>
                </div>
              )}
            </div>
            {!isCollapsed && !isMarriageClient && !isViewOnly && (
              <ChevronsUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
