import type { MaintenanceStatus } from "@/lib/moto-data";

const config: Record<MaintenanceStatus, { label: string; icon: string; className: string }> = {
  good: { label: "SYSTEM OK", icon: "✓", className: "bg-status-good/20 text-status-good border-status-good/30" },
  warning: { label: "DUE SOON", icon: "~", className: "bg-status-warning/20 text-status-warning border-status-warning/30" },
  alert: { label: "NEEDS SERVICE", icon: "!", className: "bg-status-alert/20 text-status-alert border-status-alert/30" },
};

export function StatusPill({ status }: { status: MaintenanceStatus }) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${c.className}`}>
      [{c.icon}] {c.label}
    </span>
  );
}
