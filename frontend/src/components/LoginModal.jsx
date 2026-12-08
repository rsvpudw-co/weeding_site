import { useState, useEffect, useRef, useCallback } from "react";
import {
  ShieldCheck,
  PhoneCall,
  Lock,
  User,
  Eye,
  EyeOff,
  Heart,
  X,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { animateModalOpen, animateModalClose } from "../utils/animations";

const MODAL_ROLES = {
  admin: {
    label: "Admin",
    icon: ShieldCheck,
    description: "Super Admin: Full access to manage all weddings, guests, and settings.",
    inputLabel: "Username or Email Address",
    placeholder: "e.g. admin@weddingsite.com",
  },
  call_center: {
    label: "Call Desk",
    icon: PhoneCall,
    description: "Call Desk: Telecaller verification, call logs, and WhatsApp outreach.",
    inputLabel: "Username or Email Address",
    placeholder: "e.g. callcenter",
  },
  marriage_client: {
    label: "Family View",
    icon: Heart,
    description: "Family View: Private read-only dashboard scoped to your wedding.",
    inputLabel: "Marriage User ID / Username",
    placeholder: "e.g. aaditya_ananya or rohan_priya",
  },
};

function LoginModalContent({ onClose, initialTab = "admin" }) {
  const { login, user } = useAuth();

  const [activeTab, setActiveTab] = useState(initialTab || "admin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const backdropRef = useRef(null);
  const modalCardRef = useRef(null);

  useEffect(() => {
    if (backdropRef.current && modalCardRef.current) {
      animateModalOpen(backdropRef.current, modalCardRef.current);
    }
  }, []);

  const handleClose = useCallback(() => {
    animateModalClose(backdropRef.current, modalCardRef.current, onClose);
  }, [onClose]);

  useEffect(() => {
    if (!user) return;
    const onKey = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [user, handleClose]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setErrorMessage("");
    setShowPassword(false);
    setIdentifier("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsLoading(true);
    try {
      await login(identifier, password);
      if (onClose) onClose();
    } catch (err) {
      setErrorMessage(err.message || "Invalid credentials. Please verify your details.");
    } finally {
      setIsLoading(false);
    }
  };

  const currentRole = MODAL_ROLES[activeTab] || MODAL_ROLES.admin;
  const ActiveIcon = currentRole.icon;

  return (
    <div
      ref={backdropRef}
      onClick={(e) => {
        if (e.target === backdropRef.current && user) handleClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto"
    >
      <div
        ref={modalCardRef}
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200 relative my-auto max-h-[94vh]"
      >
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-slate-50/60 relative">
          {user && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-3 pr-8">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/70 flex items-center justify-center text-rose-500 shrink-0">
              <ActiveIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                Switch Account
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose an access role to sign in
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1 mt-4 bg-slate-200/60 p-1 rounded-xl">
            {Object.entries(MODAL_ROLES).map(([key, cfg]) => {
              const isSelected = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTabSwitch(key)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto max-h-[65vh]">
          {errorMessage && (
            <div
              role="alert"
              className="bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3.5 py-2.5 rounded-xl flex items-start gap-2 animate-fadeIn"
            >
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            {activeTab === "marriage_client" && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-slate-400 font-semibold">Demo portals:</span>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier("rohan_priya");
                    setPassword("Rohan@2026");
                  }}
                  className="text-[11px] bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  Rohan &amp; Priya
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier("aaditya_ananya");
                    setPassword("Aaditya@2026");
                  }}
                  className="text-[11px] bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  Aaditya &amp; Ananya
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="modal-identifier" className="text-xs font-semibold text-slate-700 block">
                {currentRole.inputLabel}
              </label>
              <div className="relative group">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-[#1E3A8A] transition-colors" />
                <input
                  id="modal-identifier"
                  type="text"
                  name="login_identifier"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-form-type="other"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={currentRole.placeholder}
                  className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 focus:border-[#1E3A8A] focus:bg-white transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="modal-password" className="text-xs font-semibold text-slate-700 block">
                Password
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-[#1E3A8A] transition-colors" />
                <input
                  id="modal-password"
                  type={showPassword ? "text" : "password"}
                  name="login_password"
                  autoComplete="new-password"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-form-type="other"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 focus:border-[#1E3A8A] focus:bg-white transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/70">
              {currentRole.description}
            </p>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-rose-500 hover:bg-rose-600 text-white py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-rose-500/20 cursor-pointer transition-all disabled:opacity-60 btn-interactive"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In as {currentRole.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginModal({ isOpen, onClose, initialTab = "admin" }) {
  if (!isOpen) return null;
  return <LoginModalContent key={initialTab} onClose={onClose} initialTab={initialTab} />;
}
