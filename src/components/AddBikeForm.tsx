import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MOTORCYCLE_MODELS, type UserMotorcycle } from "@/lib/moto-data";

interface Props {
  onAdd: (bike: UserMotorcycle) => void;
  onClose: () => void;
}

export function AddBikeForm({ onAdd, onClose }: Props) {
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [km, setKm] = useState("");

  const model = MOTORCYCLE_MODELS.find((m) => m.id === selectedModel);

  const handleSubmit = () => {
    if (!selectedModel) return;
    onAdd({
      id: crypto.randomUUID(),
      modelId: selectedModel,
      currentKm: parseInt(km, 10) || 0,
      addedAt: new Date().toISOString(),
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
      <h2 className="text-lg font-bold tracking-tight text-foreground">ADD MOTORCYCLE</h2>

      <div className="space-y-2">
        <span className="label-caps">Select Model</span>
        <div className="grid grid-cols-1 gap-2">
          {MOTORCYCLE_MODELS.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedModel(m.id)}
              className={`flex items-center justify-between rounded-lg border-2 p-3 text-left transition-all duration-150 active:scale-[0.98] ${
                selectedModel === m.id
                  ? "border-primary bg-primary/10"
                  : "border-foreground/10 bg-secondary"
              }`}
            >
              <span className="font-bold text-foreground">{m.name}</span>
              <span className="rounded-sm border border-foreground/20 bg-background px-1.5 py-0.5 text-[10px] font-bold tracking-widest text-muted-foreground">
                {m.transmission}
              </span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {model && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 overflow-hidden"
          >
            <span className="label-caps">Current Mileage (KM)</span>
            <input
              type="number"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border-2 border-foreground/10 bg-background p-3 font-mono-data text-2xl tracking-tighter text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 rounded-lg border-2 border-foreground/10 bg-secondary py-3 text-sm font-bold uppercase tracking-widest text-muted-foreground transition-all duration-150 active:scale-95"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={!selectedModel}
          className="flex-1 rounded-lg border-2 border-primary bg-primary py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-all duration-150 active:scale-95 disabled:opacity-30"
        >
          Add Bike
        </button>
      </div>
    </motion.div>
  );
}
