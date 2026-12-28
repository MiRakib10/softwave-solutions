import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { clientPromise } from "@/lib/db/mongoClient";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import type { UserRole } from "@/lib/db/constants";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: UserRole;
    };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID || "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET || "",
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const email = user.email?.toLowerCase().trim();
      if (!email) return false;
      try {
        await connectDB();
        const existing = await User.findOne({ email, isActive: true });
        if (!existing) return false;
        existing.lastLoginAt = new Date();
        if (user.name && !existing.name) existing.name = user.name;
        await existing.save();
        return true;
      } catch {
        return false;
      }
    },
    async jwt({ token, user }) {
      if (user?.email) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: user.email.toLowerCase().trim() }).lean<{
            _id: { toString(): string };
            role: UserRole;
          }>();
          if (dbUser) {
            token.userId = dbUser._id.toString();
            token.role = dbUser.role;
          }
        } catch {
          // ignore during build
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.userId as string) || "";
        session.user.role = (token.role as UserRole) || "EDITOR";
      }
      return session;
    },
  },
});
