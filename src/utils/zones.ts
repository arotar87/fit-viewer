import type { Zone, RideRecord, ZoneTime } from '../types';

export function getPowerZones(ftp: number): Zone[] {
  return [
    { id: 'Z1', name: 'Active Recovery', min: 0, max: Math.round(ftp * 0.55), color: '#9ca3af', bgColor: 'rgba(156,163,175,0.08)' },
    { id: 'Z2', name: 'Endurance', min: Math.round(ftp * 0.55) + 1, max: Math.round(ftp * 0.75), color: '#3b82f6', bgColor: 'rgba(59,130,246,0.08)' },
    { id: 'Z3', name: 'Tempo', min: Math.round(ftp * 0.75) + 1, max: Math.round(ftp * 0.90), color: '#22c55e', bgColor: 'rgba(34,197,94,0.08)' },
    { id: 'Z4', name: 'Threshold', min: Math.round(ftp * 0.90) + 1, max: Math.round(ftp * 1.05), color: '#eab308', bgColor: 'rgba(234,179,8,0.08)' },
    { id: 'Z5', name: 'VO2max', min: Math.round(ftp * 1.05) + 1, max: Math.round(ftp * 1.20), color: '#f97316', bgColor: 'rgba(249,115,22,0.08)' },
    { id: 'Z6', name: 'Anaerobic', min: Math.round(ftp * 1.20) + 1, max: 9999, color: '#ef4444', bgColor: 'rgba(239,68,68,0.08)' },
  ];
}

export function getHRZones(hrmax: number): Zone[] {
  return [
    { id: 'Z1', name: 'Active Recovery', min: Math.round(hrmax * 0.50), max: Math.round(hrmax * 0.60), color: '#9ca3af', bgColor: 'rgba(156,163,175,0.08)' },
    { id: 'Z2', name: 'Endurance', min: Math.round(hrmax * 0.60) + 1, max: Math.round(hrmax * 0.70), color: '#3b82f6', bgColor: 'rgba(59,130,246,0.08)' },
    { id: 'Z3', name: 'Tempo', min: Math.round(hrmax * 0.70) + 1, max: Math.round(hrmax * 0.80), color: '#22c55e', bgColor: 'rgba(34,197,94,0.08)' },
    { id: 'Z4', name: 'Threshold', min: Math.round(hrmax * 0.80) + 1, max: Math.round(hrmax * 0.90), color: '#eab308', bgColor: 'rgba(234,179,8,0.08)' },
    { id: 'Z5', name: 'VO2max', min: Math.round(hrmax * 0.90) + 1, max: hrmax, color: '#f97316', bgColor: 'rgba(249,115,22,0.08)' },
  ];
}

export function getZoneForValue(value: number, zones: Zone[]): Zone | null {
  for (const zone of zones) {
    if (value >= zone.min && value <= zone.max) return zone;
  }
  return null;
}

export function calculateTimeInZones(records: RideRecord[], zones: Zone[], metric: 'power' | 'heartRate'): ZoneTime[] {
  const validRecords = records.filter(r => r[metric] !== null);
  const total = validRecords.length;
  const zoneTimes: ZoneTime[] = zones.map(zone => ({ zone, seconds: 0, percentage: 0 }));

  for (const record of validRecords) {
    const value = record[metric] as number;
    for (const zt of zoneTimes) {
      if (value >= zt.zone.min && value <= zt.zone.max) {
        zt.seconds++;
        break;
      }
    }
  }

  for (const zt of zoneTimes) {
    zt.percentage = total > 0 ? (zt.seconds / total) * 100 : 0;
  }

  return zoneTimes;
}

export function getDominantZone(zoneTimes: ZoneTime[]): ZoneTime | null {
  if (zoneTimes.length === 0) return null;
  return zoneTimes.reduce((max, zt) => zt.seconds > max.seconds ? zt : max);
}
