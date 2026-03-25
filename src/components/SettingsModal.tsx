import { useState } from 'react';
import type { Settings } from '../types';

interface Props {
  settings: Settings;
  onSave: (s: Settings) => void;
  onClose: () => void;
}

export default function SettingsModal({ settings, onSave, onClose }: Props) {
  const [ftp, setFtp] = useState(String(settings.ftp));
  const [hrmax, setHrmax] = useState(String(settings.hrmax));

  const handleSave = () => {
    const newFtp = parseInt(ftp);
    const newHrmax = parseInt(hrmax);
    if (!isNaN(newFtp) && newFtp > 0 && !isNaN(newHrmax) && newHrmax > 0) {
      onSave({ ftp: newFtp, hrmax: newHrmax });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Training Settings</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">FTP (Functional Threshold Power)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={ftp}
                onChange={e => setFtp(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                min="50" max="600"
              />
              <span className="text-gray-400 text-sm">W</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Max Heart Rate (HRmax)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={hrmax}
                onChange={e => setHrmax(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                min="100" max="250"
              />
              <span className="text-gray-400 text-sm">bpm</span>
            </div>
          </div>

          <div className="bg-gray-700/50 rounded-lg p-3 text-xs text-gray-400 space-y-1">
            <p>Zones update immediately across all charts and metrics.</p>
            <p>Settings are saved in your browser.</p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors text-sm font-medium">
            Save & Apply
          </button>
        </div>
      </div>
    </div>
  );
}
