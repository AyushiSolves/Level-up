import React from 'react';
import { useGameState } from '../context/GameStateContext';
import { QuestCard } from '../components/QuestCard';
import { Swords, Plus } from 'lucide-react';

export const QuestsPage = () => {
  const { quests, energyLevel, setAddQuestModalOpen } = useGameState();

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
