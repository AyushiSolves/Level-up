import React from 'react';
import { useGameState } from '../context/GameStateContext';
import { QuestCard } from '../components/QuestCard';
import { Swords, Plus, Lock, Unlock, CheckCircle2 } from 'lucide-react';

export const QuestsPage = () => {
  const { quests, energyLevel, setAddQuestModalOpen, todayXP, dailyGoal, isDailyUnlocked } = useGameState();

  const dailyPct = Math.min(100, Math.round((todayXP / dailyGoal) * 100));

  return (
    <div className="space-y-6 pb-24 pt-1">
      {/* Header Banner */}
      <div className="game-hud-panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-cyber font-bold text-cyan-400 uppercase tracking-widest block mb-1">
            TACTICAL DISPATCH • RPG MISSION TERMINAL
          </span>
          <h2 className="font-heading font-black text-2xl text-slate-100 flex items-center gap-2">
            <Swords className="w-6 h-6 text-cyan-400" />
            QUEST & MISSION LOG
          </h2>
          <p className="text-xs text-slate-400 font-sans mt-1">
            Real-world activities structured into RPG missions. Quests dynamically adapt to your <strong className="text-cyan-300">{energyLevel.toUpperCase()}</strong> Energy Mode.
          </p>
        </div>

        <button
          onClick={() => setAddQuestModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-heading font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/30 transition-all cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ENLIST CUSTOM MISSION</span>
        </button>
      </div>

      {/* Daily 2/2 Gate Banner */}
      <div
        className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isDailyUnlocked
            ? 'bg-emerald-950/35 border-emerald-500/40'
            : todayXP === 1
            ? 'bg-amber-950/30 border-amber-500/40'
            : 'bg-slate-900/70 border-cyan-500/30'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-xl border shrink-0 ${
              isDailyUnlocked
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : todayXP === 1
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
            }`}
          >
            {isDailyUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-xs uppercase tracking-wider text-slate-100">
                DAILY GATE: {Math.min(todayXP, dailyGoal)}/{dailyGoal} TODAY
              </span>
              {isDailyUnlocked && (
                <span className="text-[10px] font-cyber font-bold text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> UNLOCKED
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 font-sans mt-0.5">
              {isDailyUnlocked
                ? `2/2 today — Shop & Arcade Hall unlocked for the rest of the day!${todayXP > 2 ? ` (${todayXP} tasks completed today)` : ''}`
                : todayXP === 1
                ? '1/2 today: 1 more task to unlock Shop'
                : '0/2 today: Complete 2 tasks today to unlock Shop & Arcade Hall'}
            </p>
          </div>
        </div>

        <div className="w-full sm:w-44 shrink-0">
          <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isDailyUnlocked
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                  : todayXP === 1
                  ? 'bg-gradient-to-r from-amber-400 to-cyan-400'
                  : 'bg-cyan-500'
              }`}
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Daily & Custom Task List */}
      <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-cyber text-slate-400 px-1">
            <span>ACTIVE ADAPTIVE OBJECTIVES</span>
            <span className="text-cyan-400 font-bold">MODE: {energyLevel.toUpperCase()}</span>
          </div>
          <div className="grid grid-cols-1 gap-3.5">
            {quests.map(quest => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
      </div>
    </div>
  );
};
