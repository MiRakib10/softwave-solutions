import { Schema, model, models, type InferSchemaType } from "mongoose";
import { CHAT_STATUSES, EMAIL_RE } from "../constants";

const ChatConversationSchema = new Schema(
  {
    visitorName: { type: String, required: true, trim: true, maxlength: 120 },
    visitorEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: EMAIL_RE,
      maxlength: 254,
    },
    status: { type: String, enum: CHAT_STATUSES, required: true, default: "OPEN" },
    leadId: { type: Schema.Types.ObjectId, ref: "Lead" },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    utmSource: { type: String, maxlength: 200 },
    lastMessageAt: { type: Date, required: true, default: () => new Date() },
    lastMessagePreview: { type: String, maxlength: 140 },
    unreadAdminCount: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true, collection: "chat_conversations" }
);

ChatConversationSchema.index({ status: 1, lastMessageAt: -1 });
ChatConversationSchema.index({ visitorEmail: 1, createdAt: -1 });
ChatConversationSchema.index({ leadId: 1 }, { sparse: true });

export type ChatConversationDoc = InferSchemaType<typeof ChatConversationSchema>;
export const ChatConversation =
  models.ChatConversation || model("ChatConversation", ChatConversationSchema);
