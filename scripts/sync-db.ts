import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db/mongoose";
import "../src/lib/db/models";

async function main() {
  await connectDB();
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database connection not initialized");

  for (const m of Object.values(mongoose.models)) {
    try {
      await m.createCollection();
    } catch (e: unknown) {
      const code = (e as { code?: number })?.code;
      if (code !== 48) throw e; // NamespaceExists
    }
    await m.syncIndexes();
    console.log(`Synced collection & indexes: ${m.collection.collectionName}`);
  }

  // Apply MongoDB $jsonSchema backstop validators
  await db.command({
    collMod: "leads",
    validationLevel: "moderate",
    validationAction: "error",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: [
          "referenceCode",
          "source",
          "name",
          "email",
          "projectBrief",
          "stage",
          "currency",
          "needsReview",
        ],
        properties: {
          referenceCode: { bsonType: "string", pattern: "^SW-[2-9A-HJ-KM-NP-Z]{6}$" },
          source: { enum: ["WEBSITE", "CAL_DIRECT", "MANUAL", "LIVE_CHAT"] },
          stage: { enum: ["NEW", "QUALIFIED", "CALL_BOOKED", "PROPOSAL_SENT", "WON", "LOST"] },
          currency: { enum: ["USD", "BDT"] },
          needsReview: { bsonType: "bool" },
          email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+$" },
          budgetMinUsd: { bsonType: ["double", "int", "long"], minimum: 0 },
          budgetMaxUsd: { bsonType: ["double", "int", "long"], minimum: 0 },
          fxRateUsed: { bsonType: ["double", "int", "long"], exclusiveMinimum: true, minimum: 0 },
        },
      },
    },
  });

  await db.command({
    collMod: "meetings",
    validationLevel: "moderate",
    validationAction: "error",
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["leadId", "status", "startsAt", "endsAt"],
        properties: {
          leadId: { bsonType: "objectId" },
          status: {
            enum: ["CONFIRMED", "RESCHEDULED", "CANCELLED", "COMPLETED", "NO_SHOW", "CONFLICT"],
          },
          startsAt: { bsonType: "date" },
          endsAt: { bsonType: "date" },
          externalBookingId: { bsonType: "string" },
        },
      },
    },
  });

  console.log("Applied $jsonSchema backstop validators on leads and meetings.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
