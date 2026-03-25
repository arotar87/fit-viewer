import type { RideSummaryData, Settings } from '../types';
import { formatDuration } from '../utils/formatting';

interface Props {
  summary: RideSummaryData;
  settings: Settings;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-1">
      <span className="text-xs text-gray-500 uppercase tracking-wider">{label}</span>
      <span className="text-2xl font-bold text-white">{value}</span>
      {sub && <span className="text-xs text-gray-500">{sub}</span>}
    </div>
  );
}

export default function RideSummary({ summary, settings }: Props) {
  const ifColor = summary.intensityFactor > 1.05 ? 'text-orange-400' : summary.intensityFactor > 0.85 ? 'text-yellow-400' : 'text-green-400';

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Ride Summary</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <Stat label="Duration" value={formatDuration(summary.duration)} />
        <Stat label="Moving Time" value={formatDuration(summary.movingTime)} />
        <Stat label="Distance" value={`${summary.distance} km`} />
        <Stat label="Avg Power" value={`${summary.avgPower} W`} sub={`Max: ${summary.maxPower} W`} />
        <Stat label="NP" value={`${summary.normalizedPower} W`} sub={`FTP: ${settings.ftp} W`} />
        <Stat label="Avg HR" value={`${summary.avgHR} bpm`} sub={`Max: ${summary.maxHR} bpm`} />
        <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs text-gray-500 uppercase tracking-wider">IF</span>
          <span className={`text-2xl font-bold ${ifColor}`}>{summary.intensityFactor.toFixed(2)}</span>
          <span className="text-xs text-gray-500">Intensity Factor</span>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 flex flex-col gap-1">
          <span className="text-xs text-gray-500 uppercase tracking-wider">TSS</span>
          <span className="text-2xl font-bold text-white">{summary.tss}</span>
          <span className="text-xs text-gray-500">Training Stress</span>
        </div>
      </div>
    </div>
  );
}
