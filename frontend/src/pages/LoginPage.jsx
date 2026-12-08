import { useState, useEffect, useRef } from "react";
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  PhoneCall,
  Heart,
  Loader2,
  Home,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { animatePopIn } from "../utils/animations";

const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    icon: ShieldCheck,
    hint: "Manage weddings, guests, sheets, and call center assignments",
    inputLabel: "Username or Email",
    placeholder: "Enter admin username or email",
  },
  call_center: {
    label: "Call Desk",
    icon: PhoneCall,
    hint: "Log guest follow-up calls, notes, and WhatsApp outreach",
    inputLabel: "Agent Username or Email",
    placeholder: "Enter call center username or email",
  },
  marriage_client: {
    label: "Family View",
    icon: Heart,
    hint: "Read-only guest roster, RSVP status, and travel schedule",
    inputLabel: "Marriage User ID",
    placeholder: "Enter your marriage portal ID",
  },
};

export default function LoginPage({ initialTab = "admin" }) {
  const { login } = useAuth();

  const [activeRole, setActiveRole] = useState(initialTab);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const cardContainerRef = useRef(null);

  useEffect(() => {
    if (cardContainerRef.current) {
      animatePopIn(cardContainerRef.current, 0.05);
    }
  }, []);

  const handleRoleChange = (role) => {
    setActiveRole(role);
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
    } catch (err) {
      setErrorMessage(
        err.message || "Invalid credentials. Please check your username and password."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const currentRole = ROLE_CONFIG[activeRole] || ROLE_CONFIG.admin;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 font-sans antialiased text-slate-900 relative overflow-hidden">
      {/* Subtle Architectural Background Accents */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(at 15% 15%, rgba(244, 63, 94, 0.08) 0px, transparent 48%), radial-gradient(at 85% 85%, rgba(30, 58, 138, 0.08) 0px, transparent 50%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div ref={cardContainerRef} className="w-full max-w-[420px] relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-2.5 justify-center">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shadow-2xs">
              <Home className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#1E3A8A]">
              RSVP<span className="text-rose-500">.CO</span>
            </span>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Sign in to your workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Wedding guest directory, travel logistics &amp; call desk
            </p>
          </div>
        </div>

        {/* Clean Elevated Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-200/90 overflow-hidden">
          {/* Segmented Role Tabs */}
          <div className="p-2 bg-slate-50/80 border-b border-slate-200/80">
            <div className="grid grid-cols-3 gap-1 bg-slate-200/60 p-1 rounded-xl">
              {Object.entries(ROLE_CONFIG).map(([key, cfg]) => {
                const Icon = cfg.icon;
                const isActive = activeRole === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleRoleChange(key)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? "bg-white text-slate-900 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? "text-rose-500" : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {/* Concise Role Hint */}
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/70 rounded-xl px-3.5 py-2.5 leading-relaxed">
              {currentRole.hint}
            </p>

            {/* Error Message */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3.5 py-2.5 rounded-xl flex items-start gap-2 animate-fadeIn"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-identifier"
                  className="text-xs font-semibold text-slate-700 block"
                >
                  {currentRole.inputLabel}
                </label>
                <div className="relative group">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-[#1E3A8A] transition-colors" />
                  <input
                    id="login-identifier"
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
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold text-slate-700 block"
                >
                  Password
                </label>
                <div className="relative group">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none group-focus-within:text-[#1E3A8A] transition-colors" />
                  <input
                    id="login-password"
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg cursor-pointer transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-rose-500/20 cursor-pointer transition-all disabled:opacity-60 disabled:cursor-not-allowed btn-interactive mt-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {activeRole === "marriage_client"
                        ? "Open Marriage Portal"
                        : "Sign In"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Clean Footer */}
        <p className="text-center text-xs text-slate-400">
          RSVP.CO &middot; Multi-Wedding Guest &amp; Logistics Platform
        </p>
      </div>
    </div>
  );
}
