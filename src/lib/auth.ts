import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { provisionAgent } from "@/lib/provision";
import type { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  cookies: {
    sessionToken: {
      name: "clawdos.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    csrfToken: {
      name: "clawdos.csrf-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    callbackUrl: {
      name: "clawdos.callback-url",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Name", type: "text" },
        action: { label: "Action", type: "text" },
        agentName: { label: "Agent Name", type: "text" },
        agentPersonality: { label: "Personality", type: "text" },
        agentUseCase: { label: "Use Case", type: "text" },
        channel: { label: "Channel", type: "text" },
        aiMode: { label: "AI Mode", type: "text" },
        apiKey: { label: "API Key", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        if (credentials.action === "register") {
          const exists = await db.user.findUnique({ where: { email: credentials.email } });
          if (exists) throw new Error("Email already registered");
          const hashed = await bcrypt.hash(credentials.password, 12);

          const user = await db.user.create({
            data: {
              email: credentials.email,
              name: credentials.name || credentials.email.split("@")[0],
              hashedPassword: hashed,
              onboarded: true,
              agentName: credentials.agentName || "ClawdOS",
              agentPersonality: credentials.agentPersonality || "friendly",
              agentUseCase: credentials.agentUseCase || "general",
            },
          });

          try {
            await provisionAgent(user.id, {
              agentName: user.agentName ?? "ClawdOS",
              personality: user.agentPersonality ?? "friendly",
              useCase: user.agentUseCase ?? "general",
              aiMode: credentials.aiMode || "managed",
              apiKey: credentials.apiKey,
            });
          } catch (e) {
            console.error("Agent provisioning failed:", e);
          }

          if (credentials.aiMode === "byok" && credentials.apiKey) {
            const crypto = await import("crypto");
            const encKey = process.env.ENCRYPTION_KEY || "default-key-change-me";
            const iv = crypto.randomBytes(16);
            const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(encKey.padEnd(32).slice(0, 32)), iv);
            let encrypted = cipher.update(credentials.apiKey, "utf8", "hex");
            encrypted += cipher.final("hex");
            const authTag = cipher.getAuthTag().toString("hex");
            const encryptedKey = `${iv.toString("hex")}:${authTag}:${encrypted}`;

            await db.userApiKey.create({
              data: {
                userId: user.id,
                provider: "openai",
                name: "BYOK Key",
                encryptedKey,
              },
            });
          }

          return { id: user.id, email: user.email, name: user.name };
        }

        const user = await db.user.findUnique({ where: { email: credentials.email } });
        if (!user?.hashedPassword) return null;
        const valid = await bcrypt.compare(credentials.password, user.hashedPassword);
        if (!valid) return null;
        if (user.suspended) throw new Error("Account suspended");
        return { id: user.id, email: user.email, name: user.name, image: user.image };
      },
    }),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
};
