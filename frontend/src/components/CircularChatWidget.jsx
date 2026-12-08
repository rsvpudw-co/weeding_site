import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { socket } from "../services/socket";
import {
  gsap,
  animateWidgetBounce,
  animateNotificationBadge,
} from "../utils/animations";

export default function CircularChatWidget({
  onOpenChat,
  selectedWedding,
  isChatOpen = false,
}) {
  const { user, isAdmin, isMarriageClient } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const badgeRef = useRef(null);
  const prevUnreadRef = useRef(0);

  const weddingId = selectedWedding?.id || user?.wedding_id || "wedding_01";
  const myRole = isAdmin ? "admin" : "client";
  const cleanWId = String(weddingId).replace(/^wedding:/, "");
  const lastSeenKey = `chat_last_seen_${cleanWId}_${myRole}`;

  const isChatOpenRef = useRef(isChatOpen);
  useEffect(() => {
    isChatOpenRef.current = isChatOpen;
    if (isChatOpen) {
      setUnreadCount(0);
      try {
        sessionStorage.setItem(lastSeenKey, new Date().toISOString());
      } catch (e) {}
    }
  }, [isChatOpen, lastSeenKey]);

  useEffect(() => {
    if (!isAdmin && !isMarriageClient) return;
    const token = sessionStorage.getItem("manish_auth_token") || "";
    socket.auth = {
      token,
      weddingId: cleanWId,
      role: myRole,
      name: user?.name,
    };
    if (!socket.connected) {
      socket.connect();
    }
    if (isAdmin && cleanWId) {
      socket.emit("join_wedding", cleanWId);
    }
  }, [isAdmin, isMarriageClient, cleanWId, myRole, user?.name]);

  useEffect(() => {
    if (!isAdmin && !isMarriageClient) {
      setUnreadCount(0);
      return;
    }

    if (!weddingId) {
      setUnreadCount(0);
      return;
    }
    let isMounted = true;

    const checkMessages = async () => {
      try {
        const msgs = await api.fetchMessages(cleanWId);
        if (isMounted) {
          if (msgs && msgs.length > 0) {
            const lastSeenVal = sessionStorage.getItem(lastSeenKey);
            const lastSeenTime = lastSeenVal ? new Date(lastSeenVal).getTime() : 0;

            const unseenMsgs = msgs.filter((m) => {
              if (m.sender_role === myRole) return false;
              if (m.is_read) return false;
              if (lastSeenVal) {
                const msgTime = new Date(m.created_at).getTime();
                return msgTime > lastSeenTime;
              }
              return true;
            });

            if (isChatOpenRef.current) {
              setUnreadCount(0);
              return;
            }

            setUnreadCount(unseenMsgs.length);
          } else {
            setUnreadCount(0);
          }
        }
      } catch (e) {}
    };

    checkMessages();

    const handleNewMessage = (newMsg) => {
      if (!isMounted || !newMsg) return;
      const msgWeddingId = String(newMsg.wedding_id || "").replace(/^wedding:/, "");
      if (myRole === "client" && msgWeddingId !== cleanWId) return;

      if (newMsg.sender_role !== myRole) {
        if (isChatOpenRef.current) {
          setUnreadCount(0);
          try {
            sessionStorage.setItem(lastSeenKey, new Date().toISOString());
          } catch (e) {}
        } else {
          setUnreadCount((prev) => prev + 1);
        }
      }
    };

    const handleMessagesRead = ({ wedding_id, reader_role }) => {
      if (!isMounted) return;
      const cleanEventWId = String(wedding_id || "").replace(/^wedding:/, "");
      if (cleanEventWId !== cleanWId) return;
      if (reader_role === myRole) {
        setUnreadCount(0);
        try {
          sessionStorage.setItem(lastSeenKey, new Date().toISOString());
        } catch (e) {}
      }
    };

    socket.on("receive_message", handleNewMessage);
    socket.on("message", handleNewMessage);
    socket.on("new_message", handleNewMessage);
    socket.on("messages_read", handleMessagesRead);

    return () => {
      isMounted = false;
      socket.off("receive_message", handleNewMessage);
      socket.off("message", handleNewMessage);
      socket.off("new_message", handleNewMessage);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [weddingId, myRole, isAdmin, isMarriageClient, cleanWId, lastSeenKey]);

  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { y: 24, scale: 0.8, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: "power2.out" }
      );
    }
  }, []);

  useEffect(() => {
    if (unreadCount > prevUnreadRef.current && unreadCount > 0) {
      if (buttonRef.current) animateWidgetBounce(buttonRef.current);
      if (badgeRef.current) animateNotificationBadge(badgeRef.current);
    }
    prevUnreadRef.current = unreadCount;
  }, [unreadCount]);

  const handleOpenClick = () => {
    setUnreadCount(0);
    try {
      sessionStorage.setItem(lastSeenKey, new Date().toISOString());
    } catch (e) {}
    socket.emit("mark_read", { wedding_id: cleanWId, reader_role: myRole });
    api.markMessagesRead(cleanWId, myRole);
    if (onOpenChat) onOpenChat();
  };

  if (!isAdmin && !isMarriageClient) return null;

  return (
    <aside
      ref={containerRef}
      aria-label="Live Chat Concierge"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end select-none group"
    >
      {/* Hover Tooltip */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none mb-2">
        <div className="bg-slate-900 text-white text-xs font-medium px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-2 whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
          <span>{isAdmin ? "Client Live Chat" : "Concierge Support"}</span>
        </div>
      </div>

      {/* Clean Floating Action Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={handleOpenClick}
        className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#1E3A8A] hover:bg-[#172554] text-white shadow-lg shadow-slate-900/20 border border-white/15 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200 relative focus:outline-none focus:ring-4 focus:ring-rose-500/30"
        title={isAdmin ? "Open Client Messenger" : "Chat with Wedding Concierge"}
        aria-label="Open live chat"
      >
        <MessageSquare className="w-6 h-6 text-white" />
        <Sparkles className="w-3 h-3 text-rose-400 absolute top-2.5 right-2.5" />

        {unreadCount > 0 && (
          <span
            ref={badgeRef}
            className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white shadow-sm"
            title={`${unreadCount} unread message${unreadCount > 1 ? "s" : ""}`}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
    </aside>
  );
}
