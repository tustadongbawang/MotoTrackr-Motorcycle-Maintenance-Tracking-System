// Types and data for the motorcycle maintenance tracker

export type TransmissionType = "AT" | "MT";

export interface MotorcycleModel {
  id: string;
  name: string;
  transmission: TransmissionType;
}

export const MOTORCYCLE_MODELS: MotorcycleModel[] = [
  { id: "aerox-155", name: "Aerox 155", transmission: "AT" },
  { id: "click-125", name: "Honda Click 125", transmission: "AT" },
  { id: "sniper-155", name: "Sniper 155", transmission: "MT" },
  { id: "raider-r150", name: "Raider R150", transmission: "MT" },
  { id: "tmx-125", name: "Honda TMX 125", transmission: "MT" },
];

export interface MaintenanceType {
  id: string;
  name: string;
  icon: string; // emoji shorthand
  transmissions: TransmissionType[];
  intervalKm: number;
  intervalDays: number;
}

export const MAINTENANCE_TYPES: MaintenanceType[] = [
  { id: "engine-oil", name: "Engine Oil", icon: "💧", transmissions: ["AT", "MT"], intervalKm: 1500, intervalDays: 90 },
  { id: "gear-oil", name: "Gear Oil", icon: "⚙️", transmissions: ["AT"], intervalKm: 5000, intervalDays: 180 },
  { id: "cvt-cleaning", name: "CVT Cleaning", icon: "🔄", transmissions: ["AT"], intervalKm: 10000, intervalDays: 365 },
  { id: "chain-lube", name: "Chain Lubrication", icon: "🔗", transmissions: ["MT"], intervalKm: 500, intervalDays: 14 },
  { id: "chain-adjust", name: "Chain Adjustment", icon: "🔧", transmissions: ["MT"], intervalKm: 1000, intervalDays: 30 },
  { id: "clutch-check", name: "Clutch Check", icon: "🤏", transmissions: ["MT"], intervalKm: 3000, intervalDays: 90 },
  { id: "brake-check", name: "Brake Check", icon: "🛑", transmissions: ["AT", "MT"], intervalKm: 5000, intervalDays: 180 },
  { id: "tire-check", name: "Tire Check", icon: "🛞", transmissions: ["AT", "MT"], intervalKm: 5000, intervalDays: 180 },
];

export function getMaintenanceForTransmission(t: TransmissionType) {
  return MAINTENANCE_TYPES.filter((m) => m.transmissions.includes(t));
}

// User data types

export interface UserMotorcycle {
  id: string;
  modelId: string;
  currentKm: number;
  addedAt: string; // ISO date
}

export interface MaintenanceRecord {
  id: string;
  motorcycleId: string;
  maintenanceTypeId: string;
  datePerformed: string; // ISO date
  kmAtService: number;
  cost: number;
}

export type MaintenanceStatus = "good" | "warning" | "alert";

export interface MaintenanceStatusInfo {
  status: MaintenanceStatus;
  kmProgress: number; // 0-1+
  dayProgress: number; // 0-1+
  kmSince: number;
  daysSince: number;
  intervalKm: number;
  intervalDays: number;
}

export function computeStatus(
  currentKm: number,
  lastRecord: { kmAtService: number; datePerformed: string } | null,
  maintenanceType: MaintenanceType
): MaintenanceStatusInfo {
  const now = new Date();
  const kmAtService = lastRecord?.kmAtService ?? 0;
  const datePerformed = lastRecord?.datePerformed
    ? new Date(lastRecord.datePerformed)
    : new Date();

  const kmSince = currentKm - kmAtService;
  const daysSince = Math.floor(
    (now.getTime() - datePerformed.getTime()) / (1000 * 60 * 60 * 24)
  );

  const kmProgress = kmSince / maintenanceType.intervalKm;
  const dayProgress = daysSince / maintenanceType.intervalDays;

  const maxProgress = Math.max(kmProgress, dayProgress);

  let status: MaintenanceStatus = "good";
  if (maxProgress >= 1) status = "alert";
  else if (maxProgress >= 0.75) status = "warning";

  return {
    status,
    kmProgress,
    dayProgress,
    kmSince,
    daysSince,
    intervalKm: maintenanceType.intervalKm,
    intervalDays: maintenanceType.intervalDays,
  };
}
