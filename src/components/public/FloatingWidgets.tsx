"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, MessageSquare, Send, X } from "lucide-react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { readStoredUtm } from "./UTMProvider";
import type { PublicSiteSettings } from "@/lib/services/public-data";

interface ChatMsg {
  id: string;
  senderType: "VISITOR" | "ADMIN" | "SYSTEM";
  body: string;
  createdAt: string;
}

export function FloatingWidgets({ settings }: { settings: PublicSiteSettings }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [initialMessage, setInitialMessage] = useState("");
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [connected, setConnected] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!conversationId) return;
    const supabase = createBrowserSupabase();
    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on("broadcast", { event: "message:new" }, ({ payload }) => {
        const msg = payload as ChatMsg;
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      })
      .subscribe((status) => {
        setConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStarting(true);
    try {
      const utm = readStoredUtm();
      const res = await fetch("/api/chat/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName: visitorName.trim(),
          visitorEmail: visitorEmail.trim(),
          turnstileToken: "client-turnstile-token",
          ...(initialMessage.trim() ? { initialMessage: initialMessage.trim() } : {}),
          ...(utm.utmSource ? { utmSource: utm.utmSource } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Could not start chat session.");
        return;
      }
      setConversationId(json.conversationId);
      if (initialMessage.trim()) {
        setMessages([
          {
            id: crypto.randomUUID(),
            senderType: "VISITOR",
            body: initialMessage.trim(),
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setError("Could not start live chat. Please use the booking form.");
    } finally {
      setStarting(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !conversationId) return;
    setDraft("");
    setError(null);

    const optimistic: ChatMsg = {
      id: crypto.randomUUID(),
      senderType: "VISITOR",
      body: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const supabase = createBrowserSupabase();
      await supabase.from("chat_messages").insert({
        conversation_id: conversationId,
        sender_type: "VISITOR",
        body: text,
      });
    } catch {
      setError("Could not deliver message.");
    }
  };

  const whatsappHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    settings.whatsappTemplate
  )}`;

  if (!settings.showWhatsappWidget && !settings.showLiveChatWidget) return null;

  return (
    <>
      <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-2.5">
        {settings.showWhatsappWidget && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="surface-card inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-xs font-medium shadow-xl"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" />
            <span>WhatsApp</span>
          </a>
        )}

        {settings.showLiveChatWidget && (
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label="Open live chat"
            className="btn-accent inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-xs font-bold shadow-xl"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Live Chat</span>
          </button>
        )}
      </div>

      {drawerOpen && settings.showLiveChatWidget && (
        <div
          role="dialog"
          aria-label="Softwave Live Chat"
          className="surface-card fixed right-5 bottom-24 z-50 flex h-[470px] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-subtle bg-[#111115] px-5 py-3.5 text-[#F4F4F0]">
            <div>
              <p className="font-display text-sm font-bold">Softwave Live Desk</p>
              <p className="font-mono text-[11px] text-[#C8FF3E]">
                {conversationId
                  ? connected
                    ? "● Realtime Connected"
                    : "Connecting..."
                  : "Supabase Realtime Chat"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!conversationId ? (
            <form onSubmit={handleStartChat} className="flex flex-1 flex-col gap-3 p-4">
              <p className="text-xs leading-relaxed text-muted">
                Share your name and email to open a live channel with our architects.
              </p>
              {error && (
                <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  {error}
                </p>
              )}
              <input
                type="text"
                required
                placeholder="Your name"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="rounded-xl border border-subtle bg-black/20 px-3.5 py-2.5 text-sm focus:border-[#C8FF3E] focus:outline-none"
              />
              <input
                type="email"
                required
                placeholder="Work email"
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                className="rounded-xl border border-subtle bg-black/20 px-3.5 py-2.5 text-sm focus:border-[#C8FF3E] focus:outline-none"
              />
              <textarea
                rows={3}
                placeholder="How can we help? (optional)"
                value={initialMessage}
                onChange={(e) => setInitialMessage(e.target.value)}
                className="rounded-xl border border-subtle bg-black/20 px-3.5 py-2.5 text-sm focus:border-[#C8FF3E] focus:outline-none"
              />
              <button
                type="submit"
                disabled={starting}
                className="btn-accent mt-auto rounded-full py-2.5 text-xs font-bold disabled:opacity-50"
              >
                {starting ? "Starting..." : "Start Live Chat"}
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
                {messages.length === 0 && (
                  <p className="text-center font-mono text-xs text-muted">
                    Connected. Send your first message below.
                  </p>
                )}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.senderType === "VISITOR" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                        m.senderType === "VISITOR"
                          ? "bg-[#C8FF3E] font-medium text-[#0A0A0C]"
                          : "surface-card"
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {error && (
                <div className="bg-red-500/10 px-3 py-1.5 text-[11px] text-red-400">{error}</div>
              )}

              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 border-t border-subtle p-2.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message..."
                  maxLength={2000}
                  className="flex-1 rounded-xl border border-subtle bg-black/20 px-3 py-2 text-xs focus:border-[#C8FF3E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="btn-accent inline-flex h-8 w-8 items-center justify-center rounded-xl disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
