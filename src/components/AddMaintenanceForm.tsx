import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MOTORCYCLE_MODELS,
  getMaintenanceForTransmission,
  type UserMotorcycle,
  type MaintenanceRecord,
} from "@/lib/moto-data";

interface Props {
  bikes: UserMotorcycle[];
  onAdd: (record: MaintenanceRecord) => void;
  onClose: () => void;
}

export function AddMaintenanceForm({ bikes, onAdd, onClose }: Props) {
  const [selectedBike, setSelectedBike] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [km, setKm] = useState("");
  const [cost, setCost] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const bike = bikes.find((b) => b.id === selectedBike);
  const model = bike ? MOTORCYCLE_MODELS.find((m) => m.id === bike.modelId) : null;
  const types = model ? getMaintenanceForTransmission(model.transmission) : [];

  const handleSubmit = () => {
    if (!selectedBike || !selectedType) return;
    onAdd({
      id: crypto.randomUUID(),
      motorcycleId: selectedBike,
      maintenanceTypeId: selectedType,
      datePerformed: new Date(date).toISOString(),
      kmAtService: parseInt(km, 10) || bike?.currentKm || 0,
      cost: parseFloat(cost) || 0,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15, ease: [0.2, 1, 0.3, 1] }}
      className="status-card rounded-lg p-4 space-y-4"
    >
      <h2 className="text-lg font-bold tracking-tight text-foreground">LOG SERVICE</h2>

      {/* Bike select */}
      <div className="space-y-2">
        <span className="label-caps">Motorcycle</span>
        <div className="grid grid-cols-1 gap-2">
          {bikes.map((b) => {
            const m = MOTORCYCLE_MODELS.find((mod) => mod.id === b.modelId)!;
            return (
              <button
                key={b.id}
                onClick={() => { setSelectedBike(b.id); setSelectedType(null); }}
                className={`flex items-center justify-between rounded-lg border-2 p-3 text-left transition-all duration-150 active:scale-[0.98] ${
                  selectedBike === b.id ? "border-primary bg-primary/10" : "border-foreground/10 bg-secondary"
                }`}
              >
                <span className="font-bold text-foreground">{m.name}</span>
                <span className="font-mono-data text-xs text-muted-foreground">{b.currentKm.toLocaleString()} km</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Service type */}
      <AnimatePresence>
        {types.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-2 overflow-hidden">
            <span className="label-caps">Service Type</span>
            <div className="grid grid-cols-2 gap-2">
              {types.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedType(t.id)}
                  className={`rounded-lg border-2 p-2 text-left transition-all duration-150 active:scale-[0.98] ${
                    selectedType === t.id ? "border-primary bg-primary/10" : "border-foreground/10 bg-secondary"
                  }`}
                >
                  <span className="text-sm">{t.icon}</span>
                  <span className="ml-1 text-xs font-bold text-foreground">{t.name}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Details */}
      <AnimatePresence>
        {selectedType && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-3 overflow-hidden">
            <div>
              <span className="label-caps">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border-2 border-foreground/10 bg-background p-3 font-mono-data text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <span className="label-caps">KM at Service</span>
              <input
                type="number"
                value={km}
                onChange={(e) => setKm(e.target.value)}
                placeholder={String(bike?.currentKm || 0)}
                className="w-full rounded-lg border-2 border-foreground/10 bg-background p-3 font-mono-data text-xl tracking-tighter text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <span className="label-caps">Cost</span>
              <input
                type="number"
                step="0.01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border-2 border-foreground/10 bg-background p-3 font-mono-data text-xl tracking-tighter text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2">
        <button onClick={onClose} className="flex-1 rounded-lg border-2 border-foreground/10 bg-secondary py-3 text-sm font-bold uppercase tracking-widest text-muted-foreground transition-all duration-150 active:scale-95">
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={!selectedBike || !selectedType}
          className="flex-1 rounded-lg border-2 border-primary bg-primary py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-all duration-150 active:scale-95 disabled:opacity-30"
        >
          Save
        </button>
      </div>
    </motion.div>
  );
}
