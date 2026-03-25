import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { RideRecord, Zone } from '../types';
import { calculateTimeInZones, getDominantZone } from '../utils/zones';
import { formatTime } from '../utils/formatting';

interface Props {
  records: RideRecord[];
  powerZones: Zone[];
  hrZones: Zone[];
}

export default function ZoneDistribution({ records, powerZones, hrZones }: Props) {
  const powerZoneTimes = useMemo(() => calculateTimeInZones(records, powerZones, 'power'), [records, powerZones]);
  const hrZoneTimes = useMemo(() => calculateTimeInZones(records, hrZones, 'heartRate'), [records, hrZones]);

  const maxSeconds = useMemo(() => {
    const allSeconds = [...powerZoneTimes, ...hrZoneTimes].map(z => z.seconds);
    return Math.max(...allSeconds, 1);
  }, [powerZoneTimes, hrZoneTimes]);

  const dominantPower = getDominantZone(powerZoneTimes);
  const dominantHR = getDominantZone(hrZoneTimes);

  const allZoneIds = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6'];

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-5">Time in Zone</h2>

      {/* Paired horizontal bars */}
      <div className="space-y-3 mb-8">
        {allZoneIds.map(zoneId => {
          const pzt = powerZoneTimes.find(z => z.zone.id === zoneId);
          const hzt = hrZoneTimes.find(z => z.zone.id === zoneId);
          if (!pzt && !hzt) return null;

          const zone = pzt?.zone ?? hzt?.zone;
          if (!zone) return null;

          const powerPct = pzt ? (pzt.seconds / maxSeconds) * 100 : 0;
          const hrPct = hzt ? (hzt.seconds / maxSeconds) * 100 : 0;

          return (
            <div key={zoneId} className="rounded-lg p-3" style={{ backgroundColor: zone.bgColor }}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-bold w-6" style={{ color: zone.color }}>{zone.id}</span>
                <span className="text-xs text-gray-400 w-28">{zone.name}</span>
              </div>
              <div className="space-y-1.5">
                {/* Power bar */}
                {pzt && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-blue-400 w-8">PWR</span>
                    <div className="flex-1 bg-gray-700 rounded-full h-5 relative overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${powerPct}%`, backgroundColor: '#3b82f6' }}
                      />
                    </div>
                    <span className="text-xs text-gray-300 w-16 text-right">{formatTime(pzt.seconds)}</span>
                    <span className="text-xs text-gray-500 w-10 text-right">{pzt.percentage.toFixed(1)}%</span>
                  </div>
                )}
                {/* HR bar */}
                {hzt && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-400 w-8">HR</span>
                    <div className="flex-1 bg-gray-700 rounded-full h-5 relative overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${hrPct}%`, backgroundColor: '#ef4444' }}
                      />
                    </div>
                    <span className="text-xs text-gray-300 w-16 text-right">{formatTime(hzt.seconds)}</span>
                    <span className="text-xs text-gray-500 w-10 text-right">{hzt.percentage.toFixed(1)}%</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary badges */}
      <div className="flex gap-4 mb-8 flex-wrap">
        {dominantPower && (
          <div className="flex items-center gap-2 bg-blue-900/30 border border-blue-800/50 rounded-lg px-3 py-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
            <span className="text-xs text-gray-300">
              Power dominant zone: <span className="font-bold text-blue-300">{dominantPower.zone.id} – {dominantPower.zone.name}</span>
              <span className="text-gray-400 ml-1">({dominantPower.percentage.toFixed(1)}%)</span>
            </span>
          </div>
        )}
        {dominantHR && (
          <div className="flex items-center gap-2 bg-red-900/30 border border-red-800/50 rounded-lg px-3 py-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="text-xs text-gray-300">
              HR dominant zone: <span className="font-bold text-red-300">{dominantHR.zone.id} – {dominantHR.zone.name}</span>
              <span className="text-gray-400 ml-1">({dominantHR.percentage.toFixed(1)}%)</span>
            </span>
          </div>
        )}
        {dominantPower && dominantHR && dominantPower.zone.id !== dominantHR.zone.id && (
          <div className="flex items-center gap-2 bg-yellow-900/30 border border-yellow-700/50 rounded-lg px-3 py-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <span className="text-xs text-yellow-300">Power/HR zone divergence detected</span>
          </div>
        )}
      </div>

      {/* Donut charts */}
      <div className="grid grid-cols-2 gap-6">
        <DonutChart title="Power Zone Distribution" data={powerZoneTimes.filter(z => z.seconds > 0)} />
        <DonutChart title="HR Zone Distribution" data={hrZoneTimes.filter(z => z.seconds > 0)} />
      </div>
    </div>
  );
}

function DonutChart({ title, data }: { title: string; data: { zone: Zone; seconds: number; percentage: number }[] }) {
  const pieData = data.map(d => ({ name: `${d.zone.id} ${d.zone.name}`, value: d.seconds, color: d.zone.color, pct: d.percentage }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0];
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs">
        <p style={{ color: d.payload.color }}>{d.name}</p>
        <p className="text-white">{formatTime(d.value)} ({d.payload.pct.toFixed(1)}%)</p>
      </div>
    );
  };

  return (
    <div>
      <p className="text-xs font-medium text-gray-400 mb-3 text-center">{title}</p>
      {data.length > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={2}>
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-2 mt-2">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-xs text-gray-400">{d.name.split(' ')[0]}: {d.pct.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="h-48 flex items-center justify-center text-gray-600 text-sm">No data</div>
      )}
    </div>
  );
}
