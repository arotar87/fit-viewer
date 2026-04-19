export interface RideRecord {
  timestamp: number; // seconds from start
  power: number | null;
  heartRate: number | null;
  cadence: number | null;
  speed: number | null;
  distance: number | null;
  temperature: number | null;
  elevation: number | null;
}

export interface Zone {
  id: string;
  name: string;
  min: number;
  max: number;
  color: string;
  bgColor: string;
}

export interface Settings {
  ftp: number;
  hrmax: number;
}

export interface ZoneTime {
  zone: Zone;
  seconds: number;
  percentage: number;
}

export interface RideSummaryData {
  duration: number;
  movingTime: number;
  distance: number;
  avgPower: number;
  normalizedPower: number;
  maxPower: number;
  avgHR: number;
  maxHR: number;
  avgCadence: number;
  avgSpeed: number;
  tss: number;
  intensityFactor: number;
}
