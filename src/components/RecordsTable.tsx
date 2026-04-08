import { useMemo } from "react";
import { MOTORCYCLE_MODELS, MAINTENANCE_TYPES } from "@/lib/moto-data";
import { StatusPill } from "./StatusPill";
import { computeStatus, type UserMotorcycle, type MaintenanceRecord } from "@/lib/moto-data";

interface Props {
  bikes: UserMotorcycle[];
  records: MaintenanceRecord[];
}

export function RecordsTable({ bikes, records }: Props) {
  const enriched = useMemo(() => {
    return records
      .sort((a, b) => new Date(b.datePerformed).getTime() - new Date(a.datePerformed).getTime())
      .map((r) => {
        const bike = bikes.find((b) => b.id === r.motorcycleId);
        const model = bike ? MOTORCYCLE_MODELS.find((m) => m.id === bike.modelId) : null;
        const mt = MAINTENANCE_TYPES.find((m) => m.id === r.maintenanceTypeId);
        const status = bike && mt ? computeStatus(bike.currentKm, r, mt) : null;
        return { record: r, bike, model, mt, status };
      });
  }, [bikes, records]);

  if (enriched.length === 0) {
    return (
      <div className="status-card rounded-lg p-8 text-center">
        <p className="text-muted-foreground text-sm">No records yet. Log a service to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {enriched.map(({ record, model, mt, status }) => (
        <div
          key={record.id}
          className="status-card rounded-lg p-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">{mt?.icon ?? "🔧"}</span>
            <div>
              <div className="text-xs font-bold text-foreground">
                {model?.name.toUpperCase() ?? "UNKNOWN"}
              </div>
              <div className="text-[10px] text-muted-foreground">
                {mt?.name ?? record.maintenanceTypeId}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-right">
            <div>
              <div className="font-mono-data text-xs text-foreground">
                {record.kmAtService.toLocaleString()} km
              </div>
              <div className="font-mono-data text-[10px] text-muted-foreground">
                {new Date(record.datePerformed).toLocaleDateString()}
              </div>
              {record.cost > 0 && (
                <div className="font-mono-data text-[10px] text-primary">
                  ${record.cost.toFixed(2)}
                </div>
              )}
            </div>
            {status && <StatusPill status={status.status} />}
          </div>
        </div>
      ))}
    </div>
  );
}
