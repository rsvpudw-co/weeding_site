import { useEffect, useRef, useState } from "react";
import {
  Search,
  Plus,
  ChevronDown,
  ShieldCheck,
  PhoneCall,
  Heart,
  LogOut,
  UserCheck,
  LogIn,
  Headphones,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Header({
  searchQuery,
  setSearchQuery,
  onOpenAddModal,
  onOpenAddWeddingModal,
  activeTab = "weddings",
  selectedWedding,
  weddings = [],
  onOpenCallCenterModal,
}) {
  const {
    user,
    isAdmin,
    isCallCenter,
    isMarriageClient,
    isViewOnly,
    canEditGuests,
    quickLogin,
    logout,
    setIsLoginModalOpen,
    openLoginModal,
    setIsAdminPasswordModalOpen,
  } = useAuth();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  const handleRoleToggle = (role) => {
    if (isMarriageClient || isViewOnly) return;
    if (role === "admin") {
      if (isAdmin) return;
      setIsAdminPasswordModalOpen(true);
    } else if (role === "call_center") {
      if (isCallCenter) return;
      if (isAdmin) {
        quickLogin("call_center");
      } else {
        openLoginModal("call_center");
      }
    } else if (role === "marriage_client") {
      if (isMarriageClient) return;
      if (isAdmin) {
        const targetWed = selectedWedding || (weddings && weddings[0]);
        quickLogin("marriage_client", targetWed);
      } else {
        openLoginModal("marriage_client");
      }
    }
  };

  const isHubView = activeTab === "weddings" && !selectedWedding;
  const searchPlaceholder = isHubView
    ? "Search weddings by couple, city, or venue..."
    : "Search guests by name, phone, flight, or notes...";

  return (
    <header className="px-4 sm:px-6 py-2.5 border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-20 transition-all text-slate-800">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 w-full">
        {/* Global Search Input */}
        <div className="flex items-center gap-2 w-full sm:max-w-sm lg:max-w-md">
          <div className="relative flex-1 group">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-[#1E3A8A] transition-colors" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-14 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 focus:border-[#1E3A8A] focus:bg-white transition-all font-medium"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md bg-slate-200/70 hover:bg-slate-300/80 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 bg-white border border-slate-200 text-slate-400 text-[10px] font-semibold px-1.5 py-0.5 rounded-md pointer-events-none">
                ⌘K
              </kbd>
            )}
          </div>

          {/* Mobile Quick Add Action */}
          {canEditGuests && (
            <button
              type="button"
              onClick={isHubView && onOpenAddWeddingModal ? onOpenAddWeddingModal : onOpenAddModal}
              className="sm:hidden bg-rose-500 hover:bg-rose-600 active:scale-95 text-white px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-2xs shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isHubView ? "Wedding" : "Guest"}</span>
            </button>
          )}
        </div>

        {/* Right Controls: Role Switcher, Primary Action & User Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 justify-between sm:justify-end flex-wrap">
          {!(isMarriageClient || isViewOnly) ? (
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => handleRoleToggle("admin")}
                title="Super Admin Mode"
                className={`flex-1 sm:flex-initial px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isAdmin
                    ? "bg-white text-slate-900 font-bold shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ShieldCheck className={`w-3.5 h-3.5 ${isAdmin ? "text-rose-500" : "text-slate-400"}`} />
                <span>Admin</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleToggle("call_center")}
                title="Call Desk Telecaller Mode"
                className={`flex-1 sm:flex-initial px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isCallCenter
                    ? "bg-white text-slate-900 font-bold shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <PhoneCall className={`w-3.5 h-3.5 ${isCallCenter ? "text-rose-500" : "text-slate-400"}`} />
                <span>Call Desk</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleToggle("marriage_client")}
                title="Preview Family View"
                className="flex-1 sm:flex-initial px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer text-slate-600 hover:text-slate-900"
              >
                <Heart className="w-3.5 h-3.5 text-slate-400" />
                <span>Family View</span>
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/80 text-xs font-semibold">
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              <span>Family View (Read Only)</span>
            </div>
          )}

          {/* Desktop Quick Add Action */}
          {canEditGuests && (
            <button
              type="button"
              onClick={isHubView && onOpenAddWeddingModal ? onOpenAddWeddingModal : onOpenAddModal}
              className="hidden sm:flex bg-rose-500 hover:bg-rose-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold items-center gap-1.5 shadow-sm shadow-rose-500/15 transition-all cursor-pointer btn-interactive"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isHubView ? "New Wedding" : "Add Guest"}</span>
            </button>
          )}

          {/* Profile Dropdown */}
          <div className="shrink-0">
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  aria-expanded={isDropdownOpen}
                  className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 py-1.5 pl-2 pr-2.5 rounded-xl cursor-pointer transition-all select-none text-slate-800"
                >
                  <div className="w-6 h-6 rounded-lg bg-[#1E3A8A] flex items-center justify-center text-white font-bold text-[10px] shrink-0">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover rounded-lg"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = "none";
                        }}
                      />
                    ) : (
                      <span>{(user.name || "U").charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 truncate max-w-[100px]">
                    {user.name?.split(" ")[0]}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                      isDropdownOpen ? "rotate-180 text-slate-700" : ""
                    }`}
                  />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 p-1.5 z-30 space-y-1 animate-fadeInDown text-slate-800">
                    <div className="px-3 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{user.email}</p>
                      <div className="mt-2">
                        <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {isAdmin ? "Super Admin" : isCallCenter ? "Call Desk Agent" : "Family View"}
                        </span>
                      </div>
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          if (onOpenCallCenterModal) onOpenCallCenterModal();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Headphones className="w-3.5 h-3.5 text-rose-500" />
                        <span>Manage Call Center Team</span>
                      </button>
                    )}

                    {!isMarriageClient && !isViewOnly && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsDropdownOpen(false);
                          setIsLoginModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>Switch Account</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIsDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsLoginModalOpen(true)}
                className="bg-rose-500 hover:bg-rose-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
