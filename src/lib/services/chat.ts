import mongoose from "mongoose";
import { ChatConversation, ChatMessage, Lead, LeadActivity } from "@/lib/db/models";
import { generateReferenceCode } from "@/lib/security/tokens";

export async function convertChatToLead(conversationId: string, adminId: string) {
  return mongoose.connection.transaction(async (session) => {
    const conv = await ChatConversation.findById(conversationId).session(session);
    if (!conv) return null;

    if (conv.leadId) {
      const existingLead = await Lead.findById(conv.leadId).session(session);
      return { lead: existingLead, alreadyExisted: true };
    }

    const recent = await ChatMessage.find({ conversationId: conv._id })
      .sort({ createdAt: 1 })
      .limit(10)
      .session(session);

    const transcript =
      recent
        .map((m) => `${m.senderType}: ${m.body}`)
        .join("\n")
        .slice(0, 4800) || "Converted from live chat conversation.";

    const [lead] = await Lead.create(
      [
        {
          referenceCode: generateReferenceCode(),
          source: "LIVE_CHAT",
          needsReview: false,
          name: conv.visitorName,
          email: conv.visitorEmail,
          projectBrief: transcript,
          stage: "NEW",
          currency: "USD",
          ...(conv.utmSource ? { utmSource: conv.utmSource } : {}),
          assignedTo: adminId,
        },
      ],
      { session }
    );

    conv.leadId = lead._id;
    await conv.save({ session });

    await LeadActivity.create(
      [
        {
          leadId: lead._id,
          authorId: adminId,
          type: "NOTE",
          body: `Converted from live chat conversation ${conv._id.toString()}`,
        },
      ],
      { session }
    );

    return { lead, alreadyExisted: false };
  });
}
