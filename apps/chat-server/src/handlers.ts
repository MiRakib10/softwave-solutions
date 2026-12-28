import type { Server, Socket } from "socket.io";
import { z } from "zod";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { Resend } from "resend";
import { ChatConversation, ChatMessage, SiteSettings } from "./db.js";
import type { SocketIdentity } from "./auth.js";

const sendSchema = z
  .object({
    conversationId: z.string().regex(/^[a-f\d]{24}$/i),
    body: z.string().trim().min(1).max(2000),
  })
  .strict();

const roomSchema = z
  .object({
    conversationId: z.string().regex(/^[a-f\d]{24}$/i),
  })
  .strict();

let msgLimiter: Ratelimit | null = null;
function getMsgLimiter(): Ratelimit | null {
  if (msgLimiter) return msgLimiter;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || url.includes("your-redis")) return null;
  msgLimiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(20, "1 m"),
    prefix: "sw:rl:chatmsg",
  });
  return msgLimiter;
}

async function notifyAdminsOffline(visitorName: string, visitorEmail: string, preview: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || key === "re_xxxxxxxxx") return;
  try {
    const settings = await SiteSettings.findById("global").lean<{ adminAlertEmails?: string[] }>();
    const to =
      settings?.adminAlertEmails?.length
        ? settings.adminAlertEmails
        : [process.env.ADMIN_ALERT_EMAIL || "hello@softwavesolution.com"];
    const resend = new Resend(key);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Softwave Solution <hello@softwavesolution.com>",
      to,
      subject: `[Offline Live Chat] ${visitorName}`,
      html: `<p><strong>${visitorName}</strong> (${visitorEmail}) sent a message while admins were offline:</p><p>${preview.replace(/</g, "&lt;")}</p>`,
    });
  } catch {
    // Non-fatal
  }
}

export function registerChatHandlers(io: Server, socket: Socket, identity: SocketIdentity) {
  const isAdmin = identity.role === "OWNER" || identity.role === "ADMIN";

  const broadcastAdminPresence = () => {
    const count = io.sockets.adapter.rooms.get("admins")?.size ?? 0;
    io.emit("presence:admins", { online: count > 0 });
  };

  if (isAdmin) {
    socket.join("admins");
    broadcastAdminPresence();
  } else {
    socket.join(`conv:${identity.sub}`);
    const count = io.sockets.adapter.rooms.get("admins")?.size ?? 0;
    socket.emit("presence:admins", { online: count > 0 });
  }

  socket.on("conversation:join", (raw: unknown) => {
    if (!isAdmin) return;
    const parsed = roomSchema.safeParse(raw);
    if (!parsed.success) return;
    socket.join(`conv:${parsed.data.conversationId}`);
  });

  socket.on("typing:start", (raw: unknown) => {
    const parsed = roomSchema.safeParse(raw);
    if (!parsed.success) return;
    const targetId = isAdmin ? parsed.data.conversationId : identity.sub;
    socket.to(`conv:${targetId}`).emit("typing:update", {
      conversationId: targetId,
      senderType: isAdmin ? "ADMIN" : "VISITOR",
      isTyping: true,
    });
  });

  socket.on("typing:stop", (raw: unknown) => {
    const parsed = roomSchema.safeParse(raw);
    if (!parsed.success) return;
    const targetId = isAdmin ? parsed.data.conversationId : identity.sub;
    socket.to(`conv:${targetId}`).emit("typing:update", {
      conversationId: targetId,
      senderType: isAdmin ? "ADMIN" : "VISITOR",
      isTyping: false,
    });
  });

  socket.on("message:send", async (raw: unknown) => {
    const parsed = sendSchema.safeParse(raw);
    if (!parsed.success) return;

    // Enforce room isolation: visitors can ONLY write to their own conversationId
    const convId = isAdmin ? parsed.data.conversationId : identity.sub;
    if (!isAdmin && parsed.data.conversationId !== identity.sub) return;

    if (!isAdmin) {
      const limiter = getMsgLimiter();
      if (limiter) {
        const res = await limiter.limit(identity.sub);
        if (!res.success) {
          socket.emit("error:rate_limited", {
            retryAfterSeconds: Math.max(1, Math.ceil((res.reset - Date.now()) / 1000)),
          });
          return;
        }
      }
    }

    try {
      const msg = await ChatMessage.create({
        conversationId: convId,
        senderType: isAdmin ? "ADMIN" : "VISITOR",
        ...(isAdmin ? { senderId: identity.sub } : {}),
        body: parsed.data.body,
      });

      const preview = parsed.data.body.slice(0, 140);
      const conv = await ChatConversation.findByIdAndUpdate(
        convId,
        {
          $set: { lastMessageAt: msg.createdAt, lastMessagePreview: preview },
          ...(isAdmin ? {} : { $inc: { unreadAdminCount: 1 } }),
        },
        { new: true }
      ).lean<{ visitorName?: string; visitorEmail?: string; unreadAdminCount?: number }>();

      const payload = {
        id: msg._id.toString(),
        conversationId: convId,
        senderType: msg.senderType,
        body: msg.body,
        createdAt: msg.createdAt.toISOString(),
      };

      io.to(`conv:${convId}`).emit("message:new", payload);
      io.to("admins").emit("conversation:updated", {
        conversationId: convId,
        lastMessageAt: payload.createdAt,
        lastMessagePreview: preview,
        unreadAdminCount: conv?.unreadAdminCount ?? 0,
      });

      // Offline email alert when no admin is online
      const adminCount = io.sockets.adapter.rooms.get("admins")?.size ?? 0;
      if (!isAdmin && adminCount === 0 && conv?.visitorEmail) {
        await notifyAdminsOffline(conv.visitorName || "Visitor", conv.visitorEmail, preview);
      }
    } catch {
      // ignore malformed DB errors
    }
  });

  socket.on("disconnect", () => {
    if (isAdmin) {
      broadcastAdminPresence();
    }
  });
}
