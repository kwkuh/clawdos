import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ChatShell } from "@/components/chat/chat-shell";

export default async function ChatLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen bg-[#0A0A0F]">
        <div className="w-6 h-6 border-2 border-white/10 border-t-[#E23D28]/50 rounded-full animate-spin" />
      </div>
    }>
      <ChatShell>{children}</ChatShell>
    </Suspense>
  );
}
