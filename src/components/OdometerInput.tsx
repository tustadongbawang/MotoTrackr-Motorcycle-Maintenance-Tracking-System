import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  initialValue: number;
  onSubmit: (value: number) => void;
  onCancel: () => void;
}

export function OdometerInput({ initialValue, onSubmit, onCancel }: Props) {
  const [value, setValue] = useState(String(initialValue));

  const handleKey = (key: string) => {
    if (key === "DEL") {
      setValue((v) => v.slice(0, -1) || "0");
    } else {
      setValue((v) => (v === "0" ? key : v + key));
    }
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "DEL", "0", "OK"];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.15, ease: [0.2, 1, 0.3, 1] }}
        className="space-y-4"
      >
        <div className="rounded-lg border-2 border-foreground/10 bg-background p-4 text-center">
          <span className="label-caps block mb-1">Current KM</span>
          <span className="font-mono-data text-4xl tracking-tighter text-foreground">
            {Number(value).toLocaleString()}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {keys.map((key) => (
            <button
              key={key}
              onClick={() => {
                if (key === "OK") {
                  const num = parseInt(value, 10);
                  if (!isNaN(num) && num >= 0) onSubmit(num);
                } else {
                  handleKey(key);
                }
              }}
              className={`h-14 rounded-lg border-2 text-lg font-bold transition-all duration-150 ease-mechanical active:scale-95 ${
                key === "OK"
                  ? "border-primary bg-primary text-primary-foreground"
                  : key === "DEL"
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : "border-foreground/10 bg-secondary text-foreground"
              }`}
            >
              {key === "DEL" ? "⌫" : key}
            </button>
          ))}
        </div>

        <button
          onClick={onCancel}
          className="w-full rounded-lg border-2 border-foreground/10 bg-secondary py-3 text-sm font-bold uppercase tracking-widest text-muted-foreground transition-all duration-150 active:scale-95"
        >
          Cancel
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
