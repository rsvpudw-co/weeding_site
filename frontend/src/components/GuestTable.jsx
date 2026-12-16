import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  FileText,
  Edit3,
  Trash2,
  Eye,
  PlaneLanding,
  PlaneTakeoff,
  MessageSquare,
  PhoneCall,
  CheckCircle2,
  Clock,
  Check,
  MapPin,
  Calendar,
  Plane,
  Heart,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Users,
  Image as ImageIcon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { animateStaggerIn } from "../utils/animations";
import { getGuestIdCardMeta } from "../utils/idCardUtils";

const getAvatarTheme = (name = "") => {
  const char = (name.charAt(0) || "G").toUpperCase();
  const themes = [
    { bg: "bg-indigo-50 border-indigo-200/70", text: "text-indigo-700" },
    { bg: "bg-emerald-50 border-emerald-200/70", text: "text-emerald-700" },
    { bg: "bg-rose-50 border-rose-200/70", text: "text-rose-700" },
    { bg: "bg-amber-50 border-amber-200/70", text: "text-amber-700" },
    { bg: "bg-sky-50 border-sky-200/70", text: "text-sky-700" },
    { bg: "bg-violet-50 border-violet-200/70", text: "text-violet-700" },
  ];
  const index = char.charCodeAt(0) % themes.length;
  return themes[index];
};

const normalizeRsvpValue = (rawStatus = "Pending") => {
  const rsvp = rawStatus.toLowerCase();
  if (rsvp === "confirmed" || rsvp.includes("attend")) return "Confirmed";
  if (rsvp === "declined" || rsvp.includes("regret") || rsvp.includes("not")) return "Declined";
  return "Pending";
};

export default function GuestTable({
  guests = [],
  loading = false,
  onEditGuest,
  onDeleteGuest,
  onViewGuest,
  onOpenCallLogs,
  onOpenQuickWhatsApp,
  onUpdateRsvp,
}) {
  const { isAdmin, isViewOnly, canEditGuests, canUpdateCallLogs, canSendWhatsApp } = useAuth();
  const showCallDesk = true;

  const renderIdBadge = (guest, extraClass = "") => {
    const meta = getGuestIdCardMeta(guest);
    if (!meta.hasDocument) {
      if (!canEditGuests || !onViewGuest) return null;
      return (
        <button
          type="button"
          onClick={() => onViewGuest(guest)}
          title="Upload ID card for this guest"
          className={`text-[10px] font-semibold text-slate-600 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200/80 hover:border-emerald-200 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${extraClass}`}
        >
          <FileText className="w-2.5 h-2.5" />
          <span>+ ID</span>
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => onViewGuest && onViewGuest(guest, { expandIdPreview: true })}
        title={
          canEditGuests
            ? `${meta.isImage ? "Preview or replace attached ID Photo" : "Preview or replace attached ID PDF document"}`
            : meta.isImage
            ? "Preview attached ID Photo"
            : "Preview attached ID PDF document"
        }
        className={`text-[10px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${extraClass}`}
      >
        {meta.isImage ? (
          <ImageIcon className="w-2.5 h-2.5 text-emerald-600" />
        ) : (
          <FileText className="w-2.5 h-2.5 text-indigo-600" />
        )}
        <span>{meta.isImage ? "ID Photo" : "ID PDF"}</span>
      </button>
    );
  };
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  useEffect(() => {
    setCurrentPage(1);
  }, [guests.length]);

  const totalPages = pageSize === "all" ? 1 : Math.ceil(guests.length / pageSize);

  const paginatedGuests = useMemo(() => {
    if (pageSize === "all") return guests;
    const start = (currentPage - 1) * pageSize;
    return guests.slice(start, start + pageSize);
  }, [guests, currentPage, pageSize]);

  const tbodyRef = useRef(null);
  const mobileListRef = useRef(null);

  useEffect(() => {
    if (tbodyRef.current && paginatedGuests.length > 0) {
      animateStaggerIn(tbodyRef.current.children, {
        y: 8,
        duration: 0.25,
        stagger: 0.015,
      });
    }
    if (mobileListRef.current && paginatedGuests.length > 0) {
      animateStaggerIn(mobileListRef.current.children, {
        y: 8,
        duration: 0.25,
        stagger: 0.02,
      });
    }
  }, [currentPage, pageSize, guests.length]);

  if (loading && guests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-12 text-center shadow-2xs animate-fadeIn">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-10 h-10 rounded-full border-3 border-slate-200 border-t-rose-500 animate-spin" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900">Loading Guests...</h3>
            <p className="text-xs text-slate-500">Fetching guest directory for this wedding</p>
          </div>
          <div className="w-full max-w-3xl space-y-2.5 pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-12 bg-slate-50 border border-slate-200/80 rounded-xl animate-pulse flex items-center px-4 justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-200" />
                  <div className="space-y-1.5 text-left">
                    <div className="w-32 h-3 bg-slate-200 rounded" />
                    <div className="w-20 h-2 bg-slate-200/70 rounded" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-5 bg-slate-200 rounded-full" />
                  <div className="w-20 h-5 bg-slate-200 rounded-full hidden sm:block" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (guests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center shadow-2xs animate-fadeIn">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
          <Users className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">No guests match your view</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Try clearing or adjusting your active filters, or add a new guest entry.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs animate-fadeIn text-slate-800">
      {/* 1. Mobile Cards View (< md) */}
      <div ref={mobileListRef} className="block md:hidden divide-y divide-slate-100">
        {paginatedGuests.map((guest) => {
          const avatarTheme = getAvatarTheme(guest.guest_name);
          const rsvpNormalized = normalizeRsvpValue(guest.rsvp_status);
          const side = (guest.side || "Groom").toLowerCase();
          const callCount = Number(guest.call_count) || 0;
          const hasArrival = Boolean(
            guest.arrival_date ||
              guest.arrival_time ||
              guest.arrival_flight_train_no ||
              guest.arrival_location
          );
          const hasDeparture = Boolean(
            guest.departure_date ||
              guest.departure_time ||
              guest.departure_flight_train_no ||
              guest.departure_location
          );

          return (
            <div
              key={guest.id}
              onClick={() => onViewGuest && onViewGuest(guest)}
              className="p-4 space-y-3 hover:bg-slate-50/70 transition-colors cursor-pointer"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl border ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0`}
                  >
                    {(guest.guest_name || "G").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="font-semibold text-slate-900 text-sm leading-tight truncate">
                        {guest.guest_name}
                      </p>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md tabular-nums">
                        #{guest.sr_no}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1 flex-wrap text-xs">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          side === "bride"
                            ? "text-rose-700 bg-rose-50 border-rose-200/80"
                            : "text-sky-700 bg-sky-50 border-sky-200/80"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            side === "bride" ? "bg-rose-500" : "bg-sky-500"
                          }`}
                        />
                        {side === "bride" ? "Bride" : "Groom"}
                      </span>

                      {guest.relation && (
                        <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <Heart className="w-2.5 h-2.5 text-rose-500" />
                          <span className="truncate max-w-[110px]">{guest.relation}</span>
                        </span>
                      )}

                      {guest.contact ? (
                        <a
                          href={`tel:${guest.contact}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[11px] text-slate-500 hover:text-[#1E3A8A] font-mono inline-flex items-center gap-1"
                        >
                          <PhoneCall className="w-2.5 h-2.5" />
                          <span>{guest.contact}</span>
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-400">No phone</span>
                      )}

                      <span onClick={(e) => e.stopPropagation()} className="ml-auto">
                        {renderIdBadge(guest)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* RSVP Pill */}
                <div onClick={(e) => e.stopPropagation()}>
                  {canEditGuests && onUpdateRsvp ? (
                    <select
                      value={rsvpNormalized}
                      onChange={(e) => onUpdateRsvp(guest, e.target.value)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 cursor-pointer focus:outline-none border ${
                        rsvpNormalized === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : rsvpNormalized === "Declined"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                      title="Change RSVP status"
                    >
                      <option value="Confirmed" className="bg-white text-slate-900">
                        Confirmed
                      </option>
                      <option value="Pending" className="bg-white text-slate-900">
                        Pending
                      </option>
                      <option value="Declined" className="bg-white text-slate-900">
                        Regrets
                      </option>
                    </select>
                  ) : (
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 inline-flex items-center gap-1 border ${
                        rsvpNormalized === "Confirmed"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : rsvpNormalized === "Declined"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {rsvpNormalized === "Confirmed" ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      <span>{rsvpNormalized === "Declined" ? "Regrets" : rsvpNormalized}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Logistics Summary */}
              {(hasArrival || hasDeparture) && (
                <div className="grid grid-cols-1 gap-1.5 text-[11px] bg-slate-50/90 p-2.5 rounded-xl border border-slate-200/70">
                  {hasArrival && (
                    <div className="flex items-center gap-1.5 text-slate-700 min-w-0">
                      <PlaneLanding className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        <strong className="font-semibold">Arr:</strong>{" "}
                        {guest.arrival_date || "TBD"}{" "}
                        {guest.arrival_time ? `(${guest.arrival_time})` : ""}
                        {guest.arrival_flight_train_no ? ` · ${guest.arrival_flight_train_no}` : ""}
                      </span>
                    </div>
                  )}
                  {hasDeparture && (
                    <div className="flex items-center gap-1.5 text-slate-700 min-w-0">
                      <PlaneTakeoff className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                      <span className="truncate">
                        <strong className="font-semibold">Dep:</strong>{" "}
                        {guest.departure_date || "TBD"}{" "}
                        {guest.departure_time ? `(${guest.departure_time})` : ""}
                        {guest.departure_flight_train_no ? ` · ${guest.departure_flight_train_no}` : ""}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Actions */}
              <div
                className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                {showCallDesk ? (
                  <button
                    type="button"
                    onClick={() => onOpenCallLogs && onOpenCallLogs(guest)}
                    className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 cursor-pointer transition-colors ${
                      callCount > 0
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>
                      {!canUpdateCallLogs
                        ? `${callCount} ${callCount === 1 ? "Call" : "Calls"}`
                        : callCount > 0
                        ? `${callCount} ${callCount === 1 ? "Call" : "Calls"} · Notes`
                        : "Log Call"}
                    </span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onViewGuest(guest)}
                    title="View full details"
                    aria-label="View full details"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {canSendWhatsApp && guest.contact && (
                    <button
                      type="button"
                      onClick={() => onOpenQuickWhatsApp && onOpenQuickWhatsApp(guest)}
                      title="Send WhatsApp"
                      aria-label="Send WhatsApp"
                      className="p-1.5 rounded-lg text-[#25d366] hover:bg-emerald-50 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  )}

                  {canEditGuests && (
                    <button
                      type="button"
                      onClick={() => onEditGuest(guest)}
                      title="Edit guest"
                      aria-label="Edit guest"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#1E3A8A] hover:bg-slate-100 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteGuest(guest)}
                      title="Delete guest"
                      aria-label="Delete guest"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Desktop Table View (>= md) */}
      <div className="hidden md:block overflow-x-auto bg-white">
        <table className="w-full text-left border-collapse min-w-[1060px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-3.5 w-12 text-center">#</th>
              <th className="py-3 px-4 min-w-[190px]">Guest &amp; Contact</th>
              <th className="py-3 px-3 w-28">Side</th>
              <th className="py-3 px-3 min-w-[130px]">Relation</th>
              <th className="py-3 px-3 w-32">RSVP</th>
              <th className="py-3 px-4 min-w-[205px]">
                <div className="flex items-center gap-1.5 text-emerald-700">
                  <PlaneLanding className="w-3.5 h-3.5" />
                  <span>Arrival</span>
                </div>
              </th>
              <th className="py-3 px-4 min-w-[205px]">
                <div className="flex items-center gap-1.5 text-violet-700">
                  <PlaneTakeoff className="w-3.5 h-3.5" />
                  <span>Departure</span>
                </div>
              </th>
              {showCallDesk && (
                <th className="py-3 px-4 min-w-[180px]">
                  <div className="flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-slate-500" />
                    <span>Call Desk</span>
                  </div>
                </th>
              )}
              <th className="py-3 px-3 text-right w-28">Actions</th>
            </tr>
          </thead>

          <tbody ref={tbodyRef} className="divide-y divide-slate-100 text-xs">
            {paginatedGuests.map((guest) => {
              const avatarTheme = getAvatarTheme(guest.guest_name);
              const rsvpNormalized = normalizeRsvpValue(guest.rsvp_status);
              const side = (guest.side || "Groom").toLowerCase();
              const callCount = Number(guest.call_count) || 0;

              const hasArrival = Boolean(
                guest.arrival_date ||
                  guest.arrival_time ||
                  guest.arrival_flight_train_no ||
                  guest.arrival_location
              );

              const hasDeparture = Boolean(
                guest.departure_date ||
                  guest.departure_time ||
                  guest.departure_flight_train_no ||
                  guest.departure_location
              );

              return (
                <tr
                  key={guest.id}
                  onClick={() => onViewGuest && onViewGuest(guest)}
                  className="hover:bg-slate-50/90 transition-colors group cursor-pointer"
                >
                  {/* Sr No */}
                  <td className="py-3.5 px-3.5 text-center font-medium text-slate-400 tabular-nums">
                    {guest.sr_no}
                  </td>

                  {/* Guest & Contact */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-xl border ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0`}
                      >
                        {(guest.guest_name || "G").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 leading-tight group-hover:text-[#1E3A8A] transition-colors truncate">
                          {guest.guest_name}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5" onClick={(e) => e.stopPropagation()}>
                          {guest.contact ? (
                            <>
                              <a
                                href={`tel:${guest.contact}`}
                                className="text-[11px] text-slate-500 hover:text-[#1E3A8A] font-mono transition-colors"
                              >
                                {guest.contact}
                              </a>
                              {!isViewOnly && (
                                <button
                                  type="button"
                                  onClick={() => onOpenQuickWhatsApp && onOpenQuickWhatsApp(guest)}
                                  title="Send WhatsApp Message"
                                  aria-label="Send WhatsApp Message"
                                  className="text-[#25d366] hover:text-[#128c7e] p-0.5 rounded cursor-pointer"
                                >
                                  <MessageSquare className="w-3 h-3" />
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="text-[11px] text-slate-400">No phone</span>
                          )}
                          {renderIdBadge(guest)}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Side */}
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold text-[11px] border ${
                        side === "bride"
                          ? "bg-rose-50 text-rose-700 border-rose-200/80"
                          : "bg-sky-50 text-sky-700 border-sky-200/80"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          side === "bride" ? "bg-rose-500" : "bg-sky-500"
                        }`}
                      />
                      <span>{side === "bride" ? "Bride" : "Groom"}</span>
                    </span>
                  </td>

                  {/* Relation */}
                  <td className="py-3.5 px-3">
                    {guest.relation ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                        <Heart className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                        <span className="truncate max-w-[115px]" title={guest.relation}>
                          {guest.relation}
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>

                  {/* RSVP */}
                  <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                    {canEditGuests && onUpdateRsvp ? (
                      <select
                        value={rsvpNormalized}
                        onChange={(e) => onUpdateRsvp(guest, e.target.value)}
                        className={`px-2.5 py-1 rounded-full font-semibold text-[11px] cursor-pointer focus:outline-none transition-colors border ${
                          rsvpNormalized === "Confirmed"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : rsvpNormalized === "Declined"
                            ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                            : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                        }`}
                        title="Change RSVP status"
                      >
                        <option value="Confirmed" className="bg-white text-slate-900">
                          Confirmed
                        </option>
                        <option value="Pending" className="bg-white text-slate-900">
                          Pending
                        </option>
                        <option value="Declined" className="bg-white text-slate-900">
                          Regrets
                        </option>
                      </select>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[11px] border ${
                          rsvpNormalized === "Confirmed"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : rsvpNormalized === "Declined"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {rsvpNormalized === "Declined" ? "Regrets" : rsvpNormalized}
                      </span>
                    )}
                  </td>

                  {/* Arrival Logistics */}
                  <td className="py-3 px-4">
                    {hasArrival ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {guest.arrival_flight_train_no ? (
                            <span className="text-[10px] font-semibold font-mono bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-md border border-emerald-200/80 inline-flex items-center gap-1">
                              <Plane className="w-2.5 h-2.5" />
                              <span>{guest.arrival_flight_train_no}</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200/80">
                              Scheduled
                            </span>
                          )}
                          {guest.arrival_time && (
                            <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5 text-slate-400" />
                              <span>{guest.arrival_time}</span>
                            </span>
                          )}
                        </div>
                        {guest.arrival_date && (
                          <p className="text-[11px] font-medium text-slate-700 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{guest.arrival_date}</span>
                          </p>
                        )}
                        {guest.arrival_location && (
                          <p
                            title={guest.arrival_location}
                            className="text-[10px] text-slate-500 flex items-center gap-1 line-clamp-1"
                          >
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{guest.arrival_location}</span>
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>

                  {/* Departure Logistics */}
                  <td className="py-3 px-4">
                    {hasDeparture ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {guest.departure_flight_train_no ? (
                            <span className="text-[10px] font-semibold font-mono bg-violet-50 text-violet-700 px-1.5 py-0.5 rounded-md border border-violet-200/80 inline-flex items-center gap-1">
                              <Plane className="w-2.5 h-2.5" />
                              <span>{guest.departure_flight_train_no}</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded-md border border-violet-200/80">
                              Scheduled
                            </span>
                          )}
                          {guest.departure_time && (
                            <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1">
                              <Clock className="w-2.5 h-2.5 text-slate-400" />
                              <span>{guest.departure_time}</span>
                            </span>
                          )}
                        </div>
                        {guest.departure_date && (
                          <p className="text-[11px] font-medium text-slate-700 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-violet-600 shrink-0" />
                            <span>{guest.departure_date}</span>
                          </p>
                        )}
                        {guest.departure_location && (
                          <p
                            title={guest.departure_location}
                            className="text-[10px] text-slate-500 flex items-center gap-1 line-clamp-1"
                          >
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{guest.departure_location}</span>
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>

                  {/* Call Desk Column */}
                  {showCallDesk && (
                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenCallLogs && onOpenCallLogs(guest)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            callCount > 0
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                          title={`${callCount} call${callCount === 1 ? "" : "s"} logged — click to open call notes`}
                        >
                          {callCount > 0 ? (
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          ) : (
                            <PhoneCall className="w-3 h-3" />
                          )}
                          <span>
                            {callCount > 0
                              ? `${callCount} ${callCount === 1 ? "Call" : "Calls"}`
                              : canUpdateCallLogs
                              ? "Log Call"
                              : "0 Calls"}
                          </span>
                        </button>
                      </div>

                      {guest.last_call_summary &&
                        guest.last_call_summary.trim().toLowerCase() !==
                          (guest.guest_name || "").trim().toLowerCase() && (
                          <p
                            title={guest.last_call_summary}
                            className="text-[11px] text-slate-500 line-clamp-1 mt-1 max-w-[180px]"
                          >
                            &ldquo;{guest.last_call_summary}&rdquo;
                          </p>
                        )}
                    </td>
                  )}

                  {/* Row Actions */}
                  <td className="py-3.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onViewGuest(guest)}
                        title="View full details"
                        aria-label="View full details"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {canSendWhatsApp && guest.contact && (
                        <button
                          type="button"
                          onClick={() => onOpenQuickWhatsApp && onOpenQuickWhatsApp(guest)}
                          title="Send WhatsApp"
                          aria-label="Send WhatsApp"
                          className="p-1.5 rounded-lg text-[#25d366] hover:bg-emerald-50 transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {canEditGuests && (
                        <button
                          type="button"
                          onClick={() => onEditGuest(guest)}
                          title="Edit guest"
                          aria-label="Edit guest"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#1E3A8A] hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onDeleteGuest(guest)}
                          title="Delete guest"
                          aria-label="Delete guest"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {guests.length > 0 && (
        <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="text-slate-500 font-medium text-center sm:text-left tabular-nums">
            Showing{" "}
            <strong className="font-semibold text-slate-900">
              {pageSize === "all" ? 1 : (currentPage - 1) * pageSize + 1}
            </strong>
            &ndash;
            <strong className="font-semibold text-slate-900">
              {pageSize === "all"
                ? guests.length
                : Math.min(currentPage * pageSize, guests.length)}
            </strong>{" "}
            of <strong className="font-semibold text-slate-900">{guests.length}</strong> guests
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-center">
            <div className="flex items-center gap-1.5 text-slate-500">
              <span className="text-[11px] font-medium">Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value === "all" ? "all" : Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Rows per page"
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 cursor-pointer"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value="all">All ({guests.length})</option>
              </select>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  title="First Page"
                  aria-label="First Page"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  title="Previous Page"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                    .filter(
                      (p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1
                    )
                    .map((p, index, array) => {
                      const prevPage = array[index - 1];
                      const showEllipsis = prevPage && p - prevPage > 1;

                      return (
                        <React.Fragment key={p}>
                          {showEllipsis && (
                            <span className="px-1 text-slate-400 font-semibold">...</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(p)}
                            className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                              currentPage === p
                                ? "bg-slate-900 text-white"
                                : "text-slate-700 bg-white hover:bg-slate-100 border border-slate-200"
                            }`}
                          >
                            {p}
                          </button>
                        </React.Fragment>
                      );
                    })}
                </div>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  title="Next Page"
                  aria-label="Next Page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                  title="Last Page"
                  aria-label="Last Page"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
