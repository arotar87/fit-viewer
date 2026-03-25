import type { RideRecord, RideSummaryData } from '../types';

export function calculateNormalizedPower(records: RideRecord[]): number {
  const powers = records.map(r => r.power ?? 0);
  if (powers.length < 30) return Math.round(powers.reduce((a, b) => a + b, 0) / (powers.length || 1));

  const rollingAvg: number[] = [];
  for (let i = 29; i < powers.length; i++) {
    let sum = 0;
    for (let j = i - 29; j <= i; j++) sum += powers[j];
    rollingAvg.push(sum / 30);
  }

  const fourthPowers = rollingAvg.map(v => Math.pow(v, 4));
  const mean = fourthPowers.reduce((a, b) => a + b, 0) / fourthPowers.length;
  return Math.round(Math.pow(mean, 0.25));
}

export function calculateSmoothedPower(records: RideRecord[], windowSize = 5): (number | null)[] {
  const half = Math.floor(windowSize / 2);
  return records.map((_, i) => {
    const start = Math.max(0, i - half);
    const end = Math.min(records.length - 1, i + half);
    const values: number[] = [];
    for (let j = start; j <= end; j++) {
      const v = records[j].power;
      if (v !== null) values.push(v);
    }
    if (values.length === 0) return null;
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  });
}

export function calculateRideSummary(records: RideRecord[], ftp: number): RideSummaryData {
  const duration = records.length;
  const powers = records.map(r => r.power).filter((v): v is number => v !== null);
  const hrs = records.map(r => r.heartRate).filter((v): v is number => v !== null);
  const cadences = records.map(r => r.cadence).filter((v): v is number => v !== null && v > 0);
  const speeds = records.map(r => r.speed).filter((v): v is number => v !== null && v > 0);

  const movingTime = records.filter(r => (r.speed ?? 0) > 0 || (r.power ?? 0) > 0).length;
  const distance = records[records.length - 1]?.distance ?? 0;
  const avgPower = powers.length > 0 ? Math.round(powers.reduce((a, b) => a + b, 0) / powers.length) : 0;
  const normalizedPower = calculateNormalizedPower(records);
  const maxPower = powers.length > 0 ? Math.max(...powers) : 0;
  const avgHR = hrs.length > 0 ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : 0;
  const maxHR = hrs.length > 0 ? Math.max(...hrs) : 0;
  const avgCadence = cadences.length > 0 ? Math.round(cadences.reduce((a, b) => a + b, 0) / cadences.length) : 0;
  const avgSpeed = speeds.length > 0 ? parseFloat((speeds.reduce((a, b) => a + b, 0) / speeds.length).toFixed(1)) : 0;
  const intensityFactor = ftp > 0 ? parseFloat((normalizedPower / ftp).toFixed(2)) : 0;
  const tss = ftp > 0 ? Math.round((duration * normalizedPower * intensityFactor) / (ftp * 3600) * 100) : 0;

  return { duration, movingTime, distance: parseFloat(distance.toFixed(2)), avgPower, normalizedPower, maxPower, avgHR, maxHR, avgCadence, avgSpeed, tss, intensityFactor };
}
