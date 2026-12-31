"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageSquare, Send, UserPlus } from "lucide-react";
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
            // Supabase Realtime
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Live Chat Inbox</h1>
        </div>
        <div className="surface-card inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px]">
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-[#18E0C0] shadow-[0_0_10px_#18E0C0]" : "bg-amber-400"
            }`}
          />
          <span className={connected ? "text-[#18E0C0]" : "text-amber-300"}>
            {connected ? "Realtime Connected" : "Connecting…"}
          </span>
        </div>
      </div>

      <div className="surface-card grid h-[620px] overflow-hidden rounded-2xl lg:grid-cols-3">
        {/* Conversation List */}
        <div className="overflow-y-auto border-r border-subtle bg-black/20">
          {conversations.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <MessageSquare className="h-7 w-7 text-muted" />
              <p className="mt-3 text-xs font-semibold text-white">No live chats yet</p>
              <p className="mt-1 text-[11px] text-muted">
                Visitor messages from the floating chat widget appear here in real time.
              </p>
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectConversation(c.id)}
                className={`w-full border-b border-subtle p-4 text-left text-xs transition-colors hover:bg-white/[0.04] ${
                  activeId === c.id ? "bg-[#18E0C0]/10" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{c.visitorName}</span>
                  {c.unreadAdminCount > 0 && (
                    <span className="rounded-full bg-[#18E0C0] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0A0A0C]">
                      {c.unreadAdminCount}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate font-mono text-[10px] text-muted">{c.visitorEmail}</p>
                <p className="mt-1.5 truncate text-slate-300">
                  {c.lastMessagePreview || "No messages yet"}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Active Chat Thread */}
        <div className="flex flex-col lg:col-span-2">
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-muted">
              <MessageSquare className="h-8 w-8 text-[#18E0C0]/40" />
              <p className="mt-3">Select a conversation on the left to reply in real time.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-subtle bg-black/25 px-5 py-3.5">
                <div>
                  <p className="font-display text-sm font-bold text-white">
                    {activeConv.visitorName}
                  </p>
                  <p className="font-mono text-[11px] text-muted">{activeConv.visitorEmail}</p>
                </div>
                <div>
                  {activeConv.leadId ? (
                    <Link
                      href={`/admin/leads/${activeConv.leadId}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> View CRM Lead
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={converting}
                      onClick={() => handleConvert(activeConv.id)}
                      className="btn-accent inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {converting ? "Converting…" : "Convert to Lead"}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#0b0b0f] p-5">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.senderType === "ADMIN" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs whitespace-pre-wrap ${
                        m.senderType === "ADMIN"
                          ? "bg-[#18E0C0] font-medium text-[#0A0A0C]"
                          : "border border-subtle bg-[#16161d] text-white"
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2.5 border-t border-subtle bg-black/30 p-3.5"
              >
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type your reply..."
                  maxLength={2000}
                  className="flex-1 rounded-xl border border-subtle bg-black/40 px-4 py-2.5 text-xs text-white placeholder:text-neutral-500 focus:border-[#18E0C0] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!reply.trim()}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold disabled:opacity-40"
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
