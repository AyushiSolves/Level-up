import React, { useState, useEffect } from 'react';
import { useGameState } from '../context/GameStateContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, RotateCcw } from 'lucide-react';

const ToastItem = ({ toast, spendableXP, undoQuestCompletion }) => {
  const [expired, setExpired] = useState(
    Boolean(toast.expiresAt && Date.now() > toast.expiresAt)
  );

  useEffect(() => {
    if (!toast.expiresAt) return;
    const remaining = toast.expiresAt - Date.now();
    if (remaining <= 0) {
      setExpired(true);
      return;
    }
    const timer = setTimeout(() => setExpired(true), remaining);
    return () => clearTimeout(timer);
  }, [toast.expiresAt]);

  const undoDisabled = expired || spendableXP < 1;

  return (
    <motion.div
      initial={{ opacity: 0, x: 40, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.9 }}
      className="pointer-events-auto bg-[#0b1220]/95 border border-cyan-400/60 rounded-xl p-3.5 shadow-2xl shadow-cyan-950/80 backdrop-blur-md flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-400/40 text-cyan-300 shrink-0">
          {toast.type === 'xp' ? (
            <Zap className="w-5 h-5 text-amber-400 animate-bounce" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          )}
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold font-cyber text-slate-100">{toast.message}</h4>
          <p className="text-[10px] text-cyan-400 font-cyber font-medium mt-0.5 uppercase tracking-wider">
            REAL-WORLD PROGRESS REGISTERED
          </p>
        </div>
      </div>

      {toast.undoAction && (
        <button
          type="button"
          disabled={undoDisabled}
          onClick={() => undoQuestCompletion(toast.undoAction)}
          title={
            spendableXP < 1
              ? 'Cannot undo: XP already spent'
              : expired
              ? 'Undo window expired'
              : 'Undo completion (within 5s)'
          }
          className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-heading font-bold uppercase tracking-wider flex items-center gap-1 border transition-all ${
            undoDisabled
              ? 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed opacity-60'
              : 'bg-amber-500/20 border-amber-400/60 text-amber-300 hover:bg-amber-500/35 cursor-pointer'
          }`}
        >
          <RotateCcw className="w-3 h-3" />
          <span>Undo</span>
        </button>
      )}
    </motion.div>
  );
};

export const ToastNotification = () => {
  const { toasts, spendableXP, undoQuestCompletion } = useGameState();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map(toast => (
          <ToastItem
            key={toast.id}
            toast={toast}
            spendableXP={spendableXP}
            undoQuestCompletion={undoQuestCompletion}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
