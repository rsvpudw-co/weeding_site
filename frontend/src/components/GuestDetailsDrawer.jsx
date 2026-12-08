import { useState, useEffect } from "react";
import {
  X,
  FileText,
  MessageSquare,
  Phone,
  PlaneLanding,
  PlaneTakeoff,
  Download,
  Eye,
  Heart,
  PhoneCall,
  Check,
  Edit3,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function GuestDetailsDrawer({
  guest,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onOpenCallLogs,
  onOpenQuickWhatsApp,
}) {
  const { isViewOnly, canEditGuests, canUpdateCallLogs, canSendWhatsApp } = useAuth();
  const [logsState, setLogsState] = useState({ guestId: null, logs: [] });

  useEffect(() => {
    if (!isOpen || !guest?.id) return;
    let active = true;
    const targetId = guest.id;
    api
      .fetchGuestCallLogs(targetId)
      .then((res) => {
        if (active) setLogsState({ guestId: targetId, logs: res.data || [] });
      })
      .catch(() => {
        if (active) setLogsState({ guestId: targetId, logs: [] });
      });
    return () => {
      active = false;
    };
  }, [isOpen, guest?.id]);

  const loadingLogs = Boolean(isOpen && guest?.id && logsState.guestId !== guest.id);
  const callLogs = guest?.id && logsState.guestId === guest.id ? logsState.logs : [];

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !guest) return null;

  const isConfirmed = (guest.rsvp_status || "").toLowerCase() === "confirmed";
  const isDeclined =
    (guest.rsvp_status || "").toLowerCase() === "declined" ||
    (guest.rsvp_status || "").toLowerCase().includes("regret");
  const isIdReceived = (guest.id_card_received || "").toLowerCase() === "yes";
  const isImage = guest.id_card_copy && guest.id_card_copy.startsWith("data:image");
  const isPdf =
    guest.id_card_copy &&
    (guest.id_card_copy.includes(".pdf") ||
      guest.id_card_copy.startsWith("data:application/pdf") ||
      guest.id_card_copy.startsWith("data:application/x-pdf") ||
      !isImage);
  const guestSide = (guest.side || "Groom").toLowerCase();
  const callCount = Number(guest.call_count) || 0;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-lg h-full shadow-2xl border-l border-slate-200 flex flex-col animate-slideInRight"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/70 text-[#1E3A8A] flex items-center justify-center font-bold text-sm shrink-0">
              {(guest.guest_name || "G").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 truncate">
                  {guest.guest_name}
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-md tabular-nums shrink-0">
                  #{guest.sr_no}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                  <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                  {guest.contact ? (
                    <a
                      href={`tel:${guest.contact}`}
                      className="hover:underline font-medium text-slate-700 font-mono truncate"
                    >
                      {guest.contact}
                    </a>
                  ) : (
                    <span>No contact number</span>
                  )}
                </p>
                {!isViewOnly && guest.contact && (
                  <button
                    type="button"
                    onClick={() => onOpenQuickWhatsApp && onOpenQuickWhatsApp(guest)}
                    title="Send WhatsApp"
                    aria-label="Send WhatsApp"
                    className="text-[#25d366] hover:text-[#128c7e] p-0.5 rounded cursor-pointer shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close guest details"
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer border border-slate-200 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Quick Status Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                Side
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  guestSide === "bride" ? "text-rose-700" : "text-sky-700"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    guestSide === "bride" ? "bg-rose-500" : "bg-sky-500"
                  }`}
                />
                {guestSide === "bride" ? "Bride's Side" : "Groom's Side"}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                Relation
              </span>
              {guest.relation ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 truncate">
                  <Heart className="w-3 h-3 text-rose-500 shrink-0" />
                  <span className="truncate">{guest.relation}</span>
                </span>
              ) : (
                <span className="text-xs text-slate-400">—</span>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                RSVP
              </span>
              <span
                className={`text-xs font-bold ${
                  isConfirmed
                    ? "text-emerald-700"
                    : isDeclined
                    ? "text-rose-600"
                    : "text-amber-700"
                }`}
              >
                {isConfirmed ? "Confirmed" : isDeclined ? "Regrets" : guest.rsvp_status || "Pending"}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                ID Card
              </span>
              <span
                className={`text-xs font-bold ${
                  isIdReceived ? "text-indigo-700" : "text-slate-500"
                }`}
              >
                {isIdReceived ? "Received" : "Pending"}
              </span>
            </div>
          </div>

          {/* Call Desk History */}
          <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                <PhoneCall className="w-4 h-4 text-[#1E3A8A]" />
                <span>Call Desk Responses</span>
              </div>
              <span className="text-[11px] font-semibold bg-white text-slate-700 border border-slate-200 px-2.5 py-0.5 rounded-full">
                {callCount} {callCount === 1 ? "Call" : "Calls"}
              </span>
            </div>

            {callCount > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {Array.from({ length: Math.max(callCount, callLogs.length) }, (_, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-lg text-[11px] font-semibold"
                  >
                    <Check className="w-3 h-3 text-emerald-600" />
                    Call #{idx + 1}
                  </span>
                ))}
              </div>
            )}

            {loadingLogs ? (
              <div className="py-3 text-center text-xs text-slate-400">
                Loading call responses...
              </div>
            ) : callLogs.length > 0 ? (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {callLogs.map((log, index) => {
                  const outcome = (log.call_outcome || "Connected").toLowerCase();
                  const isPositive = outcome.includes("confirm") || outcome.includes("connect");
                  const isLogDeclined = outcome.includes("decline") || outcome.includes("regret");

                  return (
                    <div
                      key={log.id || index}
                      className="bg-white border border-slate-200/90 rounded-xl p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900 text-xs">
                            Call #{log.call_number || index + 1}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                              isPositive
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : isLogDeclined
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {log.call_outcome || "Connected"}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {log.called_at ? new Date(log.called_at).toLocaleDateString() : ""}
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100 whitespace-pre-line leading-relaxed">
                        {log.call_summary || "No notes recorded."}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span>
                          Agent: <strong>{log.agent_name || "Call Desk"}</strong>
                        </span>
                        {log.callback_date && (
                          <span className="text-violet-700 font-semibold bg-violet-50 px-1.5 py-0.5 rounded border border-violet-200">
                            Callback: {log.callback_date}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : guest.last_call_summary &&
              guest.last_call_summary.trim().toLowerCase() !==
                (guest.guest_name || "").trim().toLowerCase() ? (
              <div className="bg-white border border-slate-200 p-3 rounded-xl space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">
                  Latest Call Summary
                </span>
                <p className="text-xs text-slate-700">&ldquo;{guest.last_call_summary}&rdquo;</p>
              </div>
            ) : (
              <div className="p-3 rounded-xl border border-dashed border-slate-200 bg-white text-slate-400 text-xs text-center">
                No call responses recorded yet.
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenCallLogs) onOpenCallLogs(guest);
              }}
              className="w-full bg-slate-900 hover:bg-[#1E3A8A] text-white py-2 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs"
            >
              <PhoneCall className="w-3.5 h-3.5 text-rose-400" />
              <span>
                {canUpdateCallLogs
                  ? "Open Call Log & Add Notes"
                  : `View Call History (${callCount})`}
              </span>
            </button>
          </div>

          {/* Travel Logistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Arrival */}
            <div className="bg-emerald-50/40 border border-emerald-200/80 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                <PlaneLanding className="w-4 h-4 text-emerald-600" />
                <span>Arrival</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Date &amp; Time</span>
                  <span className="font-semibold text-slate-800">
                    {guest.arrival_date || "Not set"}
                    {guest.arrival_time ? ` · ${guest.arrival_time}` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Flight / Train</span>
                  <span className="font-semibold text-emerald-700 font-mono">
                    {guest.arrival_flight_train_no || "Not set"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Location</span>
                  <span className="text-slate-600">
                    {guest.arrival_location || "Not specified"}
                  </span>
                </div>
              </div>
            </div>

            {/* Departure */}
            <div className="bg-violet-50/40 border border-violet-200/80 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-violet-800 font-bold text-xs">
                <PlaneTakeoff className="w-4 h-4 text-violet-600" />
                <span>Departure</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Date &amp; Time</span>
                  <span className="font-semibold text-slate-800">
                    {guest.departure_date || "Not set"}
                    {guest.departure_time ? ` · ${guest.departure_time}` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Flight / Train</span>
                  <span className="font-semibold text-violet-700 font-mono">
                    {guest.departure_flight_train_no || "Not set"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Location</span>
                  <span className="text-slate-600">
                    {guest.departure_location || "Not specified"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ID Card Copy */}
          <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-slate-800 font-bold text-xs">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>ID Document</span>
            </div>
            {guest.id_card_copy ? (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {isImage
                        ? "ID_Card_Photo.png"
                        : guest.id_card_copy.startsWith("data:")
                        ? "Government_ID_Document.pdf"
                        : guest.id_card_copy}
                    </p>
                    <p className="text-[10px] text-emerald-600 font-medium">
                      Attached &amp; Verified
                    </p>
                  </div>

                  {guest.id_card_copy.startsWith("data:") && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={guest.id_card_copy}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </a>
                      <a
                        href={guest.id_card_copy}
                        download={`${(guest.guest_name || "Guest").replace(/\s+/g, "_")}_ID_Card.${
                          isPdf ? "pdf" : "png"
                        }`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </a>
                    </div>
                  )}
                </div>

                {isImage && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 max-h-48 bg-slate-50 flex items-center justify-center">
                    <img
                      src={guest.id_card_copy}
                      alt="ID Card Document"
                      className="w-full h-full object-contain max-h-48"
                    />
                  </div>
                )}

                {isPdf && guest.id_card_copy.startsWith("data:") && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <iframe
                      src={guest.id_card_copy}
                      title="ID Document PDF Preview"
                      className="w-full h-52 border-0"
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-400 text-xs">No ID card document attached.</p>
            )}
          </div>

          {/* Special Request */}
          <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
              <MessageSquare className="w-4 h-4 text-amber-600" />
              <span>Special Requests &amp; Dietary Notes</span>
            </div>
            {guest.special_request ? (
              <p className="text-slate-800 leading-relaxed bg-white border border-amber-200/60 rounded-xl p-3">
                {guest.special_request}
              </p>
            ) : (
              <p className="text-slate-400 text-xs">
                No special requests or dietary constraints specified.
              </p>
            )}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200/80 flex items-center justify-between gap-2 bg-slate-50/70 shrink-0 flex-wrap">
          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(guest)}
                className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {canSendWhatsApp && guest.contact && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenQuickWhatsApp) onOpenQuickWhatsApp(guest);
                }}
                className="bg-[#25d366] hover:bg-[#20bd5a] text-slate-950 text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
            )}
            {canEditGuests && onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(guest);
                }}
                className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Guest</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
