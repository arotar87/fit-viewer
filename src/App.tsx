import { useState, useCallback } from 'react';
import FileDropZone from './components/FileDropZone';
import MainChart from './components/MainChart';
import ZoneDistribution from './components/ZoneDistribution';
import RideSummary from './components/RideSummary';
import SettingsModal from './components/SettingsModal';
import { parseFitFile } from './utils/fitParser';
import { calculateRideSummary, calculateSmoothedPower } from './utils/metrics';
import { getPowerZones, getHRZones } from './utils/zones';
import type { RideRecord, Settings, RideSummaryData } from './types';

const DEFAULT_SETTINGS: Settings = { ftp: 168, hrmax: 205 };

function loadSettings(): Settings {
  try {
    const s = localStorage.getItem('fit-viewer-settings');
    if (s) return { ...DEFAULT_SETTINGS, ...JSON.parse(s) };
  } catch {}
  return DEFAULT_SETTINGS;
}

export default function App() {
  const [records, setRecords] = useState<RideRecord[]>([]);
  const [summary, setSummary] = useState<RideSummaryData | null>(null);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = await parseFitFile(buffer);
      setRecords(parsed);
      setFileName(file.name);
      setSummary(calculateRideSummary(parsed, settings.ftp));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse FIT file');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [settings.ftp]);

  const handleSettingsChange = useCallback((newSettings: Settings) => {
    setSettings(newSettings);
    localStorage.setItem('fit-viewer-settings', JSON.stringify(newSettings));
    if (records.length > 0) {
      setSummary(calculateRideSummary(records, newSettings.ftp));
    }
  }, [records]);

  const powerZones = getPowerZones(settings.ftp);
  const hrZones = getHRZones(settings.hrmax);
  const smoothedPower = calculateSmoothedPower(records);
  const hasData = records.length > 0;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          <h1 className="text-base font-bold text-white">FIT Viewer</h1>
          {fileName && <span className="text-sm text-gray-500 hidden sm:block">{fileName}</span>}
        </div>
        <div className="flex items-center gap-2">
          {hasData && <FileDropZone onFile={handleFile} compact />}
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
            title="Settings (FTP / HRmax)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
          <span className="text-xs text-gray-600 hidden lg:block">FTP: {settings.ftp}W · HRmax: {settings.hrmax}bpm</span>
        </div>
      </header>

      <main className="p-6 space-y-5 max-w-screen-2xl mx-auto">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center" style={{ minHeight: 'calc(100vh - 72px)' }}>
            <FileDropZone onFile={handleFile} loading={loading} />
            {error && (
              <p className="mt-4 text-red-400 bg-red-900/20 border border-red-800/50 px-4 py-2 rounded-lg text-sm">{error}</p>
            )}
            <p className="mt-6 text-xs text-gray-600">Supports Garmin/ANT+ .fit files from indoor trainers (MyWhoosh, Zwift, etc.)</p>
          </div>
        ) : (
          <>
            {error && (
              <p className="text-red-400 bg-red-900/20 border border-red-800/50 px-4 py-2 rounded-lg text-sm">{error}</p>
            )}
            {summary && <RideSummary summary={summary} settings={settings} />}
            <MainChart records={records} smoothedPower={smoothedPower} powerZones={powerZones} hrZones={hrZones} />
            <ZoneDistribution records={records} powerZones={powerZones} hrZones={hrZones} />
          </>
        )}
      </main>

      {showSettings && (
        <SettingsModal settings={settings} onSave={handleSettingsChange} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
