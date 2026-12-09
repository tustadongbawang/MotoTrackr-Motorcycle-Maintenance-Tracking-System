import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createMotoChat } from "@/lib/ai";
import {
  MOTORCYCLE_MODELS,
  MAINTENANCE_TYPES,
  type UserMotorcycle,
  type MaintenanceRecord,
} from "@/lib/moto-data";

interface Message {
  role: "user" | "model";
  text: string;
}

interface Props {
  bikes: UserMotorcycle[];
  records: MaintenanceRecord[];
}

export function AIChatWidget({ bikes, records }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Hey rider! 🏍️ I'm MotoBot, your AI mechanic. Ask me anything about your bike's maintenance, oil intervals, troubleshooting, or repairs!",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bikesSummary = bikes
      .map((b) => {
        const model = MOTORCYCLE_MODELS.find((m) => m.id === b.modelId);
        return `- ${model?.name ?? b.modelId} (${model?.transmission ?? "?"}), odometer: ${b.currentKm} km`;
      })
      .join("\n");

    const recordsSummary =
      records.length === 0
        ? "No maintenance records yet."
        : [...records]
            .sort(
              (a, b) =>
                new Date(b.datePerformed).getTime() - new Date(a.datePerformed).getTime()
            )
            .map((r) => {
              const bike = bikes.find((b) => b.id === r.motorcycleId);
              const model = MOTORCYCLE_MODELS.find((m) => m.id === bike?.modelId);
              const type = MAINTENANCE_TYPES.find((t) => t.id === r.maintenanceTypeId);
              return `- ${model?.name ?? "Unknown bike"}: ${type?.name ?? r.maintenanceTypeId} on ${new Date(r.datePerformed).toLocaleDateString()} at ${r.kmAtService} km, cost ${r.cost}`;
            })
            .join("\n");

    const context =
      bikes.length === 0
        ? "No motorcycles registered yet."
        : `Today's date: ${new Date().toLocaleDateString()}

User's Motorcycles:
${bikesSummary}

Maintenance Records (newest first):
${recordsSummary}

Maintenance Types and intervals:
${MAINTENANCE_TYPES.map((m) => `- ${m.name} (every ${m.intervalKm} km or ${m.intervalDays} days)`).join("\n")}`;

    chatRef.current = createMotoChat(context);
  }, [bikes, records]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        setMessages((prev) => [
          ...prev,
          {
            role: "model",
            text: "⚠️ VITE_GEMINI_API_KEY is missing in your .env file! Add `VITE_GEMINI_API_KEY=your_key` to `.env` and restart.",
          },
        ]);
        setLoading(false);
        return;
      }

      const response = await chatRef.current.sendMessage({ message: userMsg });
      const replyText = response.text || "I didn't quite catch that. Could you rephrase?";
      setMessages((prev) => [...prev, { role: "model", text: replyText }]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `❌ Error communicating with Gemini API: ${err?.message || "Unknown error"}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-20 right-4 z-30">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-3 rounded-full shadow-lg hover:opacity-90 active:scale-95 transition-all font-bold text-xs uppercase tracking-wider border-2 border-foreground/10"
        >
          <span className="text-lg">🤖</span>
          <span>{isOpen ? "Close AI" : "AI Mechanic"}</span>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-36 right-4 left-4 max-w-sm ml-auto z-40 bg-card border-2 border-foreground/10 rounded-xl shadow-2xl flex flex-col h-[420px] overflow-hidden"
          >
            <div className="bg-primary/10 border-b border-foreground/5 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">🤖</span>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">
                    MotoBot AI
                  </h3>
                  <p className="text-[10px] text-muted-foreground">
                    Gemini • Context aware
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-background/50 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground font-medium"
                        : "bg-muted text-foreground border border-foreground/5"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-muted text-muted-foreground rounded-lg px-3 py-2 text-xs animate-pulse">
                    MotoBot is thinking... 💭
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="border-t border-foreground/5 p-2 bg-background flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about oil change, chain lube..."
                className="flex-1 bg-muted border border-foreground/10 rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-primary text-primary-foreground px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
