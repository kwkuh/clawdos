import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { provisionAgent } from "@/lib/provision";

const handler = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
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

          // Create user with onboarding data from wizard
          const user = await db.user.create({
            data: {
              email: credentials.email,
              name: credentials.name || credentials.email.split("@")[0],
              hashedPassword: hashed,
              onboarded: true,
              agentName: credentials.agentName || "Jarvis",
              agentPersonality: credentials.agentPersonality || "friendly",
              agentUseCase: credentials.agentUseCase || "general",
            },
          });

          // Auto-provision agent directory with models.json
          try {
            await provisionAgent(user.id, {
              aiMode: credentials.aiMode || "managed",
              apiKey: credentials.apiKey,
            });
          } catch (e) {
            console.error("Agent provisioning failed:", e);
            // Non-fatal — user can still use the platform
          }

          // Store BYOK key if provided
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

        // Login flow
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
});

export { handler as GET, handler as POST };

