import { useCallback, useState } from 'react';
import type React from 'react';

interface Props {
  onFile: (file: File) => void;
  compact?: boolean;
  loading?: boolean;
}

export default function FileDropZone({ onFile, compact = false, loading = false }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.fit')) onFile(file);
  }, [onFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = '';
  }, [onFile]);

  if (compact) {
    return (
      <label className="cursor-pointer px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        Load file
        <input type="file" accept=".fit" className="hidden" onChange={handleChange} />
      </label>
    );
  }

  return (
    <label
      onDrop={handleDrop}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      className={`
        cursor-pointer w-full max-w-xl border-2 border-dashed rounded-2xl p-16 text-center transition-all
        ${dragging ? 'border-blue-400 bg-blue-900/20' : 'border-gray-600 hover:border-gray-500 bg-gray-800/50'}
        ${loading ? 'opacity-60 pointer-events-none' : ''}
      `}
    >
      <div className="flex flex-col items-center gap-4">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        {loading ? (
          <p className="text-lg text-gray-300">Parsing FIT file...</p>
        ) : (
          <>
            <p className="text-lg font-medium text-gray-200">Drop a .fit file here</p>
            <p className="text-sm text-gray-500">or click to browse</p>
          </>
        )}
      </div>
      <input type="file" accept=".fit" className="hidden" onChange={handleChange} disabled={loading} />
    </label>
  );
}
