"use client";

import { useState, useEffect, useCallback } from "react";
import { Gift, Copy, Check, Users, DollarSign, Loader2, ArrowRight, Share2 } from "lucide-react";

interface ReferralStats {
  total: number; converted: number; pending: number; totalRewardEarned: string;
}
interface ReferralEntry {
  id: string; status: string; rewardAmount: string; createdAt: string; refereeName: string;
}
interface ReferralData {
  code: string; referralUrl: string; stats: ReferralStats; referrals: ReferralEntry[];
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-white/5 text-white/40",
  converted: "bg-clawdos-accent/10 text-clawdos-accent",
  rewarded: "bg-emerald-500/10 text-emerald-400",
};

export default function ReferralPage() {
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/referral");
      if (res.ok) setData(await res.json());
    } catch (_e) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const copyCode = () => {
    if (!data?.code) return;
    navigator.clipboard.writeText(data.code);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const copyUrl = () => {
    if (!data?.referralUrl) return;
    navigator.clipboard.writeText(data.referralUrl);
    setUrlCopied(true); setTimeout(() => setUrlCopied(false), 2000);
  };

  if (loading) return <div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 text-clawdos-accent animate-spin" /></div>;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-7">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center">
            <Gift className="w-5 h-5 text-clawdos-text-secondary" />
          </div>
          <div>
            <h1 className="text-display-sm text-clawdos-text-primary">Referral Program</h1>
            <p className="text-micro text-clawdos-text-muted">Earn $2 credit for every friend who upgrades</p>
          </div>
        </div>

        {/* How it works */}
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
          <h3 className="text-body-sm font-semibold text-clawdos-text-primary mb-4">How it works</h3>
          <div className="flex items-start gap-0">
            {[
              { n: "1", text: "Share your referral link" },
              { n: "2", text: "Friend signs up & upgrades" },
              { n: "3", text: "You get $2 credit instantly" },
            ].map((step, i) => (
              <div key={i} className="flex-1 flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-clawdos-accent/10 border border-clawdos-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-clawdos-accent">{step.n}</span>
                </div>
                <p className="text-body-sm text-clawdos-text-secondary leading-tight flex-1">{step.text}</p>
                {i < 2 && <ArrowRight className="w-3.5 h-3.5 text-white/15 mt-1 flex-shrink-0" />}
              </div>
            ))}
          </div>
        </div>

        {/* Code + URL */}
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-micro text-clawdos-text-muted mb-1">Your referral code</p>
              <p className="text-display-sm text-clawdos-text-primary font-mono tracking-widest">
                {data?.code || " - "}
              </p>
            </div>
            <button onClick={copyCode} className="p-2 rounded-lg hover:bg-white/5 transition-colors flex-shrink-0">
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-clawdos-text-muted" />}
            </button>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-micro text-clawdos-text-muted mb-1">Referral link</p>
              <p className="text-body-sm text-clawdos-text-secondary truncate font-mono text-xs">{data?.referralUrl || " - "}</p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={copyUrl} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
                {urlCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-clawdos-text-muted" />}
              </button>
              {navigator?.share && (
                <button onClick={() => navigator.share({ url: data?.referralUrl || "", title: "Try ClawdOS" })}
                  className="p-2 rounded-lg hover:bg-white/5 transition-colors">
                  <Share2 className="w-4 h-4 text-clawdos-text-muted" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Users, label: "Invited", value: String(data?.stats.total || 0) },
            { icon: DollarSign, label: "Converted", value: String(data?.stats.converted || 0) },
            { icon: Gift, label: "Earned", value: `$${data?.stats.totalRewardEarned || "0.00"}` },
          ].map(c => (
            <div key={c.label} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
              <c.icon className="w-4 h-4 text-clawdos-text-muted mx-auto mb-2 opacity-50" />
              <div className="text-display-sm text-clawdos-text-primary font-bold">{c.value}</div>
              <div className="text-micro text-clawdos-text-muted mt-0.5">{c.label}</div>
            </div>
          ))}
        </div>

        {/* Referral log */}
        {(data?.referrals?.length || 0) > 0 && (
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.04]">
              <h3 className="text-body font-semibold text-clawdos-text-primary">Your referrals</h3>
            </div>
            <div className="divide-y divide-white/[0.04]">
              {data!.referrals.map((r) => (
                <div key={r.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
                    <Users className="w-3.5 h-3.5 text-clawdos-text-muted" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-body-sm text-clawdos-text-primary">{r.refereeName}</p>
                    <p className="text-micro text-clawdos-text-muted">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {Number(r.rewardAmount) > 0 && (
                      <span className="text-xs text-emerald-400 font-medium">+${r.rewardAmount}</span>
                    )}
                    <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-medium ${STATUS_STYLES[r.status] || STATUS_STYLES.pending}`}>
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data?.referrals?.length === 0 && (
          <div className="text-center py-10">
            <Gift className="w-10 h-10 text-clawdos-text-muted mx-auto mb-3 opacity-30" />
            <p className="text-body-sm text-clawdos-text-muted">No referrals yet. Share your link to start earning.</p>
          </div>
        )}
      </div>
    </div>
  );
}
