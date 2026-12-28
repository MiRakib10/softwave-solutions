import mongoose, { Schema, model, models } from "mongoose";

mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", true);

export async function connectChatDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required for chat-server");
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  });
}

const ChatConversationSchema = new Schema(
  {
    visitorName: { type: String, required: true },
    visitorEmail: { type: String, required: true },
    status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN" },
    lastMessageAt: { type: Date, default: () => new Date() },
    lastMessagePreview: String,
    unreadAdminCount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "chat_conversations" }
);

const ChatMessageSchema = new Schema(
  {
    conversationId: { type: Schema.Types.ObjectId, required: true },
    senderType: { type: String, enum: ["VISITOR", "ADMIN", "SYSTEM"], required: true },
    senderId: { type: Schema.Types.ObjectId },
    body: { type: String, required: true, maxlength: 2000 },
    readAt: Date,
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: "chat_messages" }
);

const SiteSettingsSchema = new Schema(
  {
    _id: String,
    adminAlertEmails: [String],
  },
  { collection: "site_settings" }
);

export const ChatConversation =
  models.ChatConversation || model("ChatConversation", ChatConversationSchema);
export const ChatMessage = models.ChatMessage || model("ChatMessage", ChatMessageSchema);
export const SiteSettings = models.SiteSettings || model("SiteSettings", SiteSettingsSchema);
