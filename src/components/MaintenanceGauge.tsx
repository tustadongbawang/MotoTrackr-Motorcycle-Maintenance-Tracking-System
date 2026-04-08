import { motion } from "framer-motion";

interface Props {
  label: string;
  value: number;
  max: number;
  unit: string;
  status: "good" | "warning" | "alert";
}

const barColors = {
  good: "bg-status-good",
  warning: "bg-status-warning",
  alert: "bg-status-alert",
};

export function MaintenanceGauge({ label, value, max, unit, status }: Props) {
  const pct = Math.min((value / max) * 100, 100);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="label-caps">{label}</span>
        <span className="font-mono-data text-xs text-secondary-foreground">
          {value.toLocaleString()} / {max.toLocaleString()} {unit}
        </span>
      </div>
      <div className="h-2 w-full rounded-sm bg-secondary overflow-hidden">
        <motion.div
          className={`h-full rounded-sm ${barColors[status]}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      </div>
    </div>
  );
}
