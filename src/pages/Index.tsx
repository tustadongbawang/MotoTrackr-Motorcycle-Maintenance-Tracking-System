import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useStore } from "@/hooks/use-store";
import { BikeCard } from "@/components/BikeCard";
import { AddBikeForm } from "@/components/AddBikeForm";
import { AddMaintenanceForm } from "@/components/AddMaintenanceForm";
import { RecordsTable } from "@/components/RecordsTable";
import { AIChatWidget } from "@/components/AIChatWidget";

type View = "dashboard" | "add-bike" | "add-maintenance" | "records";

const Index = () => {
  const [view, setView] = useState<View>("dashboard");
  const store = useStore();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b-2 border-foreground/5 bg-background/95 backdrop-blur px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <h1 className="text-sm font-bold uppercase tracking-[0.15em] text-foreground">
            🏍️ Moto Tracker
          </h1>
          {view !== "dashboard" && (
            <button
              onClick={() => setView("dashboard")}
              className="text-[10px] font-bold uppercase tracking-widest text-primary"
            >
              ← Back
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        <AnimatePresence mode="wait">
          {view === "dashboard" && (
            <>
              {store.bikes.length === 0 ? (
                <div className="status-card rounded-lg p-8 text-center space-y-2">
                  <p className="text-2xl">🏍️</p>
                  <p className="text-sm font-bold text-foreground">No motorcycles yet</p>
                  <p className="text-xs text-muted-foreground">Add your first bike to start tracking maintenance</p>
                </div>
              ) : (
                store.bikes.map((bike) => (
                  <BikeCard
                    key={bike.id}
                    bike={bike}
                    records={store.records}
                    onUpdateKm={(km) => store.updateBikeKm(bike.id, km)}
                    onMarkServiced={(typeId) =>
                      store.markServiced(bike.id, typeId, bike.currentKm, 0)
                    }
                    onRemove={() => store.removeBike(bike.id)}
                  />
                ))
              )}
            </>
          )}

          {view === "add-bike" && (
            <AddBikeForm
              onAdd={(bike) => {
                store.addBike(bike);
                setView("dashboard");
              }}
              onClose={() => setView("dashboard")}
            />
          )}

          {view === "add-maintenance" && (
            <AddMaintenanceForm
              bikes={store.bikes}
              onAdd={(record) => {
                store.addRecord(record);
                setView("records");
              }}
              onClose={() => setView("dashboard")}
            />
          )}

          {view === "records" && (
            <RecordsTable bikes={store.bikes} records={store.records} />
          )}
        </AnimatePresence>
      </main>

      {/* AI Chatbot Widget */}
      <AIChatWidget bikes={store.bikes} records={store.records} />

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 border-t-2 border-foreground/5 bg-background/95 backdrop-blur z-20">
        <div className="max-w-lg mx-auto grid grid-cols-3 gap-1 px-2 py-2">
          <NavBtn
            label="Add Bike"
            icon="🏍️"
            active={view === "add-bike"}
            onClick={() => setView("add-bike")}
          />
          <NavBtn
            label="Log Service"
            icon="🔧"
            active={view === "add-maintenance"}
            onClick={() => setView("add-maintenance")}
          />
          <NavBtn
            label="Records"
            icon="📋"
            active={view === "records"}
            onClick={() => setView("records")}
          />
        </div>
      </nav>
    </div>
  );
};

function NavBtn({ label, icon, active, onClick }: { label: string; icon: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 rounded-lg py-2 text-center transition-all duration-150 active:scale-95 ${
        active ? "bg-primary/10 text-primary" : "text-muted-foreground"
      }`}
    >
      <span className="text-lg">{icon}</span>
      <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}

export default Index;
