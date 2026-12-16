import { useState, useEffect, useRef } from "react";
import {
  X,
  FileText,
  MessageSquare,
  Phone,
  PlaneLanding,
  PlaneTakeoff,
  Download,
  Heart,
  PhoneCall,
  Check,
  Edit3,
  Trash2,
  Image as ImageIcon,
  Maximize2,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  UploadCloud,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { getGuestIdCardMeta, validateIdCardFile } from "../utils/idCardUtils";
import { logErrorToTerminal } from "./ErrorBoundary";

export default function GuestDetailsDrawer(props) {
  const { guest, isOpen, initialExpandIdCard = false } = props;
  if (!isOpen || !guest) return null;

  return (
    <GuestDetailsDrawerContent
      key={`${guest.id}:${Boolean(initialExpandIdCard)}`}
      {...props}
    />
  );
}

function GuestDetailsDrawerContent({
  guest,
  isOpen,
  initialExpandIdCard = false,
  onClose,
  onEdit,
  onDelete,
  onOpenCallLogs,
  onOpenQuickWhatsApp,
  onGuestUpdated,
  onToast,
}) {
  const { isViewOnly, canEditGuests, canUpdateCallLogs, canSendWhatsApp } = useAuth();
  const [logsState, setLogsState] = useState({ guestId: null, logs: [] });

  const idCardMeta = getGuestIdCardMeta(guest);
  const [isIdPreviewExpanded, setIsIdPreviewExpanded] = useState(() =>
    Boolean(isOpen && initialExpandIdCard && idCardMeta.hasDocument)
  );
  const [zoomLevel, setZoomLevel] = useState(1);
  const [previewRetryKey, setPreviewRetryKey] = useState(0);
  const [uploadingIdCard, setUploadingIdCard] = useState(false);
  const [removingIdCard, setRemovingIdCard] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState(false);
  const [idActionError, setIdActionError] = useState("");
  const [previewState, setPreviewState] = useState({
    requestKey: null,
    src: "",
    mime: "",
    error: "",
  });
  const blobUrlRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleQuickIdFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !guest?.id || !canEditGuests) return;

    const validation = validateIdCardFile(file);
    if (!validation.valid) {
      console.error("❌ [GuestDetailsDrawer] Invalid ID card file selected:", {
        guestId: guest.id,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        reason: validation.error,
      });
      setIdActionError(validation.error);
      onToast?.(validation.error, "error");
      return;
    }

    setIdActionError("");
    setConfirmRemoveId(false);
    setUploadingIdCard(true);
    try {
      const updatedGuest = await api.uploadGuestIdCard(guest.id, file);
      if (onGuestUpdated && updatedGuest) {
        onGuestUpdated(updatedGuest);
      }
      setPreviewRetryKey((k) => k + 1);
      onToast?.(idCardMeta.hasDocument ? "ID card replaced successfully!" : "ID card uploaded successfully!");
    } catch (err) {
      console.error("❌ [GuestDetailsDrawer] Failed to upload/replace ID card:", {
        guestId: guest.id,
        fileName: file.name,
        error: err,
      });
      logErrorToTerminal(err, {
        action: "drawerUploadOrReplaceIdCard",
        guestId: guest.id,
        fileName: file.name,
      });
      const msg = err?.message || "Failed to save ID card.";
      setIdActionError(msg);
      onToast?.(msg, "error");
    } finally {
      setUploadingIdCard(false);
    }
  };

  const handleQuickRemoveIdCard = async () => {
    if (!guest?.id || !canEditGuests || removingIdCard) return;
    setIdActionError("");
    setRemovingIdCard(true);
    try {
      const updatedGuest = await api.deleteGuestIdCard(guest.id, true);
      revokeBlob();
      setPreviewState({ requestKey: null, src: "", mime: "", error: "" });
      setConfirmRemoveId(false);
      setIsIdPreviewExpanded(false);
      if (onGuestUpdated) {
        onGuestUpdated(
          updatedGuest || {
            ...guest,
            id_card_copy: null,
            id_card_file_name: null,
            id_card_mime_type: null,
            id_card_file_size: null,
            has_id_card: false,
            id_card_received: "No",
          }
        );
      }
      onToast?.("ID card removed.");
    } catch (err) {
      console.error("❌ [GuestDetailsDrawer] Failed to remove ID card:", {
        guestId: guest.id,
        error: err,
      });
      logErrorToTerminal(err, {
        action: "drawerDeleteIdCard",
        guestId: guest.id,
      });
      const msg = err?.message || "Failed to remove ID card.";
      setIdActionError(msg);
      onToast?.(msg, "error");
    } finally {
      setRemovingIdCard(false);
    }
  };

  const revokeBlob = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => revokeBlob();
  }, []);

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

  const targetUrl = idCardMeta.viewUrl || "";
  const needsAsyncPreview = Boolean(
    isOpen &&
      guest?.id &&
      idCardMeta.hasDocument &&
      (idCardMeta.hasBackendBinary || targetUrl.startsWith("data:"))
  );
  const previewRequestKey =
    guest?.id && idCardMeta.hasDocument
      ? `${guest.id}|${targetUrl}|${guest.id_card_file_name || ""}|${guest.id_card_mime_type || ""}|${guest.id_card_file_size || ""}|${guest.updated_at || ""}|${idCardMeta.hasBackendBinary ? "bin" : "url"}|${previewRetryKey}`
      : "";
  const isCurrentPreview = previewState.requestKey === previewRequestKey;
  const syncPreviewSrc =
    !needsAsyncPreview &&
    idCardMeta.hasDocument &&
    targetUrl &&
    (targetUrl.startsWith("blob:") || targetUrl.startsWith("http"))
      ? targetUrl
      : "";
  const previewSrc = isCurrentPreview ? previewState.src : syncPreviewSrc;
  const previewMime = isCurrentPreview ? previewState.mime : "";
  const previewError = isCurrentPreview ? previewState.error : "";
  const loadingPreview = needsAsyncPreview && !isCurrentPreview;

  const setPreviewError = (message) => {
    setPreviewState((prev) => ({
      ...prev,
      requestKey: previewRequestKey,
      error: message,
    }));
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        if (isIdPreviewExpanded) {
          setIsIdPreviewExpanded(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, isIdPreviewExpanded, onClose]);

  useEffect(() => {
    revokeBlob();
    if (!needsAsyncPreview) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    const loadPreview = async () => {
      try {
        if (idCardMeta.hasBackendBinary) {
          const { blobUrl, mimeType } = await api.fetchGuestIdCardBlob(guest.id, {
            signal: controller.signal,
          });
          if (cancelled) {
            URL.revokeObjectURL(blobUrl);
            return;
          }
          blobUrlRef.current = blobUrl;
          setPreviewState({
            requestKey: previewRequestKey,
            src: blobUrl,
            mime: mimeType || "",
            error: "",
          });
          return;
        }

        if (targetUrl.startsWith("data:")) {
          const res = await fetch(targetUrl, { signal: controller.signal });
          const blob = await res.blob();
          if (cancelled) return;
          const objectUrl = URL.createObjectURL(blob);
          blobUrlRef.current = objectUrl;
          setPreviewState({
            requestKey: previewRequestKey,
            src: objectUrl,
            mime: blob.type || "",
            error: "",
          });
        }
      } catch (err) {
        if (cancelled || err?.name === "AbortError") return;
        console.error("❌ [GuestDetailsDrawer] Failed to load ID card preview:", {
          guestId: guest?.id,
          error: err,
        });
        setPreviewState({
          requestKey: previewRequestKey,
          src: "",
          mime: "",
          error: err?.message || "Failed to load ID card preview.",
        });
      }
    };

    loadPreview();

    return () => {
      cancelled = true;
      controller.abort();
      revokeBlob();
    };
  }, [
    needsAsyncPreview,
    guest?.id,
    idCardMeta.hasBackendBinary,
    targetUrl,
    previewRequestKey,
  ]);

  if (!isOpen || !guest) return null;

  const isConfirmed = (guest.rsvp_status || "").toLowerCase() === "confirmed";
  const isDeclined =
    (guest.rsvp_status || "").toLowerCase() === "declined" ||
    (guest.rsvp_status || "").toLowerCase().includes("regret");
  const isIdReceived = (guest.id_card_received || "").toLowerCase() === "yes";

  const isImage =
    previewMime.startsWith("image/") ||
    (!previewMime && idCardMeta.isImage);
  const isPdf =
    previewMime.includes("pdf") ||
    (!previewMime && idCardMeta.isPdf);
  const canRenderPdfFrame =
    isPdf &&
    Boolean(previewSrc) &&
    (previewSrc.startsWith("blob:") || previewSrc.startsWith("data:") || idCardMeta.isPdfPreviewable);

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

          {/* ID Card Preview Section */}
          <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 space-y-3">
            {canEditGuests && (
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf,image/png,image/jpeg,image/webp,image/jpg,image/gif,image/bmp"
                onChange={handleQuickIdFileChange}
                className="hidden"
              />
            )}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                {isImage ? (
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                ) : (
                  <FileText className="w-4 h-4 text-indigo-600" />
                )}
                <span>ID Document Preview</span>
              </div>

              {idCardMeta.hasDocument && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {previewSrc && (
                    <button
                      type="button"
                      onClick={() => setIsIdPreviewExpanded(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E3A8A] hover:bg-[#172554] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                      title="Expand full-size ID card preview"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Full Preview</span>
                    </button>
                  )}
                  {previewSrc && (
                    <a
                      href={previewSrc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold transition-colors"
                      title="Open in new tab"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open</span>
                    </a>
                  )}
                  {(previewSrc || idCardMeta.downloadUrl) && (
                    <a
                      href={previewSrc || idCardMeta.downloadUrl}
                      download={idCardMeta.fileName}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold transition-colors"
                      title="Download ID card"
                    >
                      <Download className="w-3 h-3" />
                      <span>Save</span>
                    </a>
                  )}
                  {canEditGuests && (
                    <button
                      type="button"
                      disabled={uploadingIdCard || removingIdCard}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      title="Change or replace guest ID card"
                    >
                      <UploadCloud className="w-3 h-3" />
                      <span>{uploadingIdCard ? "Saving..." : "Replace ID"}</span>
                    </button>
                  )}
                  {canEditGuests && !confirmRemoveId && (
                    <button
                      type="button"
                      disabled={uploadingIdCard || removingIdCard}
                      onClick={() => setConfirmRemoveId(true)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      title="Remove guest ID card"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {canEditGuests && confirmRemoveId && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-semibold text-rose-800">
                  Remove this guest&apos;s ID card document?
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={removingIdCard}
                    onClick={handleQuickRemoveIdCard}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {removingIdCard ? "Removing..." : "Confirm Remove"}
                  </button>
                  <button
                    type="button"
                    disabled={removingIdCard}
                    onClick={() => setConfirmRemoveId(false)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-[11px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {idActionError && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-[11px] font-semibold text-rose-700">
                {idActionError}
              </div>
            )}

            {idCardMeta.hasDocument ? (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                    {isImage ? <ImageIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {idCardMeta.fileName}
                    </p>
                    <p className="text-[10px] text-emerald-600 font-medium">
                      {isImage ? "Photo ID" : "PDF ID Document"} &middot; {idCardMeta.fileSizeLabel}
                    </p>
                  </div>
                </div>

                {uploadingIdCard ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 h-44 flex flex-col items-center justify-center gap-2 text-emerald-700">
                    <div className="w-6 h-6 rounded-full border-2 border-emerald-200 border-t-emerald-600 animate-spin" />
                    <span className="text-[11px] font-semibold">Uploading replacement ID card...</span>
                  </div>
                ) : loadingPreview ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 h-44 flex flex-col items-center justify-center gap-2 text-slate-500">
                    <div className="w-6 h-6 rounded-full border-2 border-slate-300 border-t-[#1E3A8A] animate-spin" />
                    <span className="text-[11px] font-medium">Loading ID card preview...</span>
                  </div>
                ) : previewError ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-center space-y-2">
                    <p className="text-xs font-semibold text-rose-700">{previewError}</p>
                    <div className="flex items-center justify-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setPreviewRetryKey((k) => k + 1)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 text-[11px] font-semibold cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry Preview</span>
                      </button>
                      {canEditGuests && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <UploadCloud className="w-3 h-3" />
                          <span>Replace ID</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : isImage && (previewSrc || idCardMeta.viewUrl) ? (
                  <button
                    type="button"
                    onClick={() => setIsIdPreviewExpanded(true)}
                    className="group relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center cursor-zoom-in focus:outline-none"
                    title="Click to enlarge ID card photo"
                  >
                    <img
                      src={previewSrc || idCardMeta.viewUrl}
                      alt={`${guest.guest_name} ID Card`}
                      className="w-full max-h-56 object-contain"
                      onError={() => setPreviewError("Unable to render ID photo preview.")}
                    />
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-2 right-2 bg-slate-900/80 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Maximize2 className="w-3 h-3" />
                      <span>Click to expand</span>
                    </span>
                  </button>
                ) : canRenderPdfFrame ? (
                  <div className="space-y-1.5">
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <iframe
                        src={previewSrc}
                        title="ID Document PDF Preview"
                        className="w-full h-56 border-0"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 text-center">
                      Click <strong>Full Preview</strong> above for full-page PDF view, or{" "}
                      <a
                        href={previewSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1E3A8A] font-semibold hover:underline"
                      >
                        open in new tab
                      </a>
                      .
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-[11px] text-slate-600">
                    Document attached ({idCardMeta.fileName}).{" "}
                    {idCardMeta.viewUrl ? (
                      <a
                        href={idCardMeta.viewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1E3A8A] font-bold hover:underline"
                      >
                        Open Document
                      </a>
                    ) : (
                      <span>Edit guest to attach a viewable photo or PDF file.</span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white border border-dashed border-slate-300 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <p className="text-slate-500 text-[11px]">
                  {uploadingIdCard ? "Uploading ID card..." : "No ID card photo or PDF attached yet."}
                </p>
                {canEditGuests && (
                  <button
                    type="button"
                    disabled={uploadingIdCard}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{uploadingIdCard ? "Uploading..." : "Upload ID"}</span>
                  </button>
                )}
              </div>
            )}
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

      {/* Expanded Full-Screen ID Card Preview Lightbox */}
      {isIdPreviewExpanded && idCardMeta.hasDocument && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-sm flex flex-col p-3 sm:p-6 animate-fadeIn"
          onClick={() => setIsIdPreviewExpanded(false)}
        >
          <div
            className="w-full max-w-5xl mx-auto bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] flex-1"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 flex-wrap shrink-0">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  {guest.guest_name} — ID Card Preview
                </h4>
                <p className="text-[11px] text-slate-500 truncate">
                  {idCardMeta.fileName} &middot; {idCardMeta.fileSizeLabel}
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {isImage && previewSrc && (
                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-1.5 py-0.5 mr-1">
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                      className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                      title="Zoom out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-bold text-slate-700 min-w-[38px] text-center">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                      className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                      title="Zoom in"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {(previewSrc || idCardMeta.viewUrl) && (
                  <a
                    href={previewSrc || idCardMeta.viewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Tab</span>
                  </a>
                )}

                {(previewSrc || idCardMeta.downloadUrl) && (
                  <a
                    href={previewSrc || idCardMeta.downloadUrl}
                    download={idCardMeta.fileName}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}

                {canEditGuests && (
                  <button
                    type="button"
                    disabled={uploadingIdCard || removingIdCard}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    title="Replace guest ID card"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{uploadingIdCard ? "Uploading..." : "Replace ID"}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsIdPreviewExpanded(false)}
                  className="p-1.5 rounded-lg bg-slate-200/80 hover:bg-slate-300 text-slate-700 cursor-pointer ml-1"
                  title="Close preview"
                  aria-label="Close full preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Lightbox Body */}
            <div className="flex-1 overflow-auto bg-slate-900/95 flex flex-col items-center justify-center p-2 sm:p-4 min-h-[360px] gap-3">
              {idActionError && (
                <div className="bg-rose-600/90 text-white text-xs font-semibold px-4 py-2 rounded-xl max-w-lg text-center">
                  {idActionError}
                </div>
              )}
              {uploadingIdCard || loadingPreview ? (
                <div className="flex flex-col items-center gap-2 text-white/80">
                  <div className="w-8 h-8 rounded-full border-2 border-white/30 border-t-rose-400 animate-spin" />
                  <span className="text-xs">
                    {uploadingIdCard ? "Uploading replacement ID card..." : "Loading ID card preview..."}
                  </span>
                </div>
              ) : isImage && (previewSrc || idCardMeta.viewUrl) ? (
                <img
                  src={previewSrc || idCardMeta.viewUrl}
                  alt={`${guest.guest_name} ID Card Full Preview`}
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
                  className="max-w-full max-h-[78vh] object-contain rounded-lg transition-transform duration-150 shadow-2xl"
                />
              ) : canRenderPdfFrame ? (
                <iframe
                  src={previewSrc}
                  title="ID Card Full PDF Preview"
                  className="w-full h-[78vh] rounded-lg bg-white border-0"
                />
              ) : (
                <div className="text-center text-white space-y-3 p-6">
                  <FileText className="w-10 h-10 mx-auto text-rose-400" />
                  <p className="text-sm font-semibold">{idCardMeta.fileName}</p>
                  {idCardMeta.viewUrl && (
                    <a
                      href={idCardMeta.viewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Document</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
