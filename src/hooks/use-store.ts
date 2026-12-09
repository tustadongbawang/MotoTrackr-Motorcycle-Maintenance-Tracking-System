import { useState, useEffect, useCallback } from "react";
import type { UserMotorcycle, MaintenanceRecord } from "@/lib/moto-data";
import {
  fetchMotorcycles,
  fetchRecords,
  insertMotorcycle,
  updateMotorcycleKm,
  deleteMotorcycle,
  insertRecord,
  deleteRecordsByBike,
} from "@/lib/api";

export function useStore() {
  const [bikes, setBikes] = useState<UserMotorcycle[]>([]);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);

  useEffect(() => {
    fetchMotorcycles().then(setBikes);
    fetchRecords().then(setRecords);
  }, []);

  const addBike = useCallback(async (bike: UserMotorcycle) => {
    setBikes((prev) => [...prev, bike]);
    await insertMotorcycle(bike);
  }, []);

  const removeBike = useCallback(async (id: string) => {
    setBikes((prev) => prev.filter((b) => b.id !== id));
    setRecords((prev) => prev.filter((r) => r.motorcycleId !== id));
    await deleteMotorcycle(id);
    await deleteRecordsByBike(id);
  }, []);

  const updateBikeKm = useCallback(async (id: string, km: number) => {
    setBikes((prev) => prev.map((b) => (b.id === id ? { ...b, currentKm: km } : b)));
    await updateMotorcycleKm(id, km);
  }, []);

  const addRecord = useCallback(async (record: MaintenanceRecord) => {
    setRecords((prev) => [...prev, record]);
    await insertRecord(record);
  }, []);

  const markServiced = useCallback(
    async (motorcycleId: string, maintenanceTypeId: string, km: number, cost: number) => {
      const record: MaintenanceRecord = {
        id: crypto.randomUUID(),
        motorcycleId,
        maintenanceTypeId,
        datePerformed: new Date().toISOString(),
        kmAtService: km,
        cost,
      };
      setRecords((prev) => [...prev, record]);
      await insertRecord(record);
    },
    []
  );

  const getLastRecord = useCallback(
    (motorcycleId: string, maintenanceTypeId: string) => {
      return (
        records
          .filter((r) => r.motorcycleId === motorcycleId && r.maintenanceTypeId === maintenanceTypeId)
          .sort((a, b) => new Date(b.datePerformed).getTime() - new Date(a.datePerformed).getTime())[0] ?? null
      );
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