import {
  Calendar,
  MapPin,
  Heart,
  ArrowRight,
  Edit3,
  Trash2,
  KeyRound,
  FileSpreadsheet,
} from "lucide-react";
import { getWeddingCoverImage } from "../utils/weddingThemes";

export default function WeddingCard({
  wedding,
  onSelect,
  onEdit,
  onDelete,
  onViewCredentials,
  onOpenGoogleSheet,
}) {
  const totalGuests = Number(wedding.total_guests) || 0;
  const confirmedGuests = Number(wedding.confirmed_guests) || 0;
  const brideGuests = Number(wedding.bride_guests) || 0;
  const groomGuests = Number(wedding.groom_guests) || 0;
  const rsvpPercentage =
    totalGuests > 0 ? Math.round((confirmedGuests / totalGuests) * 100) : 0;

  const coverImage = getWeddingCoverImage(wedding.cover_theme || wedding.cover_image);

  return (
    <article
      onClick={() => onSelect(wedding)}
      className="bg-white rounded-2xl border border-slate-200/90 hover:border-rose-300 card-hover-lift flex flex-col overflow-hidden group text-slate-800 shadow-2xs cursor-pointer"
    >
      {/* Cover Header */}
      <div className="p-5 text-white relative overflow-hidden h-44 flex flex-col justify-between bg-slate-900">
        <img
          src={coverImage}
          alt={`${wedding.groom_name} & ${wedding.bride_name}`}
          className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src =
              "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80";
          }}
        />

        {/* Editorial Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-slate-950/25 pointer-events-none" />

        {/* Top Badges & Quick Utility Buttons */}
        <div className="flex items-center justify-between gap-2 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px] font-semibold border border-white/20">
            <Heart className="w-3 h-3 fill-rose-400 text-rose-400" />
            <span>Wedding</span>
          </span>

          <div
            className="flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {onOpenGoogleSheet && (
              <button
                type="button"
                onClick={() => onOpenGoogleSheet(wedding)}
                className="px-2 py-1 rounded-lg bg-slate-950/50 hover:bg-slate-950/80 backdrop-blur-md border border-white/15 text-white transition-colors text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                title="Google Sheet Two-Way Sync"
                aria-label="Open Google Sheet Sync"
              >
                <FileSpreadsheet className="w-3 h-3 text-emerald-400" />
                <span>Sheet</span>
              </button>
            )}

            {onViewCredentials && (
              <button
                type="button"
                onClick={() => onViewCredentials(wedding)}
                className="px-2 py-1 rounded-lg bg-slate-950/50 hover:bg-slate-950/80 backdrop-blur-md border border-white/15 text-white transition-colors text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                title="View Client Portal Access"
                aria-label="View Client Portal Credentials"
              >
                <KeyRound className="w-3 h-3 text-amber-300" />
                <span>Access</span>
              </button>
            )}

            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(wedding)}
                className="p-1.5 rounded-lg bg-slate-950/50 hover:bg-slate-950/80 backdrop-blur-md border border-white/15 text-white transition-colors cursor-pointer"
                title="Edit Wedding Details"
                aria-label="Edit Wedding Details"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(wedding)}
                className="p-1.5 rounded-lg bg-slate-950/50 hover:bg-rose-600 backdrop-blur-md border border-white/15 text-white transition-colors cursor-pointer"
                title="Delete Wedding"
                aria-label="Delete Wedding"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Couple Names */}
        <div className="relative z-10">
          <h3 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5 flex-wrap">
            <span>{wedding.groom_name}</span>
            <span className="text-rose-400 font-serif italic font-normal">&amp;</span>
            <span>{wedding.bride_name}</span>
          </h3>
          {wedding.notes && (
            <p className="text-xs text-white/75 mt-0.5 line-clamp-1">
              {wedding.notes}
            </p>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Date & Venue */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2.5 text-slate-700 font-medium">
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200/70">
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <span>{wedding.wedding_date || "Date TBD"}</span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-600 font-medium">
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-200/70">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <span className="truncate">
              {wedding.venue ? `${wedding.venue}, ` : ""}
              {wedding.city || "Venue TBD"}
            </span>
          </div>
        </div>

        {/* Guest Capacity & Progress */}
        <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Registered Guests</span>
            <span className="font-bold text-slate-900 tabular-nums">{totalGuests}</span>
          </div>

          {/* Groom / Bride Split */}
          <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
            <div className="flex items-center justify-between bg-white border border-slate-200/80 px-2.5 py-1.5 rounded-lg">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                Bride
              </span>
              <span className="font-bold text-slate-900 tabular-nums">{brideGuests}</span>
            </div>
            <div className="flex items-center justify-between bg-white border border-slate-200/80 px-2.5 py-1.5 rounded-lg">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                Groom
              </span>
              <span className="font-bold text-slate-900 tabular-nums">{groomGuests}</span>
            </div>
          </div>

          {/* RSVP Progress */}
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-slate-500 font-medium">RSVP Confirmed</span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {rsvpPercentage}% ({confirmedGuests})
              </span>
            </div>
            <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${totalGuests > 0 ? Math.max(rsvpPercentage, 4) : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(wedding);
          }}
          className="w-full bg-slate-900 group-hover:bg-rose-500 text-white py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Open Guest Directory</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </article>
  );
}
