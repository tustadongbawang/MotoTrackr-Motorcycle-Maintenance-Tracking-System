import { useState, useEffect, useCallback } from "react";
import type { UserMotorcycle, MaintenanceRecord } from "@/lib/moto-data";

const BIKES_KEY = "moto-tracker-bikes";
const RECORDS_KEY = "moto-tracker-records";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function useStore() {
  const [bikes, setBikes] = useState<UserMotorcycle[]>(() => load(BIKES_KEY, []));
  const [records, setRecords] = useState<MaintenanceRecord[]>(() => load(RECORDS_KEY, []));

  useEffect(() => {
    localStorage.setItem(BIKES_KEY, JSON.stringify(bikes));
  }, [bikes]);

  useEffect(() => {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  }, [records]);

  const addBike = useCallback((bike: UserMotorcycle) => {
    setBikes((prev) => [...prev, bike]);
  }, []);

  const removeBike = useCallback((id: string) => {
    setBikes((prev) => prev.filter((b) => b.id !== id));
    setRecords((prev) => prev.filter((r) => r.motorcycleId !== id));
  }, []);

  const updateBikeKm = useCallback((id: string, km: number) => {
    setBikes((prev) =>
      prev.map((b) => (b.id === id ? { ...b, currentKm: km } : b))
    );
  }, []);

  const addRecord = useCallback((record: MaintenanceRecord) => {
    setRecords((prev) => [...prev, record]);
  }, []);

  const markServiced = useCallback(
    (motorcycleId: string, maintenanceTypeId: string, km: number, cost: number) => {
      const record: MaintenanceRecord = {
        id: crypto.randomUUID(),
        motorcycleId,
        maintenanceTypeId,
        datePerformed: new Date().toISOString(),
        kmAtService: km,
        cost,
      };
      setRecords((prev) => [...prev, record]);
    },
    []
  );

  const getLastRecord = useCallback(
    (motorcycleId: string, maintenanceTypeId: string) => {
      return records
        .filter(
          (r) =>
            r.motorcycleId === motorcycleId &&
            r.maintenanceTypeId === maintenanceTypeId
        )
        .sort(
          (a, b) =>
            new Date(b.datePerformed).getTime() -
            new Date(a.datePerformed).getTime()
        )[0] ?? null;
    },
    [records]
  );

  return {
    bikes,
    records,
    addBike,
    removeBike,
    updateBikeKm,
    addRecord,
    markServiced,
    getLastRecord,
  };
}
