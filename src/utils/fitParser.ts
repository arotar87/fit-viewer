import FitParser from 'fit-file-parser';
import type { RideRecord } from '../types';

export function parseFitFile(buffer: ArrayBuffer): Promise<RideRecord[]> {
  return new Promise((resolve, reject) => {
    const parser = new FitParser({
      force: true,
      speedUnit: 'km/h',
      lengthUnit: 'km',
      mode: 'list',
    });

    parser.parse(buffer, (error, data) => {
      if (error) {
        reject(new Error(`FIT parse error: ${error.message}`));
        return;
      }

      const records = data.records ?? [];
      if (records.length === 0) {
        reject(new Error('No data records found in FIT file'));
        return;
      }

      const startTime = records[0].timestamp?.getTime() ?? 0;

      const rideRecords: RideRecord[] = records.map((r, i) => ({
        timestamp: r.timestamp ? Math.round((r.timestamp.getTime() - startTime) / 1000) : i,
        power: typeof r.power === 'number' ? r.power : null,
        heartRate: typeof r.heart_rate === 'number' ? r.heart_rate : null,
        cadence: typeof r.cadence === 'number' ? r.cadence : null,
        speed: typeof r.speed === 'number' ? r.speed : null,
        distance: typeof r.distance === 'number' ? r.distance : null,
      }));

      resolve(rideRecords);
    });
  });
}
