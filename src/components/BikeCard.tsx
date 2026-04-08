import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  MOTORCYCLE_MODELS,
  MAINTENANCE_TYPES,
  getMaintenanceForTransmission,
  computeStatus,
  type UserMotorcycle,
  type MaintenanceRecord,
} from "@/lib/moto-data";
import { StatusPill } from "./StatusPill";
import { MaintenanceGauge } from "./MaintenanceGauge";
import { OdometerInput } from "./OdometerInput";

interface Props {
  bike: UserMotorcycle;
  records: MaintenanceRecord[];
  onUpdateKm: (km: number) => void;
  onMarkServiced: (maintenanceTypeId: string) => void;
  onRemove: () => void;
}

export function BikeCard({ bike, records, onUpdateKm, onMarkServiced, onRemove }: Props) {
  const [editingKm, setEditingKm] = useState(false);
  const model = MOTORCYCLE_MODELS.find((m) => m.id === bike.modelId)!;
  const maintenanceTypes = getMaintenanceForTransmission(model.transmission);

  const statuses = useMemo(() => {
    return maintenanceTypes.map((mt) => {
      const lastRecord = records
        .filter((r) => r.motorcycleId === bike.id && r.maintenanceTypeId === mt.id)
        .sort((a, b) => new Date(b.datePerformed).getTime() - new Date(a.datePerformed).getTime())[0] ?? null;
      return { type: mt, info: computeStatus(bike.currentKm, lastRecord, mt), lastRecord };
    });
  }, [bike, records, maintenanceTypes]);

  const worstStatus = statuses.some((s) => s.info.status === "alert")
    ? "alert"
    : statuses.some((s) => s.info.status === "warning")
    ? "warning"
    : "good";

  const borderColor =
    worstStatus === "alert"
      ? "border-status-alert/50"
      : worstStatus === "warning"
      ? "border-status-warning/50"
      : "border-foreground/10";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: [0.2, 1, 0.3, 1] }}
      className={`status-card rounded-lg p-4 space-y-4 border-2 ${borderColor}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            {model.name.toUpperCase()}
          </h2>
          <span className="rounded-sm border border-foreground/20 bg-secondary px-1.5 py-0.5 text-[10px] font-bold tracking-widest text-muted-foreground">
            {model.transmission}
          </span>
        </div>
        <StatusPill status={worstStatus} />
      </div>

      {/* Odometer */}
      {editingKm ? (
        <OdometerInput
          initialValue={bike.currentKm}
          onSubmit={(km) => {
            onUpdateKm(km);
            setEditingKm(false);
          }}
          onCancel={() => setEditingKm(false)}
        />
      ) : (
        <button
          onClick={() => setEditingKm(true)}
          className="w-full rounded-lg border-2 border-foreground/10 bg-background p-3 text-center transition-all duration-150 ease-mechanical hover:border-primary/50 active:scale-[0.98]"
        >
          <span className="label-caps block mb-0.5">Odometer</span>
          <span className="font-mono-data text-3xl tracking-tighter text-foreground">
            {bike.currentKm.toLocaleString()} <span className="text-sm text-muted-foreground">km</span>
          </span>
        </button>
      )}

      {/* Maintenance Gauges */}
      <div className="space-y-3">
        {statuses.map(({ type, info }) => (
          <div key={type.id}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm">{type.icon}</span>
              <span className="text-xs font-bold text-foreground">{type.name}</span>
              <StatusPill status={info.status} />
            </div>
            <MaintenanceGauge
              label="KM"
              value={info.kmSince}
              max={info.intervalKm}
              unit="km"
              status={info.status}
            />
            <div className="mt-1">
              <MaintenanceGauge
                label="DAYS"
                value={info.daysSince}
                max={info.intervalDays}
                unit="days"
                status={info.status}
              />
            </div>
            {info.status === "alert" && (
              <button
                onClick={() => onMarkServiced(type.id)}
                className="mt-2 w-full rounded-lg border-2 border-status-alert/30 bg-status-alert/10 py-2 text-xs font-bold uppercase tracking-widest text-status-alert transition-all duration-150 active:scale-95"
              >
                Mark as Serviced
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Remove */}
      <button
        onClick={onRemove}
        className="w-full rounded-lg border-2 border-foreground/5 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-all duration-150 hover:border-destructive/30 hover:text-destructive active:scale-95"
      >
        Remove Motorcycle
      </button>
    </motion.div>
  );
}
