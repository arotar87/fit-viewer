import { useState, useMemo, useCallback } from 'react';
import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceArea, ResponsiveContainer, Brush,
} from 'recharts';
import type { RideRecord, Zone } from '../types';
import { formatTime } from '../utils/formatting';

interface Props {
  records: RideRecord[];
  smoothedPower: (number | null)[];
  powerZones: Zone[];
  hrZones: Zone[];
}

interface ChartPoint {
  t: number;
  d: number | null; // distance in km
  power: number | null;
  smoothPower: number | null;
  hr: number | null;
  cadence: number | null;
  speed: number | null;
  temperature: number | null;
  elevation: number | null;
}

const SAMPLE_THRESHOLD = 3000;

function sampleData(data: ChartPoint[], maxPoints: number): ChartPoint[] {
  if (data.length <= maxPoints) return data;
  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, i) => i % step === 0);
}

export default function MainChart({ records, smoothedPower, powerZones, hrZones }: Props) {
  const [showRaw, setShowRaw] = useState(false);
  const [showPower, setShowPower] = useState(true);
  const [showHR, setShowHR] = useState(true);
  const [showCadence, setShowCadence] = useState(true);
  const [showSpeed, setShowSpeed] = useState(false);
  const [showTemperature, setShowTemperature] = useState(false);
  const [showElevation, setShowElevation] = useState(false);
  const [xAxis, setXAxis] = useState<'time' | 'distance'>('time');
  const [zoneOverlay, setZoneOverlay] = useState<'power' | 'hr' | 'none'>('power');
  const [brushRange, setBrushRange] = useState<{ startIndex: number; endIndex: number } | null>(null);

  const allData = useMemo<ChartPoint[]>(() =>
    records.map((r, i) => ({
      t: r.timestamp,
      d: r.distance,
      power: r.power,
      smoothPower: smoothedPower[i],
      hr: r.heartRate,
      cadence: r.cadence,
      speed: r.speed,
      temperature: r.temperature,
      elevation: r.elevation,
    })), [records, smoothedPower]);

  const hasDistance = allData.some(d => d.d !== null);
  const xKey = xAxis === 'distance' && hasDistance ? 'd' : 't';

  const displayData = useMemo(() => {
    if (!brushRange) return sampleData(allData, SAMPLE_THRESHOLD);
    const sliced = allData.slice(brushRange.startIndex, brushRange.endIndex + 1);
    return sampleData(sliced, SAMPLE_THRESHOLD);
  }, [allData, brushRange]);

  const maxPower = useMemo(() => {
    const vals = allData.map(d => d.power ?? d.smoothPower ?? 0);
    return Math.max(...vals, 50);
  }, [allData]);

  const maxHR = useMemo(() => {
    const vals = allData.map(d => d.hr ?? 0);
    return Math.max(...vals, 100);
  }, [allData]);

  const maxSpeed = useMemo(() => {
    const vals = allData.map(d => d.speed ?? 0);
    return Math.max(...vals, 10);
  }, [allData]);

  const { minElevation, maxElevation } = useMemo(() => {
    const vals = allData.map(d => d.elevation).filter((v): v is number => v !== null);
    if (vals.length === 0) return { minElevation: 0, maxElevation: 100 };
    return { minElevation: Math.floor(Math.min(...vals) - 10), maxElevation: Math.ceil(Math.max(...vals) + 10) };
  }, [allData]);

  const { minTemp, maxTemp } = useMemo(() => {
    const vals = allData.map(d => d.temperature).filter((v): v is number => v !== null);
    if (vals.length === 0) return { minTemp: 0, maxTemp: 40 };
    return { minTemp: Math.floor(Math.min(...vals) - 2), maxTemp: Math.ceil(Math.max(...vals) + 2) };
  }, [allData]);

  const duration = records.length > 0 ? records[records.length - 1].timestamp : 0;
  const isLong = duration >= 3600;

  const formatXAxis = useCallback((val: number) =>
    xKey === 'd' ? `${val.toFixed(1)} km` : formatTime(val),
  [xKey]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 text-xs shadow-xl">
        <p className="text-gray-400 mb-2">{xKey === 'd' ? `${Number(label).toFixed(2)} km` : formatTime(label)}</p>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {payload.map((p: any) => (
          <p key={p.dataKey} style={{ color: p.color }} className="mb-0.5">
            {p.name}: <span className="font-bold">{p.value ?? '—'}</span> {p.unit}
          </p>
        ))}
      </div>
    );
  };

  const overlayZones = zoneOverlay === 'power' ? powerZones : zoneOverlay === 'hr' ? hrZones : [];
  const overlayAxisId = zoneOverlay === 'power' ? 'power' : 'hr';
  const overlayMax = zoneOverlay === 'power' ? maxPower + 50 : maxHR + 10;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Activity Chart</h2>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 bg-gray-700/50 rounded-lg p-1">
            {(['time', 'distance'] as const).map(opt => (
              <button
                key={opt}
                onClick={() => setXAxis(opt)}
                disabled={opt === 'distance' && !hasDistance}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${xAxis === opt ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-gray-200'} disabled:opacity-30 disabled:cursor-not-allowed`}
              >
                {opt === 'time' ? 'Time' : 'Distance'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 bg-gray-700/50 rounded-lg p-1">
            {(['none', 'power', 'hr'] as const).map(opt => (
              <button
                key={opt}
                onClick={() => setZoneOverlay(opt)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${zoneOverlay === opt ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
              >
                {opt === 'none' ? 'No bands' : opt === 'power' ? 'Power zones' : 'HR zones'}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
            <input type="checkbox" checked={showRaw} onChange={e => setShowRaw(e.target.checked)} className="rounded" />
            Raw power
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { key: 'power', label: 'Power', color: '#60a5fa', state: showPower, set: setShowPower },
              { key: 'hr', label: 'HR', color: '#f87171', state: showHR, set: setShowHR },
              { key: 'cad', label: 'Cadence', color: '#34d399', state: showCadence, set: setShowCadence },
              { key: 'speed', label: 'Speed', color: '#fbbf24', state: showSpeed, set: setShowSpeed },
              { key: 'temp', label: 'Temp', color: '#f97316', state: showTemperature, set: setShowTemperature },
              { key: 'elev', label: 'Elevation', color: '#a78bfa', state: showElevation, set: setShowElevation },
            ].map(({ key, label, color, state, set }) => (
              <button
                key={key}
                onClick={() => set(!state)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors ${state ? 'bg-gray-700' : 'bg-transparent opacity-40'}`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-gray-300">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={displayData} margin={{ top: 10, right: 60, left: 10, bottom: 30 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

          {/* Zone reference areas */}
          {overlayZones.map(zone => (
            <ReferenceArea
              key={zone.id}
              yAxisId={overlayAxisId}
              y1={zone.min}
              y2={Math.min(zone.max, overlayMax)}
              fill={zone.color}
              fillOpacity={0.12}
              label={{ value: zone.id, position: 'insideRight', fontSize: 10, fill: zone.color }}
            />
          ))}

          <XAxis
            dataKey={xKey}
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={formatXAxis}
            tick={{ fill: '#9ca3af', fontSize: 11 }}
            axisLine={{ stroke: '#4b5563' }}
            tickLine={{ stroke: '#4b5563' }}
            label={{
              value: xKey === 'd' ? 'km' : isLong ? 'h:mm:ss' : 'm:ss',
              position: 'insideBottomRight',
              offset: -5,
              fill: '#6b7280',
              fontSize: 10,
            }}
          />

          <YAxis
            yAxisId="power"
            orientation="left"
            domain={[0, maxPower + 50]}
            tick={{ fill: '#60a5fa', fontSize: 11 }}
            axisLine={{ stroke: '#4b5563' }}
            tickLine={{ stroke: '#4b5563' }}
            label={{ value: 'Power (W)', angle: -90, position: 'insideLeft', fill: '#60a5fa', fontSize: 11 }}
          />

          <YAxis
            yAxisId="hr"
            orientation="right"
            domain={[40, maxHR + 10]}
            tick={{ fill: '#f87171', fontSize: 11 }}
            axisLine={{ stroke: '#4b5563' }}
            tickLine={{ stroke: '#4b5563' }}
            label={{ value: 'HR (bpm) / Cadence (rpm)', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 10, offset: 10 }}
          />

          {showSpeed && (
            <YAxis
              yAxisId="speed"
              orientation="right"
              domain={[0, maxSpeed + 5]}
              hide
              tick={{ fill: '#fbbf24', fontSize: 11 }}
            />
          )}

          {showElevation && (
            <YAxis
              yAxisId="elevation"
              orientation="left"
              domain={[minElevation, maxElevation]}
              hide
              tick={{ fill: '#a78bfa', fontSize: 11 }}
            />
          )}

          {showTemperature && (
            <YAxis
              yAxisId="temperature"
              orientation="right"
              domain={[minTemp, maxTemp]}
              hide
              tick={{ fill: '#f97316', fontSize: 11 }}
            />
          )}

          <Tooltip content={<CustomTooltip />} />

          {showPower && !showRaw && (
            <Area
              yAxisId="power"
              type="monotone"
              dataKey="smoothPower"
              name="Smooth Power"
              unit=" W"
              stroke="#60a5fa"
              fill="#60a5fa"
              fillOpacity={0.15}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          )}

          {showPower && showRaw && (
            <Area
              yAxisId="power"
              type="monotone"
              dataKey="power"
              name="Power"
              unit=" W"
              stroke="#60a5fa"
              fill="#60a5fa"
              fillOpacity={0.1}
              strokeWidth={1}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          )}

          {showHR && (
            <Line
              yAxisId="hr"
              type="monotone"
              dataKey="hr"
              name="Heart Rate"
              unit=" bpm"
              stroke="#f87171"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          )}

          {showCadence && (
            <Line
              yAxisId="hr"
              type="monotone"
              dataKey="cadence"
              name="Cadence"
              unit=" rpm"
              stroke="#34d399"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          )}

          {showElevation && (
            <Area
              yAxisId="elevation"
              type="monotone"
              dataKey="elevation"
              name="Elevation"
              unit=" m"
              stroke="#a78bfa"
              fill="#a78bfa"
              fillOpacity={0.12}
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          )}

          {showSpeed && (
            <Line
              yAxisId="speed"
              type="monotone"
              dataKey="speed"
              name="Speed"
              unit=" km/h"
              stroke="#fbbf24"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          )}

          {showTemperature && (
            <Line
              yAxisId="temperature"
              type="monotone"
              dataKey="temperature"
              name="Temperature"
              unit=" °C"
              stroke="#f97316"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls
            />
          )}

          <Brush
            dataKey="t"
            height={24}
            stroke="#4b5563"
            fill="#1f2937"
            travellerWidth={6}
            tickFormatter={formatXAxis}
            onChange={(range) => {
              if (range && typeof range.startIndex === 'number' && typeof range.endIndex === 'number') {
                setBrushRange({ startIndex: range.startIndex, endIndex: range.endIndex });
              }
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {brushRange && (
        <div className="flex justify-center mt-2">
          <button
            onClick={() => setBrushRange(null)}
            className="text-xs text-gray-400 hover:text-white bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded transition-colors"
          >
            Reset zoom
          </button>
        </div>
      )}
    </div>
  );
}
