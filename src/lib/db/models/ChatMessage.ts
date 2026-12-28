import { Schema, model, models, type InferSchemaType } from "mongoose";
import { CHAT_SENDER_TYPES } from "../constants";

const ChatMessageSchema = new Schema(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "ChatConversation", required: true },
    senderType: { type: String, enum: CHAT_SENDER_TYPES, required: true },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [
        function (this: { senderType: string }) {
          return this.senderType === "ADMIN";
        },
        "senderId is required for ADMIN messages",
      ],
    },
    body: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
    readAt: Date,
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: "chat_messages" }
);

ChatMessageSchema.index({ conversationId: 1, createdAt: 1 });

export type ChatMessageDoc = InferSchemaType<typeof ChatMessageSchema>;
export const ChatMessage = models.ChatMessage || model("ChatMessage", ChatMessageSchema);
