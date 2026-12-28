"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Send, UserPlus } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/client";

interface Conversation {
  id: string;
  visitorName: string;
  visitorEmail: string;
  status: "OPEN" | "CLOSED";
  leadId: string | null;
  lastMessageAt: string;
  lastMessagePreview: string;
  unreadAdminCount: number;
}

interface ChatMessageItem {
  id: string;
  senderType: "VISITOR" | "ADMIN" | "SYSTEM";
  body: string;
  createdAt: string;
}

export function AdminChatInbox() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [reply, setReply] = useState("");
  const [connected, setConnected] = useState(false);
  const [converting, setConverting] = useState(false);

  const activeIdRef = useRef<string | null>(null);
  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  const loadConversations = async () => {
    const res = await fetch("/api/admin/chat/conversations");
    if (res.ok) {
      const json = await res.json();
      setConversations(json.data || []);
    }
  };

  useEffect(() => {
    loadConversations();

    const supabase = createBrowserSupabase();
    const channel = supabase
      .channel("admin-chat-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_conversations" },
        () => {
          loadConversations();
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages" },
        (payload) => {
          const row = payload.new as {
            id: string;
            conversation_id: string;
            sender_type: "VISITOR" | "ADMIN" | "SYSTEM";
            body: string;
            created_at: string;
          };
          if (row.conversation_id === activeIdRef.current) {
            setMessages((prev) =>
              prev.some((m) => m.id === row.id)
                ? prev
                : [
                    ...prev,
                    {
                      id: row.id,
                      senderType: row.sender_type,
                      body: row.body,
                      createdAt: row.created_at,
                    },
                  ]
            );
          }
        }
      )
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const selectConversation = async (id: string) => {
    setActiveId(id);
    const res = await fetch(`/api/admin/chat/conversations/${id}/messages`);
    if (res.ok) {
      const json = await res.json();
      setMessages(json.data || []);
    }
    await fetch(`/api/admin/chat/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markRead: true }),
    });
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadAdminCount: 0 } : c))
    );
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = reply.trim();
    if (!text || !activeId) return;
    setReply("");

    const res = await fetch(`/api/admin/chat/conversations/${activeId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    if (res.ok) {
      const msg = (await res.json()) as ChatMessageItem;
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      // Broadcast to visitor channel for instant delivery
      const supabase = createBrowserSupabase();
      const ch = supabase.channel(`chat:${activeId}`);
      ch.subscribe((st) => {
        if (st === "SUBSCRIBED") {
          ch.send({ type: "broadcast", event: "message:new", payload: msg }).finally(() => {
            supabase.removeChannel(ch);
          });
        }
      });
    }
  };

  const handleConvert = async (id: string) => {
    setConverting(true);
    try {
      const res = await fetch(`/api/admin/chat/conversations/${id}/convert`, {
        method: "POST",
      });
      if (res.ok) {
        const lead = await res.json();
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, leadId: lead.id } : c))
        );
      }
    } finally {
      setConverting(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeId) || null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b0b0d]">
          Supabase Realtime Chat Inbox
        </h1>
        <p className="text-xs text-neutral-500">
          Realtime Status:{" "}
          <span className={connected ? "font-semibold text-emerald-700" : "text-amber-600"}>
            {connected ? "Connected (Live)" : "Connecting..."}
          </span>
        </p>
      </div>

      <div className="grid h-[600px] overflow-hidden border border-neutral-300 bg-white lg:grid-cols-3">
        <div className="overflow-y-auto border-r border-neutral-200">
          {conversations.length === 0 ? (
            <p className="p-5 text-xs text-neutral-500">No chat conversations yet.</p>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectConversation(c.id)}
                className={`w-full border-b border-neutral-200 p-4 text-left text-xs transition hover:bg-neutral-50 ${
                  activeId === c.id ? "bg-neutral-100" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0b0b0d]">{c.visitorName}</span>
                  {c.unreadAdminCount > 0 && (
                    <span className="bg-[#0b0b0d] px-2 py-0.5 text-[10px] font-bold text-[#00e5b4]">
                      {c.unreadAdminCount}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-neutral-500">{c.visitorEmail}</p>
                <p className="mt-1 truncate text-neutral-600">
                  {c.lastMessagePreview || "No messages yet"}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="flex flex-col lg:col-span-2">
          {!activeConv ? (
            <div className="flex flex-1 items-center justify-center text-xs text-neutral-400">
              Select a conversation to reply in real time.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3">
                <div>
                  <p className="text-sm font-bold text-[#0b0b0d]">{activeConv.visitorName}</p>
                  <p className="text-xs text-neutral-500">{activeConv.visitorEmail}</p>
                </div>
                <div>
                  {activeConv.leadId ? (
                    <Link
                      href={`/admin/leads/${activeConv.leadId}`}
                      className="inline-flex items-center gap-1.5 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> View CRM Lead
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={converting}
                      onClick={() => handleConvert(activeConv.id)}
                      className="inline-flex items-center gap-1.5 bg-[#0b0b0d] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#00e5b4] hover:text-[#0b0b0d] disabled:opacity-50"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {converting ? "Converting..." : "Convert to Lead"}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#f5f4f0] p-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.senderType === "ADMIN" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] px-3.5 py-2 text-xs whitespace-pre-wrap ${
                        m.senderType === "ADMIN"
                          ? "bg-[#0b0b0d] text-white"
                          : "border border-neutral-300 bg-white text-[#0b0b0d]"
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3"
              >
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type your reply..."
                  maxLength={2000}
                  className="flex-1 border border-neutral-300 px-3.5 py-2 text-xs focus:border-[#0b0b0d] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!reply.trim()}
                  className="inline-flex items-center gap-1.5 bg-[#0b0b0d] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" /> Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
