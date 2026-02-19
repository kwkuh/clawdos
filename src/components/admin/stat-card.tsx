"use client";

export function StatCard({ label, value, icon: Icon, change, color }: {
  label: string;
  value: string | number;
  icon: any;
  change?: string;
  color?: string;
}) {
  return (
    <div className="admin-stat-card">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: (color || "#0071E3") + "12" }}>
          <Icon className="w-5 h-5" style={{ color: color || "#0071E3" }} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {change && <div className="stat-change" style={{ color: "var(--admin-green)" }}>{change}</div>}
    </div>
  );
}
