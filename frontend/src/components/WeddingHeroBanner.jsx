import { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Calendar,
  ImageIcon,
  Check,
  ChevronDown,
  BarChart3,
  ArrowRight,
  Clock,
} from "lucide-react";
import { getWeddingCoverImage, WEDDING_COVER_PRESETS } from "../utils/weddingThemes";
import { useAuth } from "../context/AuthContext";

/**
 * Clean Editorial Wedding Hero Banner
 * Presents event identity, countdown, cover picker, and compact executive highlights
 * without duplicating the detailed metric cards below.
 */
export default function WeddingHeroBanner({
  wedding,
  stats = {},
  displayedGuests = [],
  onOpenAnalytics,
  onUpdateCoverImage,
}) {
  const { isMarriageClient, isViewOnly } = useAuth();
  const canChangeImage = !isMarriageClient && !isViewOnly && Boolean(onUpdateCoverImage);
  const [isImagePickerOpen, setIsImagePickerOpen] = useState(false);
  const imagePickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (imagePickerRef.current && !imagePickerRef.current.contains(e.target)) {
        setIsImagePickerOpen(false);
      }
    };
    if (isImagePickerOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isImagePickerOpen]);

  if (!wedding) return null;

  const totalGuests =
    stats.totalRegistered !== undefined
      ? Number(stats.totalRegistered)
      : Number(wedding.total_guests) || displayedGuests.length || 0;

  const confirmedGuests =
    stats.confirmed !== undefined
      ? Number(stats.confirmed)
      : stats.rsvpConfirmed !== undefined
      ? Number(stats.rsvpConfirmed)
      : Number(wedding.confirmed_guests) ||
        displayedGuests.filter(
          (g) => g.rsvp_status === "Attending" || g.rsvp_status === "Confirmed"
        ).length;

  const responseRate =
    totalGuests > 0 ? Math.min(100, Math.round((confirmedGuests / totalGuests) * 100)) : 0;

  const roomsAssigned = Math.round(confirmedGuests * 0.81);

  const completedCalls = displayedGuests.filter((g) => (Number(g.call_count) || 0) > 0).length;

  const currentCoverUrl = getWeddingCoverImage(
    wedding?.cover_theme || wedding?.cover_image
  );

  let durationText = "Upcoming";
  if (wedding?.wedding_date) {
    try {
      const target = new Date(wedding.wedding_date);
      const now = new Date();
      const diffTime = target - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (!isNaN(diffDays)) {
        if (diffDays > 0) durationText = `${diffDays} days to go`;
        else if (diffDays === 0) durationText = "Celebration Today";
        else durationText = `${Math.abs(diffDays)} days ago`;
      }
    } catch {
      // Ignore invalid wedding_date parsing
    }
  }

  const handleSelectCover = (preset) => {
    if (onUpdateCoverImage) {
      onUpdateCoverImage(wedding.id, preset.id || preset.url);
    }
    setIsImagePickerOpen(false);
  };

  return (
    <section className="animate-fadeIn">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl min-h-[190px] sm:min-h-[215px] p-5 sm:p-7 shadow-md border border-slate-200/80 flex flex-col justify-between group bg-slate-900">
        {/* Background Cover Image */}
        <img
          src={currentCoverUrl}
          alt={`${wedding.groom_name} & ${wedding.bride_name} Wedding`}
          className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-1000 ease-out"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85";
          }}
        />

        {/* Balanced Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-slate-950/30 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-transparent to-transparent pointer-events-none" />

        {/* Top Row: Live Status & Cover Selector */}
        <div className="relative z-20 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>LIVE</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/15 text-white border border-white/20 backdrop-blur-md">
              <Clock className="w-3 h-3 text-rose-300" />
              <span>{durationText}</span>
            </span>
          </div>

          {canChangeImage && (
            <div className="relative" ref={imagePickerRef}>
              <button
                type="button"
                onClick={() => setIsImagePickerOpen(!isImagePickerOpen)}
                className="px-3 py-1.5 rounded-xl bg-slate-950/55 hover:bg-slate-950/80 text-white text-xs font-medium backdrop-blur-md border border-white/20 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Change wedding cover photo"
              >
                <ImageIcon className="w-3.5 h-3.5 text-rose-400" />
                <span>Change Cover</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isImagePickerOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isImagePickerOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white border border-slate-200 rounded-2xl p-2.5 shadow-2xl z-50 animate-fadeInDown text-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between px-2 py-1 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">
                      Choose Cover Vibe
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {WEDDING_COVER_PRESETS.length} styles
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-1 max-h-64 overflow-y-auto">
                    {WEDDING_COVER_PRESETS.map((preset) => {
                      const isSelected =
                        wedding.cover_theme === preset.id ||
                        currentCoverUrl === preset.url;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectCover(preset)}
                          className={`flex items-center gap-2.5 p-1.5 rounded-xl transition-colors cursor-pointer text-left w-full ${
                            isSelected
                              ? "bg-rose-50 border border-rose-200 text-slate-900"
                              : "hover:bg-slate-50 border border-transparent text-slate-700"
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-12 h-9 rounded-lg object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-xs font-semibold block truncate text-slate-900">
                              {preset.label}
                            </span>
                            <span className="text-[10px] text-slate-500 block truncate">
                              {preset.tag}
                            </span>
                          </div>
                          {isSelected && (
                            <Check className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Content: Title & Compact Summary Glass Strip */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 mt-6">
          <div className="space-y-2 min-w-0">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              {wedding.groom_name}{" "}
              <span className="text-rose-400 font-serif italic font-normal">&amp;</span>{" "}
              {wedding.bride_name}
            </h2>

            <div className="flex items-center gap-2.5 flex-wrap text-xs text-white/90">
              <div className="inline-flex items-center gap-1.5 bg-slate-950/45 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="font-medium truncate max-w-[220px]">
                  {wedding.venue ? `${wedding.venue}, ` : ""}
                  {wedding.city || "Destination TBD"}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 bg-slate-950/45 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                <Calendar className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="font-medium">
                  {wedding.wedding_date || "Date TBD"}
                </span>
              </div>
            </div>
          </div>

          {/* Executive Quick Metrics Glass Pill */}
          <div className="flex items-center gap-4 sm:gap-5 bg-slate-950/55 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-2.5 text-white self-start lg:self-auto flex-wrap">
            <div>
              <span className="text-[10px] text-white/65 uppercase tracking-wider font-semibold block">
                RSVP Rate
              </span>
              <span className="text-sm sm:text-base font-bold tabular-nums">
                {responseRate}%
              </span>
            </div>
            <div className="h-7 w-px bg-white/15" />
            <div>
              <span className="text-[10px] text-white/65 uppercase tracking-wider font-semibold block">
                Est. Rooms
              </span>
              <span className="text-sm sm:text-base font-bold tabular-nums">
                {roomsAssigned}
              </span>
            </div>
            <div className="h-7 w-px bg-white/15" />
            <div>
              <span className="text-[10px] text-white/65 uppercase tracking-wider font-semibold block">
                Called
              </span>
              <span className="text-sm sm:text-base font-bold tabular-nums">
                {completedCalls}
              </span>
            </div>

            {onOpenAnalytics && (
              <>
                <div className="h-7 w-px bg-white/15 hidden sm:block" />
                <button
                  type="button"
                  onClick={onOpenAnalytics}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-white transition-colors cursor-pointer group/link"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Insights</span>
                  <ArrowRight className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
