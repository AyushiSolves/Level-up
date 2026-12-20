import React, { useRef, useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Download, Upload, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

export const BackupRestoreCard = () => {
  const { exportProgress, importProgress } = useGameState();
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState(null);

  const handleExport = () => {
    const result = exportProgress();
    if (result?.ok) {
      setStatus({
        type: 'success',
        message: `Downloaded ${result.filename}`
      });
    }
  };

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = importProgress(text);
      if (result.ok) {
        setStatus({
          type: 'success',
          message: `Restored backup from "${file.name}".`
        });
      } else {
        setStatus({
          type: 'error',
          message: result.error || 'Could not import backup file.'
        });
      }
    } catch {
      setStatus({
        type: 'error',
        message: `Could not read "${file.name}".`
      });
    }
  };

  return (
    <div className="cyber-card rounded-2xl p-6 border border-slate-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-heading font-bold text-base text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            DATA BACKUP &amp; RESTORE (JSON)
          </h3>
          <p className="text-xs text-slate-400 font-sans">
            Save a local <code className="text-cyan-300">.json</code> snapshot of your XP, skills, tasks, attributes, and gear, or restore a previous <code className="text-cyan-300">version 1</code> backup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/40 hover:bg-cyan-500/25 text-cyan-300 text-xs font-cyber font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup (.json)</span>
          </button>

          <button
            type="button"
            onClick={handlePickFile}
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-purple-400 text-slate-200 hover:text-purple-300 text-xs font-cyber font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Backup (.json)</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {status && (
        <div
          className={`rounded-xl px-3.5 py-2.5 border text-xs font-sans flex items-center gap-2 ${
            status.type === 'error'
              ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
              : 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
          }`}
        >
          {status.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}
    </div>
  );
};
