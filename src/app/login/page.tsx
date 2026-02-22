"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Shell, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) {
        const res = await signIn("credentials", { redirect: false, email, password, action: "login" });
        if (res?.error) setError("Invalid credentials");
        else router.push("/chat");
      } else {
        const res = await signIn("credentials", { redirect: false, email, password, name, action: "register" });
        if (res?.error) setError(res.error === "CredentialsSignin" ? "Email already exists" : res.error);
        // After registration → go to /get-started for plan selection + checkout
        else router.push("/get-started");
      }
    } catch { setError("Something went wrong"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-jarvis-bg flex items-center justify-center relative overflow-hidden noise">
      <div className="absolute top-[-30%] left-[-10%] w-[600px] h-[600px] bg-white/40 rounded-full blur-[200px]" />
      <div className="absolute bottom-[-30%] right-[-10%] w-[500px] h-[500px] bg-jarvis-accent/[0.04] rounded-full blur-[160px]" />

      <div className="w-full max-w-[380px] mx-auto px-6 relative z-10">
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-12">
          <div className="w-10 h-10 rounded-xl bg-jarvis-accent/15 border border-jarvis-accent/25 flex items-center justify-center">
            <Shell className="w-5 h-5 text-jarvis-accent" />
          </div>
          <span className="font-semibold text-xl tracking-tight text-jarvis-text-primary">Jarvis<span className="text-jarvis-accent">.md</span></span>
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-display-sm text-gradient-subtle mb-2">
            {isLogin ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-body-sm text-jarvis-text-secondary">
            {isLogin ? "Sign in to your AI agent" : "Choose your plan after signing up"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="text-micro text-jarvis-text-muted block mb-1.5">Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="input-glass" required />
            </div>
          )}
          <div>
            <label className="text-micro text-jarvis-text-muted block mb-1.5">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" className="input-glass" required />
          </div>
          <div>
            <label className="text-micro text-jarvis-text-muted block mb-1.5">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="input-glass" required minLength={8} />
          </div>

          {error && <p className="text-micro text-red-400 bg-red-500/10 border border-red-500/15 rounded-xl px-4 py-2.5">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>{isLogin ? "Sign In" : "Continue"} <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <p className="text-center text-body-sm text-jarvis-text-muted mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button onClick={() => { setIsLogin(!isLogin); setError(""); }} className="text-jarvis-accent hover:text-jarvis-accent-hover transition-colors font-medium">
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}
