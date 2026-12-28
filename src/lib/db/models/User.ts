import { Schema, model, models, type InferSchemaType } from "mongoose";
import { ROLES, EMAIL_RE } from "../constants";

const UserSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, match: EMAIL_RE },
    name: { type: String, trim: true, maxlength: 120 },
    role: { type: String, enum: ROLES, required: true, default: "ADMIN" },
    isActive: { type: Boolean, required: true, default: true },
    image: String,
    emailVerified: Date,
    lastLoginAt: Date,
  },
  { timestamps: true, collection: "users" }
);

UserSchema.index({ email: 1 }, { unique: true });

export type UserDoc = InferSchemaType<typeof UserSchema>;
export const User = models.User || model("User", UserSchema);
